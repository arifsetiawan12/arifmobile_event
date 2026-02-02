// Test script untuk menguji cancel order dengan data real
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Fungsi untuk login dan mendapatkan token
async function loginAndGetToken() {
    try {
        console.log('🔐 Attempting to login...');
        
        // Ganti dengan kredensial yang valid
        const loginData = {
            email: 'customer@example.com', // Ganti dengan email yang valid
            password: 'password123' // Ganti dengan password yang valid
        };
        
        const response = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            }
        });
        
        console.log('✅ Login successful');
        return response.data.data.token;
    } catch (error) {
        console.error('❌ Login failed:', error.response?.data || error.message);
        return null;
    }
}

// Fungsi untuk mendapatkan daftar pesanan
async function getMyOrders(token) {
    try {
        console.log('📋 Getting my orders...');
        
        const response = await axios.get(`${API_BASE_URL}/pemesanan/my`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Authorization': `Bearer ${token}`,
            }
        });
        
        console.log('✅ Orders retrieved:', response.data.data.length, 'orders found');
        return response.data.data;
    } catch (error) {
        console.error('❌ Failed to get orders:', error.response?.data || error.message);
        return [];
    }
}

// Fungsi untuk test cancel order dengan ID real
async function testCancelWithRealOrder(token, orderId) {
    try {
        console.log(`🚫 Testing cancel for order ID: ${orderId}`);
        
        // First, get order details
        try {
            const orderResponse = await axios.get(`${API_BASE_URL}/pemesanan/${orderId}`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                    'Authorization': `Bearer ${token}`,
                }
            });
            
            console.log('📋 Order details:', {
                id: orderResponse.data.data.id,
                kode_booking: orderResponse.data.data.kode_booking,
                status_pembayaran: orderResponse.data.data.status_pembayaran,
                event: orderResponse.data.data.event?.nama_event,
                user_id: orderResponse.data.data.user_id
            });
            
            if (orderResponse.data.data.status_pembayaran !== 'pending') {
                console.log('⚠️  Order is not in pending status, cannot cancel');
                return false;
            }
        } catch (error) {
            console.error('❌ Failed to get order details:', error.response?.data || error.message);
            return false;
        }
        
        // Now try to cancel
        const cancelResponse = await axios.post(`${API_BASE_URL}/pemesanan/${orderId}/cancel`, {}, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        
        console.log('✅ Cancel successful:', cancelResponse.data);
        return true;
    } catch (error) {
        console.error('❌ Cancel failed:', {
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            data: error.response?.data,
            errors: error.response?.data?.errors
        });
        return false;
    }
}

// Main test function
async function runRealCancelTest() {
    console.log('🧪 Starting real cancel order test...\n');
    
    // Step 1: Login
    const token = await loginAndGetToken();
    if (!token) {
        console.log('\n❌ Cannot proceed without valid token');
        console.log('💡 Please update the login credentials in this script');
        return;
    }
    
    // Step 2: Get orders
    const orders = await getMyOrders(token);
    if (orders.length === 0) {
        console.log('\n❌ No orders found');
        console.log('💡 Create some orders first to test cancellation');
        return;
    }
    
    // Step 3: Find a pending order to cancel
    const pendingOrders = orders.filter(order => order.status_pembayaran === 'pending');
    
    if (pendingOrders.length === 0) {
        console.log('\n⚠️  No pending orders found to cancel');
        console.log('Available orders:');
        orders.forEach((order, index) => {
            console.log(`  ${index + 1}. ID: ${order.id}, Status: ${order.status_pembayaran}, Event: ${order.event?.nama_event}`);
        });
        return;
    }
    
    console.log(`\n📋 Found ${pendingOrders.length} pending order(s) that can be cancelled:`);
    pendingOrders.forEach((order, index) => {
        console.log(`  ${index + 1}. ID: ${order.id}, Code: ${order.kode_booking}, Event: ${order.event?.nama_event}`);
    });
    
    // Step 4: Test cancel with the first pending order
    const orderToCancel = pendingOrders[0];
    console.log(`\n🚫 Testing cancel with order ID: ${orderToCancel.id}`);
    
    const success = await testCancelWithRealOrder(token, orderToCancel.id);
    
    if (success) {
        console.log('\n🎉 Cancel test successful!');
    } else {
        console.log('\n❌ Cancel test failed - check the error details above');
    }
}

// Run the test
runRealCancelTest().catch(console.error);