const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

async function createTestUser() {
    console.log('👤 Creating Test User for Login Testing...\n');
    
    const testUser = {
        name: 'Test Customer',
        email: 'testcustomer@example.com',
        password: 'password123',
        password_confirmation: 'password123',
        role: 'customer'
    };
    
    try {
        console.log('1️⃣ Registering test user...');
        const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, testUser, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        console.log('✅ User registered successfully!');
        console.log('📋 User details:', {
            name: registerResponse.data.data?.name || 'No name',
            email: registerResponse.data.data?.email || testUser.email,
            role: registerResponse.data.data?.role || 'customer'
        });
        
        console.log('\n2️⃣ Testing login with new user...');
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
            email: testUser.email,
            password: testUser.password
        }, {
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
            },
            timeout: 15000
        });
        
        console.log('✅ Login successful!');
        console.log('📋 Login response:', {
            success: loginResponse.data.success,
            hasToken: !!loginResponse.data.data?.token,
            hasUser: !!loginResponse.data.data?.user,
            userName: loginResponse.data.data?.user?.name,
            userEmail: loginResponse.data.data?.user?.email,
            userRole: loginResponse.data.data?.user?.role
        });
        
        console.log('\n🎯 Test Credentials for Mobile App:');
        console.log(`   Email: ${testUser.email}`);
        console.log(`   Password: ${testUser.password}`);
        console.log('\n✅ You can now use these credentials to test login in the mobile app!');
        
    } catch (error) {
        if (error.response) {
            console.error('❌ API Error:', error.response.status);
            console.error('📋 Error details:', error.response.data);
            
            if (error.response.status === 422 && error.response.data?.errors?.email) {
                console.log('\n💡 User might already exist. Trying to login with existing credentials...');
                
                try {
                    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
                        email: testUser.email,
                        password: testUser.password
                    }, {
                        headers: {
                            'ngrok-skip-browser-warning': 'true',
                            'User-Agent': 'TiketEventApp/1.0',
                        },
                        timeout: 15000
                    });
                    
                    console.log('✅ Login with existing user successful!');
                    console.log('🎯 Test Credentials for Mobile App:');
                    console.log(`   Email: ${testUser.email}`);
                    console.log(`   Password: ${testUser.password}`);
                    
                } catch (loginError) {
                    console.error('❌ Login with existing user also failed:', loginError.response?.data || loginError.message);
                }
            }
        } else {
            console.error('❌ Network error:', error.message);
        }
    }
}

createTestUser().catch(console.error);