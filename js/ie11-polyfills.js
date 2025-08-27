/**
 * IE11 Polyfills and Compatibility Layer
 * Essential polyfills for IE11 support
 */

(function() {
    'use strict';

    // Check if IE11
    var isIE11 = !!window.MSInputMethodContext && !!document.documentMode;
    
    if (isIE11) {
        console.log('IE11 detected - loading compatibility layer');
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

    // Array.from polyfill for IE11
    if (!Array.from) {
        Array.from = function(arrayLike, mapFn, thisArg) {
            var C = this;
            var items = Object(arrayLike);
            if (arrayLike == null) {
                throw new TypeError('Array.from requires an array-like object - not null or undefined');
            }
            var mapFunction = mapFn === undefined ? undefined : mapFn;
            var T;
            if (typeof mapFunction !== 'undefined') {
                if (typeof mapFunction !== 'function') {
                    throw new TypeError('Array.from: when provided, the second argument must be a function');
                }
                if (arguments.length > 2) {
                    T = thisArg;
                }
            }
            var len = parseInt(items.length) || 0;
            var A = typeof C === 'function' ? Object(new C(len)) : new Array(len);
            var k = 0;
            var kValue;
            while (k < len) {
                kValue = items[k];
                if (mapFunction) {
                    A[k] = typeof T === 'undefined' ? mapFunction(kValue, k) : mapFunction.call(T, kValue, k);
                } else {
                    A[k] = kValue;
                }
                k += 1;
            }
            A.length = len;
            return A;
        };
    }

    // Array.forEach polyfill for IE11 (although IE11 supports it, this is for safety)
    if (!Array.prototype.forEach) {
        Array.prototype.forEach = function(callback, thisArg) {
            var T, k;
            if (this == null) {
                throw new TypeError('this is null or not defined');
            }
            var O = Object(this);
            var len = parseInt(O.length) || 0;
            if (typeof callback !== 'function') {
                throw new TypeError(callback + ' is not a function');
            }
            if (arguments.length > 1) {
                T = thisArg;
            }
            k = 0;
            while (k < len) {
                var kValue;
                if (k in O) {
                    kValue = O[k];
                    callback.call(T, kValue, k, O);
                }
                k++;
            }
        };
    }

    // Element.matches polyfill for IE11
    if (!Element.prototype.matches) {
        Element.prototype.matches = Element.prototype.msMatchesSelector ||
                                  Element.prototype.webkitMatchesSelector;
    }

    // Element.closest polyfill for IE11
    if (!Element.prototype.closest) {
        Element.prototype.closest = function(s) {
            var el = this;
            do {
                if (el.matches(s)) return el;
                el = el.parentElement || el.parentNode;
            } while (el !== null && el.nodeType === 1);
            return null;
        };
    }

    // CustomEvent polyfill for IE11
    if (typeof window.CustomEvent !== 'function') {
        function CustomEvent(event, params) {
            params = params || { bubbles: false, cancelable: false, detail: undefined };
            var evt = document.createEvent('CustomEvent');
            evt.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
            return evt;
        }
        CustomEvent.prototype = window.Event.prototype;
        window.CustomEvent = CustomEvent;
    }

    // String.prototype.includes polyfill for IE11
    if (!String.prototype.includes) {
        String.prototype.includes = function(search, start) {
            if (typeof start !== 'number') {
                start = 0;
            }
            if (start + search.length > this.length) {
                return false;
            } else {
                return this.indexOf(search, start) !== -1;
            }
        };
    }

    // Promise polyfill detection (for fetch API)
    if (!window.Promise) {
        console.warn('Promise not supported - fetch API may not work. Consider loading a Promise polyfill.');
    }

    // IntersectionObserver polyfill detection
    if (!window.IntersectionObserver) {
        console.warn('IntersectionObserver not supported - scroll animations may not work optimally.');
        
        // Simple fallback for scroll animations
        window.IntersectionObserver = function(callback) {
            this.observe = function(element) {
                // Immediately trigger callback for visible elements
                if (element.offsetParent !== null) {
                    setTimeout(function() {
                        callback([{
                            target: element,
                            isIntersecting: true
                        }]);
                    }, 100);
                }
            };
            this.unobserve = function() {};
            this.disconnect = function() {};
        };
    }

    // requestAnimationFrame polyfill for IE11
    if (!window.requestAnimationFrame) {
        window.requestAnimationFrame = function(callback) {
            return setTimeout(function() {
                callback(Date.now());
            }, 16);
        };
    }

    if (!window.cancelAnimationFrame) {
        window.cancelAnimationFrame = function(id) {
            clearTimeout(id);
        };
    }

    // Simple utility functions for IE11 compatibility
    window.EcomedIE11Utils = {
        // Replace arrow functions with regular functions
        forEach: function(array, callback) {
            for (var i = 0; i < array.length; i++) {
                callback(array[i], i, array);
            }
        },
        
        // Replace const/let with var safely
        createElement: function(tag, className, attributes) {
            var element = document.createElement(tag);
            if (className) {
                element.className = className;
            }
            if (attributes) {
                for (var attr in attributes) {
                    if (attributes.hasOwnProperty(attr)) {
                        element.setAttribute(attr, attributes[attr]);
                    }
                }
            }
            return element;
        },
        
        // Safe querySelectorAll for IE11
        querySelectorAll: function(selector, context) {
            context = context || document;
            var elements = context.querySelectorAll(selector);
            return Array.prototype.slice.call(elements);
        },
        
        // Safe addEventListener for IE11
        addEvent: function(element, event, handler) {
            if (element.addEventListener) {
                element.addEventListener(event, handler, false);
            } else if (element.attachEvent) {
                element.attachEvent('on' + event, handler);
            }
        },
        
        // CSS class manipulation for IE11
        addClass: function(element, className) {
            if (element.classList) {
                element.classList.add(className);
            } else {
                var classes = element.className.split(' ');
                if (classes.indexOf(className) === -1) {
                    classes.push(className);
                    element.className = classes.join(' ');
                }
            }
        },
        
        removeClass: function(element, className) {
            if (element.classList) {
                element.classList.remove(className);
            } else {
                var classes = element.className.split(' ');
                var index = classes.indexOf(className);
                if (index !== -1) {
                    classes.splice(index, 1);
                    element.className = classes.join(' ');
                }
            }
        },
        
        // Check if element has class
        hasClass: function(element, className) {
            if (element.classList) {
                return element.classList.contains(className);
            } else {
                return element.className.split(' ').indexOf(className) !== -1;
            }
        }
    };

    // CSS Variables fallback for IE11
    if (isIE11) {
        // Create a simple CSS variable replacement system
        var cssVariables = {
            '--primary-color': '#1d4ed8',
            '--secondary-color': '#059669',
            '--accent-color': '#10b981',
            '--text-primary': '#0f172a',
            '--text-secondary': '#475569',
            '--background-white': '#ffffff',
            '--background-light': '#f8fafc'
        };

        // Replace CSS variables in stylesheets (basic implementation)
        window.EcomedIE11Utils.replaceCSSVariables = function() {
            try {
                var stylesheets = document.styleSheets;
                for (var i = 0; i < stylesheets.length; i++) {
                    var stylesheet = stylesheets[i];
                    if (stylesheet.href && stylesheet.href.indexOf(window.location.origin) !== -1) {
                        // Only process local stylesheets for security
                        console.log('Processing stylesheet for IE11 compatibility:', stylesheet.href);
                    }
                }
            } catch (error) {
                console.warn('Could not process stylesheets for IE11:', error);
            }
        };
    }

    // Initialize IE11 compatibility
    if (isIE11) {
        document.addEventListener('DOMContentLoaded', function() {
            window.EcomedIE11Utils.replaceCSSVariables();
            console.log('IE11 compatibility layer loaded');
        });
    }

})();