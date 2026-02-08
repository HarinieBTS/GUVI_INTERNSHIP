<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'mysql_connection.php';
require_once 'mongodb_connection.php';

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
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';
    
    // Validate input
    if (empty($username) || empty($email) || empty($password)) {
        throw new Exception('All fields are required');
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format');
    }
    
    if (strlen($password) < 6) {
        throw new Exception('Password must be at least 6 characters');
    }
    
    // Initialize database connections
    $mysql = new MySQLConnection();
    $conn = $mysql->getConnection();
    
    // Check if username already exists
    $checkUsername = $conn->prepare("SELECT id FROM users WHERE username = ?");
    $checkUsername->bind_param("s", $username);
    $checkUsername->execute();
    $result = $checkUsername->get_result();
    
    if ($result->num_rows > 0) {
        throw new Exception('Username already exists');
    }
    
    // Check if email already exists
    $checkEmail = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $checkEmail->bind_param("s", $email);
    $checkEmail->execute();
    $result = $checkEmail->get_result();
    
    if ($result->num_rows > 0) {
        throw new Exception('Email already exists');
    }
    
    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Insert new user using prepared statement
    $insertUser = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    $insertUser->bind_param("sss", $username, $email, $hashedPassword);
    
    if (!$insertUser->execute()) {
        throw new Exception('Registration failed');
    }
    
    $userId = $conn->insert_id;
    
    // Initialize MongoDB for profile
    $mongodb = new MongoDBConnection();
    
    // Create empty profile in MongoDB
    $profileData = [
        'first_name' => null,
        'last_name' => null,
        'age' => null,
        'dob' => null,
        'contact' => null,
        'address' => null
    ];
    
    $mongodb->insertProfile($userId, $profileData);
    
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'user_id' => $userId
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
