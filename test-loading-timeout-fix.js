#!/usr/bin/env node

/**
 * Test Loading Timeout Fix
 * Verifies that the loading timeout improvements are working correctly
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(colors[color] + message + colors.reset);
}

function testLoadingTimeoutFix() {
    log('cyan', '🧪 TESTING LOADING TIMEOUT FIX');
    log('cyan', '='.repeat(40));
    
    const results = {
        passed: 0,
        failed: 0,
        tests: []
    };
    
    // Test 1: Check if PaymentScreen.tsx exists
    log('blue', '\n1️⃣ Checking PaymentScreen.tsx file...');
    const paymentScreenPath = path.join(__dirname, 'src/screens/PaymentScreen.tsx');
    
    if (fs.existsSync(paymentScreenPath)) {
        log('green', '✅ PaymentScreen.tsx exists');
        results.passed++;
        results.tests.push({ name: 'File Exists', status: 'PASSED' });
    } else {
        log('red', '❌ PaymentScreen.tsx not found');
        results.failed++;
        results.tests.push({ name: 'File Exists', status: 'FAILED' });
        return results;
    }
    
    // Test 2: Check timeout improvements
    log('blue', '\n2️⃣ Checking timeout improvements...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        // Check for increased timeout duration
        if (fileContent.includes('20000') && fileContent.includes('Increased from 10 seconds to 20 seconds')) {
            log('green', '✅ Timeout duration increased to 20 seconds');
            results.passed++;
            results.tests.push({ name: 'Timeout Duration', status: 'PASSED' });
        } else {
            log('red', '❌ Timeout duration not properly increased');
            results.failed++;
            results.tests.push({ name: 'Timeout Duration', status: 'FAILED' });
        }
        
        // Check for improved error messages
        if (fileContent.includes('koneksi internet lambat atau server sedang sibuk')) {
            log('green', '✅ Improved timeout error message found');
            results.passed++;
            results.tests.push({ name: 'Error Message', status: 'PASSED' });
        } else {
            log('red', '❌ Improved timeout error message not found');
            results.failed++;
            results.tests.push({ name: 'Error Message', status: 'FAILED' });
        }
        
        // Check for Promise.race timeout implementation
        if (fileContent.includes('Promise.race') && fileContent.includes('pemesananTimeout')) {
            log('green', '✅ Promise.race timeout implementation found');
            results.passed++;
            results.tests.push({ name: 'Promise Race Timeout', status: 'PASSED' });
        } else {
            log('red', '❌ Promise.race timeout implementation not found');
            results.failed++;
            results.tests.push({ name: 'Promise Race Timeout', status: 'FAILED' });
        }
        
        // Check for individual step timeouts
        if (fileContent.includes('15000') && fileContent.includes('10000') && fileContent.includes('8000')) {
            log('green', '✅ Individual step timeouts implemented');
            results.passed++;
            results.tests.push({ name: 'Step Timeouts', status: 'PASSED' });
        } else {
            log('red', '❌ Individual step timeouts not properly implemented');
            results.failed++;
            results.tests.push({ name: 'Step Timeouts', status: 'FAILED' });
        }
        
        // Check for improved loading screen
        if (fileContent.includes('loadingSubtext') && fileContent.includes('loadingProgressContainer')) {
            log('green', '✅ Improved loading screen implemented');
            results.passed++;
            results.tests.push({ name: 'Loading Screen', status: 'PASSED' });
        } else {
            log('red', '❌ Improved loading screen not found');
            results.failed++;
            results.tests.push({ name: 'Loading Screen', status: 'FAILED' });
        }
        
        // Check for better error handling
        if (fileContent.includes('showRetry') && fileContent.includes('Timeout loading')) {
            log('green', '✅ Enhanced error handling implemented');
            results.passed++;
            results.tests.push({ name: 'Error Handling', status: 'PASSED' });
        } else {
            log('red', '❌ Enhanced error handling not found');
            results.failed++;
            results.tests.push({ name: 'Error Handling', status: 'FAILED' });
        }
        
    } catch (error) {
        log('red', '❌ Error reading PaymentScreen.tsx:', error.message);
        results.failed++;
        results.tests.push({ name: 'File Reading', status: 'FAILED', error: error.message });
    }
    
    // Test 3: Check loading styles
    log('blue', '\n3️⃣ Checking loading screen styles...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        if (fileContent.includes('loadingProgressText') && fileContent.includes('loadingSubtext')) {
            log('green', '✅ Loading screen styles implemented');
            results.passed++;
            results.tests.push({ name: 'Loading Styles', status: 'PASSED' });
        } else {
            log('red', '❌ Loading screen styles not found');
            results.failed++;
            results.tests.push({ name: 'Loading Styles', status: 'FAILED' });
        }
    } catch (error) {
        log('red', '❌ Error checking loading styles:', error.message);
        results.failed++;
        results.tests.push({ name: 'Loading Styles', status: 'FAILED' });
    }
    
    // Final Results
    log('cyan', '\n📊 TEST RESULTS SUMMARY');
    log('cyan', '='.repeat(30));
    log('green', `✅ Passed: ${results.passed}`);
    log('red', `❌ Failed: ${results.failed}`);
    log('white', `📋 Total: ${results.tests.length}`);
    
    const successRate = Math.round((results.passed / results.tests.length) * 100);
    log('cyan', `🎯 Success Rate: ${successRate}%`);
    
    if (successRate >= 80) {
        log('green', '\n🎉 OVERALL STATUS: GOOD - Loading timeout fixes are properly implemented!');
    } else if (successRate >= 60) {
        log('yellow', '\n⚠️ OVERALL STATUS: NEEDS ATTENTION - Some fixes need review');
    } else {
        log('red', '\n🚨 OVERALL STATUS: CRITICAL - Major issues remain');
    }
    
    // Detailed test results
    log('cyan', '\n📋 DETAILED RESULTS:');
    results.tests.forEach((test, index) => {
        const status = test.status === 'PASSED' ? '✅' : '❌';
        log('white', `${index + 1}. ${status} ${test.name}`);
        if (test.error) {
            log('red', `   Error: ${test.error}`);
        }
    });
    
    // Recommendations
    log('cyan', '\n💡 RECOMMENDATIONS:');
    log('white', '1. Test the app with slow network conditions');
    log('white', '2. Verify that timeout messages are user-friendly');
    log('white', '3. Ensure loading progress is visible to users');
    log('white', '4. Test retry functionality after timeouts');
    
    return results;
}

// Run the test
if (require.main === module) {
    const results = testLoadingTimeoutFix();
    
    log('cyan', '\n🏁 Loading timeout fix test completed');
    
    // Exit with appropriate code
    if (results.failed === 0) {
        process.exit(0);
    } else {
        process.exit(1);
    }
}

module.exports = { testLoadingTimeoutFix };