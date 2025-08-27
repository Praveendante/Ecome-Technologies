/**
 * Font Loading Optimization
 * Cross-browser font loading with fallbacks
 */

(function() {
    'use strict';

    // Font loading configuration
    var FONT_CONFIG = {
        families: ['Inter:400,500,600,700'],
        timeout: 3000,
        fallbackDelay: 100
    };

    // Add font loading classes to document
    var documentElement = document.documentElement;
    
    // Initial state
    documentElement.classList.add('fonts-loading');

    // Font loading detection using Font Loading API
    var fontLoadingSupported = 'fonts' in document;
    
    if (fontLoadingSupported) {
        // Modern browsers with Font Loading API
        loadFontsModern();
    } else {
        // Legacy browsers fallback
        loadFontsLegacy();
    }

    /**
     * Modern font loading using Font Loading API
     */
    function loadFontsModern() {
        var fontPromises = [
            new FontFace('Inter', 'url(https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.woff2)', {
                weight: '400',
                style: 'normal',
                display: 'swap'
            }).load(),
            new FontFace('Inter', 'url(https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuOyeMZhrib2Bg-4.woff2)', {
                weight: '500',
                style: 'normal',
                display: 'swap'
            }).load(),
            new FontFace('Inter', 'url(https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fMZhrib2Bg-4.woff2)', {
                weight: '600',
                style: 'normal',
                display: 'swap'
            }).load(),
            new FontFace('Inter', 'url(https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuD6fMZhrib2Bg-4.woff2)', {
                weight: '700',
                style: 'normal',
                display: 'swap'
            }).load()
        ];

        Promise.all(fontPromises).then(function(fonts) {
            // Add fonts to document
            fonts.forEach(function(font) {
                document.fonts.add(font);
            });
            
            // Update classes
            documentElement.classList.remove('fonts-loading');
            documentElement.classList.add('fonts-loaded');
            
            console.log('Fonts loaded successfully');
            
        }).catch(function(error) {
            console.warn('Font loading failed:', error);
            handleFontLoadingFailure();
        });

        // Timeout fallback
        setTimeout(function() {
            if (documentElement.classList.contains('fonts-loading')) {
                console.warn('Font loading timeout');
                handleFontLoadingFailure();
            }
        }, FONT_CONFIG.timeout);
    }

    /**
     * Legacy font loading for older browsers
     */
    function loadFontsLegacy() {
        // Create a test element to detect font loading
        var testElement = document.createElement('div');
        testElement.innerHTML = 'abcdefghijklmnopqrstuvwxyz';
        testElement.style.cssText = [
            'position: absolute',
            'visibility: hidden',
            'top: -999px',
            'left: -999px',
            'font-size: 100px',
            'font-family: Arial, sans-serif',
            'white-space: nowrap'
        ].join('; ');

        document.body.appendChild(testElement);
        
        var originalWidth = testElement.offsetWidth;
        
        // Apply web font
        testElement.style.fontFamily = "'Inter', Arial, sans-serif";
        
        // Check for font loading
        var checkInterval = setInterval(function() {
            if (testElement.offsetWidth !== originalWidth) {
                // Font has loaded
                clearInterval(checkInterval);
                document.body.removeChild(testElement);
                
                documentElement.classList.remove('fonts-loading');
                documentElement.classList.add('fonts-loaded');
                
                console.log('Fonts loaded (legacy method)');
            }
        }, 50);

        // Timeout for legacy method
        setTimeout(function() {
            clearInterval(checkInterval);
            if (documentElement.classList.contains('fonts-loading')) {
                document.body.removeChild(testElement);
                handleFontLoadingFailure();
            }
        }, FONT_CONFIG.timeout);
    }

    /**
     * Handle font loading failure
     */
    function handleFontLoadingFailure() {
        documentElement.classList.remove('fonts-loading');
        documentElement.classList.add('fonts-failed');
        
        // Trigger re-layout to apply fallback fonts
        document.body.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
        
        console.log('Using fallback fonts');
    }

    /**
     * Preload fonts for better performance
     */
    function preloadFonts() {
        var fontUrls = [
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.woff2',
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuOyeMZhrib2Bg-4.woff2',
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fMZhrib2Bg-4.woff2',
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuD6fMZhrib2Bg-4.woff2'
        ];

        fontUrls.forEach(function(url) {
            var link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'font';
            link.type = 'font/woff2';
            link.crossOrigin = 'anonymous';
            link.href = url;
            document.head.appendChild(link);
        });
    }

    /**
     * Critical font loading for above-the-fold content
     */
    function loadCriticalFonts() {
        // Load only the fonts needed for above-the-fold content
        var criticalFontUrl = 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.woff2';
        
        if (fontLoadingSupported) {
            var criticalFont = new FontFace('Inter', 'url(' + criticalFontUrl + ')', {
                weight: '400',
                style: 'normal',
                display: 'swap'
            });

            criticalFont.load().then(function(font) {
                document.fonts.add(font);
                console.log('Critical font loaded');
            }).catch(function(error) {
                console.warn('Critical font loading failed:', error);
            });
        }
    }

    /**
     * Initialize font loading based on connection and device capabilities
     */
    function initializeFontLoading() {
        // Check for slow connection
        var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        var isSlowConnection = connection && (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g');
        
        // Check for data saver mode
        var dataSaver = connection && connection.saveData;
        
        // Check for reduced motion preference (often indicates low-power device)
        var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (isSlowConnection || dataSaver) {
            // Load minimal fonts for slow connections
            console.log('Slow connection detected - loading minimal fonts');
            loadCriticalFonts();
            
            // Fallback to system fonts quickly
            setTimeout(function() {
                if (documentElement.classList.contains('fonts-loading')) {
                    handleFontLoadingFailure();
                }
            }, 1000);
        } else {
            // Normal font loading
            preloadFonts();
            
            // Small delay to prevent blocking initial render
            setTimeout(function() {
                if (fontLoadingSupported) {
                    loadFontsModern();
                } else {
                    loadFontsLegacy();
                }
            }, FONT_CONFIG.fallbackDelay);
        }
    }

    // Start font loading process
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeFontLoading);
    } else {
        initializeFontLoading();
    }

    // Export for debugging
    window.EcomedFontLoader = {
        reload: initializeFontLoading,
        status: function() {
            return {
                loading: documentElement.classList.contains('fonts-loading'),
                loaded: documentElement.classList.contains('fonts-loaded'),
                failed: documentElement.classList.contains('fonts-failed')
            };
        }
    };

})();