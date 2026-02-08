<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'redis_connection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    // Get session ID from headers or request
    $sessionId = $_SERVER['HTTP_X_SESSION_ID'] ?? ($_POST['session_id'] ?? '');
    
    if (empty($sessionId)) {
        throw new Exception('Session ID required');
    }
    
    // Initialize Redis and destroy session
    $redis = new RedisSession();
    $redis->destroySession($sessionId);
    
    echo json_encode([
        'success' => true,
        'message' => 'Logout successful'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
