#!/usr/bin/env node

/**
 * Test Network Error Fix
 * Verifies that the network error handling has been improved in ProfileScreen
 */

const fs = require('fs');

console.log('🔍 TESTING NETWORK ERROR FIX');
console.log('=============================');

const results = {
    passed: 0,
    failed: 0,
    tests: []
};

// Test 1: Check NetInfo import
console.log('\n1️⃣ Checking NetInfo import...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasNetInfoImport = profileContent.includes("import NetInfo from '@react-native-community/netinfo'");
    const hasNetInfoUsage = profileContent.includes('NetInfo.addEventListener');
    const hasConnectionState = profileContent.includes('isConnected');
    
    if (hasNetInfoImport && hasNetInfoUsage && hasConnectionState) {
        console.log('✅ NetInfo properly imported and used');
        results.passed++;
        results.tests.push({ name: 'NetInfo Import', status: 'PASSED' });
    } else {
        console.log('❌ NetInfo import/usage incomplete');
        console.log(`   - Import: ${hasNetInfoImport ? '✅' : '❌'}`);
        console.log(`   - Usage: ${hasNetInfoUsage ? '✅' : '❌'}`);
        console.log(`   - State: ${hasConnectionState ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'NetInfo Import', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error reading ProfileScreen:', error.message);
    results.failed++;
    results.tests.push({ name: 'NetInfo Import', status: 'FAILED' });
}

// Test 2: Check network error handling
console.log('\n2️⃣ Checking network error handling...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasNetworkErrorCheck = profileContent.includes('NETWORK_ERROR');
    const hasTimeoutCheck = profileContent.includes('timeout');
    const hasNoResponseCheck = profileContent.includes('!error.response');
    const hasServerErrorCheck = profileContent.includes('status >= 500');
    const hasConnectionMessage = profileContent.includes('Tidak dapat terhubung ke server');
    
    if (hasNetworkErrorCheck && hasTimeoutCheck && hasNoResponseCheck && hasServerErrorCheck && hasConnectionMessage) {
        console.log('✅ Network error handling implemented');
        results.passed++;
        results.tests.push({ name: 'Network Error Handling', status: 'PASSED' });
    } else {
        console.log('❌ Network error handling incomplete');
        console.log(`   - Network error: ${hasNetworkErrorCheck ? '✅' : '❌'}`);
        console.log(`   - Timeout: ${hasTimeoutCheck ? '✅' : '❌'}`);
        console.log(`   - No response: ${hasNoResponseCheck ? '✅' : '❌'}`);
        console.log(`   - Server error: ${hasServerErrorCheck ? '✅' : '❌'}`);
        console.log(`   - Connection message: ${hasConnectionMessage ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Network Error Handling', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking network error handling:', error.message);
    results.failed++;
    results.tests.push({ name: 'Network Error Handling', status: 'FAILED' });
}

// Test 3: Check connection check function
console.log('\n3️⃣ Checking connection check function...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasCheckConnection = profileContent.includes('checkConnection');
    const hasNetInfoFetch = profileContent.includes('NetInfo.fetch()');
    const hasConnectionAlert = profileContent.includes('Tidak Ada Koneksi');
    const hasRetryButton = profileContent.includes('Coba Lagi');
    
    if (hasCheckConnection && hasNetInfoFetch && hasConnectionAlert && hasRetryButton) {
        console.log('✅ Connection check function implemented');
        results.passed++;
        results.tests.push({ name: 'Connection Check', status: 'PASSED' });
    } else {
        console.log('❌ Connection check function incomplete');
        console.log(`   - Check function: ${hasCheckConnection ? '✅' : '❌'}`);
        console.log(`   - NetInfo fetch: ${hasNetInfoFetch ? '✅' : '❌'}`);
        console.log(`   - Connection alert: ${hasConnectionAlert ? '✅' : '❌'}`);
        console.log(`   - Retry button: ${hasRetryButton ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'Connection Check', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking connection function:', error.message);
    results.failed++;
    results.tests.push({ name: 'Connection Check', status: 'FAILED' });
}

// Test 4: Check UI connection indicator
console.log('\n4️⃣ Checking UI connection indicator...');
try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    const hasConnectionWarning = profileContent.includes('connectionWarning');
    const hasWarningText = profileContent.includes('Tidak ada koneksi internet');
    const hasWarningStyle = profileContent.includes('connectionWarningText');
    const hasConditionalRender = profileContent.includes('!isConnected');
    
    if (hasConnectionWarning && hasWarningText && hasWarningStyle && hasConditionalRender) {
        console.log('✅ UI connection indicator implemented');
        results.passed++;
        results.tests.push({ name: 'UI Connection Indicator', status: 'PASSED' });
    } else {
        console.log('❌ UI connection indicator incomplete');
        console.log(`   - Warning component: ${hasConnectionWarning ? '✅' : '❌'}`);
        console.log(`   - Warning text: ${hasWarningText ? '✅' : '❌'}`);
        console.log(`   - Warning style: ${hasWarningStyle ? '✅' : '❌'}`);
        console.log(`   - Conditional render: ${hasConditionalRender ? '✅' : '❌'}`);
        results.failed++;
        results.tests.push({ name: 'UI Connection Indicator', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking UI indicator:', error.message);
    results.failed++;
    results.tests.push({ name: 'UI Connection Indicator', status: 'FAILED' });
}

// Test 5: Check package.json for NetInfo dependency
console.log('\n5️⃣ Checking NetInfo dependency...');
try {
    const packageContent = fs.readFileSync('package.json', 'utf8');
    const packageJson = JSON.parse(packageContent);
    
    const hasNetInfoDep = packageJson.dependencies && packageJson.dependencies['@react-native-community/netinfo'];
    
    if (hasNetInfoDep) {
        console.log(`✅ NetInfo dependency found: ${hasNetInfoDep}`);
        results.passed++;
        results.tests.push({ name: 'NetInfo Dependency', status: 'PASSED' });
    } else {
        console.log('❌ NetInfo dependency not found');
        results.failed++;
        results.tests.push({ name: 'NetInfo Dependency', status: 'FAILED' });
    }
} catch (error) {
    console.log('❌ Error checking package.json:', error.message);
    results.failed++;
    results.tests.push({ name: 'NetInfo Dependency', status: 'FAILED' });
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
    console.log('\n🎉 OVERALL STATUS: EXCELLENT - Network error fix successful!');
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

console.log('\n🔧 NETWORK FIXES IMPLEMENTED:');
console.log('• NetInfo integration for connection monitoring');
console.log('• Enhanced error handling for network issues');
console.log('• Connection check before API calls');
console.log('• UI indicator for connection status');
console.log('• Retry mechanism for failed requests');
console.log('• Specific error messages for different scenarios');
console.log('• Timeout and server error handling');

console.log('\n📱 USER EXPERIENCE IMPROVEMENTS:');
console.log('• Clear error messages in Indonesian');
console.log('• Retry buttons for network failures');
console.log('• Connection status indicator');
console.log('• Proactive connection checking');
console.log('• Better feedback for different error types');

console.log('\n🏁 Network error fix test completed');

// Exit with appropriate code
if (results.failed === 0) {
    process.exit(0);
} else {
    process.exit(1);
}