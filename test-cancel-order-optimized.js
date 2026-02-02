#!/usr/bin/env node

/**
 * Optimized Cancel Order Test Script
 * Tests the cancel order functionality with improved error handling and debugging
 */

const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Test configuration
const TEST_CONFIG = {
    timeout: 10000, // 10 seconds - optimized timeout
    retries: 2,
    retryDelay: 1500
};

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

async function testCancelOrderOptimized() {
    log('cyan', '🧪 Testing Optimized Cancel Order Functionality');
    log('cyan', '='.repeat(50));
    
    try {
        // Step 1: Test API connectivity
        log('blue', '\n1️⃣ Testing API connectivity...');
        const healthResponse = await makeRequest({
            method: 'GET',
            url: `${API_BASE_URL}/test`
        });
        
        if (healthResponse.status === 200) {
            log('green', '✅ API is reachable');
            log('white', `   Response: ${healthResponse.data.message}`);
        }
        
        // Step 2: Test authentication
        log('blue', '\n2️⃣ Testing authentication...');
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
                log('green', '✅ Authentication successful');
                const token = loginResponse.data.data.token;
                
                // Step 3: Get user's orders
                log('blue', '\n3️⃣ Fetching user orders...');
                const ordersResponse = await makeRequest({
                    method: 'GET',
                    url: `${API_BASE_URL}/pemesanan/my`,
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (ordersResponse.status === 200) {
                    const orders = ordersResponse.data.data;
                    log('green', `✅ Found ${orders.length} orders`);
                    
                    // Find a pending order to cancel
                    const pendingOrder = orders.find(order => 
                        order.status_pembayaran === 'pending' || order.status === 'pending'
                    );
                    
                    if (pendingOrder) {
                        log('yellow', `📋 Found pending order: ID ${pendingOrder.id}, Code: ${pendingOrder.kode_booking}`);
                        
                        // Step 4: Test cancel order
                        log('blue', '\n4️⃣ Testing cancel order...');
                        try {
                            const cancelResponse = await makeRequest({
                                method: 'POST',
                                url: `${API_BASE_URL}/pemesanan/${pendingOrder.id}/cancel`,
                                data: {},
                                headers: {
                                    'Authorization': `Bearer ${token}`
                                }
                            });
                            
                            if (cancelResponse.status === 200) {
                                log('green', '✅ Order cancelled successfully!');
                                log('white', `   Updated status: ${cancelResponse.data.data.status_pembayaran}`);
                                
                                // Verify cancellation
                                log('blue', '\n5️⃣ Verifying cancellation...');
                                const verifyResponse = await makeRequest({
                                    method: 'GET',
                                    url: `${API_BASE_URL}/pemesanan/${pendingOrder.id}`,
                                    headers: {
                                        'Authorization': `Bearer ${token}`
                                    }
                                });
                                
                                if (verifyResponse.data.data.status_pembayaran === 'cancelled') {
                                    log('green', '✅ Cancellation verified successfully!');
                                } else {
                                    log('yellow', `⚠️ Status not updated: ${verifyResponse.data.data.status_pembayaran}`);
                                }
                            }
                        } catch (cancelError) {
                            log('red', '❌ Cancel order failed');
                            console.error('Cancel error details:', {
                                status: cancelError.response?.status,
                                message: cancelError.response?.data?.message || cancelError.message,
                                data: cancelError.response?.data,
                                code: cancelError.code
                            });
                            
                            // Provide specific debugging info for 500 errors
                            if (cancelError.response?.status === 500) {
                                log('yellow', '\n🔍 500 Error Debugging:');
                                console.log('   • Check Laravel logs: tail -f storage/logs/laravel.log');
                                console.log('   • Verify PemesananController@cancel method exists');
                                console.log('   • Check database constraints and foreign keys');
                                console.log('   • Ensure order is in cancellable status');
                                console.log('   • Verify database connection');
                            }
                        }
                    } else {
                        log('yellow', '⚠️ No pending orders found to cancel');
                        log('white', '   Create a test order first or check existing order statuses');
                    }
                }
            }
        } catch (authError) {
            log('red', '❌ Authentication failed');
            console.error('Auth error:', authError.response?.data || authError.message);
        }
        
    } catch (error) {
        log('red', '❌ Test failed');
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            status: error.response?.status,
            data: error.response?.data
        });
        
        if (error.code === 'ECONNABORTED') {
            log('yellow', '\n💡 Timeout occurred. Possible solutions:');
            console.log('   • Check internet connection');
            console.log('   • Verify ngrok tunnel is active');
            console.log('   • Increase timeout in config');
        } else if (!error.response) {
            log('yellow', '\n💡 Network error. Possible solutions:');
            console.log('   • Check if ngrok is running');
            console.log('   • Verify the ngrok URL is correct');
            console.log('   • Check firewall settings');
        }
    }
}

// Run the test
if (require.main === module) {
    testCancelOrderOptimized().then(() => {
        log('cyan', '\n🏁 Test completed');
    }).catch((error) => {
        log('red', '\n💥 Test crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { testCancelOrderOptimized };