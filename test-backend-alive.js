const axios = require('axios');

const BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testBackendAlive() {
    console.log('🔍 Testing if backend is alive and accessible...\n');
    
    try {
        // Test 1: Simple GET request to check if backend responds
        console.log('1️⃣ Testing basic connectivity...');
        const response = await axios.get(`${BASE_URL}/auth/login`, {
            headers: {
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            validateStatus: () => true // Accept any status code
        });
        
        console.log('✅ Backend is responding!');
        console.log(`   Status: ${response.status}`);
        console.log(`   Message: ${response.data.message || 'No message'}`);
        
        if (response.status === 405) {
            console.log('   ℹ️  405 Method Not Allowed is expected for GET on login endpoint');
            console.log('   ✅ This confirms backend is alive and accessible!\n');
        }
        
        // Test 2: Try actual login
        console.log('2️⃣ Testing login endpoint...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'testcustomer@example.com',
            password: 'password123'
        }, {
            headers: {
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            }
        });
        
        console.log('✅ Login successful!');
        console.log(`   Token: ${loginResponse.data.data.token.substring(0, 20)}...`);
        console.log(`   User: ${loginResponse.data.data.user.name}`);
        console.log(`   Email: ${loginResponse.data.data.user.email}\n`);
        
        console.log('✅ BACKEND IS FULLY OPERATIONAL!');
        console.log('   The issue is in the React Native app, not the backend.\n');
        
        return true;
        
    } catch (error) {
        if (error.response) {
            console.log('⚠️  Backend responded with error:');
            console.log(`   Status: ${error.response.status}`);
            console.log(`   Message: ${error.response.data.message || 'No message'}`);
            
            if (error.response.status === 405) {
                console.log('\n✅ Backend is alive! (405 is expected for wrong HTTP method)');
                return true;
            }
        } else if (error.request) {
            console.error('❌ BACKEND IS NOT ACCESSIBLE!');
            console.error('   No response received from server');
            console.error(`   Error: ${error.message}`);
            console.error('\n   Possible causes:');
            console.error('   • Backend server is not running');
            console.error('   • ngrok tunnel is down');
            console.error('   • URL is incorrect');
            console.error('   • Firewall blocking connection');
            return false;
        } else {
            console.error('❌ Request setup error:', error.message);
            return false;
        }
    }
}

testBackendAlive();
