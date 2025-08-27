/**
 * ECOMED Technologies - Animations JavaScript
 * Scroll-triggered animations and interactive effects
 */

(function() {
    'use strict';

    // Animation configurations
    const ANIMATION_CONFIG = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
        fadeInDuration: 600,
        staggerDelay: 100
    };

    // Animation classes
    const ANIMATION_CLASSES = {
        fadeIn: 'animate-fadeInUp',
        fadeInLeft: 'animate-fadeInLeft',
        fadeInRight: 'animate-fadeInRight',
        visible: 'is-visible',
        animated: 'is-animated'
    };

    // Counter animation for statistics
    const animateCounter = (element, target, duration = 2000) => {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            // Format the number based on its value
            let displayValue;
            if (target >= 1000) {
                displayValue = Math.floor(current / 1000) + 'K+';
            } else if (target === 100) {
                displayValue = Math.floor(current) + '%';
            } else {
                displayValue = Math.floor(current) + '+';
            }
            
            element.textContent = displayValue;
        }, 16);
    };

    // Parallax effect for hero section
    const initParallax = () => {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const parallaxElements = hero.querySelectorAll('.hero__image, .hero__text');
        
        const handleParallax = () => {
            if (window.innerWidth <= 768) return; // Disable on mobile for performance
            
            const scrolled = window.pageYOffset;
            const heroHeight = hero.offsetHeight;
            const scrollRatio = scrolled / heroHeight;
            
            parallaxElements.forEach((element, index) => {
                const speed = (index + 1) * 0.5;
                const translateY = scrollRatio * 50 * speed;
                element.style.transform = `translateY(${translateY}px)`;
            });
        };

        // Use throttled scroll handler
        if (window.EcomedUtils) {
            window.addEventListener('scroll', window.EcomedUtils.throttle(handleParallax, 16));
        }
    };

    // Staggered animations for service cards
    const animateServiceCards = (entries, observer) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add(ANIMATION_CLASSES.fadeIn);
                    entry.target.classList.add(ANIMATION_CLASSES.visible);
                }, index * ANIMATION_CONFIG.staggerDelay);
                
                observer.unobserve(entry.target);
            }
        });
    };

    // Animate elements with different directions
    const animateElements = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const animationType = element.dataset.animation || 'fadeIn';
                
                element.classList.add(ANIMATION_CLASSES[animationType]);
                element.classList.add(ANIMATION_CLASSES.visible);
                
                // Trigger counter animation for stats
                if (element.classList.contains('stat__number')) {
                    const targetText = element.textContent.replace(/[^0-9]/g, '');
                    const target = parseInt(targetText, 10);
                    if (!isNaN(target)) {
                        animateCounter(element, target);
                    }
                }
                
                observer.unobserve(element);
            }
        });
    };

    // Progressive image loading with fade-in effect
    const setupImageLoading = () => {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        images.forEach(img => {
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease-in-out';
            
            const handleImageLoad = () => {
                img.style.opacity = '1';
                img.removeEventListener('load', handleImageLoad);
            };
            
            if (img.complete) {
                handleImageLoad();
            } else {
                img.addEventListener('load', handleImageLoad);
            }
        });
    };

    // Smooth reveal animations for form elements
    const animateFormElements = () => {
        const formGroups = document.querySelectorAll('.form__group');
        
        formGroups.forEach((group, index) => {
            group.style.opacity = '0';
            group.style.transform = 'translateY(20px)';
            group.style.transition = `opacity 0.4s ease-out ${index * 0.1}s, transform 0.4s ease-out ${index * 0.1}s`;
        });
        
        const form = document.querySelector('.form');
        if (form) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        formGroups.forEach((group, index) => {
                            setTimeout(() => {
                                group.style.opacity = '1';
                                group.style.transform = 'translateY(0)';
                            }, index * 100);
                        });
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            
            observer.observe(form);
        }
    };

    // Button hover effects with ripple animation
    const setupButtonAnimations = () => {
        const buttons = document.querySelectorAll('.btn');
        
        buttons.forEach(button => {
            button.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
            });
            
            button.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
            
            // Ripple effect on click
            button.addEventListener('click', function(e) {
                const ripple = document.createElement('span');
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;
                
                this.style.position = 'relative';
                this.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
        
        // Add ripple animation CSS
        if (!document.querySelector('#ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    };

    // Text typing animation for hero title
    const setupTypingAnimation = () => {
        const gradientText = document.querySelector('.gradient-text');
        if (!gradientText) return;
        
        const text = gradientText.textContent;
        gradientText.textContent = '';
        gradientText.style.borderRight = '2px solid currentColor';
        
        let index = 0;
        const typeText = () => {
            if (index < text.length) {
                gradientText.textContent += text.charAt(index);
                index++;
                setTimeout(typeText, 100);
            } else {
                // Remove cursor after typing is complete
                setTimeout(() => {
                    gradientText.style.borderRight = 'none';
                }, 1000);
            }
        };
        
        // Start typing animation after a delay
        setTimeout(typeText, 1000);
    };

    // Floating animation for images
    const setupFloatingAnimation = () => {
        const floatingImages = document.querySelectorAll('.hero__img, .why-us__img');
        
        floatingImages.forEach(img => {
            img.style.animation = 'float 6s ease-in-out infinite';
        });
        
        // Add floating animation CSS
        if (!document.querySelector('#floating-styles')) {
            const style = document.createElement('style');
            style.id = 'floating-styles';
            style.textContent = `
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-20px);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    };

    // Medical Technology Animations
    const setupMedicalAnimations = () => {
        // Add heartbeat animation to medical icons
        const medicalIcons = document.querySelectorAll('.service-card__icon, .feature-icon, .contact-item__icon');
        medicalIcons.forEach((icon, index) => {
            setTimeout(() => {
                icon.classList.add('heartbeat-animation');
            }, index * 200);
        });
        
        // Add pulse animation to statistics
        const stats = document.querySelectorAll('.stat__number');
        stats.forEach(stat => {
            stat.classList.add('medical-tech-highlight');
        });
        
        // Create EKG line animation for hero section
        const hero = document.querySelector('.hero');
        if (hero) {
            const ekgLine = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            ekgLine.innerHTML = `
                <path d="M0,50 Q25,10 50,50 T100,50 T150,50 T200,50 T250,50 T300,50" 
                      stroke="rgba(255,255,255,0.3)" 
                      stroke-width="2" 
                      fill="none" 
                      class="ekg-animation"/>
            `;
            ekgLine.style.cssText = `
                position: absolute;
                top: 20%;
                left: 0;
                width: 100%;
                height: 100px;
                z-index: 1;
                pointer-events: none;
            `;
            hero.appendChild(ekgLine);
        }
    };
    
    // Data flow animation removed per user request - no automatic icon animations

    // Initialize all animations
    const initAnimations = () => {
        try {
            // Create intersection observers
            const serviceCardsObserver = new IntersectionObserver(
                animateServiceCards,
                {
                    ...ANIMATION_CONFIG,
                    threshold: 0.2
                }
            );
            
            const elementsObserver = new IntersectionObserver(
                animateElements,
                ANIMATION_CONFIG
            );
            
            // Observe service cards
            const serviceCards = document.querySelectorAll('.service-card');
            serviceCards.forEach(card => {
                serviceCardsObserver.observe(card);
            });
            
            // Observe other animated elements
            const animatedElements = document.querySelectorAll(`
                .feature-card,
                .reason-item,
                .contact-item,
                .stat,
                .section__header
            `);
            
            animatedElements.forEach(element => {
                elementsObserver.observe(element);
            });
            
            // Initialize other animations
            initParallax();
            setupImageLoading();
            animateFormElements();
            setupButtonAnimations();
            setupFloatingAnimation();
            setupMedicalAnimations();
            // animateDataFlow() removed - no data flow animations per user request
            
            // Setup typing animation with delay
            setTimeout(setupTypingAnimation, 500);
            
            console.log('Animations initialized successfully');
            
        } catch (error) {
            console.error('Error initializing animations:', error);
        }
    };

    // Performance-aware initialization
    const init = () => {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            // Disable complex animations for users who prefer reduced motion
            console.log('Reduced motion preferred - disabling complex animations');
            return;
        }
        
        // Check if Intersection Observer is supported
        if (!('IntersectionObserver' in window)) {
            console.log('IntersectionObserver not supported - falling back to immediate animations');
            
            // Fallback: immediately show all animated elements
            const animatedElements = document.querySelectorAll(`
                .service-card,
                .feature-card,
                .reason-item,
                .contact-item
            `);
            
            animatedElements.forEach(element => {
                element.classList.add(ANIMATION_CLASSES.visible);
            });
            
            return;
        }
        
        initAnimations();
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Re-initialize on window resize for responsive animations
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Re-initialize parallax and other size-dependent animations
            initParallax();
        }, 250);
    });

})();