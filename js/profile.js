$(document).ready(function() {
    // Check authentication
    checkAuthentication();
    
    // Load profile data
    loadProfile();
    
    // Form submission
    $('#profileForm').on('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const formData = {
            first_name: $('#firstName').val().trim(),
            last_name: $('#lastName').val().trim(),
            age: $('#age').val() ? parseInt($('#age').val()) : null,
            dob: $('#dob').val() || null,
            contact: $('#contact').val().trim(),
            address: $('#address').val().trim()
        };
        
        // Validate age if provided
        if (formData.age !== null && (formData.age < 1 || formData.age > 120)) {
            showError('Please enter a valid age between 1 and 120.');
            return;
        }
        
        // Show loading state
        $('#saveBtn').prop('disabled', true);
        $('#saveSpinner').removeClass('d-none');
        
        // Get session ID
        const sessionId = localStorage.getItem('sessionId');
        
        // Send AJAX request
        $.ajax({
            url: 'php/profile.php',
            method: 'POST',
            headers: {
                'X-Session-ID': sessionId,
                'Content-Type': 'application/json'
            },
            data: JSON.stringify(formData),
            success: function(response) {
                $('#saveBtn').prop('disabled', false);
                $('#saveSpinner').addClass('d-none');
                
                if (response.success) {
                    showSuccess('Profile updated successfully!');
                } else {
                    showError(response.message);
                }
            },
            error: function(xhr, status, error) {
                $('#saveBtn').prop('disabled', false);
                $('#saveSpinner').addClass('d-none');
                
                let errorMessage = 'Failed to update profile. Please try again.';
                
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                } else if (xhr.status === 401) {
                    errorMessage = 'Session expired. Please login again.';
                    setTimeout(function() {
                        window.location.href = 'login.html';
                    }, 3000);
                } else if (xhr.status === 0) {
                    errorMessage = 'Network error. Please check your connection.';
                } else if (xhr.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                }
                
                showError(errorMessage);
            }
        });
    });
    
    // Cancel button
    $('#cancelBtn').on('click', function() {
        loadProfile(); // Reload original data
    });
    
    // Logout button
    $('#logoutBtn').on('click', function() {
        logout();
    });
    
    function checkAuthentication() {
        const sessionId = localStorage.getItem('sessionId');
        const userData = localStorage.getItem('userData');
        
        if (!sessionId || !userData) {
            // Not logged in, redirect to login
            window.location.href = 'login.html';
            return;
        }
        
        // Parse user data
        const user = JSON.parse(userData);
        
        // Update welcome message
        $('#welcomeMessage').text('Welcome, ' + user.username + '!');
    }
    
    function loadProfile() {
        const sessionId = localStorage.getItem('sessionId');
        
        if (!sessionId) {
            window.location.href = 'login.html';
            return;
        }
        
        // Show loading spinner
        $('#loadingSpinner').removeClass('d-none');
        $('#profileContent').addClass('d-none');
        
        $.ajax({
            url: 'php/profile.php',
            method: 'GET',
            headers: {
                'X-Session-ID': sessionId
            },
            success: function(response) {
                $('#loadingSpinner').addClass('d-none');
                
                if (response.success) {
                    // Display profile data
                    displayProfileData(response.user, response.profile);
                    $('#profileContent').removeClass('d-none');
                } else {
                    if (response.message.includes('session') || response.message.includes('expired')) {
                        // Session expired, redirect to login
                        localStorage.removeItem('sessionId');
                        localStorage.removeItem('userData');
                        window.location.href = 'login.html';
                    } else {
                        showError(response.message);
                    }
                }
            },
            error: function(xhr, status, error) {
                $('#loadingSpinner').addClass('d-none');
                
                if (xhr.status === 401) {
                    // Unauthorized, clear session and redirect
                    localStorage.removeItem('sessionId');
                    localStorage.removeItem('userData');
                    window.location.href = 'login.html';
                } else {
                    showError('Failed to load profile. Please try again.');
                }
            }
        });
    }
    
    function displayProfileData(user, profile) {
        // Update welcome message
        $('#welcomeMessage').text('Welcome, ' + user.username + '!');
        
        // Update profile display
        $('#displayUsername').text(user.username);
        $('#displayEmail').text(user.email);
        
        // Update account information
        $('#userId').text(user.id);
        $('#accountUsername').text(user.username);
        $('#accountEmail').text(user.email);
        $('#memberSince').text(new Date().toLocaleDateString()); // You might want to get this from backend
        
        // Update form fields
        $('#firstName').val(profile.first_name || '');
        $('#lastName').val(profile.last_name || '');
        $('#age').val(profile.age || '');
        $('#dob').val(profile.dob || '');
        $('#contact').val(profile.contact || '');
        $('#address').val(profile.address || '');
        
        // Store user data in localStorage for consistency
        localStorage.setItem('userData', JSON.stringify(user));
    }
    
    function logout() {
        const sessionId = localStorage.getItem('sessionId');
        
        if (sessionId) {
            // Call logout API
            $.ajax({
                url: 'php/logout.php',
                method: 'POST',
                headers: {
                    'X-Session-ID': sessionId,
                    'Content-Type': 'application/json'
                },
                success: function(response) {
                    // Clear local storage regardless of response
                    localStorage.removeItem('sessionId');
                    localStorage.removeItem('userData');
                    window.location.href = 'login.html';
                },
                error: function() {
                    // Clear local storage even if error occurs
                    localStorage.removeItem('sessionId');
                    localStorage.removeItem('userData');
                    window.location.href = 'login.html';
                }
            });
        } else {
            window.location.href = 'login.html';
        }
    }
    
    function showSuccess(message) {
        $('#successMessage').text(message);
        $('#successModal').modal('show');
        
        // Auto dismiss after 3 seconds
        setTimeout(function() {
            $('#successModal').modal('hide');
        }, 3000);
    }
    
    function showError(message) {
        $('#errorMessage').text(message);
        $('#errorModal').modal('show');
        
        // Auto dismiss after 5 seconds
        setTimeout(function() {
            $('#errorModal').modal('hide');
        }, 5000);
    }
    
    // Real-time validation
    $('#age').on('input', function() {
        const age = parseInt($(this).val());
        
        if (isNaN(age) || age < 1 || age > 120) {
            $(this).addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid').addClass('is-valid');
        }
    });
    
    $('#contact').on('input', function() {
        const contact = $(this).val().trim();
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        
        if (contact.length > 0 && !phoneRegex.test(contact)) {
            $(this).addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid');
            if (contact.length > 0) {
                $(this).addClass('is-valid');
            } else {
                $(this).removeClass('is-valid');
            }
        }
    });
    
    // Set max date for DOB (today)
    const today = new Date().toISOString().split('T')[0];
    $('#dob').attr('max', today);
});
