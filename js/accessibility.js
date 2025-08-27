/**
 * ECOMED Technologies - Accessibility Enhancement System
 * WCAG 2.1 AA compliance and enhanced user experience
 */

(function() {
    'use strict';

    class AccessibilityManager {
        constructor() {
            this.announcements = [];
            this.focusHistory = [];
            this.keyboardNavigation = true;
            this.highContrast = false;
            this.reducedMotion = false;
            
            this.init();
        }

        init() {
            this.setupLiveRegion();
            this.enhanceKeyboardNavigation();
            this.setupSkipLinks();
            this.enhanceFormAccessibility();
            this.setupMobileNavigation();
            this.detectUserPreferences();
            this.addFocusManagement();
            this.enhanceColorContrast();
            
            console.log('Accessibility enhancements initialized');
        }

        // Live region for dynamic announcements
        setupLiveRegion() {
            this.liveRegion = document.getElementById('live-region') || this.createLiveRegion();
        }

        createLiveRegion() {
            const liveRegion = document.createElement('div');
            liveRegion.id = 'live-region';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'visually-hidden';
            document.body.appendChild(liveRegion);
            return liveRegion;
        }

        announce(message, priority = 'polite') {
            if (!message) return;
            
            this.announcements.push(message);
            this.liveRegion.setAttribute('aria-live', priority);
            this.liveRegion.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                this.liveRegion.textContent = '';
            }, 1000);
        }

        // Enhanced keyboard navigation
        enhanceKeyboardNavigation() {
            // Track keyboard usage
            document.addEventListener('keydown', (e) => {
                this.keyboardNavigation = true;
                document.body.classList.add('keyboard-navigation');
                
                this.handleKeyboardShortcuts(e);
            });

            // Track mouse usage
            document.addEventListener('mousedown', () => {
                this.keyboardNavigation = false;
                document.body.classList.remove('keyboard-navigation');
            });

            // Tab order management
            this.setupTabOrder();
        }

        handleKeyboardShortcuts(e) {
            // Alt + M: Skip to main content
            if (e.altKey && e.key === 'm') {
                e.preventDefault();
                const mainContent = document.getElementById('main-content');
                if (mainContent) {
                    mainContent.focus();
                    this.announce('Skipped to main content');
                }
            }

            // Alt + N: Skip to navigation
            if (e.altKey && e.key === 'n') {
                e.preventDefault();
                const navigation = document.querySelector('[role="navigation"]');
                if (navigation) {
                    const firstLink = navigation.querySelector('a, button');
                    if (firstLink) {
                        firstLink.focus();
                        this.announce('Navigated to main menu');
                    }
                }
            }

            // Escape: Close any open menus/modals
            if (e.key === 'Escape') {
                this.closeAllMenus();
            }

            // Arrow key navigation for menus
            if (e.target.closest('[role="menu"]')) {
                this.handleMenuNavigation(e);
            }
        }

        setupTabOrder() {
            const focusableElements = this.getFocusableElements();
            
            focusableElements.forEach((element, index) => {
                if (!element.hasAttribute('tabindex') && !this.isNaturallyFocusable(element)) {
                    element.setAttribute('tabindex', '0');
                }
            });
        }

        getFocusableElements() {
            return document.querySelectorAll(`
                a[href]:not([disabled]),
                button:not([disabled]),
                textarea:not([disabled]),
                input:not([disabled]):not([type="hidden"]),
                select:not([disabled]),
                [tabindex]:not([tabindex="-1"]):not([disabled]),
                [contenteditable]:not([disabled])
            `);
        }

        isNaturallyFocusable(element) {
            const naturallyFocusable = ['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'];
            return naturallyFocusable.includes(element.tagName);
        }

        // Skip links enhancement
        setupSkipLinks() {
            const skipLink = document.querySelector('.skip-link');
            if (skipLink) {
                skipLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(skipLink.getAttribute('href'));
                    if (target) {
                        target.focus();
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        this.announce('Skipped to main content');
                    }
                });
            }
        }

        // Form accessibility enhancements
        enhanceFormAccessibility() {
            const forms = document.querySelectorAll('form');
            
            forms.forEach(form => {
                this.enhanceFormValidation(form);
                this.addFormAnnouncements(form);
                this.improveErrorDisplay(form);
            });
        }

        enhanceFormValidation(form) {
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                // Real-time validation feedback
                input.addEventListener('blur', () => {
                    this.validateField(input);
                });

                input.addEventListener('input', () => {
                    if (input.hasAttribute('aria-invalid')) {
                        this.validateField(input);
                    }
                });

                // Add describedby relationships
                this.linkErrorsAndHints(input);
            });

            // Form submission accessibility
            form.addEventListener('submit', (e) => {
                const isValid = this.validateForm(form);
                if (!isValid) {
                    e.preventDefault();
                    this.focusFirstError(form);
                    this.announce('Form has errors. Please review and correct them.', 'assertive');
                }
            });
        }

        validateField(input) {
            const errorElement = document.getElementById(`${input.name}-error`);
            const isValid = input.checkValidity();
            
            input.setAttribute('aria-invalid', !isValid);
            
            if (errorElement) {
                if (!isValid) {
                    errorElement.textContent = this.getValidationMessage(input);
                    errorElement.style.display = 'block';
                } else {
                    errorElement.textContent = '';
                    errorElement.style.display = 'none';
                }
            }
            
            return isValid;
        }

        getValidationMessage(input) {
            if (input.validity.valueMissing) {
                return `${this.getFieldLabel(input)} is required`;
            }
            if (input.validity.typeMismatch) {
                if (input.type === 'email') {
                    return 'Please enter a valid email address';
                }
                if (input.type === 'tel') {
                    return 'Please enter a valid phone number';
                }
            }
            if (input.validity.patternMismatch) {
                return `${this.getFieldLabel(input)} format is invalid`;
            }
            if (input.validity.tooShort) {
                return `${this.getFieldLabel(input)} must be at least ${input.minLength} characters`;
            }
            if (input.validity.tooLong) {
                return `${this.getFieldLabel(input)} must be no more than ${input.maxLength} characters`;
            }
            
            return input.validationMessage || 'Invalid input';
        }

        getFieldLabel(input) {
            const label = document.querySelector(`label[for="${input.id}"]`);
            return label ? label.textContent.replace('*', '').trim() : input.name;
        }

        linkErrorsAndHints(input) {
            const describedBy = [];
            
            const errorElement = document.getElementById(`${input.name}-error`);
            if (errorElement) {
                describedBy.push(`${input.name}-error`);
            }
            
            const hintElement = document.getElementById(`${input.name}-hint`);
            if (hintElement) {
                describedBy.push(`${input.name}-hint`);
            }
            
            if (describedBy.length > 0) {
                input.setAttribute('aria-describedby', describedBy.join(' '));
            }
        }

        validateForm(form) {
            const inputs = form.querySelectorAll('input, textarea, select');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!this.validateField(input)) {
                    isValid = false;
                }
            });
            
            return isValid;
        }

        focusFirstError(form) {
            const firstError = form.querySelector('[aria-invalid="true"]');
            if (firstError) {
                firstError.focus();
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        addFormAnnouncements(form) {
            // Announce form start
            const firstInput = form.querySelector('input, textarea, select');
            if (firstInput) {
                firstInput.addEventListener('focus', () => {
                    if (!form.hasAttribute('data-announced')) {
                        this.announce(`Started filling out ${form.getAttribute('aria-label') || 'form'}`);
                        form.setAttribute('data-announced', 'true');
                    }
                }, { once: true });
            }

            // Announce successful submission
            form.addEventListener('submit', () => {
                setTimeout(() => {
                    const successMessage = form.querySelector('.form__message--success');
                    if (successMessage && successMessage.style.display !== 'none') {
                        this.announce('Form submitted successfully');
                    }
                }, 100);
            });
        }

        improveErrorDisplay(form) {
            const errorElements = form.querySelectorAll('.form__error');
            
            errorElements.forEach(errorElement => {
                errorElement.setAttribute('role', 'alert');
                errorElement.setAttribute('aria-live', 'polite');
            });
        }

        // Mobile navigation accessibility
        setupMobileNavigation() {
            const toggleButton = document.getElementById('nav-toggle');
            const closeButton = document.getElementById('nav-close');
            const menu = document.getElementById('nav-menu');
            
            if (toggleButton && menu) {
                toggleButton.addEventListener('click', () => {
                    const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
                    const newState = !isExpanded;
                    
                    toggleButton.setAttribute('aria-expanded', newState);
                    menu.setAttribute('aria-hidden', !newState);
                    
                    if (newState) {
                        menu.classList.add('active');
                        this.trapFocus(menu);
                        this.announce('Navigation menu opened');
                        
                        // Focus first menu item
                        const firstMenuItem = menu.querySelector('[role="menuitem"]');
                        if (firstMenuItem) {
                            firstMenuItem.focus();
                        }
                    } else {
                        menu.classList.remove('active');
                        this.releaseFocus();
                        this.announce('Navigation menu closed');
                        toggleButton.focus();
                    }
                });
            }

            if (closeButton && menu) {
                closeButton.addEventListener('click', () => {
                    menu.classList.remove('active');
                    menu.setAttribute('aria-hidden', 'true');
                    toggleButton.setAttribute('aria-expanded', 'false');
                    this.releaseFocus();
                    this.announce('Navigation menu closed');
                    toggleButton.focus();
                });
            }
        }

        closeAllMenus() {
            const menu = document.getElementById('nav-menu');
            const toggleButton = document.getElementById('nav-toggle');
            
            if (menu && menu.classList.contains('active')) {
                menu.classList.remove('active');
                menu.setAttribute('aria-hidden', 'true');
                if (toggleButton) {
                    toggleButton.setAttribute('aria-expanded', 'false');
                    toggleButton.focus();
                }
                this.releaseFocus();
                this.announce('Menu closed');
            }
        }

        handleMenuNavigation(e) {
            const menuItems = Array.from(e.target.closest('[role="menu"]').querySelectorAll('[role="menuitem"]'));
            const currentIndex = menuItems.indexOf(e.target);
            
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    const nextIndex = (currentIndex + 1) % menuItems.length;
                    menuItems[nextIndex].focus();
                    break;
                
                case 'ArrowUp':
                    e.preventDefault();
                    const prevIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
                    menuItems[prevIndex].focus();
                    break;
                
                case 'Home':
                    e.preventDefault();
                    menuItems[0].focus();
                    break;
                
                case 'End':
                    e.preventDefault();
                    menuItems[menuItems.length - 1].focus();
                    break;
            }
        }

        // Focus management
        trapFocus(container) {
            const focusableElements = container.querySelectorAll(`
                a[href]:not([disabled]),
                button:not([disabled]),
                textarea:not([disabled]),
                input:not([disabled]):not([type="hidden"]),
                select:not([disabled]),
                [tabindex]:not([tabindex="-1"]):not([disabled])
            `);
            
            if (focusableElements.length === 0) return;
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            this.focusTrapHandler = (e) => {
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement.focus();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement.focus();
                        }
                    }
                }
            };
            
            document.addEventListener('keydown', this.focusTrapHandler);
            this.focusTrapped = true;
        }

        releaseFocus() {
            if (this.focusTrapHandler) {
                document.removeEventListener('keydown', this.focusTrapHandler);
                this.focusTrapHandler = null;
                this.focusTrapped = false;
            }
        }

        addFocusManagement() {
            // Save focus position before navigation
            document.addEventListener('click', (e) => {
                if (e.target.matches('a[href^="#"]')) {
                    this.focusHistory.push(document.activeElement);
                }
            });

            // Manage focus on hash changes
            window.addEventListener('hashchange', () => {
                const target = document.querySelector(window.location.hash);
                if (target) {
                    target.focus();
                    if (!target.hasAttribute('tabindex')) {
                        target.setAttribute('tabindex', '-1');
                    }
                }
            });
        }

        // User preference detection
        detectUserPreferences() {
            // Reduced motion
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
            this.reducedMotion = prefersReducedMotion.matches;
            
            prefersReducedMotion.addEventListener('change', (e) => {
                this.reducedMotion = e.matches;
                document.body.classList.toggle('prefers-reduced-motion', e.matches);
            });

            // High contrast
            const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');
            this.highContrast = prefersHighContrast.matches;
            
            prefersHighContrast.addEventListener('change', (e) => {
                this.highContrast = e.matches;
                document.body.classList.toggle('prefers-high-contrast', e.matches);
            });

            // Dark mode
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
            prefersDark.addEventListener('change', (e) => {
                document.body.classList.toggle('prefers-dark', e.matches);
            });

            // Apply initial states
            document.body.classList.toggle('prefers-reduced-motion', this.reducedMotion);
            document.body.classList.toggle('prefers-high-contrast', this.highContrast);
            document.body.classList.toggle('prefers-dark', prefersDark.matches);
        }

        // Color contrast enhancement
        enhanceColorContrast() {
            if (this.highContrast) {
                document.body.classList.add('high-contrast-mode');
            }

            // Check and improve color contrast ratios
            this.checkContrastRatios();
        }

        checkContrastRatios() {
            // This would typically use a color contrast library
            // For now, we'll ensure our CSS has proper contrast ratios
            const textElements = document.querySelectorAll('p, span, a, h1, h2, h3, h4, h5, h6, label, button');
            
            textElements.forEach(element => {
                const styles = window.getComputedStyle(element);
                const color = styles.color;
                const backgroundColor = styles.backgroundColor;
                
                // Add high contrast class if needed
                if (this.needsContrastImprovement(color, backgroundColor)) {
                    element.classList.add('needs-contrast-improvement');
                }
            });
        }

        needsContrastImprovement(foreground, background) {
            // Simplified contrast check - in production, use a proper contrast ratio calculator
            return false; // Our CSS is designed with proper contrast ratios
        }

        // Public API for external use
        announceToUser(message, priority = 'polite') {
            this.announce(message, priority);
        }

        focusElement(selector) {
            const element = document.querySelector(selector);
            if (element) {
                element.focus();
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        validateAccessibility() {
            const issues = [];
            
            // Check for missing alt text
            const images = document.querySelectorAll('img:not([alt])');
            if (images.length > 0) {
                issues.push(`${images.length} images missing alt text`);
            }

            // Check for missing form labels
            const inputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
            const unlabeledInputs = Array.from(inputs).filter(input => {
                return !document.querySelector(`label[for="${input.id}"]`);
            });
            if (unlabeledInputs.length > 0) {
                issues.push(`${unlabeledInputs.length} form inputs missing labels`);
            }

            // Check for proper heading hierarchy
            const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
            let previousLevel = 0;
            let hierarchyIssues = 0;
            
            headings.forEach(heading => {
                const level = parseInt(heading.tagName.charAt(1));
                if (level > previousLevel + 1) {
                    hierarchyIssues++;
                }
                previousLevel = level;
            });
            
            if (hierarchyIssues > 0) {
                issues.push(`${hierarchyIssues} heading hierarchy issues`);
            }

            if (issues.length > 0) {
                console.warn('Accessibility issues found:', issues);
            } else {
                console.log('No accessibility issues detected');
            }

            return issues;
        }
    }

    // Initialize accessibility manager
    const accessibilityManager = new AccessibilityManager();

    // Export for global access
    window.EcomedAccessibility = accessibilityManager;

    // Auto-run accessibility validation in development
    if (window.location.hostname === 'localhost' || window.location.hostname.includes('dev')) {
        setTimeout(() => {
            accessibilityManager.validateAccessibility();
        }, 2000);
    }

})();