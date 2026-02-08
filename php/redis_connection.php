<?php
class RedisSession {
    private $redis;
    private $prefix = "session:";
    
    public function __construct() {
        $this->connect();
    }
    
    private function connect() {
        try {
            $this->redis = new Redis();
            $this->redis->connect('127.0.0.1', 6379);
            
            // Test connection
            $this->redis->ping();
            
        } catch (Exception $e) {
            die("Redis connection error: " . $e->getMessage());
        }
    }
    
    public function createSession($userId, $userData) {
        try {
            $sessionId = $this->generateSessionId();
            $sessionKey = $this->prefix . $sessionId;
            
            $sessionData = [
                'user_id' => $userId,
                'username' => $userData['username'],
                'email' => $userData['email'],
                'created_at' => time(),
                'last_activity' => time()
            ];
            
            // Store session data in Redis with 24 hour expiration
            $this->redis->setex($sessionKey, 86400, json_encode($sessionData));
            
            return $sessionId;
            
        } catch (Exception $e) {
            throw new Exception("Error creating session: " . $e->getMessage());
        }
    }
    
    public function getSession($sessionId) {
        try {
            $sessionKey = $this->prefix . $sessionId;
            $sessionData = $this->redis->get($sessionKey);
            
            if ($sessionData) {
                $data = json_decode($sessionData, true);
                
                // Update last activity
                $data['last_activity'] = time();
                $this->redis->setex($sessionKey, 86400, json_encode($data));
                
                return $data;
            }
            
            return null;
            
        } catch (Exception $e) {
            throw new Exception("Error getting session: " . $e->getMessage());
        }
    }
    
    public function updateSession($sessionId, $userData) {
        try {
            $sessionKey = $this->prefix . $sessionId;
            $existingData = $this->getSession($sessionId);
            
            if ($existingData) {
                $updatedData = array_merge($existingData, $userData);
                $updatedData['last_activity'] = time();
                
                $this->redis->setex($sessionKey, 86400, json_encode($updatedData));
                return true;
            }
            
            return false;
            
        } catch (Exception $e) {
            throw new Exception("Error updating session: " . $e->getMessage());
        }
    }
    
    public function destroySession($sessionId) {
        try {
            $sessionKey = $this->prefix . $sessionId;
            return $this->redis->del($sessionKey);
            
        } catch (Exception $e) {
            throw new Exception("Error destroying session: " . $e->getMessage());
        }
    }
    
    public function isSessionValid($sessionId) {
        try {
            $sessionData = $this->getSession($sessionId);
            
            if ($sessionData) {
                // Check if session is not older than 24 hours
                $currentTime = time();
                $sessionAge = $currentTime - $sessionData['created_at'];
                
                return $sessionAge < 86400; // 24 hours
            }
            
            return false;
            
        } catch (Exception $e) {
            return false;
        }
    }
    
    private function generateSessionId() {
        return bin2hex(random_bytes(32));
    }
    
    public function close() {
        if ($this->redis) {
            $this->redis->close();
        }
    }
}
?>
