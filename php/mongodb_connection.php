<?php
require_once 'vendor/autoload.php';

class MongoDBConnection {
    private $client;
    private $database;
    private $collection;
    
    public function __construct() {
        $this->connect();
    }
    
    private function connect() {
        try {
            // MongoDB connection string
            $connectionString = "mongodb://localhost:27017";
            
            $this->client = new MongoDB\Client($connectionString);
            
            // Select database and collection
            $this->database = $this->client->user_system;
            $this->collection = $this->database->user_profiles;
            
            // Create index on user_id for faster queries
            $this->collection->createIndex(['user_id' => 1], ['unique' => true]);
            
        } catch (Exception $e) {
            die("MongoDB connection error: " . $e->getMessage());
        }
    }
    
    public function getCollection() {
        return $this->collection;
    }
    
    public function getDatabase() {
        return $this->database;
    }
    
    public function getClient() {
        return $this->client;
    }
    
    public function insertProfile($userId, $profileData) {
        try {
            $document = [
                'user_id' => $userId,
                'first_name' => $profileData['first_name'] ?? null,
                'last_name' => $profileData['last_name'] ?? null,
                'age' => $profileData['age'] ?? null,
                'dob' => $profileData['dob'] ?? null,
                'contact' => $profileData['contact'] ?? null,
                'address' => $profileData['address'] ?? null,
                'created_at' => new MongoDB\BSON\UTCDateTime(),
                'updated_at' => new MongoDB\BSON\UTCDateTime()
            ];
            
            $result = $this->collection->insertOne($document);
            return $result->getInsertedId();
            
        } catch (Exception $e) {
            throw new Exception("Error inserting profile: " . $e->getMessage());
        }
    }
    
    public function updateProfile($userId, $profileData) {
        try {
            $updateData = [
                '$set' => [
                    'first_name' => $profileData['first_name'] ?? null,
                    'last_name' => $profileData['last_name'] ?? null,
                    'age' => $profileData['age'] ?? null,
                    'dob' => $profileData['dob'] ?? null,
                    'contact' => $profileData['contact'] ?? null,
                    'address' => $profileData['address'] ?? null,
                    'updated_at' => new MongoDB\BSON\UTCDateTime()
                ]
            ];
            
            $result = $this->collection->updateOne(
                ['user_id' => $userId],
                $updateData,
                ['upsert' => true]
            );
            
            return $result->getModifiedCount() > 0;
            
        } catch (Exception $e) {
            throw new Exception("Error updating profile: " . $e->getMessage());
        }
    }
    
    public function getProfile($userId) {
        try {
            $document = $this->collection->findOne(['user_id' => $userId]);
            
            if ($document) {
                return [
                    'first_name' => $document['first_name'] ?? null,
                    'last_name' => $document['last_name'] ?? null,
                    'age' => $document['age'] ?? null,
                    'dob' => $document['dob'] ?? null,
                    'contact' => $document['contact'] ?? null,
                    'address' => $document['address'] ?? null
                ];
            }
            
            return null;
            
        } catch (Exception $e) {
            throw new Exception("Error getting profile: " . $e->getMessage());
        }
    }
}
?>
