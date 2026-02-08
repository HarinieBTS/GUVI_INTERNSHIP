$(document).ready(function() {
    // Check if user is already logged in
    checkExistingSession();
    
    // Form submission
    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        // Reset previous validation states
        $('.form-control').removeClass('is-invalid is-valid');
        $('.invalid-feedback').remove();
        
        // Get form values
        const username = $('#username').val().trim();
        const password = $('#password').val();
        
        let isValid = true;
        
        // Validate username/email
        if (username.length < 1) {
            $('#username').addClass('is-invalid');
            $('#username').after('<div class="invalid-feedback">Username or email is required.</div>');
            isValid = false;
        } else {
            $('#username').addClass('is-valid');
        }
        
        // Validate password
        if (password.length < 1) {
            $('#password').addClass('is-invalid');
            $('#password').after('<div class="invalid-feedback">Password is required.</div>');
            isValid = false;
        } else {
            $('#password').addClass('is-valid');
        }
        
        if (!isValid) {
            return;
        }
        
        // Show loading state
        $('#loginBtn').prop('disabled', true);
        $('#loginSpinner').removeClass('d-none');
        
        // Send AJAX request
        $.ajax({
            url: 'php/login.php',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                username: username,
                password: password
            }),
            success: function(response) {
                $('#loginBtn').prop('disabled', false);
                $('#loginSpinner').addClass('d-none');
                
                if (response.success) {
                    // Store session in localStorage
                    if (response.session_id) {
                        localStorage.setItem('sessionId', response.session_id);
                        localStorage.setItem('userData', JSON.stringify(response.user));
                    }
                    
                    // Redirect to profile page
                    window.location.href = 'profile.html';
                } else {
                    // Show error message
                    showError(response.message);
                }
            },
            error: function(xhr, status, error) {
                $('#loginBtn').prop('disabled', false);
                $('#loginSpinner').addClass('d-none');
                
                let errorMessage = 'Login failed. Please try again.';
                
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                } else if (xhr.status === 0) {
                    errorMessage = 'Network error. Please check your connection.';
                } else if (xhr.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                }
                
                showError(errorMessage);
            }
        });
    });
    
    // Real-time validation
    $('#username').on('input', function() {
        const username = $(this).val().trim();
        
        if (username.length >= 1) {
            $(this).removeClass('is-invalid').addClass('is-valid');
            $('.invalid-feedback').remove();
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
    });
    
    $('#password').on('input', function() {
        const password = $(this).val();
        
        if (password.length >= 1) {
            $(this).removeClass('is-invalid').addClass('is-valid');
            $('.invalid-feedback').remove();
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
    });
    
    // Enter key handling
    $('#username, #password').on('keypress', function(e) {
        if (e.which === 13) {
            $('#loginForm').submit();
        }
    });
    
    function checkExistingSession() {
        const sessionId = localStorage.getItem('sessionId');
        
        if (sessionId) {
            // Verify session is still valid
            $.ajax({
                url: 'php/profile.php',
                method: 'GET',
                headers: {
                    'X-Session-ID': sessionId
                },
                success: function(response) {
                    if (response.success) {
                        // Session is valid, redirect to profile
                        window.location.href = 'profile.html';
                    } else {
                        // Session invalid, clear it
                        localStorage.removeItem('sessionId');
                        localStorage.removeItem('userData');
                    }
                },
                error: function() {
                    // Error checking session, clear it
                    localStorage.removeItem('sessionId');
                    localStorage.removeItem('userData');
                }
            });
        }
    }
    
    function showError(message) {
        $('#errorMessage').text(message);
        $('#errorModal').modal('show');
        
        // Auto dismiss after 5 seconds
        setTimeout(function() {
            $('#errorModal').modal('hide');
        }, 5000);
    }
});
