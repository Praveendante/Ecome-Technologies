/* ===========================
   REVENUE CALCULATOR FUNCTIONALITY
   Industry-Leading Interactive Component
   =========================== */

/**
 * Calculate potential savings based on practice metrics
 * Uses industry-standard RCM improvement percentages
 */
function calculateSavings() {
    const monthlyPatients = parseInt(document.getElementById('monthlyPatients').value) || 300;
    const avgClaimValue = parseInt(document.getElementById('avgClaimValue').value) || 2500;
    
    // Validate input ranges for realistic healthcare practice metrics
    if (monthlyPatients < 50 || monthlyPatients > 10000) {
        showCalculatorError('Please enter a realistic monthly patient volume (50-10,000)');
        return;
    }
    
    if (avgClaimValue < 500 || avgClaimValue > 50000) {
        showCalculatorError('Please enter a realistic average claim value (₹500-₹50,000)');
        return;
    }
    
    // Calculate based on industry-standard RCM improvements
    const monthlyRevenue = monthlyPatients * avgClaimValue;
    const annualRevenue = monthlyRevenue * 12;
    
    // ECOMED's proven improvement metrics:
    // - 15% reduction in denied claims
    // - 12% faster claim processing
    // - 8% increase in clean claim rate
    // - 5% reduction in AR days
    // Combined improvement: 12-18% revenue increase
    
    const improvementPercentage = calculateImprovementRate(monthlyPatients, avgClaimValue);
    const annualSavings = Math.round((annualRevenue * improvementPercentage) / 100);
    
    // Display results with animation
    displayCalculatorResults(annualSavings, improvementPercentage, monthlyPatients);
    
    // Track engagement for optimization
    trackCalculatorUsage(monthlyPatients, avgClaimValue, annualSavings);
}

/**
 * Calculate improvement rate based on practice size and claim value
 * Larger practices typically see higher percentage improvements
 */
function calculateImprovementRate(patients, claimValue) {
    let baseImprovement = 15; // Base 15% improvement
    
    // Practice size factor (larger practices = more optimization potential)
    if (patients > 1000) {
        baseImprovement += 3;
    } else if (patients > 500) {
        baseImprovement += 2;
    } else if (patients < 100) {
        baseImprovement -= 2;
    }
    
    // Claim value factor (higher value = more impact from optimization)
    if (claimValue > 5000) {
        baseImprovement += 2;
    } else if (claimValue > 3000) {
        baseImprovement += 1;
    }
    
    // Ensure realistic range (12-20% improvement)
    return Math.min(Math.max(baseImprovement, 12), 20);
}

/**
 * Display calculation results with professional animation
 */
function displayCalculatorResults(savings, improvement, patients) {
    const resultContainer = document.getElementById('calculatorResult');
    const resultValue = document.getElementById('resultValue');
    const resultImprovement = document.querySelector('.result__improvement');
    const resultTime = document.querySelector('.result__time');
    
    // Format savings amount
    const formattedSavings = formatCurrency(savings);
    
    // Calculate ROI timeline based on practice size
    const roiMonths = patients > 500 ? 4 : patients > 200 ? 6 : 8;
    
    // Update content
    resultValue.textContent = formattedSavings;
    resultImprovement.textContent = `+${improvement}% improvement in revenue cycle`;
    resultTime.textContent = `ROI achieved within ${roiMonths} months`;
    
    // Show result with smooth animation
    resultContainer.classList.add('show');
    
    // Animate the value counting up
    animateCountUp(resultValue, 0, savings);
    
    // Scroll to result for better UX
    setTimeout(() => {
        resultContainer.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
        });
    }, 300);
}

/**
 * Format currency with Indian Rupee formatting
 */
function formatCurrency(amount) {
    if (amount >= 10000000) { // 1 crore or more
        return `₹${(amount / 10000000).toFixed(1)} Crores`;
    } else if (amount >= 100000) { // 1 lakh or more
        return `₹${(amount / 100000).toFixed(1)} Lakhs`;
    } else {
        return `₹${amount.toLocaleString('en-IN')}`;
    }
}

/**
 * Animate number counting up effect
 */
function animateCountUp(element, start, end) {
    const duration = 2000;
    const increment = end / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = formatCurrency(Math.round(current));
    }, 16);
}

/**
 * Show calculator error with professional styling
 */
function showCalculatorError(message) {
    const resultContainer = document.getElementById('calculatorResult');
    resultContainer.innerHTML = `
        <div class="result__error">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            <span>${message}</span>
        </div>
    `;
    resultContainer.classList.add('show');
    
    // Hide error after 5 seconds
    setTimeout(() => {
        resultContainer.classList.remove('show');
        // Restore original content
        setTimeout(() => {
            restoreOriginalResult();
        }, 500);
    }, 5000);
}

/**
 * Restore original result content
 */
function restoreOriginalResult() {
    const resultContainer = document.getElementById('calculatorResult');
    resultContainer.innerHTML = `
        <div class="result__content">
            <div class="result__main">
                <span class="result__label">Estimated Annual Revenue Increase:</span>
                <span class="result__value" id="resultValue">₹8.5 Lakhs</span>
            </div>
            <div class="result__details">
                <span class="result__improvement">+15% improvement in claims processing</span>
                <span class="result__time">ROI achieved within 6 months</span>
            </div>
        </div>
    `;
}

/**
 * Track calculator usage for optimization
 * (In production, this would send data to analytics)
 */
function trackCalculatorUsage(patients, claimValue, savings) {
    // Privacy-compliant analytics tracking
    if (typeof gtag !== 'undefined') {
        gtag('event', 'calculator_usage', {
            'event_category': 'engagement',
            'event_label': 'revenue_calculator',
            'custom_map': {
                'practice_size': getPracticeSizeCategory(patients),
                'savings_range': getSavingsCategory(savings)
            }
        });
    }
    
    // Console log for development
    console.log('Calculator Usage:', {
        patients,
        claimValue,
        savings,
        timestamp: new Date().toISOString()
    });
}

/**
 * Categorize practice size for analytics
 */
function getPracticeSizeCategory(patients) {
    if (patients < 100) return 'small';
    if (patients < 500) return 'medium';
    if (patients < 1000) return 'large';
    return 'enterprise';
}

/**
 * Categorize savings amount for analytics
 */
function getSavingsCategory(savings) {
    if (savings < 500000) return 'under_5_lakhs';
    if (savings < 1000000) return '5_10_lakhs';
    if (savings < 2000000) return '10_20_lakhs';
    return 'over_20_lakhs';
}

/**
 * Initialize calculator with default calculation
 * Show initial result to demonstrate value
 */
function initializeCalculator() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeCalculator);
        return;
    }
    
    // Set up event listeners for real-time calculation
    const monthlyPatientsInput = document.getElementById('monthlyPatients');
    const avgClaimValueInput = document.getElementById('avgClaimValue');
    
    if (monthlyPatientsInput && avgClaimValueInput) {
        // Real-time calculation on input change
        monthlyPatientsInput.addEventListener('input', debounce(calculateSavings, 500));
        avgClaimValueInput.addEventListener('input', debounce(calculateSavings, 500));
        
        // Calculate initial result
        setTimeout(calculateSavings, 1000);
    }
}

/**
 * Debounce function to limit calculation frequency
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle Enter key in calculator inputs
 */
document.addEventListener('keypress', function(event) {
    if (event.target.classList.contains('calculator__input') && event.key === 'Enter') {
        calculateSavings();
    }
});

// Initialize calculator when script loads
initializeCalculator();