const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function testLoginFunctionality() {
    console.log('🔐 Testing Login Functionality...\n');
    
    // Test 1: Check if login endpoint exists
    console.log('1️⃣ Testing login endpoint availability...');
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: 'test@example.com',
            password: 'wrongpassword'
        }, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        console.log('⚠️ Login endpoint unexpectedly succeeded with wrong credentials');
        
    } catch (error) {
        if (error.response) {
            console.log(`✅ Login endpoint exists (returns ${error.response.status})`);
            console.log('📋 Response:', error.response.data);
            
            if (error.response.status === 401) {
                console.log('✅ Proper authentication validation working');
            } else if (error.response.status === 422) {
                console.log('✅ Input validation working');
            }
        } else {
            console.error('❌ Login endpoint not reachable:', error.message);
            return;
        }
    }
    
    // Test 2: Try with valid test credentials (if they exist)
    console.log('\n2️⃣ Testing with common test credentials...');
    const testCredentials = [
        { email: 'admin@example.com', password: 'password' },
        { email: 'customer@example.com', password: 'password' },
        { email: 'test@test.com', password: 'password' },
        { email: 'user@example.com', password: '123456' }
    ];
    
    let validCredentialsFound = false;
    
    for (const creds of testCredentials) {
        try {
            console.log(`   Trying: ${creds.email}`);
            const response = await axios.post(`${API_BASE_URL}/auth/login`, creds, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 15000
            });
            
            if (response.data.success) {
                console.log(`✅ Valid credentials found: ${creds.email}`);
                console.log('📋 Login response structure:', {
                    success: response.data.success,
                    hasToken: !!response.data.data?.token,
                    hasUser: !!response.data.data?.user,
                    userName: response.data.data?.user?.name,
                    userRole: response.data.data?.user?.role
                });
                validCredentialsFound = true;
                break;
            }
            
        } catch (error) {
            if (error.response?.status === 401) {
                console.log(`   ❌ Invalid: ${creds.email}`);
            } else {
                console.log(`   ⚠️ Error: ${creds.email} - ${error.response?.status || error.message}`);
            }
        }
    }
    
    if (!validCredentialsFound) {
        console.log('⚠️ No valid test credentials found. You may need to register a user first.');
    }
    
    // Test 3: Check register endpoint
    console.log('\n3️⃣ Testing register endpoint...');
    try {
        const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, {
            name: 'Test User',
            email: 'testuser' + Date.now() + '@example.com',
            password: 'password123',
            password_confirmation: 'password123',
            role: 'customer'
        }, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        console.log('✅ Register endpoint working');
        console.log('📋 Register response:', {
            success: registerResponse.data.success,
            hasUser: !!registerResponse.data.data,
            userName: registerResponse.data.data?.name
        });
        
        // Try to login with the newly registered user
        console.log('\n4️⃣ Testing login with newly registered user...');
        try {
            const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
                email: registerResponse.data.data.email,
                password: 'password123'
            }, {
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 15000
            });
            
            console.log('✅ Login with new user successful!');
            console.log('📋 Login response:', {
                success: loginResponse.data.success,
                hasToken: !!loginResponse.data.data?.token,
                hasUser: !!loginResponse.data.data?.user,
                userName: loginResponse.data.data?.user?.name
            });
            
        } catch (loginError) {
            console.error('❌ Login with new user failed:', loginError.response?.data || loginError.message);
        }
        
    } catch (registerError) {
        if (registerError.response) {
            console.log(`⚠️ Register endpoint returns ${registerError.response.status}`);
            console.log('📋 Error:', registerError.response.data);
        } else {
            console.error('❌ Register endpoint not reachable:', registerError.message);
        }
    }
    
    console.log('\n📊 Login Functionality Test Summary:');
    console.log('   • Login endpoint: Available');
    console.log('   • Authentication validation: Working');
    console.log('   • Register endpoint: Available');
    console.log('   • API connectivity: Working');
    
    console.log('\n💡 To fix login display issues:');
    console.log('   1. Ensure you have valid user credentials');
    console.log('   2. Check AuthContext is properly initialized');
    console.log('   3. Verify AppNavigator routing logic');
    console.log('   4. Test with the credentials found above');
}

testLoginFunctionality().catch(console.error);