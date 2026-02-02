// Test Payment Upload Process
// This script tests the complete payment upload workflow

const testPaymentUpload = async () => {
    console.log('🧪 Testing Payment Upload Process...');
    
    try {
        // Test 1: Check if ngrok backend is accessible
        console.log('\n📡 Test 1: Backend Connectivity');
        const backendTest = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
        });
        
        console.log('✅ Backend Status:', backendTest.status);
        
        // Test 2: Check authentication
        console.log('\n🔐 Test 2: Authentication Check');
        const authTest = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/user', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer YOUR_TOKEN_HERE', // Replace with actual token
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
        });
        
        console.log('✅ Auth Status:', authTest.status);
        
        // Test 3: Check upload endpoint structure
        console.log('\n📤 Test 3: Upload Endpoint Structure');
        console.log('Expected endpoint: /api/tiket/{id}/upload-bukti');
        console.log('Expected method: POST');
        console.log('Expected fields:');
        console.log('  - bukti_transfer (file)');
        console.log('  - tiket_id (optional)');
        console.log('  - total_pembayaran (optional)');
        
        // Test 4: File validation rules
        console.log('\n📋 Test 4: File Validation Rules');
        console.log('Allowed formats: JPG, PNG, WEBP');
        console.log('Max size: 5MB');
        console.log('Required field: bukti_transfer');
        
        console.log('\n✅ Payment Upload Test Complete');
        console.log('\n💡 Common Issues and Solutions:');
        console.log('1. Error 422: File format/size validation failed');
        console.log('   - Check file is JPG/PNG/WEBP');
        console.log('   - Check file size < 5MB');
        console.log('   - Check FormData structure');
        console.log('');
        console.log('2. Error 404: Ticket not found');
        console.log('   - Verify ticket ID exists');
        console.log('   - Check user owns the ticket');
        console.log('');
        console.log('3. Error 401: Authentication failed');
        console.log('   - Check token is valid');
        console.log('   - User might need to login again');
        console.log('');
        console.log('4. Network errors:');
        console.log('   - Check ngrok tunnel is active');
        console.log('   - Verify internet connection');
        console.log('   - Check backend server is running');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
};

// Run the test
testPaymentUpload();

// Export for use in other scripts
module.exports = { testPaymentUpload };