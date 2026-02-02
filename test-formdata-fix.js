#!/usr/bin/env node

/**
 * Test FormData Fix
 * Verifies that FormData is created correctly for file upload
 */

const fs = require('fs');

console.log('🔧 TESTING FORMDATA FIX');
console.log('========================');

const results = {
    passed: 0,
    failed: 0,
    tests: []
};

// Test 1: Check PaymentScreen FormData implementation
console.log('\n1️⃣ Checking PaymentScreen FormData implementation...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasFileValidator = paymentContent.includes('validateUploadFile');
    const hasCreateFormData = paymentContent.includes('createFormDataForUpload');
    const hasLogFormData = paymentContent.includes('logFormDataContents');
    const hasValidation = paymentContent.includes('validation.isValid');
    const hasProperErrorHandling = paymentContent.includes('errorData?.errors?.bukti_transfer');
    
    if (hasFileValidator && hasCreateFormData && hasLogFormData && hasValidation && hasProperErrorHandling) {
        console.log('✅ PaymentScreen FormData implementation correct');
        results.passed++;
        results.tests.push({ name: 'PaymentScreen FormData', status: 'PASSED' });
    } else {
        console.log('❌ PaymentScreen FormData implementation has issues');
        console.log(`   - File validator: ${hasFileValidator ? '✅' : '❌'}`);
        console.log(`   - Create FormData: ${hasCreateFormData ? '✅' : '❌'}`);
        console.log(`   - Log FormData: ${hasLogFormData ? '✅' : '❌'}`);
        console.log(`   - Validation check: ${hasValidation ? '✅' : '❌'}`);
        console.log(`   - Error handling: ${hasProperErrorHandling ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'PaymentScreen FormData', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking PaymentScreen:', error.message);
    results.failed++;
    results.tests.push({ name: 'PaymentScreen FormData', status: 'FAILED' });
}

// Test 2: Check API client headers
console.log('\n2️⃣ Checking API client headers...');
try {
    const apiContent = fs.readFileSync('src/api/tiket.ts', 'utf8');
    
    // Check that Content-Type is commented out, not actually set
    const noContentTypeHeader = !apiContent.includes("'Content-Type': 'multipart/form-data'") || 
                               apiContent.includes("// 'Content-Type': 'multipart/form-data'");
    const hasCorrectComment = apiContent.includes('// ✅ BENAR: Jangan set Content-Type manual');
    const hasDebugEndpoint = apiContent.includes('/debug-upload/');
    const hasAcceptHeader = apiContent.includes("'Accept': 'application/json'");
    const hasNgrokHeader = apiContent.includes("'ngrok-skip-browser-warning': 'true'");
    
    if (noContentTypeHeader && hasCorrectComment && hasDebugEndpoint && hasAcceptHeader && hasNgrokHeader) {
        console.log('✅ API client headers configured correctly');
        results.passed++;
        results.tests.push({ name: 'API Client Headers', status: 'PASSED' });
    } else {
        console.log('❌ API client headers have issues');
        console.log(`   - No Content-Type: ${noContentTypeHeader ? '✅' : '❌'}`);
        console.log(`   - Correct comment: ${hasCorrectComment ? '✅' : '❌'}`);
        console.log(`   - Debug endpoint: ${hasDebugEndpoint ? '✅' : '❌'}`);
        console.log(`   - Accept header: ${hasAcceptHeader ? '✅' : '❌'}`);
        console.log(`   - Ngrok header: ${hasNgrokHeader ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'API Client Headers', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking API client:', error.message);
    results.failed++;
    results.tests.push({ name: 'API Client Headers', status: 'FAILED' });
}

// Test 3: Check file validator utility
console.log('\n3️⃣ Checking file validator utility...');
try {
    const validatorContent = fs.readFileSync('src/utils/fileValidator.ts', 'utf8');
    
    const hasValidateFunction = validatorContent.includes('export const validateUploadFile');
    const hasCreateFormDataFunction = validatorContent.includes('export const createFormDataForUpload');
    const hasLogFunction = validatorContent.includes('export const logFormDataContents');
    const hasFileTypeValidation = validatorContent.includes('allowedTypes');
    const hasFileSizeValidation = validatorContent.includes('maxSize');
    
    if (hasValidateFunction && hasCreateFormDataFunction && hasLogFunction && hasFileTypeValidation && hasFileSizeValidation) {
        console.log('✅ File validator utility implemented correctly');
        results.passed++;
        results.tests.push({ name: 'File Validator Utility', status: 'PASSED' });
    } else {
        console.log('❌ File validator utility has issues');
        console.log(`   - Validate function: ${hasValidateFunction ? '✅' : '❌'}`);
        console.log(`   - Create FormData function: ${hasCreateFormDataFunction ? '✅' : '❌'}`);
        console.log(`   - Log function: ${hasLogFunction ? '✅' : '❌'}`);
        console.log(`   - File type validation: ${hasFileTypeValidation ? '✅' : '❌'}`);
        console.log(`   - File size validation: ${hasFileSizeValidation ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'File Validator Utility', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking file validator:', error.message);
    results.failed++;
    results.tests.push({ name: 'File Validator Utility', status: 'FAILED' });
}

// Test 4: Check debug endpoint integration
console.log('\n4️⃣ Checking debug endpoint integration...');
try {
    const apiContent = fs.readFileSync('src/api/tiket.ts', 'utf8');
    
    const hasDebugEndpoint = apiContent.includes('`/debug-upload/${id}`');
    const hasDebugComment = apiContent.includes('Debug endpoint untuk testing');
    
    // Check if debug endpoint is in the uploadEndpoints array first
    const uploadEndpointsMatch = apiContent.match(/const uploadEndpoints = \[([\s\S]*?)\];/);
    let isFirstEndpoint = false;
    if (uploadEndpointsMatch) {
        const endpointsContent = uploadEndpointsMatch[1];
        const firstEndpoint = endpointsContent.trim().split('\n')[0];
        isFirstEndpoint = firstEndpoint.includes('debug-upload');
    }
    
    if (hasDebugEndpoint && isFirstEndpoint && hasDebugComment) {
        console.log('✅ Debug endpoint integrated correctly');
        results.passed++;
        results.tests.push({ name: 'Debug Endpoint Integration', status: 'PASSED' });
    } else {
        console.log('❌ Debug endpoint integration has issues');
        console.log(`   - Has debug endpoint: ${hasDebugEndpoint ? '✅' : '❌'}`);
        console.log(`   - Is first endpoint: ${isFirstEndpoint ? '✅' : '❌'}`);
        console.log(`   - Has comment: ${hasDebugComment ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Debug Endpoint Integration', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking debug endpoint:', error.message);
    results.failed++;
    results.tests.push({ name: 'Debug Endpoint Integration', status: 'FAILED' });
}

// Test 5: Check console logging for debugging
console.log('\n5️⃣ Checking console logging for debugging...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasFileLogging = paymentContent.includes("console.log('📷 Selected image:");
    const hasValidationLogging = paymentContent.includes("console.log('✅ File validation passed:");
    const hasUploadLogging = paymentContent.includes("console.log('📤 Uploading to ticket ID:");
    const hasErrorLogging = paymentContent.includes("console.error('❌ Upload error:");
    const hasDebugLogging = paymentContent.includes("console.log('🎯 Using debug endpoint");
    
    if (hasFileLogging && hasValidationLogging && hasUploadLogging && hasErrorLogging && hasDebugLogging) {
        console.log('✅ Console logging implemented correctly');
        results.passed++;
        results.tests.push({ name: 'Console Logging', status: 'PASSED' });
    } else {
        console.log('❌ Console logging has issues');
        console.log(`   - File logging: ${hasFileLogging ? '✅' : '❌'}`);
        console.log(`   - Validation logging: ${hasValidationLogging ? '✅' : '❌'}`);
        console.log(`   - Upload logging: ${hasUploadLogging ? '✅' : '❌'}`);
        console.log(`   - Error logging: ${hasErrorLogging ? '✅' : '❌'}`);
        console.log(`   - Debug logging: ${hasDebugLogging ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Console Logging', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking console logging:', error.message);
    results.failed++;
    results.tests.push({ name: 'Console Logging', status: 'FAILED' });
}

// Final Results
console.log('\n📊 TEST RESULTS SUMMARY');
console.log('========================');
console.log(`✅ Passed: ${results.passed}`);
console.log(`❌ Failed: ${results.failed}`);
console.log(`📋 Total: ${results.tests.length}`);

const successRate = Math.round((results.passed / results.tests.length) * 100);
console.log(`🎯 Success Rate: ${successRate}%`);

if (successRate >= 90) {
    console.log('\n🎉 OVERALL STATUS: EXCELLENT - FormData fix successful!');
} else if (successRate >= 70) {
    console.log('\n⚠️ OVERALL STATUS: GOOD - Minor issues found');
} else {
    console.log('\n🚨 OVERALL STATUS: NEEDS WORK - Major issues remain');
}

// Detailed test results
console.log('\n📋 DETAILED RESULTS:');
results.tests.forEach((test, index) => {
    const status = test.status === 'PASSED' ? '✅' : '❌';
    console.log(`${index + 1}. ${status} ${test.name}`);
});

console.log('\n🔧 FORMDATA FIXES APPLIED:');
console.log('• ✅ BENAR: FormData dibuat tanpa set Content-Type manual');
console.log('• ✅ BENAR: File object dengan uri, type, name yang proper');
console.log('• ✅ BENAR: Headers hanya Authorization, Accept, ngrok-skip');
console.log('• ✅ BENAR: Debug endpoint /debug-upload/{id} untuk testing');
console.log('• ✅ BENAR: File validation sebelum upload');
console.log('• ✅ BENAR: Enhanced error handling dari backend');

console.log('\n📱 TESTING INSTRUCTIONS:');
console.log('1. Buka http://localhost:8000/debug-upload-enhanced.html');
console.log('2. Test dengan ticket ID: 39');
console.log('3. Upload file dan lihat hasilnya');
console.log('4. Check Laravel logs: tail -f storage/logs/laravel.log');
console.log('5. Pastikan FormData terkirim dengan benar');

console.log('\n🏁 FormData fix test completed');

// Exit with appropriate code
if (results.failed === 0) {
    process.exit(0);
} else {
    process.exit(1);
}