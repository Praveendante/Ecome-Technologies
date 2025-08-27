/**
 * ECOMED Technologies - Comprehensive Error Handling System
 * Production-grade error handling and recovery for medical applications
 */

(function() {
    'use strict';

    class ErrorHandler {
        constructor() {
            this.errors = [];
            this.maxErrors = 50;
            this.retryAttempts = new Map();
            this.maxRetries = 3;
            this.isOnline = navigator.onLine;
            
            this.init();
        }

        init() {
            this.setupGlobalErrorHandling();
            this.setupNetworkHandling();
            this.setupResourceErrorHandling();
            this.setupFormErrorHandling();
            this.setupRecoveryMechanisms();
            
            console.log('Error handling system initialized');
        }

        // Global JavaScript error handling
        setupGlobalErrorHandling() {
            // Catch all JavaScript errors
            window.addEventListener('error', (event) => {
                this.handleJavaScriptError({
                    message: event.message,
                    filename: event.filename,
                    lineno: event.lineno,
                    colno: event.colno,
                    stack: event.error?.stack,
                    type: 'javascript'
                });
            });

            // Catch unhandled promise rejections
            window.addEventListener('unhandledrejection', (event) => {
                this.handlePromiseRejection({
                    reason: event.reason,
                    promise: event.promise,
                    type: 'promise_rejection'
                });
                
                // Prevent default browser behavior
                event.preventDefault();
            });

            // Catch resource loading errors
            window.addEventListener('error', (event) => {
                if (event.target !== window) {
                    this.handleResourceError({
                        element: event.target.tagName,
                        source: event.target.src || event.target.href,
                        type: 'resource_error'
                    });
                }
            }, true);
        }

        handleJavaScriptError(error) {
            const errorData = {
                ...error,
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent,
                severity: this.classifyErrorSeverity(error)
            };

            this.logError(errorData);
            
            // Show user-friendly message for critical errors
            if (errorData.severity === 'critical') {
                this.showUserErrorMessage('A critical error occurred. Please refresh the page or try again later.');
            }

            // Attempt recovery
            this.attemptErrorRecovery(errorData);
        }

        handlePromiseRejection(rejection) {
            const errorData = {
                message: rejection.reason?.message || 'Promise rejection',
                stack: rejection.reason?.stack,
                type: rejection.type,
                timestamp: new Date().toISOString(),
                severity: 'high'
            };

            this.logError(errorData);

            // Handle specific types of promise rejections
            if (rejection.reason?.name === 'NetworkError') {
                this.handleNetworkError(rejection.reason);
            } else if (rejection.reason?.name === 'SecurityError') {
                this.handleSecurityError(rejection.reason);
            }
        }

        handleResourceError(error) {
            const errorData = {
                ...error,
                timestamp: new Date().toISOString(),
                severity: 'medium'
            };

            this.logError(errorData);

            // Attempt to reload critical resources
            if (this.isCriticalResource(error.source)) {
                this.reloadResource(error.element, error.source);
            }
        }

        // Network connectivity handling
        setupNetworkHandling() {
            window.addEventListener('online', () => {
                this.isOnline = true;
                this.handleNetworkReconnection();
                this.announceNetworkStatus('Connection restored');
            });

            window.addEventListener('offline', () => {
                this.isOnline = false;
                this.handleNetworkDisconnection();
                this.announceNetworkStatus('Connection lost. Working in offline mode.');
            });

            // Monitor network quality
            this.monitorNetworkQuality();
        }

        handleNetworkError(error) {
            if (!this.isOnline) {
                this.showOfflineMessage();
                return;
            }

            // Retry network requests with exponential backoff
            const retryKey = error.stack || error.message;
            const currentRetries = this.retryAttempts.get(retryKey) || 0;

            if (currentRetries < this.maxRetries) {
                this.retryAttempts.set(retryKey, currentRetries + 1);
                
                setTimeout(() => {
                    this.retryFailedRequest(error);
                }, Math.pow(2, currentRetries) * 1000);
            } else {
                this.showUserErrorMessage('Network request failed after multiple attempts. Please check your connection.');
            }
        }

        handleNetworkReconnection() {
            // Retry failed requests
            this.retryPendingRequests();
            
            // Hide offline messages
            this.hideOfflineMessage();
            
            // Validate form data that might have been lost
            this.validateCachedFormData();
        }

        handleNetworkDisconnection() {
            // Cache current form data
            this.cacheCurrentFormData();
            
            // Show offline UI
            this.showOfflineMessage();
            
            // Disable network-dependent features
            this.disableNetworkFeatures();
        }

        // Form-specific error handling
        setupFormErrorHandling() {
            const forms = document.querySelectorAll('form');
            
            forms.forEach(form => {
                form.addEventListener('submit', (e) => {
                    try {
                        this.validateFormBeforeSubmission(form);
                    } catch (error) {
                        e.preventDefault();
                        this.handleFormError(form, error);
                    }
                });

                // Handle form input errors
                const inputs = form.querySelectorAll('input, textarea, select');
                inputs.forEach(input => {
                    input.addEventListener('invalid', (e) => {
                        this.handleInputValidationError(e.target);
                    });
                });
            });
        }

        handleFormError(form, error) {
            const errorData = {
                type: 'form_error',
                form: form.id || 'unknown',
                message: error.message,
                timestamp: new Date().toISOString(),
                severity: 'medium'
            };

            this.logError(errorData);
            
            // Show form-specific error message
            this.showFormErrorMessage(form, 'There was an error processing your form. Please try again.');
            
            // Focus first error field
            const firstErrorField = form.querySelector('[aria-invalid="true"]');
            if (firstErrorField) {
                firstErrorField.focus();
            }
        }

        handleInputValidationError(input) {
            // Enhanced validation error display
            const errorElement = document.getElementById(`${input.name}-error`);
            if (errorElement) {
                errorElement.textContent = this.getEnhancedValidationMessage(input);
                errorElement.style.display = 'block';
            }

            // Announce error to screen readers
            if (window.EcomedAccessibility) {
                window.EcomedAccessibility.announceToUser(
                    `Error in ${input.name}: ${this.getEnhancedValidationMessage(input)}`,
                    'assertive'
                );
            }
        }

        // Recovery mechanisms
        setupRecoveryMechanisms() {
            // Auto-save form data
            this.setupFormAutoSave();
            
            // Session recovery
            this.setupSessionRecovery();
            
            // Component self-healing
            this.setupComponentHealing();
        }

        attemptErrorRecovery(error) {
            switch (error.type) {
                case 'javascript':
                    this.recoverFromJavaScriptError(error);
                    break;
                case 'resource_error':
                    this.recoverFromResourceError(error);
                    break;
                case 'network_error':
                    this.recoverFromNetworkError(error);
                    break;
                default:
                    this.genericErrorRecovery(error);
            }
        }

        recoverFromJavaScriptError(error) {
            // Try to reinitialize failed components
            if (error.message.includes('animation')) {
                this.reinitializeAnimations();
            } else if (error.message.includes('form')) {
                this.reinitializeForms();
            } else if (error.message.includes('navigation')) {
                this.reinitializeNavigation();
            }
        }

        recoverFromResourceError(error) {
            if (error.element === 'IMG') {
                this.loadFallbackImage(error.source);
            } else if (error.element === 'SCRIPT') {
                this.loadFallbackScript(error.source);
            } else if (error.element === 'LINK') {
                this.loadFallbackStyles(error.source);
            }
        }

        // Auto-save and session recovery
        setupFormAutoSave() {
            const forms = document.querySelectorAll('form');
            
            forms.forEach(form => {
                const inputs = form.querySelectorAll('input, textarea, select');
                
                inputs.forEach(input => {
                    if (input.type !== 'password' && input.type !== 'submit') {
                        input.addEventListener('input', () => {
                            this.saveFormData(form);
                        });
                    }
                });
            });
        }

        saveFormData(form) {
            try {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                // Remove sensitive data
                delete data.password;
                delete data.creditCard;
                
                localStorage.setItem(`ecomed_form_${form.id}`, JSON.stringify({
                    data: data,
                    timestamp: Date.now(),
                    url: window.location.href
                }));
            } catch (error) {
                console.warn('Could not save form data:', error);
            }
        }

        restoreFormData(form) {
            try {
                const savedData = localStorage.getItem(`ecomed_form_${form.id}`);
                if (savedData) {
                    const { data, timestamp } = JSON.parse(savedData);
                    
                    // Only restore recent data (within 1 hour)
                    if (Date.now() - timestamp < 3600000) {
                        Object.entries(data).forEach(([name, value]) => {
                            const field = form.querySelector(`[name="${name}"]`);
                            if (field && field.type !== 'checkbox') {
                                field.value = value;
                            } else if (field && field.type === 'checkbox') {
                                field.checked = value === 'on';
                            }
                        });
                        
                        this.announceRestoration('Form data restored from previous session');
                    }
                }
            } catch (error) {
                console.warn('Could not restore form data:', error);
            }
        }

        // User interface for errors
        showUserErrorMessage(message, type = 'error') {
            const existingAlert = document.querySelector('.error-alert');
            if (existingAlert) {
                existingAlert.remove();
            }

            const alert = document.createElement('div');
            alert.className = `error-alert error-alert--${type}`;
            alert.setAttribute('role', 'alert');
            alert.setAttribute('aria-live', 'assertive');
            alert.innerHTML = `
                <div class="error-alert__content">
                    <span class="error-alert__message">${message}</span>
                    <button class="error-alert__close" aria-label="Close error message">×</button>
                </div>
            `;

            // Style the alert
            Object.assign(alert.style, {
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: '10000',
                maxWidth: '400px',
                padding: '1rem',
                backgroundColor: type === 'error' ? '#fef2f2' : '#f0f9ff',
                color: type === 'error' ? '#991b1b' : '#1e40af',
                border: `1px solid ${type === 'error' ? '#fca5a5' : '#93c5fd'}`,
                borderRadius: '0.5rem',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                fontFamily: 'Inter, Arial, sans-serif',
                fontSize: '0.875rem',
                lineHeight: '1.25'
            });

            document.body.appendChild(alert);

            // Auto-dismiss after 5 seconds
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.remove();
                }
            }, 5000);

            // Close button functionality
            const closeBtn = alert.querySelector('.error-alert__close');
            closeBtn.addEventListener('click', () => alert.remove());
        }

        showOfflineMessage() {
            const offlineBar = document.createElement('div');
            offlineBar.id = 'offline-bar';
            offlineBar.className = 'offline-notification';
            offlineBar.setAttribute('role', 'status');
            offlineBar.innerHTML = `
                <span>📶 You're currently offline. Some features may not be available.</span>
                <button onclick="location.reload()" class="offline-retry">Retry</button>
            `;

            Object.assign(offlineBar.style, {
                position: 'fixed',
                top: '0',
                left: '0',
                right: '0',
                zIndex: '10001',
                backgroundColor: '#f59e0b',
                color: '#white',
                padding: '0.75rem',
                textAlign: 'center',
                fontSize: '0.875rem',
                fontWeight: '500'
            });

            document.body.appendChild(offlineBar);
        }

        hideOfflineMessage() {
            const offlineBar = document.getElementById('offline-bar');
            if (offlineBar) {
                offlineBar.remove();
            }
        }

        // Utility methods
        classifyErrorSeverity(error) {
            const criticalKeywords = ['security', 'payment', 'authentication', 'critical'];
            const highKeywords = ['form', 'validation', 'submission', 'api'];
            
            const message = (error.message || '').toLowerCase();
            
            if (criticalKeywords.some(keyword => message.includes(keyword))) {
                return 'critical';
            } else if (highKeywords.some(keyword => message.includes(keyword))) {
                return 'high';
            } else {
                return 'medium';
            }
        }

        isCriticalResource(source) {
            const criticalResources = ['main.css', 'main.js', 'logo.svg', 'favicon'];
            return criticalResources.some(resource => source.includes(resource));
        }

        logError(error) {
            // Add to local error collection
            this.errors.push(error);
            
            // Keep only recent errors
            if (this.errors.length > this.maxErrors) {
                this.errors = this.errors.slice(-this.maxErrors);
            }

            // Log to console in development
            if (window.location.hostname === 'localhost' || window.location.hostname.includes('dev')) {
                console.error('ECOMED Error:', error);
            }

            // Send to error tracking service (implement as needed)
            this.sendErrorToService(error);
        }

        sendErrorToService(error) {
            // Only send in production and if online
            if (this.isOnline && window.location.hostname !== 'localhost') {
                fetch('/api/errors', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(error)
                }).catch(() => {
                    // Silently fail if error tracking is unavailable
                });
            }
        }

        announceRestoration(message) {
            if (window.EcomedAccessibility) {
                window.EcomedAccessibility.announceToUser(message);
            }
        }

        announceNetworkStatus(message) {
            if (window.EcomedAccessibility) {
                window.EcomedAccessibility.announceToUser(message, 'assertive');
            }
        }

        // Public API
        getErrorHistory() {
            return [...this.errors];
        }

        clearErrorHistory() {
            this.errors = [];
        }

        reportCustomError(message, severity = 'medium') {
            this.handleJavaScriptError({
                message: message,
                type: 'custom',
                severity: severity,
                source: 'user_reported'
            });
        }

        isSystemHealthy() {
            const recentErrors = this.errors.filter(error => 
                Date.now() - new Date(error.timestamp).getTime() < 300000 // Last 5 minutes
            );
            
            return recentErrors.length < 5; // Consider unhealthy if more than 5 errors in 5 minutes
        }
    }

    // Initialize error handler
    const errorHandler = new ErrorHandler();

    // Export for global access
    window.EcomedErrorHandler = errorHandler;

    // Restore form data on page load
    window.addEventListener('DOMContentLoaded', () => {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            if (form.id) {
                errorHandler.restoreFormData(form);
            }
        });
    });

})();