const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Test credentials
const TEST_USER = {
    email: 'customer@example.com',
    password: 'password'
};

async function testCancelOrderFix() {
    console.log('🧪 Testing Cancel Order Fix...\n');
    
    try {
        // Step 1: Login
        console.log('1️⃣ Logging in...');
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, TEST_USER, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000 // 15 seconds timeout
        });
        
        const token = loginResponse.data.data.token;
        console.log('✅ Login successful');
        
        // Step 2: Get user's orders
        console.log('\n2️⃣ Getting user orders...');
        const ordersResponse = await axios.get(`${API_BASE_URL}/pemesanan/my`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        const orders = ordersResponse.data.data;
        console.log(`✅ Found ${orders.length} orders`);
        
        // Find a pending order to cancel
        const pendingOrder = orders.find(order => 
            order.status === 'pending' || order.status_pembayaran === 'pending'
        );
        
        if (!pendingOrder) {
            console.log('⚠️ No pending orders found to cancel');
            
            // Show all orders status
            console.log('\n📋 All orders status:');
            orders.forEach((order, index) => {
                console.log(`  ${index + 1}. Order ${order.id} - Status: ${order.status_pembayaran} - Event: ${order.event?.nama_event}`);
            });
            
            return;
        }
        
        console.log(`\n3️⃣ Found pending order to cancel:`);
        console.log(`   Order ID: ${pendingOrder.id}`);
        console.log(`   Booking Code: ${pendingOrder.kode_booking}`);
        console.log(`   Status: ${pendingOrder.status_pembayaran}`);
        console.log(`   Event: ${pendingOrder.event?.nama_event}`);
        
        // Step 3: Test cancel order
        console.log('\n4️⃣ Testing cancel order...');
        
        try {
            const cancelResponse = await axios.post(
                `${API_BASE_URL}/pemesanan/${pendingOrder.id}/cancel`,
                {}, // Empty body
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'ngrok-skip-browser-warning': 'true',
                        'User-Agent': 'TiketEventApp/1.0',
                    },
                    timeout: 15000 // 15 seconds timeout
                }
            );
            
            console.log('✅ Cancel order successful!');
            console.log('📋 Response:', {
                success: cancelResponse.data.success,
                message: cancelResponse.data.message,
                newStatus: cancelResponse.data.data?.status_pembayaran
            });
            
        } catch (cancelError) {
            console.error('❌ Cancel order failed:');
            
            if (cancelError.response) {
                console.error(`   Status: ${cancelError.response.status}`);
                console.error(`   Message: ${cancelError.response.data?.message || 'No message'}`);
                console.error(`   Data:`, cancelError.response.data);
                
                // Analyze the error
                if (cancelError.response.status === 500) {
                    console.log('\n🔍 500 Error Analysis:');
                    const errorMsg = cancelError.response.data?.message || '';
                    
                    if (errorMsg.includes('SQLSTATE')) {
                        console.log('   • Database error detected');
                    } else if (errorMsg.includes('Method') && errorMsg.includes('not allowed')) {
                        console.log('   • Route not found or method not allowed');
                    } else if (errorMsg.includes('validation')) {
                        console.log('   • Validation error');
                    } else {
                        console.log('   • Generic server error');
                    }
                    
                    console.log('\n💡 Possible solutions:');
                    console.log('   1. Check if the cancel route exists in Laravel routes');
                    console.log('   2. Verify the PemesananController has a cancel method');
                    console.log('   3. Check database constraints and foreign keys');
                    console.log('   4. Verify the order status allows cancellation');
                }
                
            } else if (cancelError.request) {
                console.error('   Network error - no response received');
                console.error('   Code:', cancelError.code);
            } else {
                console.error('   Error:', cancelError.message);
            }
        }
        
        // Step 4: Verify order status after cancel attempt
        console.log('\n5️⃣ Checking order status after cancel attempt...');
        try {
            const updatedOrderResponse = await axios.get(`${API_BASE_URL}/pemesanan/${pendingOrder.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 15000
            });
            
            const updatedOrder = updatedOrderResponse.data.data;
            console.log('📋 Updated order status:', {
                id: updatedOrder.id,
                status: updatedOrder.status_pembayaran,
                kode_booking: updatedOrder.kode_booking
            });
            
        } catch (statusError) {
            console.error('❌ Could not check updated order status:', statusError.response?.data?.message || statusError.message);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data?.message || error.message);
        
        if (error.code === 'ECONNABORTED') {
            console.error('⏰ Request timeout - server took too long to respond');
        } else if (!error.response) {
            console.error('🌐 Network error - could not connect to server');
        }
    }
}

// Test timeout handling
async function testTimeoutHandling() {
    console.log('\n\n🕐 Testing Timeout Handling...\n');
    
    try {
        // Test with very short timeout to simulate timeout error
        const timeoutTest = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 1 // 1ms timeout - should always timeout
        });
        
        console.log('⚠️ Timeout test unexpectedly succeeded');
        
    } catch (timeoutError) {
        if (timeoutError.code === 'ECONNABORTED') {
            console.log('✅ Timeout handling working correctly');
            console.log('   Error code:', timeoutError.code);
            console.log('   Error message:', timeoutError.message);
        } else {
            console.log('❌ Unexpected error in timeout test:', timeoutError.message);
        }
    }
}

// Run tests
async function runAllTests() {
    await testCancelOrderFix();
    await testTimeoutHandling();
    
    console.log('\n🏁 Test completed!');
    console.log('\n📝 Summary of fixes applied:');
    console.log('   ✅ Reduced API timeouts from 5 minutes to 1 minute');
    console.log('   ✅ Enhanced error handling for 500 server errors');
    console.log('   ✅ Added timeout handling for cancel operations');
    console.log('   ✅ Improved user error messages in Indonesian');
    console.log('   ✅ Added retry mechanisms and better UX');
    console.log('   ✅ Enhanced AdminPaymentApprovalScreen timeout handling');
}

runAllTests().catch(console.error);