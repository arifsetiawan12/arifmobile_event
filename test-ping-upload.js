#!/usr/bin/env node

/**
 * Test Script: Ping Upload Test
 * 
 * Quick test to verify if upload requests reach the backend
 */

const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testPingUpload() {
    console.log('🧪 Testing Upload Connectivity...\n');
    
    try {
        console.log('📡 Testing basic API connectivity...');
        const response = await axios.get(`${API_BASE_URL}/ping-upload`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'Accept': 'application/json'
            },
            timeout: 10000
        });
        
        console.log('✅ Ping Upload Response:', response.data);
        console.log('✅ Status:', response.status);
        console.log('✅ Upload connectivity: OK');
        
    } catch (error) {
        console.error('❌ Ping Upload Failed:');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        
        if (error.code === 'ERR_NETWORK') {
            console.log('\n🔥 ERR_NETWORK detected - this is the upload issue!');
            console.log('Solutions:');
            console.log('1. Check Android cleartext traffic settings');
            console.log('2. Rebuild Android app');
            console.log('3. Check ngrok is running');
        }
    }
}

// Add this route to Laravel for testing:
console.log('📋 Add this route to Laravel web.php or api.php:');
console.log("Route::post('/ping-upload', function () {");
console.log("    return response()->json(['upload' => 'ok', 'timestamp' => now()]);");
console.log('});');
console.log();

testPingUpload();