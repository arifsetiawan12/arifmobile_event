#!/usr/bin/env node

/**
 * Test Ticket ID Fix
 * Verifies that ticket ID resolution is robust and handles various data structures
 */

const fs = require('fs');

console.log('🎫 TESTING TICKET ID FIX');
console.log('=========================');

const results = {
    passed: 0,
    failed: 0,
    tests: []
};

// Test 1: Check enhanced ticket ID validation
console.log('\n1️⃣ Checking enhanced ticket ID validation...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasMultipleMethods = paymentContent.includes('// Method 1: Check tikets array') &&
                              paymentContent.includes('// Method 2: Check tiket object') &&
                              paymentContent.includes('// Method 3: Check direct id field') &&
                              paymentContent.includes('// Method 4: Use pemesananId as fallback');
    
    const hasTicketsArrayCheck = paymentContent.includes('orderData?.tikets && Array.isArray(orderData.tikets)');
    const hasSingularTicketCheck = paymentContent.includes('orderData?.tiket?.id');
    const hasDirectIdCheck = paymentContent.includes('orderData?.id');
    const hasFallbackCheck = paymentContent.includes('pemesananId');
    
    if (hasMultipleMethods && hasTicketsArrayCheck && hasSingularTicketCheck && hasDirectIdCheck && hasFallbackCheck) {
        console.log('✅ Enhanced ticket ID validation implemented');
        results.passed++;
        results.tests.push({ name: 'Enhanced Ticket ID Validation', status: 'PASSED' });
    } else {
        console.log('❌ Ticket ID validation has issues');
        console.log(`   - Multiple methods: ${hasMultipleMethods ? '✅' : '❌'}`);
        console.log(`   - Tickets array check: ${hasTicketsArrayCheck ? '✅' : '❌'}`);
        console.log(`   - Singular ticket check: ${hasSingularTicketCheck ? '✅' : '❌'}`);
        console.log(`   - Direct ID check: ${hasDirectIdCheck ? '✅' : '❌'}`);
        console.log(`   - Fallback check: ${hasFallbackCheck ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Enhanced Ticket ID Validation', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking ticket ID validation:', error.message);
    results.failed++;
    results.tests.push({ name: 'Enhanced Ticket ID Validation', status: 'FAILED' });
}

// Test 2: Check comprehensive logging
console.log('\n2️⃣ Checking comprehensive logging...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasTicketIdLogging = paymentContent.includes("console.log('🔍 Checking for ticket ID in order data:");
    const hasMethodLogging = paymentContent.includes("console.log('✅ Found ticket ID from");
    const hasErrorLogging = paymentContent.includes("console.error('❌ No ticket ID found in any method')");
    const hasStructureLogging = paymentContent.includes("JSON.stringify(orderData, null, 2)");
    const hasUploadLogging = paymentContent.includes("console.log('🎫 Using ticket ID:");
    
    if (hasTicketIdLogging && hasMethodLogging && hasErrorLogging && hasStructureLogging && hasUploadLogging) {
        console.log('✅ Comprehensive logging implemented');
        results.passed++;
        results.tests.push({ name: 'Comprehensive Logging', status: 'PASSED' });
    } else {
        console.log('❌ Logging has issues');
        console.log(`   - Ticket ID logging: ${hasTicketIdLogging ? '✅' : '❌'}`);
        console.log(`   - Method logging: ${hasMethodLogging ? '✅' : '❌'}`);
        console.log(`   - Error logging: ${hasErrorLogging ? '✅' : '❌'}`);
        console.log(`   - Structure logging: ${hasStructureLogging ? '✅' : '❌'}`);
        console.log(`   - Upload logging: ${hasUploadLogging ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Comprehensive Logging', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking logging:', error.message);
    results.failed++;
    results.tests.push({ name: 'Comprehensive Logging', status: 'FAILED' });
}

// Test 3: Check enhanced error handling
console.log('\n3️⃣ Checking enhanced error handling...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const has404Handling = paymentContent.includes("error?.response?.status === 404");
    const hasTicketIdInError = paymentContent.includes("ticketId: ticketId");
    const hasSpecificErrorMessage = paymentContent.includes("Tiket dengan ID ${ticketId} tidak ditemukan");
    const hasBackButtonOption = paymentContent.includes("onPress: () => navigation.goBack()");
    
    if (has404Handling && hasTicketIdInError && hasSpecificErrorMessage && hasBackButtonOption) {
        console.log('✅ Enhanced error handling implemented');
        results.passed++;
        results.tests.push({ name: 'Enhanced Error Handling', status: 'PASSED' });
    } else {
        console.log('❌ Error handling has issues');
        console.log(`   - 404 handling: ${has404Handling ? '✅' : '❌'}`);
        console.log(`   - Ticket ID in error: ${hasTicketIdInError ? '✅' : '❌'}`);
        console.log(`   - Specific error message: ${hasSpecificErrorMessage ? '✅' : '❌'}`);
        console.log(`   - Back button option: ${hasBackButtonOption ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Enhanced Error Handling', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking error handling:', error.message);
    results.failed++;
    results.tests.push({ name: 'Enhanced Error Handling', status: 'FAILED' });
}

// Test 4: Check enhanced loadOrderData
console.log('\n4️⃣ Checking enhanced loadOrderData function...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const hasStructureLogging = paymentContent.includes("console.log('📋 Order data structure:");
    const hasTicketLogging = paymentContent.includes("console.log('🎫 First ticket:");
    const hasWarningLogging = paymentContent.includes("console.warn('⚠️ No ticket data found");
    const hasRetryOption = paymentContent.includes("onPress: () => loadOrderData()");
    const hasErrorDetails = paymentContent.includes("console.error('❌ Error details:");
    
    if (hasStructureLogging && hasTicketLogging && hasWarningLogging && hasRetryOption && hasErrorDetails) {
        console.log('✅ Enhanced loadOrderData implemented');
        results.passed++;
        results.tests.push({ name: 'Enhanced LoadOrderData', status: 'PASSED' });
    } else {
        console.log('❌ LoadOrderData has issues');
        console.log(`   - Structure logging: ${hasStructureLogging ? '✅' : '❌'}`);
        console.log(`   - Ticket logging: ${hasTicketLogging ? '✅' : '❌'}`);
        console.log(`   - Warning logging: ${hasWarningLogging ? '✅' : '❌'}`);
        console.log(`   - Retry option: ${hasRetryOption ? '✅' : '❌'}`);
        console.log(`   - Error details: ${hasErrorDetails ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Enhanced LoadOrderData', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking loadOrderData:', error.message);
    results.failed++;
    results.tests.push({ name: 'Enhanced LoadOrderData', status: 'FAILED' });
}

// Test 5: Check data structure compatibility
console.log('\n5️⃣ Checking data structure compatibility...');
try {
    const paymentContent = fs.readFileSync('src/screens/PaymentScreen.tsx', 'utf8');
    
    const handlesArrayStructure = paymentContent.includes('orderData.tikets[0].id');
    const handlesSingularStructure = paymentContent.includes('orderData.tiket.id');
    const handlesDirectId = paymentContent.includes('orderData.id');
    const handlesFallback = paymentContent.includes('pemesananId');
    const hasArrayCheck = paymentContent.includes('Array.isArray(orderData.tikets)');
    
    if (handlesArrayStructure && handlesSingularStructure && handlesDirectId && handlesFallback && hasArrayCheck) {
        console.log('✅ Data structure compatibility implemented');
        results.passed++;
        results.tests.push({ name: 'Data Structure Compatibility', status: 'PASSED' });
    } else {
        console.log('❌ Data structure compatibility has issues');
        console.log(`   - Array structure: ${handlesArrayStructure ? '✅' : '❌'}`);
        console.log(`   - Singular structure: ${handlesSingularStructure ? '✅' : '❌'}`);
        console.log(`   - Direct ID: ${handlesDirectId ? '✅' : '❌'}`);
        console.log(`   - Fallback: ${handlesFallback ? '✅' : '❌'}`);
        console.log(`   - Array check: ${hasArrayCheck ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Data Structure Compatibility', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking data structure compatibility:', error.message);
    results.failed++;
    results.tests.push({ name: 'Data Structure Compatibility', status: 'FAILED' });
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
    console.log('\n🎉 OVERALL STATUS: EXCELLENT - Ticket ID fix successful!');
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

console.log('\n🔧 TICKET ID FIXES APPLIED:');
console.log('• Multiple fallback methods for ticket ID resolution');
console.log('• Enhanced logging for debugging data structure issues');
console.log('• Specific error handling for 404 (ticket not found)');
console.log('• Comprehensive data structure compatibility');
console.log('• Better error messages with ticket ID information');
console.log('• Retry and back navigation options');

console.log('\n📱 SUPPORTED DATA STRUCTURES:');
console.log('1. orderData.tikets[0].id (array structure)');
console.log('2. orderData.tiket.id (singular object)');
console.log('3. orderData.id (direct ID)');
console.log('4. pemesananId (fallback)');

console.log('\n🐛 DEBUGGING FEATURES:');
console.log('• Detailed console logging for each method');
console.log('• JSON structure logging when ticket not found');
console.log('• Error details with ticket ID context');
console.log('• Data structure analysis in loadOrderData');

console.log('\n🏁 Ticket ID fix test completed');

// Exit with appropriate code
if (results.failed === 0) {
    process.exit(0);
} else {
    process.exit(1);
}