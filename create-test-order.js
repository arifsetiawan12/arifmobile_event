#!/usr/bin/env node

/**
 * Create Test Order Script
 * Creates a test order for testing cancel functionality
 */

const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Colors for console output
const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(colors[color] + message + colors.reset);
}

async function createTestOrder() {
    log('cyan', '🎫 Creating Test Order for Cancel Testing');
    log('cyan', '='.repeat(40));
    
    try {
        // Step 1: Login
        log('blue', '\n1️⃣ Logging in...');
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: 'testcustomer@example.com',
            password: 'password123'
        }, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0'
            },
            timeout: 10000
        });
        
        if (loginResponse.status === 200 && loginResponse.data.data.token) {
            log('green', '✅ Login successful');
            const token = loginResponse.data.data.token;
            
            // Step 2: Get available events
            log('blue', '\n2️⃣ Fetching available events...');
            const eventsResponse = await axios.get(`${API_BASE_URL}/events`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0'
                },
                timeout: 10000
            });
            
            if (eventsResponse.status === 200 && eventsResponse.data.data.length > 0) {
                const event = eventsResponse.data.data[0];
                log('green', `✅ Found event: ${event.nama_event} (ID: ${event.id})`);
                
                // Step 3: Get event categories
                log('blue', '\n3️⃣ Fetching event categories...');
                const categoriesResponse = await axios.get(`${API_BASE_URL}/events/${event.id}/kategori`, {
                    headers: {
                        'ngrok-skip-browser-warning': 'true',
                        'User-Agent': 'TiketEventApp/1.0'
                    },
                    timeout: 10000
                });
                
                if (categoriesResponse.status === 200 && categoriesResponse.data.data.length > 0) {
                    const category = categoriesResponse.data.data[0];
                    log('green', `✅ Found category: ${category.nama_kategori} (ID: ${category.id})`);
                    
                    // Step 4: Create order
                    log('blue', '\n4️⃣ Creating test order...');
                    const orderData = {
                        event_id: event.id,
                        kategori_tiket_id: category.id,
                        jumlah_tiket: 1,
                        metode_pembayaran: 'transfer_bank'
                    };
                    
                    const orderResponse = await axios.post(`${API_BASE_URL}/pemesanan`, orderData, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'ngrok-skip-browser-warning': 'true',
                            'User-Agent': 'TiketEventApp/1.0',
                            'Content-Type': 'application/json'
                        },
                        timeout: 15000
                    });
                    
                    if (orderResponse.status === 200 || orderResponse.status === 201) {
                        const order = orderResponse.data.data;
                        log('green', '✅ Test order created successfully!');
                        log('white', `   Order ID: ${order.id}`);
                        log('white', `   Booking Code: ${order.kode_booking}`);
                        log('white', `   Status: ${order.status_pembayaran}`);
                        log('white', `   Total: Rp ${order.total_harga?.toLocaleString('id-ID')}`);
                        
                        // Step 5: Verify order can be cancelled
                        log('blue', '\n5️⃣ Verifying order is cancellable...');
                        if (order.status_pembayaran === 'pending') {
                            log('green', '✅ Order is in pending status and can be cancelled');
                            log('cyan', '\n🎯 Ready for cancel testing!');
                            log('white', `   Run: node test-cancel-order-optimized.js`);
                        } else {
                            log('yellow', `⚠️ Order status is ${order.status_pembayaran}, may not be cancellable`);
                        }
                        
                    } else {
                        log('red', '❌ Failed to create order');
                        console.error('Order response:', orderResponse.data);
                    }
                } else {
                    log('red', '❌ No categories found for event');
                }
            } else {
                log('red', '❌ No events found');
            }
        } else {
            log('red', '❌ Login failed');
        }
        
    } catch (error) {
        log('red', '❌ Error creating test order');
        console.error('Error details:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            code: error.code
        });
        
        if (error.response?.status === 422) {
            log('yellow', '\n💡 Validation error. Check:');
            console.log('   • Event ID exists');
            console.log('   • Category ID exists');
            console.log('   • Required fields are provided');
        } else if (error.response?.status === 500) {
            log('yellow', '\n💡 Server error. Check:');
            console.log('   • Laravel logs for detailed error');
            console.log('   • Database connection');
            console.log('   • PemesananController@store method');
        }
    }
}

// Run the script
if (require.main === module) {
    createTestOrder().then(() => {
        log('cyan', '\n🏁 Script completed');
    }).catch((error) => {
        log('red', '\n💥 Script crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { createTestOrder };