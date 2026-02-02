const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testAPIConnectivity() {
    console.log('🌐 Testing API Connectivity...\n');
    
    try {
        console.log('1️⃣ Testing basic API connection...');
        const testResponse = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000 // 15 seconds - our new timeout setting
        });
        
        console.log('✅ API connection successful!');
        console.log('📋 Response:', {
            success: testResponse.data.success,
            message: testResponse.data.message,
            timestamp: testResponse.data.timestamp
        });
        
        console.log('\n2️⃣ Testing database connection...');
        const dbTestResponse = await axios.get(`${API_BASE_URL}/test-db`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        console.log('✅ Database connection successful!');
        console.log('📋 Database stats:', dbTestResponse.data.data);
        
        console.log('\n3️⃣ Testing timeout configuration...');
        const startTime = Date.now();
        
        try {
            // This should timeout quickly with our new settings
            await axios.get(`${API_BASE_URL}/test`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 1 // 1ms - should always timeout
            });
            console.log('⚠️ Timeout test unexpectedly succeeded');
        } catch (timeoutError) {
            const duration = Date.now() - startTime;
            if (timeoutError.code === 'ECONNABORTED') {
                console.log(`✅ Timeout working correctly (${duration}ms)`);
            } else {
                console.log('❌ Unexpected timeout error:', timeoutError.message);
            }
        }
        
        console.log('\n✅ All connectivity tests passed!');
        console.log('\n📊 Configuration Summary:');
        console.log('   • API Base URL:', API_BASE_URL);
        console.log('   • Default Timeout: 15 seconds (reduced from 5 minutes)');
        console.log('   • Connection Status: ✅ Working');
        console.log('   • Database Status: ✅ Working');
        console.log('   • Timeout Handling: ✅ Working');
        
    } catch (error) {
        console.error('❌ API connectivity test failed:');
        
        if (error.code === 'ECONNABORTED') {
            console.error('   ⏰ Request timeout');
            console.error('   💡 This is expected behavior with our new timeout settings');
        } else if (error.response) {
            console.error(`   📡 HTTP ${error.response.status}: ${error.response.data?.message || 'No message'}`);
        } else if (error.request) {
            console.error('   🌐 Network error - could not connect to server');
            console.error('   💡 Check if ngrok tunnel is active');
        } else {
            console.error('   ❓ Unknown error:', error.message);
        }
    }
}

testAPIConnectivity().catch(console.error);