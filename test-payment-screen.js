// Test script untuk menguji PaymentScreen API calls
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testPaymentScreenAPIs() {
    console.log('🧪 Testing PaymentScreen API calls...\n');
    
    // Test 1: Basic connectivity
    console.log('1. Testing basic API connectivity...');
    try {
        const response = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('✅ API connection: OK');
    } catch (error) {
        console.log('❌ API connection: FAILED');
        console.log('   Error:', error.message);
        return;
    }
    
    // Test 2: Pemesanan endpoint without auth
    console.log('\n2. Testing pemesanan endpoint structure...');
    try {
        await axios.get(`${API_BASE_URL}/pemesanan/1`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('❌ Pemesanan endpoint accessible without auth (security issue)');
    } catch (error) {
        if (error.response?.status === 401) {
            console.log('✅ Pemesanan endpoint: Properly protected');
        } else if (error.response?.status === 404) {
            console.log('⚠️  Pemesanan endpoint: Route not found');
        } else {
            console.log('❌ Pemesanan endpoint: Unexpected error', error.response?.status);
        }
    }
    
    // Test 3: Tiket endpoint without auth
    console.log('\n3. Testing tiket endpoint structure...');
    try {
        await axios.get(`${API_BASE_URL}/tiket/1`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('❌ Tiket endpoint accessible without auth (security issue)');
    } catch (error) {
        if (error.response?.status === 401) {
            console.log('✅ Tiket endpoint: Properly protected');
        } else if (error.response?.status === 404) {
            console.log('⚠️  Tiket endpoint: Route not found');
        } else {
            console.log('❌ Tiket endpoint: Unexpected error', error.response?.status);
        }
    }
    
    // Test 4: Kategori tiket endpoint (should be public)
    console.log('\n4. Testing kategori tiket endpoint...');
    try {
        await axios.get(`${API_BASE_URL}/kategori-tiket/event/1`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('✅ Kategori tiket endpoint: Accessible');
    } catch (error) {
        if (error.response?.status === 404) {
            console.log('⚠️  Kategori tiket endpoint: No data found (normal if no categories exist)');
        } else {
            console.log('❌ Kategori tiket endpoint: Error', error.response?.status);
        }
    }
    
    console.log('\n📊 Summary:');
    console.log('The PaymentScreen makes these API calls in sequence:');
    console.log('1. pemesananApi.getById(pemesananId) - Get order data');
    console.log('2. tiketApi.getById(ticketId) - Get ticket data (if tickets exist)');
    console.log('3. kategoriTiketApi.getByEvent(eventId) - Get category data (if needed)');
    console.log('');
    console.log('💡 If PaymentScreen is stuck loading, check:');
    console.log('• Valid pemesananId parameter');
    console.log('• User authentication token');
    console.log('• Network connectivity');
    console.log('• Backend server status');
    console.log('• Laravel logs for detailed errors');
    
    console.log('\n🔧 Debugging steps:');
    console.log('1. Check console logs for specific API call failures');
    console.log('2. Use debug button (🧪) in loading screen');
    console.log('3. Verify pemesananId is valid number');
    console.log('4. Check if user is properly authenticated');
    console.log('5. Test with different order IDs');
}

testPaymentScreenAPIs().catch(console.error);