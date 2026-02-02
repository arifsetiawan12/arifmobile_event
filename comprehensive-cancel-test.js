// Comprehensive test untuk mendiagnosis dan memperbaiki masalah cancel order
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Warna untuk output console
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

async function step1_BasicConnectivity() {
    log('blue', '\n🔍 STEP 1: Testing Basic Connectivity');
    log('blue', '=====================================');
    
    try {
        const response = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 10000
        });
        
        log('green', '✅ API Connection: SUCCESS');
        log('green', `   Message: ${response.data.message}`);
        return true;
    } catch (error) {
        log('red', '❌ API Connection: FAILED');
        log('red', `   Error: ${error.message}`);
        return false;
    }
}

async function step2_DatabaseConnection() {
    log('blue', '\n🔍 STEP 2: Testing Database Connection');
    log('blue', '=====================================');
    
    try {
        const response = await axios.get(`${API_BASE_URL}/test-db`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 10000
        });
        
        log('green', '✅ Database Connection: SUCCESS');
        log('green', `   Events: ${response.data.data.events_count}`);
        log('green', `   Users: ${response.data.data.users_count}`);
        log('green', `   Tickets: ${response.data.data.tikets_count}`);
        return true;
    } catch (error) {
        log('red', '❌ Database Connection: FAILED');
        log('red', `   Error: ${error.message}`);
        return false;
    }
}

async function step3_AuthenticationTest() {
    log('blue', '\n🔍 STEP 3: Testing Authentication Endpoints');
    log('blue', '==========================================');
    
    // Test login endpoint
    try {
        await axios.post(`${API_BASE_URL}/auth/login`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            }
        });
        log('red', '❌ Login endpoint returned success with empty data (unexpected)');
        return false;
    } catch (error) {
        if (error.response?.status === 422) {
            log('green', '✅ Login Endpoint: Working (422 validation error expected)');
        } else {
            log('red', `❌ Login Endpoint: Unexpected error ${error.response?.status}`);
            return false;
        }
    }
    
    // Test protected endpoint without auth
    try {
        await axios.get(`${API_BASE_URL}/pemesanan/my`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        log('red', '❌ Protected endpoint accessible without auth (security issue)');
        return false;
    } catch (error) {
        if (error.response?.status === 401) {
            log('green', '✅ Protected Endpoints: Working (401 unauthorized expected)');
            return true;
        } else {
            log('red', `❌ Protected Endpoints: Unexpected error ${error.response?.status}`);
            return false;
        }
    }
}

async function step4_CancelEndpointTest() {
    log('blue', '\n🔍 STEP 4: Testing Cancel Endpoint Structure');
    log('blue', '============================================');
    
    try {
        await axios.post(`${API_BASE_URL}/pemesanan/999/cancel`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            }
        });
        log('red', '❌ Cancel endpoint accessible without auth (security issue)');
        return false;
    } catch (error) {
        if (error.response?.status === 401) {
            log('green', '✅ Cancel Endpoint: Properly protected (401 unauthorized)');
            return true;
        } else if (error.response?.status === 404) {
            log('yellow', '⚠️  Cancel Endpoint: Route not found (check Laravel routes)');
            return false;
        } else if (error.response?.status === 500) {
            log('red', '❌ Cancel Endpoint: Server error (this is the problem!)');
            log('red', `   Error details: ${JSON.stringify(error.response.data, null, 2)}`);
            return false;
        } else {
            log('red', `❌ Cancel Endpoint: Unexpected error ${error.response?.status}`);
            return false;
        }
    }
}

async function step5_RecommendedSolutions() {
    log('blue', '\n💡 STEP 5: Recommended Solutions');
    log('blue', '=================================');
    
    log('yellow', '🔧 Backend Fixes Needed:');
    console.log('   1. Check Laravel logs: tail -f storage/logs/laravel.log');
    console.log('   2. Verify PemesananController@cancel method exists');
    console.log('   3. Check database schema and constraints');
    console.log('   4. Ensure proper error handling in backend');
    
    log('yellow', '\n🔧 Frontend Improvements Applied:');
    console.log('   ✅ Enhanced error handling with specific messages');
    console.log('   ✅ Added pre-validation checks');
    console.log('   ✅ Improved user feedback and retry options');
    console.log('   ✅ Added comprehensive debugging tools');
    
    log('yellow', '\n🧪 Testing Tools Available:');
    console.log('   • debug-cancel-order.js - Full API endpoint testing');
    console.log('   • check-backend-routes.js - Route accessibility check');
    console.log('   • test-auth-and-orders.js - Authentication flow test');
    console.log('   • comprehensive-cancel-test.js - This complete diagnostic');
    
    log('yellow', '\n📱 App Debug Features:');
    console.log('   • 🧪 button in header - Test API connectivity');
    console.log('   • 📊 button in header - Show order debug info');
    console.log('   • Enhanced console logging for all operations');
    console.log('   • Detailed error messages in Indonesian');
}

async function runComprehensiveTest() {
    log('blue', '🧪 COMPREHENSIVE CANCEL ORDER DIAGNOSTIC TEST');
    log('blue', '=============================================');
    
    const results = {
        connectivity: await step1_BasicConnectivity(),
        database: await step2_DatabaseConnection(),
        authentication: await step3_AuthenticationTest(),
        cancelEndpoint: await step4_CancelEndpointTest()
    };
    
    await step5_RecommendedSolutions();
    
    log('blue', '\n📊 DIAGNOSTIC SUMMARY');
    log('blue', '====================');
    
    const passed = Object.values(results).filter(Boolean).length;
    const total = Object.keys(results).length;
    
    Object.entries(results).forEach(([test, result]) => {
        const status = result ? '✅ PASS' : '❌ FAIL';
        const color = result ? 'green' : 'red';
        log(color, `${status} ${test.toUpperCase()}`);
    });
    
    log('blue', `\nOverall: ${passed}/${total} tests passed`);
    
    if (passed === total) {
        log('green', '\n🎉 All infrastructure tests passed!');
        log('green', 'The issue is likely in the backend cancel logic.');
        log('green', 'Check Laravel logs and PemesananController@cancel method.');
    } else {
        log('red', '\n⚠️  Infrastructure issues detected!');
        log('red', 'Fix the failing tests before proceeding with cancel functionality.');
    }
    
    log('blue', '\n🔗 Next Steps:');
    console.log('1. Fix any failing infrastructure tests');
    console.log('2. Check Laravel backend logs for 500 errors');
    console.log('3. Test cancel functionality with valid user credentials');
    console.log('4. Use app debug buttons for real-time testing');
}

// Run the comprehensive test
runComprehensiveTest().catch(error => {
    log('red', `\n💥 Test runner error: ${error.message}`);
    process.exit(1);
});