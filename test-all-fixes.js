#!/usr/bin/env node

/**
 * Comprehensive Test Script for All Error Fixes
 * Tests all the fixes applied to resolve app errors
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Colors for console output
const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(colors[color] + message + colors.reset);
}

// Test configuration with optimized timeouts
const TEST_CONFIG = {
    timeout: 10000, // 10 seconds - optimized timeout
    retries: 2,
    retryDelay: 1500
};

// Helper function to make API requests with retry logic
async function makeRequest(config, retries = TEST_CONFIG.retries) {
    try {
        const response = await axios({
            ...config,
            timeout: TEST_CONFIG.timeout,
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json',
                ...config.headers
            }
        });
        return response;
    } catch (error) {
        if (retries > 0 && (error.code === 'ECONNABORTED' || !error.response)) {
            log('yellow', `⏳ Request failed, retrying... (${retries} attempts left)`);
            await new Promise(resolve => setTimeout(resolve, TEST_CONFIG.retryDelay));
            return makeRequest(config, retries - 1);
        }
        throw error;
    }
}

async function testAllFixes() {
    log('cyan', '🧪 COMPREHENSIVE ERROR FIXES TEST');
    log('cyan', '='.repeat(50));
    
    const results = {
        passed: 0,
        failed: 0,
        tests: []
    };
    
    // Test 1: API Connectivity (Fixed timeout issues)
    log('blue', '\n1️⃣ Testing API Connectivity (Timeout Fix)...');
    try {
        const startTime = Date.now();
        const response = await makeRequest({
            method: 'GET',
            url: `${API_BASE_URL}/test`
        });
        const duration = Date.now() - startTime;
        
        if (response.status === 200 && duration < 10000) {
            log('green', `✅ API connectivity test passed (${duration}ms)`);
            results.passed++;
            results.tests.push({ name: 'API Connectivity', status: 'PASSED', duration });
        } else {
            throw new Error(`Slow response: ${duration}ms`);
        }
    } catch (error) {
        log('red', '❌ API connectivity test failed:', error.message);
        results.failed++;
        results.tests.push({ name: 'API Connectivity', status: 'FAILED', error: error.message });
    }
    
    // Test 2: Authentication Flow (Fixed token management)
    log('blue', '\n2️⃣ Testing Authentication Flow (Token Management Fix)...');
    try {
        const loginResponse = await makeRequest({
            method: 'POST',
            url: `${API_BASE_URL}/auth/login`,
            data: {
                email: 'testcustomer@example.com',
                password: 'password123'
            }
        });
        
        if (loginResponse.status === 200 && loginResponse.data.data.token) {
            log('green', '✅ Authentication test passed');
            results.passed++;
            results.tests.push({ name: 'Authentication', status: 'PASSED' });
            
            const token = loginResponse.data.data.token;
            
            // Test token validation
            try {
                const profileResponse = await makeRequest({
                    method: 'GET',
                    url: `${API_BASE_URL}/profile`,
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (profileResponse.status === 200) {
                    log('green', '✅ Token validation test passed');
                    results.passed++;
                    results.tests.push({ name: 'Token Validation', status: 'PASSED' });
                } else {
                    throw new Error('Invalid token response');
                }
            } catch (tokenError) {
                log('red', '❌ Token validation test failed:', tokenError.message);
                results.failed++;
                results.tests.push({ name: 'Token Validation', status: 'FAILED', error: tokenError.message });
            }
        } else {
            throw new Error('Invalid login response');
        }
    } catch (error) {
        log('red', '❌ Authentication test failed:', error.message);
        results.failed++;
        results.tests.push({ name: 'Authentication', status: 'FAILED', error: error.message });
    }
    
    // Test 3: Network Connectivity Detection (Fixed NetInfo)
    log('blue', '\n3️⃣ Testing Network Connectivity Detection (NetInfo Fix)...');
    try {
        // Test if NetInfo is properly installed
        const packageJsonPath = path.join(__dirname, 'package.json');
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        
        if (packageJson.dependencies['@react-native-community/netinfo']) {
            log('green', '✅ NetInfo dependency installed');
            results.passed++;
            results.tests.push({ name: 'NetInfo Installation', status: 'PASSED' });
        } else {
            throw new Error('NetInfo not installed');
        }
    } catch (error) {
        log('red', '❌ NetInfo test failed:', error.message);
        results.failed++;
        results.tests.push({ name: 'NetInfo Installation', status: 'FAILED', error: error.message });
    }
    
    // Test 4: Upload Configuration (Fixed 422 errors)
    log('blue', '\n4️⃣ Testing Upload Configuration (422 Error Fix)...');
    try {
        const configResponse = await makeRequest({
            method: 'GET',
            url: `${API_BASE_URL}/public/upload/limits`
        });
        
        if (configResponse.status === 200) {
            const config = configResponse.data.data;
            log('green', '✅ Upload configuration test passed');
            log('white', `   Max file size: ${config.max_file_size_mb}MB`);
            log('white', `   Allowed types: ${config.allowed_image_types.join(', ')}`);
            results.passed++;
            results.tests.push({ name: 'Upload Configuration', status: 'PASSED', config });
        } else {
            throw new Error('Invalid config response');
        }
    } catch (error) {
        log('red', '❌ Upload configuration test failed:', error.message);
        results.failed++;
        results.tests.push({ name: 'Upload Configuration', status: 'FAILED', error: error.message });
    }
    
    // Test 5: Error Handling (Fixed response validation)
    log('blue', '\n5️⃣ Testing Error Handling (Response Validation Fix)...');
    try {
        // Test 404 error handling
        try {
            await makeRequest({
                method: 'GET',
                url: `${API_BASE_URL}/nonexistent-endpoint`
            });
        } catch (error) {
            if (error.response && error.response.status === 404) {
                log('green', '✅ 404 error handling test passed');
                results.passed++;
                results.tests.push({ name: '404 Error Handling', status: 'PASSED' });
            } else {
                throw new Error('Unexpected error type');
            }
        }
        
        // Test 401 error handling
        try {
            await makeRequest({
                method: 'GET',
                url: `${API_BASE_URL}/profile`,
                headers: {
                    'Authorization': 'Bearer invalid-token'
                }
            });
        } catch (error) {
            if (error.response && error.response.status === 401) {
                log('green', '✅ 401 error handling test passed');
                results.passed++;
                results.tests.push({ name: '401 Error Handling', status: 'PASSED' });
            } else {
                throw new Error('Unexpected error type');
            }
        }
    } catch (error) {
        log('red', '❌ Error handling test failed:', error.message);
        results.failed++;
        results.tests.push({ name: 'Error Handling', status: 'FAILED', error: error.message });
    }
    
    // Test 6: File Structure (Check if all new files exist)
    log('blue', '\n6️⃣ Testing File Structure (New Files Check)...');
    const requiredFiles = [
        'src/utils/connectionTester.ts',
        'src/utils/errorHandler.ts',
        'src/components/ErrorBoundary.tsx'
    ];
    
    let fileTestsPassed = 0;
    for (const file of requiredFiles) {
        const filePath = path.join(__dirname, file);
        if (fs.existsSync(filePath)) {
            log('green', `✅ ${file} exists`);
            fileTestsPassed++;
        } else {
            log('red', `❌ ${file} missing`);
        }
    }
    
    if (fileTestsPassed === requiredFiles.length) {
        log('green', '✅ All required files exist');
        results.passed++;
        results.tests.push({ name: 'File Structure', status: 'PASSED' });
    } else {
        log('red', `❌ Missing ${requiredFiles.length - fileTestsPassed} files`);
        results.failed++;
        results.tests.push({ name: 'File Structure', status: 'FAILED', missing: requiredFiles.length - fileTestsPassed });
    }
    
    // Test 7: TypeScript Compilation (Check for syntax errors)
    log('blue', '\n7️⃣ Testing TypeScript Compilation (Syntax Fix)...');
    try {
        const { execSync } = require('child_process');
        
        // Run TypeScript check on key files
        const keyFiles = [
            'src/screens/PaymentScreen.tsx',
            'src/context/AuthContext.tsx',
            'src/api/client.ts',
            'src/utils/networkUtils.ts'
        ];
        
        let compilationPassed = true;
        for (const file of keyFiles) {
            try {
                execSync(`npx tsc --noEmit --skipLibCheck ${file}`, { 
                    stdio: 'pipe',
                    timeout: 30000 
                });
                log('green', `✅ ${file} compiles without errors`);
            } catch (compileError) {
                log('red', `❌ ${file} has compilation errors`);
                compilationPassed = false;
            }
        }
        
        if (compilationPassed) {
            results.passed++;
            results.tests.push({ name: 'TypeScript Compilation', status: 'PASSED' });
        } else {
            results.failed++;
            results.tests.push({ name: 'TypeScript Compilation', status: 'FAILED' });
        }
    } catch (error) {
        log('yellow', '⚠️ TypeScript compilation test skipped (tsc not available)');
        results.tests.push({ name: 'TypeScript Compilation', status: 'SKIPPED' });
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
        log('green', '\n🎉 OVERALL STATUS: GOOD - Most fixes are working correctly!');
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
        if (test.duration) {
            log('blue', `   Duration: ${test.duration}ms`);
        }
    });
    
    return results;
}

// Run the comprehensive test
if (require.main === module) {
    testAllFixes().then((results) => {
        log('cyan', '\n🏁 All tests completed');
        
        // Exit with appropriate code
        if (results.failed === 0) {
            process.exit(0);
        } else {
            process.exit(1);
        }
    }).catch((error) => {
        log('red', '\n💥 Test suite crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { testAllFixes };