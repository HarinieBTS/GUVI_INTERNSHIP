<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'mysql_connection.php';
require_once 'redis_connection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    // Get POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON data');
    }
    
    $username = trim($input['username'] ?? '');
    $password = $input['password'] ?? '';
    
    // Validate input
    if (empty($username) || empty($password)) {
        throw new Exception('Username and password are required');
    }
    
    // Initialize database connections
    $mysql = new MySQLConnection();
    $conn = $mysql->getConnection();
    
    // Get user by username or email using prepared statement
    $getUser = $conn->prepare("SELECT id, username, email, password FROM users WHERE username = ? OR email = ?");
    $getUser->bind_param("ss", $username, $username);
    $getUser->execute();
    $result = $getUser->get_result();
    
    if ($result->num_rows === 0) {
        throw new Exception('Invalid credentials');
    }
    
    $user = $result->fetch_assoc();
    
    // Verify password
    if (!password_verify($password, $user['password'])) {
        throw new Exception('Invalid credentials');
    }
    
    // Initialize Redis for session management
    $redis = new RedisSession();
    
    // Create session
    $userData = [
        'username' => $user['username'],
        'email' => $user['email']
    ];
    
    $sessionId = $redis->createSession($user['id'], $userData);
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'session_id' => $sessionId,
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email']
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
