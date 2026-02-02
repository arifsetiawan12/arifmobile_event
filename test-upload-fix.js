#!/usr/bin/env node

/**
 * Test Upload Fix - Verify Upload Functionality
 * Tests the upload system to ensure it works correctly
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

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

async function testUploadFix() {
    log('cyan', '🧪 TESTING UPLOAD FIX');
    log('cyan', '='.repeat(40));
    
    let token = null;
    
    // Step 1: Login to get token
    log('blue', '\n1️⃣ Testing Login...');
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
            log('white', `   Token: ${token.substring(0, 20)}...`);
        } else {
            throw new Error('Invalid login response');
        }
    } catch (error) {
        log('red', '❌ Login failed:', error.message);
        return;
    }
    
    // Step 2: Get user tickets to find upload target
    log('blue', '\n2️⃣ Getting User Tickets...');
    let ticketId = null;
    try {
        const ticketsResponse = await axios.get(`${API_BASE_URL}/tiket/my`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (ticketsResponse.status === 200 && ticketsResponse.data.data.length > 0) {
            ticketId = ticketsResponse.data.data[0].id;
            log('green', '✅ Tickets retrieved');
            log('white', `   Found ${ticketsResponse.data.data.length} tickets`);
            log('white', `   Using ticket ID: ${ticketId}`);
        } else {
            log('yellow', '⚠️ No tickets found, creating test order...');
            // You might need to create a test order here
            return;
        }
    } catch (error) {
        log('red', '❌ Failed to get tickets:', error.message);
        return;
    }
    
    // Step 3: Test upload endpoints
    log('blue', '\n3️⃣ Testing Upload Endpoints...');
    
    const uploadEndpoints = [
        `/tiket/${ticketId}/upload-bukti`,
        `/tiket/${ticketId}/upload-payment-proof`,
        `/tiket/${ticketId}/bukti-transfer`,
        `/tiket/${ticketId}/payment-proof`
    ];
    
    // Create a test image file (1x1 pixel PNG)
    const testImageBuffer = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
        0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, 0x00, 0x00, 0x00,
        0x0C, 0x49, 0x44, 0x41, 0x54, 0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0x00,
        0xFF, 0xFF, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, 0x21, 0xBC, 0x33,
        0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
    ]);
    
    for (let i = 0; i < uploadEndpoints.length; i++) {
        const endpoint = uploadEndpoints[i];
        log('white', `\n   Testing endpoint ${i + 1}/${uploadEndpoints.length}: ${endpoint}`);
        
        try {
            const formData = new FormData();
            formData.append('bukti_transfer', testImageBuffer, {
                filename: 'test_bukti_pembayaran.png',
                contentType: 'image/png'
            });
            
            const uploadResponse = await axios.post(`${API_BASE_URL}${endpoint}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                    'Accept': 'application/json',
                    ...formData.getHeaders()
                },
                timeout: 30000
            });
            
            if (uploadResponse.status === 200) {
                log('green', `   ✅ Endpoint ${i + 1} works: ${uploadResponse.data.message || 'Success'}`);
                break; // Success, no need to test other endpoints
            }
            
        } catch (error) {
            if (error.response) {
                log('red', `   ❌ Endpoint ${i + 1} failed: ${error.response.status} - ${error.response.data?.message || error.message}`);
                
                // Log detailed error for debugging
                if (error.response.status === 422) {
                    log('yellow', `   📋 Validation errors:`, JSON.stringify(error.response.data.errors, null, 2));
                }
            } else {
                log('red', `   ❌ Endpoint ${i + 1} network error: ${error.message}`);
            }
        }
    }
    
    // Step 4: Test upload limits endpoint
    log('blue', '\n4️⃣ Testing Upload Limits...');
    try {
        const limitsResponse = await axios.get(`${API_BASE_URL}/public/upload/limits`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (limitsResponse.status === 200) {
            log('green', '✅ Upload limits retrieved');
            log('white', `   Max file size: ${limitsResponse.data.data.max_file_size_mb}MB`);
            log('white', `   Allowed types: ${limitsResponse.data.data.allowed_image_types.join(', ')}`);
        }
    } catch (error) {
        log('red', '❌ Failed to get upload limits:', error.message);
    }
    
    // Step 5: Test upload config endpoint
    log('blue', '\n5️⃣ Testing Upload Config...');
    try {
        const configResponse = await axios.get(`${API_BASE_URL}/upload/config`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json'
            }
        });
        
        if (configResponse.status === 200) {
            log('green', '✅ Upload config retrieved');
            log('white', `   Config: ${JSON.stringify(configResponse.data.data, null, 2)}`);
        }
    } catch (error) {
        log('yellow', '⚠️ Upload config not available:', error.message);
    }
    
    log('cyan', '\n🏁 Upload Fix Test Completed');
}

// Run the test
if (require.main === module) {
    testUploadFix().catch((error) => {
        log('red', '\n💥 Test crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { testUploadFix };