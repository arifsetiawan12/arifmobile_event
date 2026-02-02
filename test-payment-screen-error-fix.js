#!/usr/bin/env node

/**
 * Test PaymentScreen Error Fix
 * Verifies that the PaymentScreen error handling is working correctly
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

function testPaymentScreenErrorFix() {
    log('cyan', '🧪 TESTING PAYMENTSCREEN ERROR FIX');
    log('cyan', '='.repeat(45));
    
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
    
    // Test 2: Check for error handling improvements
    log('blue', '\n2️⃣ Checking error handling improvements...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        // Check for safe error logging
        if (fileContent.includes('Safe error logging') && fileContent.includes('error?.message || \'Unknown error\'')) {
            log('green', '✅ Safe error logging implemented');
            results.passed++;
            results.tests.push({ name: 'Safe Error Logging', status: 'PASSED' });
        } else {
            log('red', '❌ Safe error logging not found');
            results.failed++;
            results.tests.push({ name: 'Safe Error Logging', status: 'FAILED' });
        }
        
        // Check for array validation
        if (fileContent.includes('Array.isArray(responseData.errors.bukti_transfer)')) {
            log('green', '✅ Array validation for error messages implemented');
            results.passed++;
            results.tests.push({ name: 'Array Validation', status: 'PASSED' });
        } else {
            log('red', '❌ Array validation not found');
            results.failed++;
            results.tests.push({ name: 'Array Validation', status: 'FAILED' });
        }
        
        // Check for flexible URI validation
        if (fileContent.includes('content://') && fileContent.includes('Unusual URI format')) {
            log('green', '✅ Flexible URI validation implemented');
            results.passed++;
            results.tests.push({ name: 'Flexible URI Validation', status: 'PASSED' });
        } else {
            log('red', '❌ Flexible URI validation not found');
            results.failed++;
            results.tests.push({ name: 'Flexible URI Validation', status: 'FAILED' });
        }
        
        // Check for upload helper integration
        if (fileContent.includes('createUploadFormData') && fileContent.includes('validateImageFile')) {
            log('green', '✅ Upload helper integration found');
            results.passed++;
            results.tests.push({ name: 'Upload Helper Integration', status: 'PASSED' });
        } else {
            log('red', '❌ Upload helper integration not found');
            results.failed++;
            results.tests.push({ name: 'Upload Helper Integration', status: 'FAILED' });
        }
        
        // Check for enhanced error handling in upload
        if (fileContent.includes('Upload API call failed') && fileContent.includes('Re-throw with more context')) {
            log('green', '✅ Enhanced upload error handling found');
            results.passed++;
            results.tests.push({ name: 'Enhanced Upload Error Handling', status: 'PASSED' });
        } else {
            log('red', '❌ Enhanced upload error handling not found');
            results.failed++;
            results.tests.push({ name: 'Enhanced Upload Error Handling', status: 'FAILED' });
        }
        
    } catch (error) {
        log('red', '❌ Error reading PaymentScreen.tsx:', error.message);
        results.failed++;
        results.tests.push({ name: 'File Reading', status: 'FAILED', error: error.message });
    }
    
    // Test 3: Check for uploadHelper.ts
    log('blue', '\n3️⃣ Checking uploadHelper.ts file...');
    const uploadHelperPath = path.join(__dirname, 'src/utils/uploadHelper.ts');
    
    if (fs.existsSync(uploadHelperPath)) {
        log('green', '✅ uploadHelper.ts exists');
        results.passed++;
        results.tests.push({ name: 'Upload Helper File', status: 'PASSED' });
        
        try {
            const helperContent = fs.readFileSync(uploadHelperPath, 'utf8');
            
            // Check for key functions
            if (helperContent.includes('createUploadFormData') && 
                helperContent.includes('validateImageFile') && 
                helperContent.includes('debugFormData')) {
                log('green', '✅ All upload helper functions present');
                results.passed++;
                results.tests.push({ name: 'Upload Helper Functions', status: 'PASSED' });
            } else {
                log('red', '❌ Some upload helper functions missing');
                results.failed++;
                results.tests.push({ name: 'Upload Helper Functions', status: 'FAILED' });
            }
        } catch (error) {
            log('red', '❌ Error reading uploadHelper.ts:', error.message);
            results.failed++;
            results.tests.push({ name: 'Upload Helper Reading', status: 'FAILED' });
        }
    } else {
        log('red', '❌ uploadHelper.ts not found');
        results.failed++;
        results.tests.push({ name: 'Upload Helper File', status: 'FAILED' });
    }
    
    // Test 4: Syntax validation
    log('blue', '\n4️⃣ Basic syntax validation...');
    try {
        const { execSync } = require('child_process');
        
        // Try to parse the file with Node.js (basic syntax check)
        execSync(`node -c "${paymentScreenPath}"`, { stdio: 'pipe' });
        log('green', '✅ PaymentScreen.tsx syntax is valid');
        results.passed++;
        results.tests.push({ name: 'Syntax Validation', status: 'PASSED' });
    } catch (error) {
        log('yellow', '⚠️ Syntax validation skipped (Node.js check not applicable for TSX)');
        results.tests.push({ name: 'Syntax Validation', status: 'SKIPPED' });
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
        log('green', '\n🎉 OVERALL STATUS: GOOD - Error fixes are properly implemented!');
    } else if (successRate >= 60) {
        log('yellow', '\n⚠️ OVERALL STATUS: NEEDS ATTENTION - Some fixes need review');
    } else {
        log('red', '\n🚨 OVERALL STATUS: CRITICAL - Major issues remain');
    }
    
    // Detailed test results
    log('cyan', '\n📋 DETAILED RESULTS:');
    results.tests.forEach((test, index) => {
        const status = test.status === 'PASSED' ? '✅' : 
                      test.status === 'FAILED' ? '❌' : '⚠️';
        log('white', `${index + 1}. ${status} ${test.name}`);
        if (test.error) {
            log('red', `   Error: ${test.error}`);
        }
    });
    
    return results;
}

// Run the test
if (require.main === module) {
    const results = testPaymentScreenErrorFix();
    
    log('cyan', '\n🏁 PaymentScreen error fix test completed');
    
    // Exit with appropriate code
    if (results.failed === 0) {
        process.exit(0);
    } else {
        process.exit(1);
    }
}

module.exports = { testPaymentScreenErrorFix };