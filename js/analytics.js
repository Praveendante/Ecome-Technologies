/**
 * ECOMED Technologies - Comprehensive Analytics & Performance Monitoring
 * HIPAA-compliant analytics with Core Web Vitals tracking
 */

(function() {
    'use strict';

    // Analytics configuration
    const ANALYTICS_CONFIG = {
        gaTrackingId: 'G-XXXXXXXXXX', // Replace with actual GA4 tracking ID
        gtmId: 'GTM-XXXXXXX', // Replace with actual GTM ID
        enableHeatmaps: true,
        enableUserRecording: false, // Disabled for HIPAA compliance
        enableA11yMonitoring: true,
        enablePerformanceMonitoring: true,
        enableErrorTracking: true,
        sessionTimeout: 30 * 60 * 1000, // 30 minutes
        bounceThreshold: 15000, // 15 seconds
        scrollThreshold: 0.8 // 80% scroll depth
    };

    // Privacy-compliant data collection
    const PRIVACY_CONFIG = {
        anonymizeIP: true,
        respectDNT: true, // Respect Do Not Track
        cookieConsent: false, // Will be set based on user consent
        dataRetention: '26 months', // HIPAA compliant retention
        enablePersonalization: false // Disabled for medical compliance
    };

    // Core Web Vitals tracking
    class WebVitalsTracker {
        constructor() {
            this.vitals = {};
            this.thresholds = {
                LCP: 2500, // Largest Contentful Paint
                FID: 100,  // First Input Delay
                CLS: 0.1,  // Cumulative Layout Shift
                FCP: 1800, // First Contentful Paint
                TTFB: 800  // Time to First Byte
            };
        }

        async init() {
            try {
                // Import web-vitals library dynamically
                if (typeof webVitals === 'undefined') {
                    await this.loadWebVitals();
                }

                this.trackLCP();
                this.trackFID();
                this.trackCLS();
                this.trackFCP();
                this.trackTTFB();
                
            } catch (error) {
                console.error('Web Vitals tracking failed:', error);
            }
        }

        async loadWebVitals() {
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://unpkg.com/web-vitals@3/dist/web-vitals.iife.js';
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        }

        trackLCP() {
            if (typeof webVitals !== 'undefined' && webVitals.onLCP) {
                webVitals.onLCP((metric) => {
                    this.vitals.LCP = metric;
                    this.sendVital('LCP', metric);
                });
            }
        }

        trackFID() {
            if (typeof webVitals !== 'undefined' && webVitals.onFID) {
                webVitals.onFID((metric) => {
                    this.vitals.FID = metric;
                    this.sendVital('FID', metric);
                });
            }
        }

        trackCLS() {
            if (typeof webVitals !== 'undefined' && webVitals.onCLS) {
                webVitals.onCLS((metric) => {
                    this.vitals.CLS = metric;
                    this.sendVital('CLS', metric);
                });
            }
        }

        trackFCP() {
            if (typeof webVitals !== 'undefined' && webVitals.onFCP) {
                webVitals.onFCP((metric) => {
                    this.vitals.FCP = metric;
                    this.sendVital('FCP', metric);
                });
            }
        }

        trackTTFB() {
            if (typeof webVitals !== 'undefined' && webVitals.onTTFB) {
                webVitals.onTTFB((metric) => {
                    this.vitals.TTFB = metric;
                    this.sendVital('TTFB', metric);
                });
            }
        }

        sendVital(name, metric) {
            const rating = this.getRating(name, metric.value);
            
            if (typeof gtag !== 'undefined') {
                gtag('event', name, {
                    event_category: 'Web Vitals',
                    value: Math.round(metric.value),
                    metric_rating: rating,
                    metric_delta: Math.round(metric.delta),
                    custom_parameter_1: 'medical_website'
                });
            }

            // Send to custom analytics endpoint
            this.sendCustomMetric({
                metric: name,
                value: metric.value,
                rating: rating,
                timestamp: Date.now(),
                page: window.location.pathname
            });
        }

        getRating(metric, value) {
            const threshold = this.thresholds[metric];
            if (!threshold) return 'unknown';
            
            switch (metric) {
                case 'LCP':
                    return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
                case 'FID':
                    return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
                case 'CLS':
                    return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
                case 'FCP':
                    return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
                case 'TTFB':
                    return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
                default:
                    return 'unknown';
            }
        }

        sendCustomMetric(data) {
            // Send to custom analytics endpoint (implement as needed)
            if (navigator.sendBeacon) {
                const payload = JSON.stringify(data);
                navigator.sendBeacon('/analytics/web-vitals', payload);
            }
        }
    }

    // User behavior tracking
    class BehaviorTracker {
        constructor() {
            this.sessionStart = Date.now();
            this.interactions = [];
            this.scrollDepth = 0;
            this.timeOnPage = 0;
            this.bounced = true;
        }

        init() {
            this.trackScrollDepth();
            this.trackTimeOnPage();
            this.trackInteractions();
            this.trackFormInteractions();
            this.trackMedicalContentEngagement();
        }

        trackScrollDepth() {
            let maxScroll = 0;
            const trackScroll = window.EcomedUtils?.throttle(() => {
                const scrollPercent = Math.round(
                    (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
                );
                
                if (scrollPercent > maxScroll) {
                    maxScroll = scrollPercent;
                    this.scrollDepth = scrollPercent;
                    
                    // Track milestone scrolls
                    if ([25, 50, 75, 90].includes(scrollPercent)) {
                        this.trackEvent('scroll_depth', {
                            event_category: 'Engagement',
                            value: scrollPercent,
                            medical_content: this.isInMedicalSection()
                        });
                    }
                    
                    // Mark as non-bounce if scrolled past threshold
                    if (scrollPercent >= ANALYTICS_CONFIG.scrollThreshold * 100) {
                        this.bounced = false;
                    }
                }
            }, 100);

            window.addEventListener('scroll', trackScroll, { passive: true });
        }

        trackTimeOnPage() {
            const startTime = Date.now();
            
            const updateTime = () => {
                this.timeOnPage = Date.now() - startTime;
                
                // Mark as non-bounce after threshold
                if (this.timeOnPage >= ANALYTICS_CONFIG.bounceThreshold) {
                    this.bounced = false;
                }
            };

            setInterval(updateTime, 1000);
            
            // Track before unload
            window.addEventListener('beforeunload', () => {
                this.trackEvent('time_on_page', {
                    event_category: 'Engagement',
                    value: Math.round(this.timeOnPage / 1000),
                    bounced: this.bounced
                });
            });
        }

        trackInteractions() {
            // Track button clicks
            document.addEventListener('click', (e) => {
                if (e.target.matches('.btn, .nav__link, .service-card, .contact-item')) {
                    const elementText = e.target.textContent?.trim() || 'Unknown';
                    const elementClass = e.target.className || 'unknown';
                    
                    this.trackEvent('button_click', {
                        event_category: 'Interaction',
                        element_text: elementText,
                        element_class: elementClass,
                        medical_related: this.isMedicalElement(e.target)
                    });
                    
                    this.bounced = false;
                }
            });

            // Track external links
            document.addEventListener('click', (e) => {
                if (e.target.matches('a[href^="http"]') && !e.target.href.includes(window.location.hostname)) {
                    this.trackEvent('external_link', {
                        event_category: 'Outbound',
                        link_url: e.target.href,
                        link_text: e.target.textContent?.trim()
                    });
                }
            });
        }

        trackFormInteractions() {
            const form = document.getElementById('contact-form');
            if (!form) return;

            // Track form start
            form.addEventListener('focusin', () => {
                this.trackEvent('form_start', {
                    event_category: 'Lead Generation',
                    form_type: 'contact_form'
                });
            }, { once: true });

            // Track form field interactions
            const fields = form.querySelectorAll('input, textarea, select');
            fields.forEach(field => {
                field.addEventListener('blur', () => {
                    if (field.value.trim()) {
                        this.trackEvent('form_field_complete', {
                            event_category: 'Lead Generation',
                            field_name: field.name,
                            field_type: field.type
                        });
                    }
                });
            });

            // Track form submission attempts
            form.addEventListener('submit', () => {
                this.trackEvent('form_submit_attempt', {
                    event_category: 'Lead Generation',
                    form_type: 'contact_form'
                });
            });
        }

        trackMedicalContentEngagement() {
            // Track engagement with medical-specific content
            const medicalSections = document.querySelectorAll('[id*="service"], .service-card, .medical-');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
                        const sectionId = entry.target.id || entry.target.className;
                        
                        this.trackEvent('medical_content_view', {
                            event_category: 'Medical Engagement',
                            section: sectionId,
                            visibility_ratio: Math.round(entry.intersectionRatio * 100)
                        });
                    }
                });
            }, { threshold: [0.5, 0.75, 1.0] });

            medicalSections.forEach(section => {
                observer.observe(section);
            });
        }

        isMedicalElement(element) {
            const medicalKeywords = ['medical', 'health', 'hipaa', 'rcm', 'ehr', 'ccm', 'hospital', 'patient'];
            const text = element.textContent?.toLowerCase() || '';
            const className = element.className?.toLowerCase() || '';
            
            return medicalKeywords.some(keyword => 
                text.includes(keyword) || className.includes(keyword)
            );
        }

        isInMedicalSection() {
            const medicalSections = ['#services', '#about', '#why-us'];
            const currentSection = this.getCurrentSection();
            return medicalSections.includes(currentSection);
        }

        getCurrentSection() {
            const sections = document.querySelectorAll('section[id]');
            for (let section of sections) {
                const rect = section.getBoundingClientRect();
                if (rect.top <= 100 && rect.bottom >= 100) {
                    return '#' + section.id;
                }
            }
            return '';
        }

        trackEvent(eventName, parameters = {}) {
            // Google Analytics 4
            if (typeof gtag !== 'undefined') {
                gtag('event', eventName, {
                    ...parameters,
                    page_title: document.title,
                    page_location: window.location.href,
                    timestamp: Date.now()
                });
            }

            // Custom analytics endpoint
            if (navigator.sendBeacon) {
                const payload = JSON.stringify({
                    event: eventName,
                    parameters: parameters,
                    timestamp: Date.now(),
                    session_id: this.getSessionId()
                });
                navigator.sendBeacon('/analytics/events', payload);
            }
        }

        getSessionId() {
            if (!window.sessionStorage.getItem('ecomed_session_id')) {
                window.sessionStorage.setItem('ecomed_session_id', 
                    'ecomed_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9));
            }
            return window.sessionStorage.getItem('ecomed_session_id');
        }
    }

    // Error tracking
    class ErrorTracker {
        constructor() {
            this.errors = [];
        }

        init() {
            // JavaScript errors
            window.addEventListener('error', (event) => {
                this.trackError({
                    type: 'javascript',
                    message: event.message,
                    filename: event.filename,
                    lineno: event.lineno,
                    colno: event.colno,
                    stack: event.error?.stack
                });
            });

            // Unhandled promise rejections
            window.addEventListener('unhandledrejection', (event) => {
                this.trackError({
                    type: 'promise_rejection',
                    message: event.reason?.message || 'Unhandled promise rejection',
                    stack: event.reason?.stack
                });
            });

            // Resource loading errors
            window.addEventListener('error', (event) => {
                if (event.target !== window) {
                    this.trackError({
                        type: 'resource',
                        message: 'Failed to load resource',
                        resource: event.target.src || event.target.href,
                        element: event.target.tagName
                    });
                }
            }, true);
        }

        trackError(errorData) {
            this.errors.push({
                ...errorData,
                timestamp: Date.now(),
                url: window.location.href,
                userAgent: navigator.userAgent
            });

            // Send to Google Analytics
            if (typeof gtag !== 'undefined') {
                gtag('event', 'exception', {
                    description: errorData.message,
                    fatal: false,
                    error_type: errorData.type
                });
            }

            // Send to error tracking service
            if (navigator.sendBeacon) {
                const payload = JSON.stringify(errorData);
                navigator.sendBeacon('/analytics/errors', payload);
            }

            console.error('Tracked error:', errorData);
        }
    }

    // Performance monitoring
    class PerformanceMonitor {
        constructor() {
            this.metrics = {};
        }

        init() {
            this.trackNavigationTiming();
            this.trackResourceTiming();
            this.trackCustomMetrics();
        }

        trackNavigationTiming() {
            window.addEventListener('load', () => {
                const perfData = performance.getEntriesByType('navigation')[0];
                
                if (perfData) {
                    const metrics = {
                        dns_lookup: perfData.domainLookupEnd - perfData.domainLookupStart,
                        tcp_connect: perfData.connectEnd - perfData.connectStart,
                        ssl_negotiation: perfData.secureConnectionStart > 0 ? 
                            perfData.connectEnd - perfData.secureConnectionStart : 0,
                        ttfb: perfData.responseStart - perfData.requestStart,
                        download: perfData.responseEnd - perfData.responseStart,
                        dom_processing: perfData.domComplete - perfData.domLoading,
                        onload: perfData.loadEventEnd - perfData.loadEventStart
                    };

                    Object.entries(metrics).forEach(([key, value]) => {
                        if (typeof gtag !== 'undefined' && value > 0) {
                            gtag('event', 'timing_complete', {
                                name: key,
                                value: Math.round(value),
                                event_category: 'Performance'
                            });
                        }
                    });
                }
            });
        }

        trackResourceTiming() {
            window.addEventListener('load', () => {
                const resources = performance.getEntriesByType('resource');
                
                const resourceTypes = {};
                resources.forEach(resource => {
                    const type = this.getResourceType(resource.name);
                    if (!resourceTypes[type]) {
                        resourceTypes[type] = { count: 0, totalSize: 0, totalTime: 0 };
                    }
                    
                    resourceTypes[type].count++;
                    resourceTypes[type].totalTime += resource.duration;
                    resourceTypes[type].totalSize += resource.transferSize || 0;
                });

                Object.entries(resourceTypes).forEach(([type, stats]) => {
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'resource_performance', {
                            resource_type: type,
                            count: stats.count,
                            avg_load_time: Math.round(stats.totalTime / stats.count),
                            total_size: stats.totalSize,
                            event_category: 'Performance'
                        });
                    }
                });
            });
        }

        getResourceType(url) {
            if (url.includes('.css')) return 'css';
            if (url.includes('.js')) return 'javascript';
            if (url.match(/\.(png|jpg|jpeg|gif|svg|webp)$/)) return 'image';
            if (url.match(/\.(woff|woff2|ttf|eot)$/)) return 'font';
            return 'other';
        }

        trackCustomMetrics() {
            // Track medical form completion time
            const form = document.getElementById('contact-form');
            if (form) {
                let formStartTime;
                
                form.addEventListener('focusin', () => {
                    if (!formStartTime) {
                        formStartTime = performance.now();
                    }
                }, { once: true });

                form.addEventListener('submit', () => {
                    if (formStartTime) {
                        const completionTime = performance.now() - formStartTime;
                        
                        if (typeof gtag !== 'undefined') {
                            gtag('event', 'timing_complete', {
                                name: 'form_completion_time',
                                value: Math.round(completionTime),
                                event_category: 'Medical Form Performance'
                            });
                        }
                    }
                });
            }
        }
    }

    // Main analytics initializer
    class EcomedAnalytics {
        constructor() {
            this.webVitals = new WebVitalsTracker();
            this.behavior = new BehaviorTracker();
            this.errors = new ErrorTracker();
            this.performance = new PerformanceMonitor();
        }

        async init() {
            // Check privacy compliance
            if (!this.checkPrivacyCompliance()) {
                console.log('Analytics disabled due to privacy settings');
                return;
            }

            try {
                // Initialize Google Analytics 4
                await this.initGA4();
                
                // Initialize tracking modules
                await this.webVitals.init();
                this.behavior.init();
                this.errors.init();
                this.performance.init();

                console.log('ECOMED Analytics initialized successfully');
                
            } catch (error) {
                console.error('Analytics initialization failed:', error);
            }
        }

        async initGA4() {
            if (!ANALYTICS_CONFIG.gaTrackingId || ANALYTICS_CONFIG.gaTrackingId === 'G-XXXXXXXXXX') {
                console.warn('GA4 tracking ID not configured');
                return;
            }

            // Load Google Analytics 4
            const script = document.createElement('script');
            script.async = true;
            script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_CONFIG.gaTrackingId}`;
            document.head.appendChild(script);

            // Initialize gtag
            window.dataLayer = window.dataLayer || [];
            window.gtag = function() { dataLayer.push(arguments); };
            
            gtag('js', new Date());
            gtag('config', ANALYTICS_CONFIG.gaTrackingId, {
                anonymize_ip: PRIVACY_CONFIG.anonymizeIP,
                allow_google_signals: false, // HIPAA compliance
                allow_ad_personalization_signals: false, // HIPAA compliance
                cookie_flags: 'secure;samesite=strict',
                custom_map: {
                    custom_parameter_1: 'medical_website'
                }
            });

            // Track initial page view
            gtag('event', 'page_view', {
                page_title: document.title,
                page_location: window.location.href,
                medical_website: true
            });
        }

        checkPrivacyCompliance() {
            // Respect Do Not Track
            if (PRIVACY_CONFIG.respectDNT && navigator.doNotTrack === '1') {
                return false;
            }

            // Check cookie consent (implement based on your consent management)
            const hasConsent = localStorage.getItem('analytics_consent') === 'true';
            
            return hasConsent || !PRIVACY_CONFIG.cookieConsent;
        }
    }

    // Initialize analytics when DOM is ready
    const analytics = new EcomedAnalytics();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => analytics.init());
    } else {
        analytics.init();
    }

    // Export for external access
    window.EcomedAnalytics = analytics;

})();