#!/usr/bin/env node

/**
 * Create Test Order for Upload Testing
 * Creates a test order so we can test upload functionality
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
    white: '\x1b[37m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(colors[color] + message + colors.reset);
}

async function createTestUploadOrder() {
    log('cyan', '🎫 CREATING TEST ORDER FOR UPLOAD');
    log('cyan', '='.repeat(40));
    
    let token = null;
    
    // Step 1: Login
    log('blue', '\n1️⃣ Logging in...');
    try {
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: 'testcustomer@example.com',
            password: 'password123'
        }, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (loginResponse.status === 200 && loginResponse.data.data.token) {
            token = loginResponse.data.data.token;
            log('green', '✅ Login successful');
        } else {
            throw new Error('Invalid login response');
        }
    } catch (error) {
        log('red', '❌ Login failed:', error.message);
        return;
    }
    
    // Step 2: Get available events
    log('blue', '\n2️⃣ Getting available events...');
    let eventId = null;
    try {
        const eventsResponse = await axios.get(`${API_BASE_URL}/events`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (eventsResponse.status === 200 && eventsResponse.data.data.length > 0) {
            eventId = eventsResponse.data.data[0].id;
            log('green', '✅ Events retrieved');
            log('white', `   Using event ID: ${eventId}`);
            log('white', `   Event: ${eventsResponse.data.data[0].nama_event}`);
        } else {
            throw new Error('No events available');
        }
    } catch (error) {
        log('red', '❌ Failed to get events:', error.message);
        return;
    }
    
    // Step 3: Get event categories
    log('blue', '\n3️⃣ Getting event categories...');
    let categoryId = null;
    try {
        const categoriesResponse = await axios.get(`${API_BASE_URL}/kategori-tiket/event/${eventId}`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (categoriesResponse.status === 200 && categoriesResponse.data.data.length > 0) {
            categoryId = categoriesResponse.data.data[0].id;
            log('green', '✅ Categories retrieved');
            log('white', `   Using category ID: ${categoryId}`);
            log('white', `   Category: ${categoriesResponse.data.data[0].nama_kategori}`);
            log('white', `   Price: Rp ${categoriesResponse.data.data[0].harga.toLocaleString('id-ID')}`);
        } else {
            throw new Error('No categories available');
        }
    } catch (error) {
        log('red', '❌ Failed to get categories:', error.message);
        return;
    }
    
    // Step 4: Create order
    log('blue', '\n4️⃣ Creating test order...');
    let orderId = null;
    try {
        const orderData = {
            event_id: eventId,
            kategori_tiket_id: categoryId,
            jumlah_tiket: 1
        };
        
        log('white', '   Order data:', JSON.stringify(orderData, null, 2));
        
        const orderResponse = await axios.post(`${API_BASE_URL}/pemesanan`, orderData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
        
        if (orderResponse.status === 201 && orderResponse.data.data) {
            orderId = orderResponse.data.data.id;
            log('green', '✅ Order created successfully');
            log('white', `   Order ID: ${orderId}`);
            log('white', `   Booking Code: ${orderResponse.data.data.kode_booking}`);
            log('white', `   Total: Rp ${orderResponse.data.data.total_harga.toLocaleString('id-ID')}`);
            
            // Check if tickets were created
            if (orderResponse.data.data.tikets && orderResponse.data.data.tikets.length > 0) {
                const ticketId = orderResponse.data.data.tikets[0].id;
                log('green', '✅ Tickets created');
                log('white', `   Ticket ID: ${ticketId}`);
                log('white', `   Ticket Code: ${orderResponse.data.data.tikets[0].kode_tiket}`);
                
                log('cyan', '\n🎉 TEST ORDER READY FOR UPLOAD TESTING!');
                log('white', `   Use Ticket ID: ${ticketId} for upload tests`);
                log('white', `   Use Order ID: ${orderId} for payment screen`);
            } else {
                log('yellow', '⚠️ Order created but no tickets found');
            }
        } else {
            throw new Error('Invalid order response');
        }
    } catch (error) {
        log('red', '❌ Failed to create order:', error.response?.data?.message || error.message);
        if (error.response?.data?.errors) {
            log('yellow', '   Validation errors:', JSON.stringify(error.response.data.errors, null, 2));
        }
        return;
    }
    
    log('cyan', '\n🏁 Test order creation completed');
    log('green', '✅ You can now test upload functionality');
}

// Run the script
if (require.main === module) {
    createTestUploadOrder().catch((error) => {
        log('red', '\n💥 Script crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { createTestUploadOrder };