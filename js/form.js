/**
 * ECOMED Technologies - Form JavaScript
 * Contact form validation, submission, and user feedback
 */

(function() {
    'use strict';

    // Form configuration
    const FORM_CONFIG = {
        emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phoneRegex: /^[\+]?[0-9\-\s\(\)]{10,}$/,
        minMessageLength: 10,
        maxMessageLength: 1000,
        submitDelay: 2000 // Simulate API call
    };

    // Error messages
    const ERROR_MESSAGES = {
        required: 'This field is required',
        email: 'Please enter a valid email address',
        phone: 'Please enter a valid phone number',
        messageLength: `Message must be between ${FORM_CONFIG.minMessageLength} and ${FORM_CONFIG.maxMessageLength} characters`,
        privacy: 'You must agree to the privacy policy',
        submitError: 'There was an error submitting the form. Please try again.',
        networkError: 'Network error. Please check your connection and try again.'
    };

    // Success messages
    const SUCCESS_MESSAGES = {
        submit: 'Thank you for your message! We will get back to you within 24 hours.',
        validation: 'Form is valid and ready to submit'
    };

    // Form state management
    let formState = {
        isSubmitting: false,
        isValid: false,
        errors: {},
        touchedFields: new Set()
    };

    // DOM Elements
    const form = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');
    const submitButton = form?.querySelector('button[type="submit"]');
    const buttonText = submitButton?.querySelector('.btn__text');
    const buttonLoader = submitButton?.querySelector('.btn__loader');

    // Validation functions
    const validateField = (field) => {
        const { name, value, type, required } = field;
        const trimmedValue = value.trim();
        let error = '';

        // Required field validation
        if (required && !trimmedValue) {
            error = ERROR_MESSAGES.required;
        }
        // Email validation
        else if (type === 'email' && trimmedValue && !FORM_CONFIG.emailRegex.test(trimmedValue)) {
            error = ERROR_MESSAGES.email;
        }
        // Phone validation
        else if (type === 'tel' && trimmedValue && !FORM_CONFIG.phoneRegex.test(trimmedValue)) {
            error = ERROR_MESSAGES.phone;
        }
        // Message length validation
        else if (name === 'message' && trimmedValue) {
            if (trimmedValue.length < FORM_CONFIG.minMessageLength || 
                trimmedValue.length > FORM_CONFIG.maxMessageLength) {
                error = ERROR_MESSAGES.messageLength;
            }
        }
        // Privacy checkbox validation
        else if (type === 'checkbox' && name === 'privacy' && !field.checked) {
            error = ERROR_MESSAGES.privacy;
        }

        return error;
    };

    // Display field error
    const showFieldError = (field, error) => {
        const errorElement = document.getElementById(`${field.name}-error`);
        if (errorElement) {
            errorElement.textContent = error;
            errorElement.style.display = error ? 'block' : 'none';
        }

        // Update field styling
        field.classList.toggle('error', !!error);
        field.setAttribute('aria-invalid', !!error);
        
        if (error) {
            field.setAttribute('aria-describedby', `${field.name}-error`);
        } else {
            field.removeAttribute('aria-describedby');
        }
    };

    // Clear field error
    const clearFieldError = (field) => {
        showFieldError(field, '');
        delete formState.errors[field.name];
    };

    // Validate single field
    const validateSingleField = (field) => {
        const error = validateField(field);
        
        if (error) {
            formState.errors[field.name] = error;
            showFieldError(field, error);
        } else {
            clearFieldError(field);
        }

        updateFormValidity();
        return !error;
    };

    // Validate entire form
    const validateForm = () => {
        const fields = form.querySelectorAll('input, textarea, select');
        let isValid = true;

        fields.forEach(field => {
            const error = validateField(field);
            
            if (error) {
                formState.errors[field.name] = error;
                showFieldError(field, error);
                isValid = false;
            } else {
                clearFieldError(field);
            }
        });

        formState.isValid = isValid;
        updateFormValidity();
        return isValid;
    };

    // Update form validity state
    const updateFormValidity = () => {
        const hasErrors = Object.keys(formState.errors).length > 0;
        formState.isValid = !hasErrors;
        
        if (submitButton) {
            submitButton.disabled = hasErrors || formState.isSubmitting;
        }
    };

    // Show form message
    const showFormMessage = (message, type = 'success') => {
        if (!formMessage) return;

        formMessage.textContent = message;
        formMessage.className = `form__message form__message--${type}`;
        formMessage.style.display = 'block';
        
        // Scroll message into view
        formMessage.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
        });

        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                formMessage.style.display = 'none';
            }, 5000);
        }
    };

    // Toggle submit button loading state
    const toggleSubmitLoading = (isLoading) => {
        if (!submitButton || !buttonText || !buttonLoader) return;

        formState.isSubmitting = isLoading;
        submitButton.disabled = isLoading || !formState.isValid;
        
        if (isLoading) {
            buttonText.style.opacity = '0';
            buttonLoader.style.display = 'block';
            submitButton.classList.add('loading');
        } else {
            buttonText.style.opacity = '1';
            buttonLoader.style.display = 'none';
            submitButton.classList.remove('loading');
        }
    };

    // Real form submission to secure backend
    const submitForm = async (formData) => {
        try {
            const formDataObj = {};
            
            // Convert FormData to object
            for (let [key, value] of formData.entries()) {
                formDataObj[key] = value;
            }
            
            // Add CSRF token if available
            if (window.csrfToken) {
                formDataObj.csrf_token = window.csrfToken;
            }
            
            const response = await fetch('/process-form.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(formDataObj),
                credentials: 'same-origin'
            });
            
            const result = await response.json();
            
            // Update CSRF token for next request
            if (result.csrf_token) {
                window.csrfToken = result.csrf_token;
            }
            
            if (!response.ok) {
                throw new Error(result.message || `HTTP error! status: ${response.status}`);
            }
            
            if (!result.success) {
                throw new Error(result.message || ERROR_MESSAGES.submitError);
            }
            
            return result;
            
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error(ERROR_MESSAGES.networkError);
            }
            throw error;
        }
    };

    // Handle form submission
    const handleFormSubmit = async (e) => {
        e.preventDefault();

        // Validate form before submission
        if (!validateForm()) {
            showFormMessage('Please correct the errors below', 'error');
            return;
        }

        toggleSubmitLoading(true);

        try {
            // Collect form data
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Submit form
            const result = await submitForm(data);
            
            if (result.success) {
                showFormMessage(result.message, 'success');
                form.reset();
                formState.errors = {};
                formState.touchedFields.clear();
                
                // Clear all error displays
                const errorElements = form.querySelectorAll('.form__error');
                errorElements.forEach(error => {
                    error.style.display = 'none';
                });
                
                // Remove error styling from fields
                const fields = form.querySelectorAll('input, textarea, select');
                fields.forEach(field => {
                    field.classList.remove('error');
                    field.removeAttribute('aria-invalid');
                    field.removeAttribute('aria-describedby');
                });
                
                // Analytics tracking (if needed)
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'form_submit', {
                        event_category: 'contact',
                        event_label: 'contact_form'
                    });
                }
                
            } else {
                throw new Error(result.message || ERROR_MESSAGES.submitError);
            }
            
        } catch (error) {
            console.error('Form submission error:', error);
            showFormMessage(error.message || ERROR_MESSAGES.networkError, 'error');
        } finally {
            toggleSubmitLoading(false);
        }
    };

    // Real-time validation setup
    const setupRealTimeValidation = () => {
        const fields = form.querySelectorAll('input, textarea, select');
        
        fields.forEach(field => {
            // Validate on blur (when user leaves field)
            field.addEventListener('blur', () => {
                formState.touchedFields.add(field.name);
                validateSingleField(field);
            });

            // Validate on input for touched fields
            field.addEventListener('input', () => {
                if (formState.touchedFields.has(field.name)) {
                    // Debounce validation to avoid excessive calls
                    clearTimeout(field.validationTimeout);
                    field.validationTimeout = setTimeout(() => {
                        validateSingleField(field);
                    }, 300);
                }
            });

            // Special handling for checkboxes
            if (field.type === 'checkbox') {
                field.addEventListener('change', () => {
                    formState.touchedFields.add(field.name);
                    validateSingleField(field);
                });
            }
        });
    };

    // Accessibility enhancements
    const setupAccessibility = () => {
        // Add ARIA labels and descriptions
        const fields = form.querySelectorAll('input, textarea, select');
        
        fields.forEach(field => {
            const label = form.querySelector(`label[for="${field.id}"]`);
            if (label && !field.getAttribute('aria-label')) {
                field.setAttribute('aria-label', label.textContent.replace('*', '').trim());
            }
        });

        // Announce form validation status to screen readers
        const announceValidation = (message) => {
            const announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'polite');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.className = 'sr-only';
            announcement.textContent = message;
            
            form.appendChild(announcement);
            
            setTimeout(() => {
                form.removeChild(announcement);
            }, 1000);
        };

        // Set up validation announcements
        form.addEventListener('submit', () => {
            if (!formState.isValid) {
                announceValidation('Form has errors. Please review and correct them.');
            }
        });
    };

    // Auto-save form data to localStorage (optional)
    const setupAutoSave = () => {
        const STORAGE_KEY = 'ecomed_contact_form';
        
        // Load saved data
        const loadSavedData = () => {
            try {
                const savedData = localStorage.getItem(STORAGE_KEY);
                if (savedData) {
                    const data = JSON.parse(savedData);
                    Object.keys(data).forEach(key => {
                        const field = form.querySelector(`[name="${key}"]`);
                        if (field && field.type !== 'checkbox') {
                            field.value = data[key];
                        }
                    });
                }
            } catch (error) {
                console.error('Error loading saved form data:', error);
            }
        };

        // Save data on input
        const saveData = () => {
            try {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            } catch (error) {
                console.error('Error saving form data:', error);
            }
        };

        // Clear saved data on successful submission
        const clearSavedData = () => {
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch (error) {
                console.error('Error clearing saved form data:', error);
            }
        };

        // Set up auto-save
        form.addEventListener('input', window.EcomedUtils?.debounce(saveData, 1000) || saveData);
        
        // Clear on successful form submission
        form.addEventListener('submit', (e) => {
            if (formState.isValid) {
                setTimeout(clearSavedData, 3000); // Clear after successful submission
            }
        });

        // Load saved data on page load
        loadSavedData();
    };

    // Initialize form functionality
    const init = () => {
        if (!form) {
            console.warn('Contact form not found');
            return;
        }

        try {
            // Set up event listeners
            form.addEventListener('submit', handleFormSubmit);
            
            // Initialize features
            setupRealTimeValidation();
            setupAccessibility();
            setupAutoSave();
            
            // Initial form state
            updateFormValidity();
            
            console.log('Form functionality initialized successfully');
            
        } catch (error) {
            console.error('Error initializing form:', error);
        }
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export form utilities for external use
    window.EcomedForm = {
        validateForm,
        showFormMessage,
        formState
    };

})();