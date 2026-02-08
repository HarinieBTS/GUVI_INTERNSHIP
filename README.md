# User Registration and Login System

A complete user authentication system with profile management using HTML, CSS, JavaScript, PHP, MySQL, MongoDB, and Redis.

## Features

- User registration with validation
- Secure login with session management
- Profile management with additional details
- Responsive design using Bootstrap
- Session storage using Redis
- User data in MySQL, profile data in MongoDB
- jQuery AJAX for all backend interactions

## Requirements

### Web Server
- Apache or Nginx with PHP support
- PHP 7.4 or higher

### Databases
- MySQL 5.7 or higher
- MongoDB 4.0 or higher
- Redis 5.0 or higher

### PHP Extensions
- mysqli
- redis
- mongodb

## Installation

1. **Setup Web Server**
   - Place all files in your web server's document root
   - Ensure PHP is properly configured

2. **Install Dependencies**
   ```bash
   composer install
   ```

3. **Database Setup**
   - Create MySQL database named `user_system`
   - Ensure MongoDB is running
   - Ensure Redis is running on localhost:6379

4. **Configuration**
   - Update database connection details in `php/mysql_connection.php`
   - Update MongoDB connection details in `php/mongodb_connection.php`
   - Update Redis connection details in `php/redis_connection.php`

## Usage

1. **Start the Web Server**
   - Navigate to the project directory
   - Start your web server (Apache, Nginx, or PHP built-in server)

2. **Access the Application**
   - Open `http://localhost/your-project-folder/signup.html` in your browser
   - Register a new account
   - Login with your credentials
   - Update your profile information

## Project Structure

```
├── assets/                 # Static assets
├── css/
│   └── style.css          # Custom CSS styles
├── js/
│   ├── signup.js          # Signup page JavaScript
│   ├── login.js           # Login page JavaScript
│   └── profile.js         # Profile page JavaScript
├── php/
│   ├── mysql_connection.php    # MySQL database connection
│   ├── mongodb_connection.php  # MongoDB connection
│   ├── redis_connection.php    # Redis session management
│   ├── register.php           # Registration API endpoint
│   ├── login.php              # Login API endpoint
│   ├── profile.php            # Profile API endpoint
│   └── logout.php             # Logout API endpoint
├── signup.html            # Registration page
├── login.html             # Login page
├── profile.html           # Profile page
├── composer.json          # PHP dependencies
└── README.md              # This file
```

## API Endpoints

### POST /php/register.php
Register a new user account.

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user_id": 123
}
```

### POST /php/login.php
Authenticate user and create session.

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "session_id": "abc123",
  "user": {
    "id": 123,
    "username": "string",
    "email": "string"
  }
}
```

### GET /php/profile.php
Get user profile information.

**Headers:**
- X-Session-ID: session_id

**Response:**
```json
{
  "success": true,
  "profile": {
    "first_name": "string",
    "last_name": "string",
    "age": 25,
    "dob": "2000-01-01",
    "contact": "string",
    "address": "string"
  },
  "user": {
    "id": 123,
    "username": "string",
    "email": "string"
  }
}
```

### POST /php/profile.php
Update user profile information.

**Headers:**
- X-Session-ID: session_id

**Request:**
```json
{
  "first_name": "string",
  "last_name": "string",
  "age": 25,
  "dob": "2000-01-01",
  "contact": "string",
  "address": "string"
}
```

### POST /php/logout.php
Destroy user session.

**Headers:**
- X-Session-ID: session_id

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

## Security Features

- Password hashing using PHP's `password_hash()`
- Prepared statements to prevent SQL injection
- Session management using Redis
- Input validation and sanitization
- CORS headers for API security
- Session expiration (24 hours)

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## License

This project is for educational purposes as part of an internship assignment.
