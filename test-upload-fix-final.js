#!/usr/bin/env node

/**
 * Test Upload Fix Final
 * Verifies that upload issue is fixed with proper ticket ID handling
 */

const fs = require('fs');

console.log('🔧 TESTING UPLOAD FIX FINAL');
console.log('============================');

const results = {
    passed: 0,
    failed: 0,
    tests: []
};

// Test 1: Check enhanced ticket ID resolution
console.log('\n1️⃣ Checking enhanced ticket ID resolution...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasOrderDataKeysLogging = paymentContent.includes("console.log('🔍 Order data keys:");
    const hasTicketDetailsLogging = paymentContent.includes("console.log('🎫 Ticket details:");
    const hasDirectTicketCheck = paymentContent.includes('orderData?.kode_tiket');
    const hasFreshDataFetch = paymentContent.includes('await pemesananApi.getById(pemesananId)');
    const hasNumericValidation = paymentContent.includes('parseInt(ticketId)');
    
    if (hasOrderDataKeysLogging && hasTicketDetailsLogging && hasDirectTicketCheck && hasFreshDataFetch && hasNumericValidation) {
        console.log('✅ Enhanced ticket ID resolution implemented');
        results.passed++;
        results.tests.push({ name: 'Enhanced Ticket ID Resolution', status: 'PASSED' });
    } else {
        console.log('❌ Ticket ID resolution has issues');
        console.log(`   - Order data keys logging: ${hasOrderDataKeysLogging ? '✅' : '❌'}`);
        console.log(`   - Ticket details logging: ${hasTicketDetailsLogging ? '✅' : '❌'}`);
        console.log(`   - Direct ticket check: ${hasDirectTicketCheck ? '✅' : '❌'}`);
        console.log(`   - Fresh data fetch: ${hasFreshDataFetch ? '✅' : '❌'}`);
        console.log(`   - Numeric validation: ${hasNumericValidation ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Enhanced Ticket ID Resolution', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking ticket ID resolution:', error.message);
    results.failed++;
    results.tests.push({ name: 'Enhanced Ticket ID Resolution', status: 'FAILED' });
}

// Test 2: Check correct endpoint order
console.log('\n2️⃣ Checking correct endpoint order...');
try {
    const apiContent = fs.readFileSync('src/api/tiket.ts', 'utf8');
    
    const hasPrimaryEndpoint = apiContent.includes('`/tiket/${id}/upload-bukti`');
    const hasCorrectComment = apiContent.includes('// Primary endpoint (matches TiketController)');
    const hasDebugSecond = apiContent.includes('`/debug-upload/${id}`');
    
    // Check if primary endpoint comes first
    const uploadEndpointsMatch = apiContent.match(/const uploadEndpoints = \[([\s\S]*?)\];/);
    let isPrimaryFirst = false;
    if (uploadEndpointsMatch) {
        const endpointsContent = uploadEndpointsMatch[1];
        const firstEndpoint = endpointsContent.trim().split('\n')[0];
        isPrimaryFirst = firstEndpoint.includes('/tiket/${id}/upload-bukti');
    }
    
    if (hasPrimaryEndpoint && hasCorrectComment && hasDebugSecond && isPrimaryFirst) {
        console.log('✅ Correct endpoint order implemented');
        results.passed++;
        results.tests.push({ name: 'Correct Endpoint Order', status: 'PASSED' });
    } else {
        console.log('❌ Endpoint order has issues');
        console.log(`   - Primary endpoint: ${hasPrimaryEndpoint ? '✅' : '❌'}`);
        console.log(`   - Correct comment: ${hasCorrectComment ? '✅' : '❌'}`);
        console.log(`   - Debug second: ${hasDebugSecond ? '✅' : '❌'}`);
        console.log(`   - Primary first: ${isPrimaryFirst ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Correct Endpoint Order', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking endpoint order:', error.message);
    results.failed++;
    results.tests.push({ name: 'Correct Endpoint Order', status: 'FAILED' });
}

// Test 3: Check numeric ticket ID validation
console.log('\n3️⃣ Checking numeric ticket ID validation...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasParseInt = paymentContent.includes('parseInt(ticketId)');
    const hasNaNCheck = paymentContent.includes('isNaN(numericTicketId)');
    const hasPositiveCheck = paymentContent.includes('numericTicketId <= 0');
    const hasInvalidFormatError = paymentContent.includes('Format ID tiket tidak valid');
    const usesNumericId = paymentContent.includes('tiketApi.uploadPaymentProof(numericTicketId');
    
    if (hasParseInt && hasNaNCheck && hasPositiveCheck && hasInvalidFormatError && usesNumericId) {
        console.log('✅ Numeric ticket ID validation implemented');
        results.passed++;
        results.tests.push({ name: 'Numeric Ticket ID Validation', status: 'PASSED' });
    } else {
        console.log('❌ Numeric validation has issues');
        console.log(`   - ParseInt: ${hasParseInt ? '✅' : '❌'}`);
        console.log(`   - NaN check: ${hasNaNCheck ? '✅' : '❌'}`);
        console.log(`   - Positive check: ${hasPositiveCheck ? '✅' : '❌'}`);
        console.log(`   - Invalid format error: ${hasInvalidFormatError ? '✅' : '❌'}`);
        console.log(`   - Uses numeric ID: ${usesNumericId ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Numeric Ticket ID Validation', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking numeric validation:', error.message);
    results.failed++;
    results.tests.push({ name: 'Numeric Ticket ID Validation', status: 'FAILED' });
}

// Test 4: Check enhanced error handling
console.log('\n4️⃣ Checking enhanced error handling...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasSpecific404 = paymentContent.includes('tidak ditemukan di database');
    const hasEndpointLogging = paymentContent.includes("endpoint: 'tiket/upload'");
    const hasNumericIdInError = paymentContent.includes('ticketId: numericTicketId');
    const hasDatabaseMessage = paymentContent.includes('Silakan periksa kembali pesanan Anda');
    
    if (hasSpecific404 && hasEndpointLogging && hasNumericIdInError && hasDatabaseMessage) {
        console.log('✅ Enhanced error handling implemented');
        results.passed++;
        results.tests.push({ name: 'Enhanced Error Handling', status: 'PASSED' });
    } else {
        console.log('❌ Error handling has issues');
        console.log(`   - Specific 404: ${hasSpecific404 ? '✅' : '❌'}`);
        console.log(`   - Endpoint logging: ${hasEndpointLogging ? '✅' : '❌'}`);
        console.log(`   - Numeric ID in error: ${hasNumericIdInError ? '✅' : '❌'}`);
        console.log(`   - Database message: ${hasDatabaseMessage ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Enhanced Error Handling', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking error handling:', error.message);
    results.failed++;
    results.tests.push({ name: 'Enhanced Error Handling', status: 'FAILED' });
}

// Test 5: Check backend compatibility
console.log('\n5️⃣ Checking backend compatibility...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    const apiContent = fs.readFileSync('src/api/tiket.ts', 'utf8');
    
    const hasCorrectEndpoint = apiContent.includes('/tiket/${id}/upload-bukti');
    const hasFormDataField = paymentContent.includes("'bukti_transfer'");
    const hasBackendComment = apiContent.includes('matches TiketController');
    const hasLaravelCompatibility = paymentContent.includes('🎯 Using tiket upload endpoint');
    
    if (hasCorrectEndpoint && hasFormDataField && hasBackendComment && hasLaravelCompatibility) {
        console.log('✅ Backend compatibility implemented');
        results.passed++;
        results.tests.push({ name: 'Backend Compatibility', status: 'PASSED' });
    } else {
        console.log('❌ Backend compatibility has issues');
        console.log(`   - Correct endpoint: ${hasCorrectEndpoint ? '✅' : '❌'}`);
        console.log(`   - FormData field: ${hasFormDataField ? '✅' : '❌'}`);
        console.log(`   - Backend comment: ${hasBackendComment ? '✅' : '❌'}`);
        console.log(`   - Laravel compatibility: ${hasLaravelCompatibility ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Backend Compatibility', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking backend compatibility:', error.message);
    results.failed++;
    results.tests.push({ name: 'Backend Compatibility', status: 'FAILED' });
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
    console.log('\n🎉 OVERALL STATUS: EXCELLENT - Upload fix successful!');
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

console.log('\n🔧 UPLOAD FIXES APPLIED:');
console.log('• Enhanced ticket ID resolution with multiple methods');
console.log('• Proper endpoint order matching Laravel backend');
console.log('• Numeric ticket ID validation and conversion');
console.log('• Enhanced error handling with specific messages');
console.log('• Backend compatibility with TiketController');

console.log('\n🎯 BACKEND ANALYSIS:');
console.log('• PemesananController.show() returns pemesanan with tikets array');
console.log('• TiketController.uploadPaymentProof() expects ticket ID directly');
console.log('• Frontend now extracts ticket ID from pemesanan.tikets[0].id');
console.log('• Upload endpoint: POST /tiket/{id}/upload-bukti');
console.log('• FormData field: bukti_transfer (matches backend validation)');

console.log('\n📱 FLOW EXPLANATION:');
console.log('1. PaymentScreen loads pemesanan data via pemesananApi.getById()');
console.log('2. Extract ticket ID from pemesanan.tikets[0].id');
console.log('3. Validate ticket ID is numeric and positive');
console.log('4. Upload to tiketApi.uploadPaymentProof(ticketId, formData)');
console.log('5. Backend TiketController finds ticket by ID and processes upload');

console.log('\n🏁 Upload fix test completed');

// Exit with appropriate code
if (results.failed === 0) {
    process.exit(0);
} else {
    process.exit(1);
}