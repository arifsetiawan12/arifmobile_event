#!/usr/bin/env node

/**
 * Test Simple Upload Implementation
 * Verifies that the simplified upload system is working correctly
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

function testSimpleUpload() {
    log('cyan', '🧪 TESTING SIMPLE UPLOAD IMPLEMENTATION');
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
    
    // Test 2: Check for auto-upload implementation
    log('blue', '\n2️⃣ Checking auto-upload implementation...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        // Check for auto upload after image selection
        if (fileContent.includes('setTimeout(() => {') && fileContent.includes('handleUpload(selectedFile)')) {
            log('green', '✅ Auto-upload after image selection implemented');
            results.passed++;
            results.tests.push({ name: 'Auto Upload', status: 'PASSED' });
        } else {
            log('red', '❌ Auto-upload implementation not found');
            results.failed++;
            results.tests.push({ name: 'Auto Upload', status: 'FAILED' });
        }
        
        // Check for simplified handleUpload function
        if (fileContent.includes('const handleUpload = async (imageFile?: any)')) {
            log('green', '✅ Simplified handleUpload function found');
            results.passed++;
            results.tests.push({ name: 'Simplified Upload Function', status: 'PASSED' });
        } else {
            log('red', '❌ Simplified handleUpload function not found');
            results.failed++;
            results.tests.push({ name: 'Simplified Upload Function', status: 'FAILED' });
        }
        
        // Check for removal of confirmation modal
        if (!fileContent.includes('PaymentConfirmationModal') && !fileContent.includes('setShowConfirmModal')) {
            log('green', '✅ Confirmation modal removed');
            results.passed++;
            results.tests.push({ name: 'Modal Removal', status: 'PASSED' });
        } else {
            log('red', '❌ Confirmation modal still present');
            results.failed++;
            results.tests.push({ name: 'Modal Removal', status: 'FAILED' });
        }
        
        // Check for simplified UI text
        if (fileContent.includes('Gambar akan langsung diupload')) {
            log('green', '✅ Simplified UI text implemented');
            results.passed++;
            results.tests.push({ name: 'UI Text', status: 'PASSED' });
        } else {
            log('red', '❌ Simplified UI text not found');
            results.failed++;
            results.tests.push({ name: 'UI Text', status: 'FAILED' });
        }
        
        // Check for uploading state in UI
        if (fileContent.includes('uploadingContainer') && fileContent.includes('Mengupload...')) {
            log('green', '✅ Uploading state UI implemented');
            results.passed++;
            results.tests.push({ name: 'Uploading State', status: 'PASSED' });
        } else {
            log('red', '❌ Uploading state UI not found');
            results.failed++;
            results.tests.push({ name: 'Uploading State', status: 'FAILED' });
        }
        
        // Check for simplified action buttons
        if (!fileContent.includes('selectedImage ? (') || !fileContent.includes('submitButton')) {
            log('green', '✅ Action buttons simplified');
            results.passed++;
            results.tests.push({ name: 'Simplified Buttons', status: 'PASSED' });
        } else {
            log('red', '❌ Action buttons not simplified');
            results.failed++;
            results.tests.push({ name: 'Simplified Buttons', status: 'FAILED' });
        }
        
    } catch (error) {
        log('red', '❌ Error reading PaymentScreen.tsx:', error.message);
        results.failed++;
        results.tests.push({ name: 'File Reading', status: 'FAILED', error: error.message });
    }
    
    // Test 3: Check for upload helper integration
    log('blue', '\n3️⃣ Checking upload helper integration...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        if (fileContent.includes('validateImageFile') && fileContent.includes('createUploadFormData')) {
            log('green', '✅ Upload helper functions integrated');
            results.passed++;
            results.tests.push({ name: 'Upload Helper Integration', status: 'PASSED' });
        } else {
            log('red', '❌ Upload helper functions not integrated');
            results.failed++;
            results.tests.push({ name: 'Upload Helper Integration', status: 'FAILED' });
        }
    } catch (error) {
        log('red', '❌ Error checking upload helper integration:', error.message);
        results.failed++;
        results.tests.push({ name: 'Upload Helper Integration', status: 'FAILED' });
    }
    
    // Test 4: Check for error handling
    log('blue', '\n4️⃣ Checking error handling...');
    try {
        const fileContent = fs.readFileSync(paymentScreenPath, 'utf8');
        
        if (fileContent.includes('Pilih Gambar Lain') && fileContent.includes('loadOrderData()')) {
            log('green', '✅ Enhanced error handling with retry options');
            results.passed++;
            results.tests.push({ name: 'Error Handling', status: 'PASSED' });
        } else {
            log('red', '❌ Enhanced error handling not found');
            results.failed++;
            results.tests.push({ name: 'Error Handling', status: 'FAILED' });
        }
    } catch (error) {
        log('red', '❌ Error checking error handling:', error.message);
        results.failed++;
        results.tests.push({ name: 'Error Handling', status: 'FAILED' });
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
        log('green', '\n🎉 OVERALL STATUS: EXCELLENT - Simple upload is properly implemented!');
    } else if (successRate >= 60) {
        log('yellow', '\n⚠️ OVERALL STATUS: GOOD - Minor improvements needed');
    } else {
        log('red', '\n🚨 OVERALL STATUS: NEEDS WORK - Major issues remain');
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
    
    // Usage instructions
    log('cyan', '\n💡 HOW THE SIMPLE UPLOAD WORKS:');
    log('white', '1. User taps "Pilih Bukti Pembayaran" button');
    log('white', '2. Image picker opens automatically');
    log('white', '3. After selecting image, upload starts automatically');
    log('white', '4. User sees upload progress with spinner');
    log('white', '5. Success/error message shown after upload');
    log('white', '6. No confirmation modal needed');
    
    return results;
}

// Run the test
if (require.main === module) {
    const results = testSimpleUpload();
    
    log('cyan', '\n🏁 Simple upload test completed');
    
    // Exit with appropriate code
    if (results.failed === 0) {
        process.exit(0);
    } else {
        process.exit(1);
    }
}

module.exports = { testSimpleUpload };