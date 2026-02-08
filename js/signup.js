$(document).ready(function() {
    // Form validation
    $('#signupForm').on('submit', function(e) {
        e.preventDefault();
        
        // Reset previous validation states
        $('.form-control').removeClass('is-invalid is-valid');
        $('.invalid-feedback').remove();
        
        // Get form values
        const username = $('#username').val().trim();
        const email = $('#email').val().trim();
        const password = $('#password').val();
        const confirmPassword = $('#confirmPassword').val();
        
        let isValid = true;
        
        // Validate username
        if (username.length < 3) {
            $('#username').addClass('is-invalid');
            $('#username').after('<div class="invalid-feedback">Username must be at least 3 characters long.</div>');
            isValid = false;
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            $('#username').addClass('is-invalid');
            $('#username').after('<div class="invalid-feedback">Username can only contain letters, numbers, and underscores.</div>');
            isValid = false;
        } else {
            $('#username').addClass('is-valid');
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            $('#email').addClass('is-invalid');
            $('#email').after('<div class="invalid-feedback">Please enter a valid email address.</div>');
            isValid = false;
        } else {
            $('#email').addClass('is-valid');
        }
        
        // Validate password
        if (password.length < 6) {
            $('#password').addClass('is-invalid');
            $('#password').after('<div class="invalid-feedback">Password must be at least 6 characters long.</div>');
            isValid = false;
        } else {
            $('#password').addClass('is-valid');
        }
        
        // Validate password confirmation
        if (password !== confirmPassword) {
            $('#confirmPassword').addClass('is-invalid');
            $('#confirmPassword').after('<div class="invalid-feedback">Passwords do not match.</div>');
            isValid = false;
        } else if (confirmPassword.length > 0) {
            $('#confirmPassword').addClass('is-valid');
        }
        
        if (!isValid) {
            return;
        }
        
        // Show loading state
        $('#signupBtn').prop('disabled', true);
        $('#signupSpinner').removeClass('d-none');
        
        // Send AJAX request
        $.ajax({
            url: 'php/register.php',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                username: username,
                email: email,
                password: password
            }),
            success: function(response) {
                $('#signupBtn').prop('disabled', false);
                $('#signupSpinner').addClass('d-none');
                
                if (response.success) {
                    // Clear form
                    $('#signupForm')[0].reset();
                    $('.form-control').removeClass('is-valid');
                    
                    // Show success modal
                    $('#successModal').modal('show');
                } else {
                    // Show error message
                    showError(response.message);
                }
            },
            error: function(xhr, status, error) {
                $('#signupBtn').prop('disabled', false);
                $('#signupSpinner').addClass('d-none');
                
                let errorMessage = 'Registration failed. Please try again.';
                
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
        
        if (username.length >= 3 && /^[a-zA-Z0-9_]+$/.test(username)) {
            $(this).removeClass('is-invalid').addClass('is-valid');
            $('.invalid-feedback').remove();
        } else if (username.length > 0) {
            $(this).removeClass('is-valid').addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
    });
    
    $('#email').on('input', function() {
        const email = $(this).val().trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (emailRegex.test(email)) {
            $(this).removeClass('is-invalid').addClass('is-valid');
            $('.invalid-feedback').remove();
        } else if (email.length > 0) {
            $(this).removeClass('is-valid').addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
    });
    
    $('#password').on('input', function() {
        const password = $(this).val();
        
        if (password.length >= 6) {
            $(this).removeClass('is-invalid').addClass('is-valid');
            $('.invalid-feedback').remove();
        } else if (password.length > 0) {
            $(this).removeClass('is-valid').addClass('is-invalid');
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
        
        // Also check confirm password if it has value
        const confirmPassword = $('#confirmPassword').val();
        if (confirmPassword.length > 0) {
            if (password === confirmPassword) {
                $('#confirmPassword').removeClass('is-invalid').addClass('is-valid');
            } else {
                $('#confirmPassword').removeClass('is-valid').addClass('is-invalid');
            }
        }
    });
    
    $('#confirmPassword').on('input', function() {
        const confirmPassword = $(this).val();
        const password = $('#password').val();
        
        if (confirmPassword.length > 0) {
            if (password === confirmPassword) {
                $(this).removeClass('is-invalid').addClass('is-valid');
                $('.invalid-feedback').remove();
            } else {
                $(this).removeClass('is-valid').addClass('is-invalid');
            }
        } else {
            $(this).removeClass('is-invalid is-valid');
        }
    });
    
    function showError(message) {
        // Create or update error alert
        let errorAlert = $('#errorAlert');
        if (errorAlert.length === 0) {
            errorAlert = $('<div id="errorAlert" class="alert alert-danger alert-dismissible fade show" role="alert">' +
                '<strong>Error!</strong> <span id="errorText"></span>' +
                '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>' +
                '</div>');
            $('.card-body').prepend(errorAlert);
        }
        
        $('#errorText').text(message);
        
        // Auto dismiss after 5 seconds
        setTimeout(function() {
            errorAlert.fadeOut();
        }, 5000);
    }
});
