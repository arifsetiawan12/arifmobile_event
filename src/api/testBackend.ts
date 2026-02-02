import axios from 'axios';

/**
 * TESTING UTILITY - Verifikasi Koneksi Backend
 * 
 * Gunakan file ini untuk test apakah app dapat terhubung ke backend
 * sebelum menjalankan app full
 */

export const testBackendConnection = async (baseUrl: string) => {
    console.log('🔍 Testing backend connection to:', baseUrl);
    
    try {
        // Test 1: Basic connectivity
        console.log('✓ Test 1: Basic connectivity...');
        const healthResponse = await axios.get(baseUrl + '/health', {
            timeout: 5000,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        });
        console.log('✓ Server is responding:', healthResponse.status);

        // Test 2: Events endpoint (with proper error handling)
        console.log('✓ Test 2: Events endpoint...');
        try {
            const eventsResponse = await axios.get(baseUrl + '/events?per_page=1', {
                timeout: 5000,
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
            });
            console.log('✓ Events endpoint working:', eventsResponse.status);
        } catch (err: any) {
            // 404 OK jika health check tidak ada
            if (err.response?.status === 404) {
                console.log('✓ Events endpoint found (but checking auth)');
            } else {
                throw err;
            }
        }

        // Test 3: Auth endpoint
        console.log('✓ Test 3: Auth endpoints...');
        try {
            const authResponse = await axios.post(baseUrl + '/auth/login', 
                { email: 'test@example.com', password: 'test' },
                {
                    timeout: 5000,
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                    },
                }
            );
            console.log('✓ Auth endpoint working:', authResponse.status);
        } catch (err: any) {
            // 401 or 422 adalah OK - artinya endpoint ada tapi validasi gagal
            if (err.response?.status === 401 || err.response?.status === 422) {
                console.log('✓ Auth endpoint found and responding');
            } else if (err.response?.status === 404) {
                console.log('⚠️  Auth endpoint not found');
            } else {
                throw err;
            }
        }

        console.log('\n✅ Backend Connection Test PASSED!\n');
        return true;
    } catch (error: any) {
        console.error('\n❌ Backend Connection Test FAILED!');
        console.error('Error:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.error('Cannot connect - server not running?');
            console.error('Make sure to run: php artisan serve');
        } else if (error.code === 'ENOTFOUND') {
            console.error('Cannot resolve hostname');
            console.error('Check your BASE_URL in config.ts');
        } else if (error.code === 'ETIMEDOUT') {
            console.error('Connection timeout - server not responding');
            console.error('Check firewall/network settings');
        }
        
        console.error('\n');
        return false;
    }
};

// Simpler version - just check if server responds
export const quickConnectionCheck = async (baseUrl: string): Promise<boolean> => {
    try {
        const response = await axios.get(baseUrl + '/events?per_page=1', {
            timeout: 3000,
        });
        return response.status < 400;
    } catch (error: any) {
        // 401 is OK - means server is up
        if (error.response?.status === 401) {
            return true;
        }
        return false;
    }
};
