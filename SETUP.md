# 🚀 Project Setup Instructions

## Required Software Installation

### 1. Install PHP
```bash
# Windows: Download from https://www.php.net/downloads.php
# Or use XAMPP/WAMP which includes PHP
# Verify installation:
php --version
```

### 2. Install MySQL
```bash
# Windows: Download from https://dev.mysql.com/downloads/mysql/
# Or use XAMPP/WAMP which includes MySQL
# Start MySQL service
```

### 3. Install MongoDB
```bash
# Windows: Download from https://www.mongodb.com/try/download/community
# Install and start MongoDB service
# Verify installation:
mongosh --version
```

### 4. Install Redis
```bash
# Windows: Download from https://github.com/microsoftarchive/redis/releases
# Extract and run redis-server.exe
# Or use WSL for Linux Redis
```

### 5. Install Composer
```bash
# Windows: Download from https://getcomposer.org/download/
# Install globally
# Verify installation:
composer --version
```

## Project Setup Steps

### Step 1: Install PHP Dependencies
```bash
# Navigate to project directory
cd c:\Users\pegas\OneDrive\Desktop\guvi

# Install required packages
composer install
```

### Step 2: Start All Services
```bash
# Start MySQL (usually via XAMPP/WAMP control panel)
# Start MongoDB service
# Start Redis server
redis-server

# Verify all services are running:
# MySQL: localhost:3306
# MongoDB: localhost:27017  
# Redis: localhost:6379
```

### Step 3: Configure Database Connections
```bash
# Edit php/mysql_connection.php if needed:
# - Update MySQL host, username, password, database name

# Edit php/mongodb_connection.php if needed:
# - Update MongoDB connection string

# Edit php/redis_connection.php if needed:
# - Update Redis host and port
```

### Step 4: Start Web Server
```bash
# Option 1: Use PHP built-in server
php -S localhost:8000

# Option 2: Use Apache/Nginx
# Place files in web root (htdocs/www)
# Start web server service
```

### Step 5: Access Application
```bash
# Open browser and go to:
http://localhost:8000/index.html

# Or if using Apache/Nginx:
http://localhost/your-project-folder/
```

## Testing the Complete Flow

### 1. Registration Test
- Go to: http://localhost:8000/signup.html
- Fill in username, email, password
- Click "Sign Up"
- Should see success message

### 2. Login Test  
- Go to: http://localhost:8000/login.html
- Enter registered credentials
- Click "Sign In"
- Should redirect to profile page

### 3. Profile Test
- Update profile information (name, age, DOB, contact, address)
- Click "Save Changes"
- Should see success message

### 4. Logout Test
- Click "Logout" button
- Should redirect to login page

## Troubleshooting

### Common Issues:

#### "Site can't be reached"
- Ensure web server is running
- Check correct port (8000 for PHP server, 80/443 for Apache)
- Verify firewall settings

#### "Database connection error"
- Check MySQL service is running
- Verify connection credentials in php/mysql_connection.php
- Ensure database `user_system` exists

#### "MongoDB connection error"
- Check MongoDB service is running
- Verify MongoDB is accessible on localhost:27017
- Install MongoDB PHP extension

#### "Redis connection error"
- Check Redis server is running
- Verify Redis is accessible on localhost:6379
- Install Redis PHP extension

#### "Composer install fails"
- Ensure Composer is installed globally
- Check internet connection
- Run with admin privileges if needed

#### PHP Extensions Missing
```bash
# Install required PHP extensions:
# - mysqli (for MySQL)
# - mongodb (for MongoDB)
# - redis (for Redis)

# Check installed extensions:
php -m
```

## Verification Commands

### Check All Services:
```bash
# PHP version
php --version

# MySQL connection
mysql -u root -p

# MongoDB connection  
mongosh

# Redis connection
redis-cli ping

# Composer version
composer --version

# Web server test
curl http://localhost:8000
```

## Project Structure Verification

Ensure these files exist:
```
├── index.html
├── signup.html
├── login.html
├── profile.html
├── css/style.css
├── js/signup.js
├── js/login.js
├── js/profile.js
├── php/mysql_connection.php
├── php/mongodb_connection.php
├── php/redis_connection.php
├── php/register.php
├── php/login.php
├── php/profile.php
├── php/logout.php
├── composer.json
└── vendor/ (created by composer install)
```

## Quick Start (for experienced users)

```bash
# 1. Install all services (PHP, MySQL, MongoDB, Redis, Composer)
# 2. Run: composer install
# 3. Start all services
# 4. Run: php -S localhost:8000
# 5. Open: http://localhost:8000
```

## Notes

- The project uses localStorage for session management on frontend
- Redis stores session data on backend
- MySQL stores user authentication data
- MongoDB stores user profile information
- All database operations use prepared statements for security
- No PHP sessions are used (requirement: localStorage only)
