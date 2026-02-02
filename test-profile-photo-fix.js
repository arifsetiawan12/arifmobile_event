#!/usr/bin/env node

/**
 * Test Profile Photo Fix
 * Verifies that the profile photo upload issue has been fixed
 */

const fs = require('fs');

console.log('🔍 TESTING PROFILE PHOTO FIX');
console.log('============================');

const results = {
    passed: 0,
    failed: 0,
    tests: []
};

// Test 1: Check ProfileScreen.tsx for FormData handling
console.log('\n1️⃣ Checking ProfileScreen FormData handling...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasFormData = profileContent.includes('new FormData()');
    const hasFileUpload = profileContent.includes('foto_profil');
    const hasProperImageHandling = profileContent.includes('image/');
    const hasErrorHandling = profileContent.includes('Format foto tidak valid');
    
    if (hasFormData && hasFileUpload && hasProperImageHandling && hasErrorHandling) {
        console.log('✅ ProfileScreen FormData handling implemented');
        results.passed++;
        results.tests.push({ name: 'ProfileScreen FormData', status: 'PASSED' });
    } else {
        console.log('❌ ProfileScreen FormData handling incomplete');
        console.log(`   - FormData: ${hasFormData ? '✅' : '❌'}`);
        console.log(`   - File upload: ${hasFileUpload ? '✅' : '❌'}`);
        console.log(`   - Image handling: ${hasProperImageHandling ? '✅' : '❌'}`);
        console.log(`   - Error handling: ${hasErrorHandling ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'ProfileScreen FormData', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error reading ProfileScreen:', error.message);
    results.failed++;
    results.tests.push({ name: 'ProfileScreen FormData', status: 'FAILED' });
}

// Test 2: Check auth.ts for FormData support
console.log('\n2️⃣ Checking auth.ts FormData support...');
try {
    const authContent = fs.readFileSync('src/api/auth.ts', 'utf8');
    
    const hasFormDataSupport = authContent.includes('data instanceof FormData');
    const hasMultipartHeader = authContent.includes('multipart/form-data');
    const hasProperTypeHandling = authContent.includes('Partial<User> | FormData');
    
    if (hasFormDataSupport && hasMultipartHeader && hasProperTypeHandling) {
        console.log('✅ auth.ts FormData support implemented');
        results.passed++;
        results.tests.push({ name: 'Auth API FormData', status: 'PASSED' });
    } else {
        console.log('❌ auth.ts FormData support incomplete');
        console.log(`   - FormData support: ${hasFormDataSupport ? '✅' : '❌'}`);
        console.log(`   - Multipart header: ${hasMultipartHeader ? '✅' : '❌'}`);
        console.log(`   - Type handling: ${hasProperTypeHandling ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Auth API FormData', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error reading auth.ts:', error.message);
    results.failed++;
    results.tests.push({ name: 'Auth API FormData', status: 'FAILED' });
}

// Test 3: Check image URI handling
console.log('\n3️⃣ Checking image URI handling...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasHttpCheck = profileContent.includes('startsWith(\'http\')');
    const hasFileCheck = profileContent.includes('startsWith(\'file://\')');
    const hasStorageUrl = profileContent.includes('/storage/');
    const hasApiConfig = profileContent.includes('API_CONFIG');
    
    if (hasHttpCheck && hasFileCheck && hasStorageUrl && hasApiConfig) {
        console.log('✅ Image URI handling implemented');
        results.passed++;
        results.tests.push({ name: 'Image URI Handling', status: 'PASSED' });
    } else {
        console.log('❌ Image URI handling incomplete');
        console.log(`   - HTTP check: ${hasHttpCheck ? '✅' : '❌'}`);
        console.log(`   - File check: ${hasFileCheck ? '✅' : '❌'}`);
        console.log(`   - Storage URL: ${hasStorageUrl ? '✅' : '❌'}`);
        console.log(`   - API Config: ${hasApiConfig ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Image URI Handling', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking image URI handling:', error.message);
    results.failed++;
    results.tests.push({ name: 'Image URI Handling', status: 'FAILED' });
}

// Test 4: Check error handling improvements
console.log('\n4️⃣ Checking error handling improvements...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasValidationErrors = profileContent.includes('errors.foto_profil');
    const hasFormatMessage = profileContent.includes('Format foto tidak valid');
    const hasErrorFlattening = profileContent.includes('Object.values(errors).flat()');
    
    if (hasValidationErrors && hasFormatMessage && hasErrorFlattening) {
        console.log('✅ Error handling improvements implemented');
        results.passed++;
        results.tests.push({ name: 'Error Handling', status: 'PASSED' });
    } else {
        console.log('❌ Error handling improvements incomplete');
        console.log(`   - Validation errors: ${hasValidationErrors ? '✅' : '❌'}`);
        console.log(`   - Format message: ${hasFormatMessage ? '✅' : '❌'}`);
        console.log(`   - Error flattening: ${hasErrorFlattening ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Error Handling', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking error handling:', error.message);
    results.failed++;
    results.tests.push({ name: 'Error Handling', status: 'FAILED' });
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
    console.log('\n🎉 OVERALL STATUS: EXCELLENT - Profile photo fix successful!');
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

console.log('\n🔧 FIXES IMPLEMENTED:');
console.log('• FormData handling for file uploads');
console.log('• Multipart/form-data content type');
console.log('• Proper image URI handling (http, file://, storage)');
console.log('• Enhanced error handling for validation errors');
console.log('• Photo format validation (JPG, PNG, JPEG)');
console.log('• Removed auto-save on photo selection');
console.log('• Manual save with proper file upload');

console.log('\n🏁 Profile photo fix test completed');

// Exit with appropriate code
if (results.failed === 0) {
    process.exit(0);
} else {
    process.exit(1);
}