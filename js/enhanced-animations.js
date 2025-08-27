/**
 * ECOMED Technologies - Enhanced Classic Animations
 * Professional typing and counting animations with cross-browser support
 */

(function() {
    'use strict';

    // ===========================
    // TYPING ANIMATION - LETTER BY LETTER
    // ===========================
    
    class TypingAnimation {
        constructor(element, text, options = {}) {
            this.element = element;
            this.text = text;
            this.options = {
                speed: 100,
                delay: 0,
                cursor: true,
                cursorChar: '|',
                onComplete: null,
                ...options
            };
            this.currentIndex = 0;
            this.isTyping = false;
        }

        start() {
            if (this.isTyping) return;
            this.isTyping = true;
            
            // Clear the element
            this.element.textContent = '';
            
            // Add cursor if enabled
            if (this.options.cursor) {
                this.element.classList.add('typing-cursor');
            }
            
            // Start typing after delay
            setTimeout(() => {
                this.typeNextCharacter();
            }, this.options.delay);
        }

        typeNextCharacter() {
            if (this.currentIndex < this.text.length) {
                // Add next character
                this.element.textContent = this.text.substring(0, this.currentIndex + 1);
                this.currentIndex++;
                
                // Schedule next character
                setTimeout(() => {
                    this.typeNextCharacter();
                }, this.options.speed);
            } else {
                // Typing complete
                this.isTyping = false;
                
                // Remove cursor after completion
                if (this.options.cursor) {
                    setTimeout(() => {
                        this.element.classList.remove('typing-cursor');
                        this.element.classList.add('typing-complete');
                    }, 1000);
                }
                
                // Call completion callback
                if (this.options.onComplete) {
                    this.options.onComplete();
                }
            }
        }

        reset() {
            this.currentIndex = 0;
            this.isTyping = false;
            this.element.textContent = '';
            this.element.classList.remove('typing-cursor', 'typing-complete');
        }
    }

    // ===========================
    // COUNTING ANIMATION - SMOOTH NUMBERS
    // ===========================
    
    class CountingAnimation {
        constructor(element, targetValue, options = {}) {
            this.element = element;
            this.targetValue = parseInt(targetValue) || 0;
            this.options = {
                duration: 2000,
                delay: 0,
                suffix: '',
                prefix: '',
                decimals: 0,
                separator: '',
                easing: 'easeOutQuart',
                onUpdate: null,
                onComplete: null,
                ...options
            };
            this.currentValue = 0;
            this.isAnimating = false;
        }

        start() {
            if (this.isAnimating) return;
            this.isAnimating = true;
            
            setTimeout(() => {
                this.animate();
            }, this.options.delay);
        }

        animate() {
            const startTime = Date.now();
            const startValue = this.currentValue;
            const changeValue = this.targetValue - startValue;
            
            const updateValue = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / this.options.duration, 1);
                
                // Apply easing
                const easedProgress = this.applyEasing(progress, this.options.easing);
                
                // Calculate current value
                this.currentValue = startValue + (changeValue * easedProgress);
                
                // Format and display value
                const formattedValue = this.formatValue(this.currentValue);
                this.element.textContent = this.options.prefix + formattedValue + this.options.suffix;
                
                // Call update callback
                if (this.options.onUpdate) {
                    this.options.onUpdate(this.currentValue);
                }
                
                // Continue animation or complete
                if (progress < 1) {
                    requestAnimationFrame(updateValue);
                } else {
                    this.isAnimating = false;
                    this.currentValue = this.targetValue;
                    
                    // Ensure final value is exact
                    const finalValue = this.formatValue(this.targetValue);
                    this.element.textContent = this.options.prefix + finalValue + this.options.suffix;
                    
                    // Call completion callback
                    if (this.options.onComplete) {
                        this.options.onComplete();
                    }
                }
            };
            
            requestAnimationFrame(updateValue);
        }

        formatValue(value) {
            let formatted = value.toFixed(this.options.decimals);
            
            if (this.options.separator && value >= 1000) {
                formatted = formatted.replace(/\B(?=(\d{3})+(?!\d))/g, this.options.separator);
            }
            
            return formatted;
        }

        applyEasing(t, easing) {
            switch (easing) {
                case 'linear':
                    return t;
                case 'easeInQuad':
                    return t * t;
                case 'easeOutQuad':
                    return t * (2 - t);
                case 'easeInOutQuad':
                    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
                case 'easeInCubic':
                    return t * t * t;
                case 'easeOutCubic':
                    return --t * t * t + 1;
                case 'easeInOutCubic':
                    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
                case 'easeInQuart':
                    return t * t * t * t;
                case 'easeOutQuart':
                    return 1 - --t * t * t * t;
                case 'easeInOutQuart':
                    return t < 0.5 ? 8 * t * t * t * t : 1 - 8 * --t * t * t * t;
                default:
                    return t;
            }
        }

        reset() {
            this.currentValue = 0;
            this.isAnimating = false;
            this.element.textContent = this.options.prefix + '0' + this.options.suffix;
        }
    }

    // ===========================
    // INTERSECTION OBSERVER FOR TRIGGER
    // ===========================
    
    class AnimationTrigger {
        constructor() {
            this.animations = new Map();
            this.observer = null;
            this.init();
        }

        init() {
            // Create intersection observer if supported
            if ('IntersectionObserver' in window) {
                this.observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            this.triggerAnimation(entry.target);
                        }
                    });
                }, {
                    threshold: 0.1,
                    rootMargin: '50px'
                });
            }
        }

        registerAnimation(element, animation) {
            this.animations.set(element, animation);
            
            if (this.observer) {
                this.observer.observe(element);
            } else {
                // Fallback for browsers without IntersectionObserver
                this.setupScrollFallback(element);
            }
        }

        triggerAnimation(element) {
            const animation = this.animations.get(element);
            if (animation && !animation.isAnimating && !animation.isTyping) {
                animation.start();
                
                // Unobserve after triggering once
                if (this.observer) {
                    this.observer.unobserve(element);
                }
            }
        }

        setupScrollFallback(element) {
            const checkScroll = () => {
                const rect = element.getBoundingClientRect();
                const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
                
                if (isVisible) {
                    this.triggerAnimation(element);
                    window.removeEventListener('scroll', checkScroll);
                }
            };
            
            window.addEventListener('scroll', checkScroll);
            checkScroll(); // Check initial state
        }
    }

    // ===========================
    // INITIALIZATION AND SETUP
    // ===========================
    
    function initializeAnimations() {
        const trigger = new AnimationTrigger();

        // Removed typing animation - too gimmicky for professional medical business

        // Statistics Counting Animations
        const statElements = document.querySelectorAll('.stat__number, [data-count]');
        statElements.forEach(element => {
            const targetValue = element.dataset.count || element.textContent;
            const suffix = element.dataset.suffix || '';
            const prefix = element.dataset.prefix || '';
            const duration = parseInt(element.dataset.duration) || 2500;
            const delay = parseInt(element.dataset.delay) || 200;
            
            // Extract numeric value
            const numericValue = targetValue.replace(/[^\d]/g, '');
            
            const animation = new CountingAnimation(element, numericValue, {
                duration: duration,
                delay: delay,
                suffix: suffix,
                prefix: prefix,
                separator: ',',
                easing: 'easeOutQuart',
                onComplete: () => {
                    element.classList.add('count-completed');
                    // Keep original colors for professional look
                }
            });
            
            trigger.registerAnimation(element, animation);
        });

        // Success Rate and Experience Animations
        const successElements = document.querySelectorAll('[data-success-rate]');
        successElements.forEach(element => {
            const rate = element.dataset.successRate || '98';
            
            const animation = new CountingAnimation(element, rate, {
                duration: 3000,
                delay: 300,
                suffix: '%',
                easing: 'easeOutQuart',
                onUpdate: (value) => {
                    // Keep consistent professional styling
                }
            });
            
            trigger.registerAnimation(element, animation);
        });

        // Revenue Growth Animations
        const revenueElements = document.querySelectorAll('[data-revenue]');
        revenueElements.forEach(element => {
            const revenue = element.dataset.revenue || '600000';
            
            const animation = new CountingAnimation(element, revenue, {
                duration: 4000,
                delay: 500,
                prefix: '₹',
                separator: ',',
                easing: 'easeOutCubic',
                onComplete: () => {
                    // Professional completion without color changes
                }
            });
            
            trigger.registerAnimation(element, animation);
        });

        console.log('Enhanced animations initialized successfully');
    }

    // ===========================
    // CSS ANIMATIONS ENHANCEMENT
    // ===========================
    
    function addAnimationStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Removed typing animations - not appropriate for medical business */
            
            /* Count completion effect */
            .count-completed {
                position: relative;
                animation: countComplete 0.6s ease-out;
            }
            
            @keyframes countComplete {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            /* Medical technology specific styling */
            .medical-tech-text {
                background: linear-gradient(45deg, #1d4ed8, #10b981);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                font-weight: 700;
            }
            
            /* Statistics enhancement */
            .stat__number {
                transition: all 0.3s ease;
                position: relative;
            }
        `;
        
        document.head.appendChild(style);
    }

    // ===========================
    // DOM READY INITIALIZATION
    // ===========================
    
    function init() {
        addAnimationStyles();
        initializeAnimations();
        
        // Professional medical business - no gimmicky auto-additions
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export for global access
    window.EcomedAnimations = {
        TypingAnimation: TypingAnimation,
        CountingAnimation: CountingAnimation,
        AnimationTrigger: AnimationTrigger
    };

})();