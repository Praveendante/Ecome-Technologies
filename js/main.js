/**
 * ECOMED Technologies - Professional JavaScript
 * Clean, efficient, cross-browser compatible functionality
 */

(function() {
    'use strict';

    // Professional initialization
    const init = () => {
        // Navigation functionality
        setupNavigation();
        
        // Header scroll effect
        setupHeaderScroll();
        
        // Form functionality
        setupForms();
        
        // Smooth scrolling
        setupSmoothScrolling();
        
        // Medical technology animations
        setupMedicalAnimations();
        
        console.log('ECOMED Technologies website loaded successfully');
    };

    // Professional navigation setup
    const setupNavigation = () => {
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        const navClose = document.getElementById('nav-close');
        const navLinks = document.querySelectorAll('.nav__link');

        // Mobile menu toggle
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        // Close mobile menu
        if (navClose && navMenu) {
            navClose.addEventListener('click', () => {
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        }

        // Close menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navMenu && navMenu.classList.contains('active') && 
                !navMenu.contains(e.target) && 
                !navToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    };

    // Professional header scroll effect
    const setupHeaderScroll = () => {
        const header = document.getElementById('header');
        if (!header) return;

        let lastScrollY = 0;
        
        const handleScroll = () => {
            const currentScrollY = window.pageYOffset;
            
            if (currentScrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            
            lastScrollY = currentScrollY;
        };

        // Throttle scroll events for performance
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        });
    };

    // Professional smooth scrolling
    const setupSmoothScrolling = () => {
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (!targetElement) return;
                
                e.preventDefault();
                
                const headerHeight = document.getElementById('header')?.offsetHeight || 80;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            });
        });
    };

    // Professional form handling
    const setupForms = () => {
        const form = document.getElementById('contact-form');
        if (!form) return;

        // Basic form validation
        const validateField = (field) => {
            const value = field.value.trim();
            const errorElement = document.getElementById(`${field.name}-error`);
            let isValid = true;
            let errorMessage = '';

            // Required field validation
            if (field.hasAttribute('required') && !value) {
                errorMessage = 'This field is required';
                isValid = false;
            }
            // Email validation
            else if (field.type === 'email' && value && !isValidEmail(value)) {
                errorMessage = 'Please enter a valid email address';
                isValid = false;
            }

            // Update UI
            if (errorElement) {
                errorElement.textContent = errorMessage;
                errorElement.style.display = errorMessage ? 'block' : 'none';
            }
            
            field.classList.toggle('error', !isValid);
            
            return isValid;
        };

        // Email validation helper
        const isValidEmail = (email) => {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        };

        // Validate on blur
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
        });

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let isFormValid = true;
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isFormValid = false;
                }
            });

            if (isFormValid) {
                showFormMessage('Thank you for your message! We will contact you within 24 hours.', 'success');
                form.reset();
                
                // Clear error displays
                const errorElements = form.querySelectorAll('.form__error');
                errorElements.forEach(error => {
                    error.style.display = 'none';
                });
            } else {
                showFormMessage('Please correct the errors above.', 'error');
            }
        });
    };

    // Show form messages
    const showFormMessage = (message, type) => {
        const messageElement = document.getElementById('form-message');
        if (!messageElement) return;

        messageElement.textContent = message;
        messageElement.className = `form__message form__message--${type}`;
        messageElement.style.display = 'block';

        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(() => {
                messageElement.style.display = 'none';
            }, 5000);
        }
    };

    // Error handling
    const handleError = (error) => {
        console.error('ECOMED Website Error:', error);
    };

    // Medical technology animations
    const setupMedicalAnimations = () => {
        // Typing animation completion
        const typingElement = document.querySelector('.typing-animation');
        if (typingElement) {
            setTimeout(() => {
                typingElement.classList.add('completed');
            }, 4000); // After typing animation completes
        }

        // Add medical animations to service cards on scroll
        const observeElements = () => {
            if (!('IntersectionObserver' in window)) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        // Add random medical animation
                        const animations = ['heartbeat-animation', 'medical-tech-highlight'];
                        const randomAnimation = animations[Math.floor(Math.random() * animations.length)];
                        entry.target.classList.add(randomAnimation);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });

            // Observe service cards and feature elements
            const elements = document.querySelectorAll('.service-card__icon, .feature-icon, .stat__number');
            elements.forEach(el => observer.observe(el));
        };

        observeElements();
    };

    // Keyboard accessibility
    const setupKeyboardSupport = () => {
        document.addEventListener('keydown', (e) => {
            // Escape key to close mobile menu
            if (e.key === 'Escape') {
                const navMenu = document.getElementById('nav-menu');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            try {
                init();
                setupKeyboardSupport();
            } catch (error) {
                handleError(error);
            }
        });
    } else {
        try {
            init();
            setupKeyboardSupport();
        } catch (error) {
            handleError(error);
        }
    }

    // Expose utilities for debugging
    window.EcomedUtils = {
        init,
        showFormMessage
    };

})();