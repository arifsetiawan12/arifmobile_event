// Debug script untuk menguji cancel order API dengan berbagai skenario
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Fungsi untuk test koneksi dasar
async function testBasicConnection() {
    console.log('\n🔍 1. Testing basic API connection...');
    try {
        const response = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 10000
        });
        console.log('✅ Basic connection successful:', response.data);
        return true;
    } catch (error) {
        console.error('❌ Basic connection failed:', error.message);
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Data:', error.response.data);
        }
        return false;
    }
}

// Fungsi untuk test auth endpoint
async function testAuthEndpoint() {
    console.log('\n🔍 2. Testing auth endpoint...');
    try {
        // Test login endpoint (should return 422 for missing data, not 500)
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            },
            timeout: 10000
        });
        console.log('✅ Auth endpoint accessible');
        return true;
    } catch (error) {
        if (error.response && error.response.status === 422) {
            console.log('✅ Auth endpoint working (422 expected for empty login)');
            return true;
        } else {
            console.error('❌ Auth endpoint error:', error.response?.status, error.message);
            return false;
        }
    }
}

// Fungsi untuk test cancel endpoint tanpa auth
async function testCancelEndpointNoAuth() {
    console.log('\n🔍 3. Testing cancel endpoint without auth...');
    try {
        const response = await axios.post(`${API_BASE_URL}/pemesanan/1/cancel`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            },
            timeout: 10000
        });
        console.log('✅ Cancel endpoint accessible');
        return true;
    } catch (error) {
        if (error.response && error.response.status === 401) {
            console.log('✅ Cancel endpoint working (401 expected without auth)');
            return true;
        } else {
            console.error('❌ Cancel endpoint error:', error.response?.status, error.message);
            if (error.response) {
                console.log('Response data:', error.response.data);
            }
            return false;
        }
    }
}

// Fungsi untuk test dengan token dummy
async function testCancelWithDummyToken() {
    console.log('\n🔍 4. Testing cancel endpoint with dummy token...');
    try {
        const response = await axios.post(`${API_BASE_URL}/pemesanan/1/cancel`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
                'Authorization': 'Bearer dummy-token-for-testing',
            },
            timeout: 10000
        });
        console.log('✅ Cancel with dummy token successful');
        return true;
    } catch (error) {
        console.log('Status:', error.response?.status);
        if (error.response?.status === 401) {
            console.log('✅ Cancel endpoint working (401 expected with invalid token)');
            return true;
        } else if (error.response?.status === 404) {
            console.log('✅ Cancel endpoint working (404 expected for non-existent order)');
            return true;
        } else if (error.response?.status === 500) {
            console.error('❌ Server error (500) - this is the problem!');
            console.log('Error details:', error.response.data);
            return false;
        } else {
            console.error('❌ Unexpected error:', error.response?.status, error.message);
            return false;
        }
    }
}

// Fungsi untuk test database connection
async function testDatabaseConnection() {
    console.log('\n🔍 5. Testing database connection...');
    try {
        const response = await axios.get(`${API_BASE_URL}/test-db`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 10000
        });
        console.log('✅ Database connection successful:', response.data);
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Data:', error.response.data);
        }
        return false;
    }
}

// Main test function
async function runAllTests() {
    console.log('🧪 Starting comprehensive cancel order debug tests...\n');
    
    const results = {
        basicConnection: await testBasicConnection(),
        authEndpoint: await testAuthEndpoint(),
        cancelEndpointNoAuth: await testCancelEndpointNoAuth(),
        cancelWithDummyToken: await testCancelWithDummyToken(),
        databaseConnection: await testDatabaseConnection(),
    };
    
    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    Object.entries(results).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
    });
    
    const allPassed = Object.values(results).every(result => result);
    
    if (allPassed) {
        console.log('\n🎉 All tests passed! The cancel endpoint should work.');
        console.log('💡 The issue might be:');
        console.log('   • Invalid authentication token');
        console.log('   • Order ID does not exist');
        console.log('   • Order is in wrong status for cancellation');
        console.log('   • Backend validation error');
    } else {
        console.log('\n⚠️  Some tests failed. Check the errors above.');
        console.log('💡 Common issues:');
        console.log('   • ngrok tunnel expired or changed');
        console.log('   • Backend server not running');
        console.log('   • Database connection issues');
        console.log('   • Laravel route configuration problems');
    }
    
    console.log('\n🔧 Next steps:');
    console.log('1. Run this script: node debug-cancel-order.js');
    console.log('2. Check Laravel logs for detailed error messages');
    console.log('3. Verify the PemesananController@cancel method exists');
    console.log('4. Test with a real auth token and valid order ID');
}

// Run the tests
runAllTests().catch(console.error);