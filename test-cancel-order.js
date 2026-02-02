// Test script untuk menguji cancel order API
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testCancelOrder() {
    try {
        console.log('🧪 Testing cancel order API...');
        
        // First, let's test if the API is reachable
        console.log('1. Testing API connection...');
        const testResponse = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            }
        });
        console.log('✅ API connection successful:', testResponse.data);
        
        // Test with a sample order ID (you'll need to replace this with a real pending order ID)
        const sampleOrderId = 1; // Replace with actual order ID
        
        console.log(`2. Testing cancel order for ID: ${sampleOrderId}...`);
        const cancelResponse = await axios.post(
            `${API_BASE_URL}/pemesanan/${sampleOrderId}/cancel`,
            {}, // Empty body
            {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                    'Authorization': 'Bearer YOUR_TOKEN_HERE', // Replace with actual token
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            }
        );
        
        console.log('✅ Cancel order successful:', cancelResponse.data);
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
        
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Headers:', error.response.headers);
            console.log('Data:', error.response.data);
        }
    }
}

// Run the test
testCancelOrder();