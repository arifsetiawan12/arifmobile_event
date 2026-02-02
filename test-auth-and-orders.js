// Test script untuk mengecek authentication dan orders saat ini
const AsyncStorage = require('@react-native-async-storage/async-storage');
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function checkCurrentAuth() {
    try {
        console.log('🔐 Checking current authentication...');
        
        // Simulate getting token from AsyncStorage (in real app)
        // For testing, we'll try to get it from a test login
        
        // First, let's test with a dummy token to see the response
        const testResponse = await axios.get(`${API_BASE_URL}/pemesanan/my`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Authorization': 'Bearer test-token',
            }
        });
        
        console.log('Auth test result:', testResponse.data);
    } catch (error) {
        console.log('Auth test status:', error.response?.status);
        if (error.response?.status === 401) {
            console.log('✅ Auth endpoint working (401 expected with invalid token)');
        } else {
            console.error('❌ Unexpected auth error:', error.response?.data || error.message);
        }
    }
}

async function testLoginFlow() {
    try {
        console.log('\n🔐 Testing login flow...');
        
        // Test with common credentials (update these if you know valid ones)
        const testCredentials = [
            { email: 'admin@example.com', password: 'password' },
            { email: 'customer@example.com', password: 'password' },
            { email: 'user@example.com', password: 'password123' },
            { email: 'test@test.com', password: 'password' }
        ];
        
        for (const cred of testCredentials) {
            try {
                console.log(`Trying login with: ${cred.email}`);
                
                const response = await axios.post(`${API_BASE_URL}/auth/login`, cred, {
                    headers: {
                        'ngrok-skip-browser-warning': 'true',
                        'User-Agent': 'TiketEventApp/1.0',
                        'Content-Type': 'application/json',
                    }
                });
                
                console.log('✅ Login successful with:', cred.email);
                const token = response.data.data.token;
                
                // Now test getting orders with this token
                await testOrdersWithToken(token);
                return token;
                
            } catch (error) {
                if (error.response?.status === 401) {
                    console.log(`❌ Invalid credentials for: ${cred.email}`);
                } else if (error.response?.status === 422) {
                    console.log(`❌ Validation error for: ${cred.email}`, error.response.data.errors);
                } else {
                    console.log(`❌ Login error for ${cred.email}:`, error.response?.status, error.message);
                }
            }
        }
        
        console.log('❌ No valid credentials found');
        return null;
    } catch (error) {
        console.error('❌ Login flow error:', error.message);
        return null;
    }
}

async function testOrdersWithToken(token) {
    try {
        console.log('\n📋 Testing orders with valid token...');
        
        const response = await axios.get(`${API_BASE_URL}/pemesanan/my`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Authorization': `Bearer ${token}`,
            }
        });
        
        const orders = response.data.data;
        console.log(`✅ Found ${orders.length} orders`);
        
        orders.forEach((order, index) => {
            console.log(`Order ${index + 1}:`, {
                id: order.id,
                kode_booking: order.kode_booking,
                status_pembayaran: order.status_pembayaran,
                event: order.event?.nama_event,
                canCancel: order.status_pembayaran === 'pending'
            });
        });
        
        // Test cancel with first pending order
        const pendingOrder = orders.find(order => order.status_pembayaran === 'pending');
        if (pendingOrder) {
            console.log(`\n🚫 Testing cancel with pending order ID: ${pendingOrder.id}`);
            await testCancelOrder(token, pendingOrder.id);
        } else {
            console.log('\n⚠️  No pending orders found to test cancel');
        }
        
    } catch (error) {
        console.error('❌ Orders test error:', error.response?.data || error.message);
    }
}

async function testCancelOrder(token, orderId) {
    try {
        const response = await axios.post(`${API_BASE_URL}/pemesanan/${orderId}/cancel`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        
        console.log('✅ Cancel successful:', response.data);
    } catch (error) {
        console.error('❌ Cancel failed:', {
            status: error.response?.status,
            message: error.response?.data?.message,
            data: error.response?.data,
            errors: error.response?.data?.errors
        });
        
        if (error.response?.status === 500) {
            console.log('\n🔍 Server error (500) details:');
            console.log('This is the exact error the app is experiencing!');
            console.log('Check Laravel logs for more details about this 500 error.');
        }
    }
}

async function runAuthAndOrderTest() {
    console.log('🧪 Starting authentication and order test...\n');
    
    await checkCurrentAuth();
    const token = await testLoginFlow();
    
    if (!token) {
        console.log('\n💡 To test with real data:');
        console.log('1. Update the credentials in testCredentials array');
        console.log('2. Or create a test user in your Laravel backend');
        console.log('3. Make sure the user has some orders to test with');
    }
}

runAuthAndOrderTest().catch(console.error);