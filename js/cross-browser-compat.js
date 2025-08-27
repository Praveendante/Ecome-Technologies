/**
 * ECOMED Technologies - Cross-Browser Compatibility
 * Polyfills and fallbacks for IE11+ support
 */

(function() {
    'use strict';

    // ===========================
    // FEATURE DETECTION
    // ===========================
    
    var BrowserSupport = {
        css: {
            grid: window.CSS && CSS.supports && CSS.supports('display', 'grid'),
            flexbox: window.CSS && CSS.supports && CSS.supports('display', 'flex'),
            customProperties: window.CSS && CSS.supports && CSS.supports('color', 'var(--fake-var)'),
            backdropFilter: window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'blur(10px)')
        },
        
        js: {
            es6: (function() {
                try {
                    return (function() {}).constructor('var x = (arg) => arg + 1;')();
                } catch (e) {
                    return false;
                }
            })(),
            promise: typeof Promise !== 'undefined',
            fetch: typeof fetch !== 'undefined',
            intersectionObserver: 'IntersectionObserver' in window,
            classList: 'classList' in document.createElement('div')
        },
        
        browser: {
            isIE11: navigator.userAgent.indexOf('Trident/') > -1,
            isEdgeLegacy: navigator.userAgent.indexOf('Edge/') > -1,
            isSafari: /^((?!chrome|android).)*safari/i.test(navigator.userAgent),
            isFirefox: navigator.userAgent.indexOf('Firefox') > -1,
            isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        }
    };

    // ===========================
    // POLYFILLS FOR IE11
    // ===========================
    
    // classList polyfill for IE9-IE11
    if (!BrowserSupport.js.classList) {
        (function() {
            var regExp = function(name) {
                return new RegExp('(^| )' + name + '( |$)');
            };
            var forEach = function(list, fn, scope) {
                for (var i = 0; i < list.length; i++) {
                    fn.call(scope, list[i]);
                }
            };

            document.createElement('_').classList = undefined;
            Object.defineProperty(Element.prototype, 'classList', {
                get: function() {
                    var self = this;
                    function update(fn) {
                        return function(value) {
                            var classes = self.className.split(/\s+/);
                            var index = classes.indexOf(value);
                            fn(classes, index, value);
                            self.className = classes.join(' ');
                        };
                    }

                    return {
                        add: update(function(classes, index, value) {
                            if (!~index) classes.push(value);
                        }),
                        remove: update(function(classes, index) {
                            if (~index) classes.splice(index, 1);
                        }),
                        toggle: update(function(classes, index, value) {
                            if (~index) classes.splice(index, 1);
                            else classes.push(value);
                        }),
                        contains: function(value) {
                            return !!~self.className.split(/\s+/).indexOf(value);
                        },
                        item: function(i) {
                            return self.className.split(/\s+/)[i] || null;
                        }
                    };
                }
            });
        })();
    }

    // Object.assign polyfill for IE11
    if (typeof Object.assign !== 'function') {
        Object.assign = function(target) {
            if (target == null) {
                throw new TypeError('Cannot convert undefined or null to object');
            }

            var to = Object(target);
            for (var index = 1; index < arguments.length; index++) {
                var nextSource = arguments[index];
                if (nextSource != null) {
                    for (var nextKey in nextSource) {
                        if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
                            to[nextKey] = nextSource[nextKey];
                        }
                    }
                }
            }
            return to;
        };
    }

    // Promise polyfill for IE11
    if (!BrowserSupport.js.promise) {
        window.Promise = window.Promise || function(executor) {
            var self = this;
            self.state = 'pending';
            self.value = undefined;
            self.handlers = [];

            function resolve(result) {
                if (self.state === 'pending') {
                    self.state = 'fulfilled';
                    self.value = result;
                    self.handlers.forEach(handle);
                    self.handlers = null;
                }
            }

            function reject(error) {
                if (self.state === 'pending') {
                    self.state = 'rejected';
                    self.value = error;
                    self.handlers.forEach(handle);
                    self.handlers = null;
                }
            }

            function handle(handler) {
                if (self.state === 'pending') {
                    self.handlers.push(handler);
                } else {
                    if (self.state === 'fulfilled' && typeof handler.onFulfilled === 'function') {
                        handler.onFulfilled(self.value);
                    }
                    if (self.state === 'rejected' && typeof handler.onRejected === 'function') {
                        handler.onRejected(self.value);
                    }
                }
            }

            this.then = function(onFulfilled, onRejected) {
                return new Promise(function(resolve, reject) {
                    handle({
                        onFulfilled: function(result) {
                            try {
                                resolve(onFulfilled ? onFulfilled(result) : result);
                            } catch (ex) {
                                reject(ex);
                            }
                        },
                        onRejected: function(error) {
                            try {
                                resolve(onRejected ? onRejected(error) : error);
                            } catch (ex) {
                                reject(ex);
                            }
                        }
                    });
                });
            };

            executor(resolve, reject);
        };
    }

    // ===========================
    // CSS GRID FALLBACK SYSTEM
    // ===========================
    
    var GridFallback = {
        init: function() {
            if (!BrowserSupport.css.grid) {
                this.addGridFallbacks();
            }
        },

        addGridFallbacks: function() {
            // Add grid fallback class to document
            document.documentElement.classList.add('no-css-grid');
            
            // Convert grid containers to flexbox
            var gridElements = [
                '.about__content',
                '.about__info',
                '.about__features',
                '.hero__content',
                '.hero__stats',
                '.services__grid',
                '.contact__content',
                '.footer__content',
                '.certification-grid',
                '.badge-grid',
                '.value-prop-grid'
            ];

            gridElements.forEach(function(selector) {
                var elements = document.querySelectorAll(selector);
                for (var i = 0; i < elements.length; i++) {
                    elements[i].classList.add('grid-fallback');
                }
            });
        }
    };

    // ===========================
    // FORM ENHANCEMENT
    // ===========================
    
    var FormEnhancement = {
        init: function() {
            this.enhancePlaceholders();
            this.addFormValidation();
            this.addIECheckboxStyling();
        },

        enhancePlaceholders: function() {
            // IE11 and older browsers placeholder support
            var inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
            
            for (var i = 0; i < inputs.length; i++) {
                var input = inputs[i];
                if (!('placeholder' in input)) {
                    this.addPlaceholderFallback(input);
                }
            }
        },

        addPlaceholderFallback: function(input) {
            var placeholder = input.getAttribute('placeholder');
            var defaultColor = input.style.color;
            
            if (input.value === '') {
                input.value = placeholder;
                input.style.color = '#999';
            }
            
            input.addEventListener('focus', function() {
                if (input.value === placeholder) {
                    input.value = '';
                    input.style.color = defaultColor;
                }
            });
            
            input.addEventListener('blur', function() {
                if (input.value === '') {
                    input.value = placeholder;
                    input.style.color = '#999';
                }
            });
        },

        addFormValidation: function() {
            var forms = document.querySelectorAll('form');
            
            for (var i = 0; i < forms.length; i++) {
                forms[i].addEventListener('submit', function(e) {
                    if (!this.checkValidity || !this.checkValidity()) {
                        e.preventDefault();
                        FormEnhancement.showValidationErrors(this);
                    }
                });
            }
        },

        showValidationErrors: function(form) {
            var inputs = form.querySelectorAll('input, textarea, select');
            
            for (var i = 0; i < inputs.length; i++) {
                var input = inputs[i];
                var errorElement = document.getElementById(input.name + '-error');
                
                if (input.validity && !input.validity.valid) {
                    input.classList.add('error');
                    if (errorElement) {
                        errorElement.textContent = this.getValidationMessage(input);
                        errorElement.style.display = 'block';
                    }
                } else {
                    input.classList.remove('error');
                    if (errorElement) {
                        errorElement.style.display = 'none';
                    }
                }
            }
        },

        getValidationMessage: function(input) {
            if (input.validity) {
                if (input.validity.valueMissing) {
                    return 'This field is required.';
                }
                if (input.validity.typeMismatch) {
                    return 'Please enter a valid ' + input.type + '.';
                }
                if (input.validity.patternMismatch) {
                    return 'Please match the requested format.';
                }
            }
            return 'Please enter a valid value.';
        },

        addIECheckboxStyling: function() {
            if (BrowserSupport.browser.isIE11) {
                var checkboxes = document.querySelectorAll('input[type="checkbox"]');
                
                for (var i = 0; i < checkboxes.length; i++) {
                    var checkbox = checkboxes[i];
                    checkbox.addEventListener('change', function() {
                        if (this.checked) {
                            this.style.backgroundColor = '#1d4ed8';
                            this.style.borderColor = '#1d4ed8';
                        } else {
                            this.style.backgroundColor = '#ffffff';
                            this.style.borderColor = '#d1d5db';
                        }
                    });
                }
            }
        }
    };

    // ===========================
    // ANIMATION FALLBACKS
    // ===========================
    
    var AnimationFallback = {
        init: function() {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                this.disableAnimations();
            }
            
            if (BrowserSupport.browser.isIE11) {
                this.addIEAnimationFallbacks();
            }
        },

        disableAnimations: function() {
            document.documentElement.classList.add('reduce-motion');
            
            // Remove animation classes
            var animatedElements = document.querySelectorAll('.medical-tech-highlight, .animate-fadeInUp');
            for (var i = 0; i < animatedElements.length; i++) {
                animatedElements[i].style.animation = 'none';
            }
        },

        addIEAnimationFallbacks: function() {
            // Simplified hover effects for IE11
            var cards = document.querySelectorAll('.feature-card, .service-card');
            
            for (var i = 0; i < cards.length; i++) {
                var card = cards[i];
                
                card.addEventListener('mouseenter', function() {
                    this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                });
                
                card.addEventListener('mouseleave', function() {
                    this.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                });
            }
        }
    };

    // ===========================
    // SCROLL OPTIMIZATION
    // ===========================
    
    var ScrollOptimization = {
        init: function() {
            this.addSmoothScrollPolyfill();
            this.optimizeScrollPerformance();
        },

        addSmoothScrollPolyfill: function() {
            if (!('scrollBehavior' in document.documentElement.style)) {
                // Add smooth scroll polyfill for older browsers
                var links = document.querySelectorAll('a[href^="#"]');
                
                for (var i = 0; i < links.length; i++) {
                    links[i].addEventListener('click', function(e) {
                        e.preventDefault();
                        
                        var target = document.querySelector(this.getAttribute('href'));
                        if (target) {
                            ScrollOptimization.smoothScrollTo(target.offsetTop, 800);
                        }
                    });
                }
            }
        },

        smoothScrollTo: function(to, duration) {
            var start = window.pageYOffset;
            var change = to - start;
            var startDate = +new Date();
            
            var easeInOutQuad = function(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };
            
            var animateScroll = function() {
                var currentDate = +new Date();
                var currentTime = currentDate - startDate;
                window.scrollTo(0, parseInt(easeInOutQuad(currentTime, start, change, duration)));
                if (currentTime < duration) {
                    requestAnimationFrame(animateScroll);
                } else {
                    window.scrollTo(0, to);
                }
            };
            
            animateScroll();
        },

        optimizeScrollPerformance: function() {
            // Debounce scroll events for better performance
            var ticking = false;
            
            function updateScrollElements() {
                // Update any scroll-dependent elements here
                ticking = false;
            }
            
            function requestTick() {
                if (!ticking) {
                    requestAnimationFrame(updateScrollElements);
                    ticking = true;
                }
            }
            
            window.addEventListener('scroll', requestTick);
        }
    };

    // ===========================
    // FONT LOADING OPTIMIZATION
    // ===========================
    
    var FontOptimization = {
        init: function() {
            this.addFontLoadingStrategy();
        },

        addFontLoadingStrategy: function() {
            // Check if Font Loading API is supported
            if ('fonts' in document) {
                document.fonts.ready.then(function() {
                    document.documentElement.classList.add('fonts-loaded');
                });
            } else {
                // Fallback for browsers without Font Loading API
                setTimeout(function() {
                    document.documentElement.classList.add('fonts-loaded');
                }, 3000);
            }
            
            // Add fallback fonts for IE11
            if (BrowserSupport.browser.isIE11) {
                var style = document.createElement('style');
                style.textContent = 
                    'body, input, textarea, select, button { ' +
                    'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif !important; ' +
                    '}';
                document.head.appendChild(style);
            }
        }
    };

    // ===========================
    // ERROR HANDLING
    // ===========================
    
    var ErrorHandler = {
        init: function() {
            this.addGlobalErrorHandling();
        },

        addGlobalErrorHandling: function() {
            window.addEventListener('error', function(e) {
                // Log errors for debugging (only in development)
                if (window.location.hostname === 'localhost' || window.location.hostname.includes('dev')) {
                    console.error('Cross-browser compatibility error:', e.error);
                }
                
                // Graceful degradation
                ErrorHandler.handleCompatibilityError(e.error);
            });
        },

        handleCompatibilityError: function(error) {
            // Remove problematic features and fallback to basic functionality
            if (error && error.message) {
                if (error.message.includes('CSS') || error.message.includes('style')) {
                    document.documentElement.classList.add('css-fallback');
                }
                
                if (error.message.includes('animation') || error.message.includes('transform')) {
                    document.documentElement.classList.add('no-animations');
                }
            }
        }
    };

    // ===========================
    // INITIALIZATION
    // ===========================
    
    function initCompatibility() {
        // Add browser detection classes
        var html = document.documentElement;
        
        if (BrowserSupport.browser.isIE11) {
            html.classList.add('ie11');
        }
        if (BrowserSupport.browser.isEdgeLegacy) {
            html.classList.add('edge-legacy');
        }
        if (BrowserSupport.browser.isSafari) {
            html.classList.add('safari');
        }
        if (BrowserSupport.browser.isFirefox) {
            html.classList.add('firefox');
        }
        if (BrowserSupport.browser.isMobile) {
            html.classList.add('mobile');
        }
        
        // Add feature detection classes
        if (!BrowserSupport.css.grid) {
            html.classList.add('no-css-grid');
        }
        if (!BrowserSupport.css.customProperties) {
            html.classList.add('no-css-variables');
        }
        if (!BrowserSupport.css.backdropFilter) {
            html.classList.add('no-backdrop-filter');
        }
        
        // Initialize all compatibility modules
        GridFallback.init();
        FormEnhancement.init();
        AnimationFallback.init();
        ScrollOptimization.init();
        FontOptimization.init();
        ErrorHandler.init();
        
        // Mark as initialized
        html.classList.add('compat-initialized');
        
        console.log('Cross-browser compatibility initialized for:', {
            browser: BrowserSupport.browser,
            css: BrowserSupport.css,
            js: BrowserSupport.js
        });
    }

    // ===========================
    // DOM READY INITIALIZATION
    // ===========================
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCompatibility);
    } else {
        initCompatibility();
    }

    // Export for global access
    window.EcomedCompat = {
        support: BrowserSupport,
        gridFallback: GridFallback,
        formEnhancement: FormEnhancement,
        animationFallback: AnimationFallback,
        scrollOptimization: ScrollOptimization,
        fontOptimization: FontOptimization
    };

})();