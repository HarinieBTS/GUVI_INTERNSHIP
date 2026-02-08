<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'mysql_connection.php';
require_once 'mongodb_connection.php';
require_once 'redis_connection.php';

// Get session ID from headers or request
$sessionId = $_SERVER['HTTP_X_SESSION_ID'] ?? ($_GET['session_id'] ?? $_POST['session_id'] ?? '');

if (empty($sessionId)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Session ID required']);
    exit;
}

try {
    // Initialize Redis and validate session
    $redis = new RedisSession();
    
    if (!$redis->isSessionValid($sessionId)) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired session']);
        exit;
    }
    
    $sessionData = $redis->getSession($sessionId);
    $userId = $sessionData['user_id'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    if ($method === 'GET') {
        // Get user profile
        $mongodb = new MongoDBConnection();
        $profile = $mongodb->getProfile($userId);
        
        echo json_encode([
            'success' => true,
            'profile' => $profile,
            'user' => [
                'id' => $userId,
                'username' => $sessionData['username'],
                'email' => $sessionData['email']
            ]
        ]);
        
    } elseif ($method === 'POST' || $method === 'PUT') {
        // Update user profile
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            throw new Exception('Invalid JSON data');
        }
        
        // Validate and sanitize input
        $profileData = [
            'first_name' => trim($input['first_name'] ?? null),
            'last_name' => trim($input['last_name'] ?? null),
            'age' => filter_var($input['age'] ?? null, FILTER_VALIDATE_INT),
            'dob' => $input['dob'] ?? null,
            'contact' => trim($input['contact'] ?? null),
            'address' => trim($input['address'] ?? null)
        ];
        
        // Validate age if provided
        if ($profileData['age'] !== null && ($profileData['age'] < 1 || $profileData['age'] > 120)) {
            throw new Exception('Invalid age');
        }
        
        // Validate date of birth if provided
        if ($profileData['dob'] !== null) {
            $dob = DateTime::createFromFormat('Y-m-d', $profileData['dob']);
            if (!$dob || $dob->format('Y-m-d') !== $profileData['dob']) {
                throw new Exception('Invalid date of birth format. Use YYYY-MM-DD');
            }
        }
        
        // Update profile in MongoDB
        $mongodb = new MongoDBConnection();
        $success = $mongodb->updateProfile($userId, $profileData);
        
        if ($success) {
            echo json_encode([
                'success' => true,
                'message' => 'Profile updated successfully',
                'profile' => $profileData
            ]);
        } else {
            throw new Exception('Failed to update profile');
        }
        
    } else {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
