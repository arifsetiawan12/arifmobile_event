#!/usr/bin/env node

/**
 * Test Upload Endpoints Script
 * Tests all upload endpoints and functionality based on backend documentation
 */

const axios = require('axios');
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

// Create a test image file
function createTestImage() {
    const testImagePath = path.join(__dirname, 'test-image.jpg');
    
    // Create a minimal JPEG file (just header bytes)
    const jpegHeader = Buffer.from([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
        0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
        0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
        0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
        0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
        0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
        0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xD9
    ]);
    
    fs.writeFileSync(testImagePath, jpegHeader);
    return testImagePath;
}

async function testUploadEndpoints() {
    log('cyan', '🧪 Testing Upload Endpoints');
    log('cyan', '='.repeat(50));
    
    let token = null;
    let testImagePath = null;
    
    try {
        // Step 1: Test API connectivity
        log('blue', '\n1️⃣ Testing API connectivity...');
        const healthResponse = await axios.get(`${API_BASE_URL}/test`, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0'
            },
            timeout: 10000
        });
        
        if (healthResponse.status === 200) {
            log('green', '✅ API is reachable');
        }
        
        // Step 2: Test upload limits (public endpoint)
        log('blue', '\n2️⃣ Testing public upload limits...');
        try {
            const limitsResponse = await axios.get(`${API_BASE_URL}/public/upload/limits`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0'
                },
                timeout: 10000
            });
            
            if (limitsResponse.status === 200) {
                log('green', '✅ Upload limits retrieved');
                const limits = limitsResponse.data.data;
                log('white', `   Max file size: ${limits.max_file_size_mb}MB`);
                log('white', `   Allowed types: ${limits.allowed_image_types.join(', ')}`);
            }
        } catch (limitsError) {
            log('yellow', '⚠️ Upload limits endpoint not available (optional)');
        }
        
        // Step 3: Login to get token
        log('blue', '\n3️⃣ Logging in...');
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
            token = loginResponse.data.data.token;
        }
        
        // Step 4: Test upload config (authenticated endpoint)
        log('blue', '\n4️⃣ Testing upload configuration...');
        try {
            const configResponse = await axios.get(`${API_BASE_URL}/upload/config`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0'
                },
                timeout: 10000
            });
            
            if (configResponse.status === 200) {
                log('green', '✅ Upload config retrieved');
                const config = configResponse.data.data;
                log('white', `   Max file size: ${config.max_file_size}KB`);
                log('white', `   Image types: ${config.allowed_image_types.join(', ')}`);
            }
        } catch (configError) {
            log('yellow', '⚠️ Upload config endpoint not available (optional)');
        }
        
        // Step 5: Get user's tickets to find one for upload testing
        log('blue', '\n5️⃣ Getting user tickets...');
        const ticketsResponse = await axios.get(`${API_BASE_URL}/tiket/my`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0'
            },
            timeout: 10000
        });
        
        if (ticketsResponse.status === 200) {
            const tickets = ticketsResponse.data.data;
            log('green', `✅ Found ${tickets.length} tickets`);
            
            if (tickets.length > 0) {
                const ticket = tickets[0];
                log('white', `   Testing with ticket ID: ${ticket.id}`);
                
                // Step 6: Create test image
                log('blue', '\n6️⃣ Creating test image...');
                testImagePath = createTestImage();
                log('green', '✅ Test image created');
                
                // Step 7: Test upload endpoints
                log('blue', '\n7️⃣ Testing upload endpoints...');
                
                const uploadEndpoints = [
                    `/tiket/${ticket.id}/upload-bukti`,
                    `/tiket/${ticket.id}/upload-payment-proof`,
                    `/tiket/${ticket.id}/bukti-transfer`,
                    `/tiket/${ticket.id}/payment-proof`
                ];
                
                for (let i = 0; i < uploadEndpoints.length; i++) {
                    const endpoint = uploadEndpoints[i];
                    log('blue', `\n   Testing endpoint ${i + 1}/${uploadEndpoints.length}: ${endpoint}`);
                    
                    try {
                        const FormData = require('form-data');
                        const formData = new FormData();
                        formData.append('bukti_transfer', fs.createReadStream(testImagePath), {
                            filename: 'test-payment-proof.jpg',
                            contentType: 'image/jpeg'
                        });
                        
                        const uploadResponse = await axios.post(`${API_BASE_URL}${endpoint}`, formData, {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'ngrok-skip-browser-warning': 'true',
                                'User-Agent': 'TiketEventApp/1.0',
                                ...formData.getHeaders()
                            },
                            timeout: 30000,
                            maxContentLength: Infinity,
                            maxBodyLength: Infinity
                        });
                        
                        if (uploadResponse.status === 200) {
                            log('green', `   ✅ Endpoint ${i + 1} successful`);
                            log('white', `      Message: ${uploadResponse.data.message}`);
                            
                            // Test upload status check
                            log('blue', '\n8️⃣ Testing upload status check...');
                            try {
                                const statusResponse = await axios.get(`${API_BASE_URL}/tiket/${ticket.id}/upload-status`, {
                                    headers: {
                                        'Authorization': `Bearer ${token}`,
                                        'ngrok-skip-browser-warning': 'true',
                                        'User-Agent': 'TiketEventApp/1.0'
                                    },
                                    timeout: 10000
                                });
                                
                                if (statusResponse.status === 200) {
                                    log('green', '✅ Upload status check successful');
                                    const status = statusResponse.data.data;
                                    log('white', `   Status: ${status.display_status}`);
                                    log('white', `   Has proof: ${status.has_bukti_transfer}`);
                                }
                            } catch (statusError) {
                                log('yellow', '⚠️ Upload status check not available (optional)');
                            }
                            
                            // Only test first successful endpoint
                            break;
                        }
                        
                    } catch (uploadError) {
                        log('red', `   ❌ Endpoint ${i + 1} failed: ${uploadError.response?.status} - ${uploadError.response?.data?.message || uploadError.message}`);
                        
                        // Log detailed error for debugging
                        if (uploadError.response?.status === 422) {
                            log('yellow', '      Validation error - check file format and size');
                        } else if (uploadError.response?.status === 500) {
                            log('yellow', '      Server error - check backend logs');
                        }
                    }
                }
                
            } else {
                log('yellow', '⚠️ No tickets found for upload testing');
                log('white', '   Create a ticket first to test upload functionality');
            }
        }
        
    } catch (error) {
        log('red', '❌ Test failed');
        console.error('Error details:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
    } finally {
        // Cleanup test image
        if (testImagePath && fs.existsSync(testImagePath)) {
            fs.unlinkSync(testImagePath);
            log('blue', '\n🧹 Cleaned up test image');
        }
    }
}

// Run the test
if (require.main === module) {
    testUploadEndpoints().then(() => {
        log('cyan', '\n🏁 Upload endpoints test completed');
    }).catch((error) => {
        log('red', '\n💥 Test crashed');
        console.error(error);
        process.exit(1);
    });
}

module.exports = { testUploadEndpoints };