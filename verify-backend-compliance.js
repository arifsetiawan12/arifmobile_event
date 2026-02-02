const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

// Test credentials
const TEST_USER = {
    email: 'testcustomer@example.com',
    password: 'password123'
};

async function testBackendCompliance() {
    console.log('🧪 Testing Backend API Compliance with Documentation\n');
    
    let token = null;
    let pemesananId = null;
    let tiketId = null;
    
    try {
        // Step 1: Login
        console.log('1️⃣ Testing Login...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, TEST_USER, {
            headers: {
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            }
        });
        
        token = loginResponse.data.data.token;
        console.log('✅ Login successful');
        console.log(`   Token: ${token.substring(0, 20)}...`);
        
        // Step 2: Get user's orders
        console.log('\n2️⃣ Getting user orders...');
        const ordersResponse = await axios.get(`${BASE_URL}/pemesanan/my`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            }
        });
        
        if (ordersResponse.data.data && ordersResponse.data.data.length > 0) {
            const order = ordersResponse.data.data[0];
            pemesananId = order.id;
            
            console.log('✅ Found orders');
            console.log(`   Order ID: ${pemesananId}`);
            console.log(`   Status: ${order.status_pembayaran}`);
            
            // Get ticket ID from order
            if (order.tikets && order.tikets.length > 0) {
                tiketId = order.tikets[0].id;
                console.log(`   Ticket ID: ${tiketId}`);
            }
        } else {
            console.log('⚠️  No orders found - creating test order...');
            
            // Get available events
            const eventsResponse = await axios.get(`${BASE_URL}/event`, {
                headers: {
                    'Accept': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            
            if (eventsResponse.data.data && eventsResponse.data.data.length > 0) {
                const event = eventsResponse.data.data[0];
                console.log(`   Found event: ${event.nama_event}`);
                
                // Get ticket categories
                const categoriesResponse = await axios.get(`${BASE_URL}/kategori-tiket/event/${event.id}`, {
                    headers: {
                        'Accept': 'application/json',
                        'ngrok-skip-browser-warning': 'true'
                    }
                });
                
                if (categoriesResponse.data.data && categoriesResponse.data.data.length > 0) {
                    const category = categoriesResponse.data.data[0];
                    console.log(`   Found category: ${category.nama_kategori}`);
                    
                    // Create order
                    const createOrderResponse = await axios.post(`${BASE_URL}/pemesanan`, {
                        event_id: event.id,
                        kategori_tiket_id: category.id,
                        jumlah_tiket: 1
                    }, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'ngrok-skip-browser-warning': 'true'
                        }
                    });
                    
                    pemesananId = createOrderResponse.data.data.id;
                    if (createOrderResponse.data.data.tikets && createOrderResponse.data.data.tikets.length > 0) {
                        tiketId = createOrderResponse.data.data.tikets[0].id;
                    }
                    
                    console.log('✅ Test order created');
                    console.log(`   Order ID: ${pemesananId}`);
                    console.log(`   Ticket ID: ${tiketId}`);
                }
            }
        }
        
        if (!tiketId) {
            console.log('❌ No ticket ID available for testing upload');
            return;
        }
        
        // Step 3: Test upload endpoints
        console.log('\n3️⃣ Testing Upload Endpoints...');
        
        // Create a test image file
        const testImagePath = path.join(__dirname, 'test-image.jpg');
        if (!fs.existsSync(testImagePath)) {
            console.log('⚠️  Creating test image...');
            // Create a minimal valid JPEG file (1x1 pixel)
            const minimalJpeg = Buffer.from([
                0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46,
                0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
                0x00, 0x01, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
                0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
                0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0A, 0x0C,
                0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
                0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D,
                0x1A, 0x1C, 0x1C, 0x20, 0x24, 0x2E, 0x27, 0x20,
                0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
                0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27,
                0x39, 0x3D, 0x38, 0x32, 0x3C, 0x2E, 0x33, 0x34,
                0x32, 0xFF, 0xC0, 0x00, 0x0B, 0x08, 0x00, 0x01,
                0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xFF, 0xC4,
                0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00,
                0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
                0x00, 0x00, 0x00, 0x03, 0xFF, 0xDA, 0x00, 0x08,
                0x01, 0x01, 0x00, 0x00, 0x3F, 0x00, 0x37, 0xFF, 0xD9
            ]);
            fs.writeFileSync(testImagePath, minimalJpeg);
        }
        
        const endpoints = [
            `/tiket/${tiketId}/upload-bukti`,
            `/tiket/${tiketId}/upload-payment-proof`,
            `/tiket/${tiketId}/bukti-transfer`
        ];
        
        for (const endpoint of endpoints) {
            console.log(`\n   Testing: ${endpoint}`);
            
            try {
                const formData = new FormData();
                formData.append('bukti_transfer', fs.createReadStream(testImagePath), {
                    filename: 'test-bukti.jpg',
                    contentType: 'image/jpeg'
                });
                
                const uploadResponse = await axios.post(`${BASE_URL}${endpoint}`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                        ...formData.getHeaders()
                    },
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity,
                    timeout: 60000
                });
                
                console.log(`   ✅ SUCCESS: ${endpoint}`);
                console.log(`      Status: ${uploadResponse.data.data.status_pembayaran}`);
                console.log(`      Message: ${uploadResponse.data.message}`);
                
                // Only test first working endpoint
                break;
                
            } catch (error) {
                if (error.response) {
                    console.log(`   ❌ FAILED: ${endpoint}`);
                    console.log(`      Status: ${error.response.status}`);
                    console.log(`      Message: ${error.response.data.message || 'No message'}`);
                    
                    if (error.response.status === 404) {
                        console.log(`      → Endpoint not found, trying next...`);
                    } else if (error.response.status === 400) {
                        console.log(`      → ${error.response.data.message}`);
                        // If already uploaded, that's actually success
                        if (error.response.data.message.includes('sudah upload')) {
                            console.log(`      ✅ Upload was already done (expected behavior)`);
                            break;
                        }
                    }
                } else {
                    console.log(`   ❌ NETWORK ERROR: ${error.message}`);
                }
            }
        }
        
        // Step 4: Test upload status check
        console.log('\n4️⃣ Testing Upload Status Check...');
        try {
            const statusResponse = await axios.get(`${BASE_URL}/tiket/${tiketId}/upload-status`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            
            console.log('✅ Upload status check successful');
            console.log(`   Status: ${statusResponse.data.data.status_pembayaran}`);
            console.log(`   Display Status: ${statusResponse.data.data.display_status}`);
            console.log(`   Can Upload: ${statusResponse.data.data.can_upload}`);
            console.log(`   Has Bukti: ${statusResponse.data.data.has_bukti_transfer}`);
        } catch (error) {
            console.log('❌ Upload status check failed');
            if (error.response) {
                console.log(`   Status: ${error.response.status}`);
                console.log(`   Message: ${error.response.data.message || 'No message'}`);
            }
        }
        
        console.log('\n✅ Backend compliance test completed!');
        
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

testBackendCompliance();
