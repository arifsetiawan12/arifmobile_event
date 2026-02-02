// Script untuk mengecek semua route backend yang diperlukan
const axios = require('axios');

const API_BASE_URL = 'https://nonportable-anika-supereminently.ngrok-free.dev/api';

const routes = [
    { method: 'GET', path: '/test', description: 'Basic API test' },
    { method: 'GET', path: '/test-db', description: 'Database connection test' },
    { method: 'POST', path: '/auth/login', description: 'Login endpoint' },
    { method: 'GET', path: '/pemesanan/my', description: 'Get my orders (requires auth)' },
    { method: 'GET', path: '/pemesanan/1', description: 'Get order by ID (requires auth)' },
    { method: 'POST', path: '/pemesanan/1/cancel', description: 'Cancel order (requires auth)' },
];

async function checkRoute(route) {
    try {
        const config = {
            method: route.method.toLowerCase(),
            url: `${API_BASE_URL}${route.path}`,
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Content-Type': 'application/json',
            },
            timeout: 10000,
            validateStatus: function (status) {
                // Accept any status code (we just want to see if route exists)
                return true;
            }
        };
        
        if (route.method === 'POST') {
            config.data = {};
        }
        
        const response = await axios(config);
        
        const statusColor = response.status < 400 ? '✅' : 
                           response.status === 401 || response.status === 422 ? '🔒' : 
                           response.status === 404 ? '❌' : '⚠️';
        
        console.log(`${statusColor} ${route.method} ${route.path} - ${response.status} - ${route.description}`);
        
        if (response.status === 404) {
            console.log(`   Route not found or not accessible`);
        } else if (response.status === 401) {
            console.log(`   Route exists but requires authentication`);
        } else if (response.status === 422) {
            console.log(`   Route exists but validation failed (expected for empty POST)`);
        } else if (response.status === 500) {
            console.log(`   Route exists but server error occurred`);
            console.log(`   Error: ${response.data?.message || 'Unknown server error'}`);
        }
        
        return { route, status: response.status, exists: response.status !== 404 };
    } catch (error) {
        console.log(`❌ ${route.method} ${route.path} - ERROR - ${route.description}`);
        console.log(`   ${error.message}`);
        return { route, status: 'ERROR', exists: false, error: error.message };
    }
}

async function checkAllRoutes() {
    console.log('🔍 Checking backend routes...\n');
    
    const results = [];
    
    for (const route of routes) {
        const result = await checkRoute(route);
        results.push(result);
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between requests
    }
    
    console.log('\n📊 Route Check Summary:');
    console.log('========================');
    
    const existingRoutes = results.filter(r => r.exists);
    const missingRoutes = results.filter(r => !r.exists);
    
    console.log(`✅ Working routes: ${existingRoutes.length}/${routes.length}`);
    console.log(`❌ Missing routes: ${missingRoutes.length}/${routes.length}`);
    
    if (missingRoutes.length > 0) {
        console.log('\n❌ Missing or broken routes:');
        missingRoutes.forEach(r => {
            console.log(`   ${r.route.method} ${r.route.path} - ${r.route.description}`);
        });
    }
    
    console.log('\n💡 Legend:');
    console.log('✅ = Route working correctly');
    console.log('🔒 = Route exists but requires authentication');
    console.log('⚠️  = Route exists but has issues');
    console.log('❌ = Route not found or completely broken');
    
    // Check if cancel route specifically is working
    const cancelRoute = results.find(r => r.route.path.includes('/cancel'));
    if (cancelRoute) {
        if (cancelRoute.exists && (cancelRoute.status === 401 || cancelRoute.status < 500)) {
            console.log('\n🎯 Cancel route appears to be working (returns 401 without auth, which is expected)');
        } else if (cancelRoute.status === 500) {
            console.log('\n⚠️  Cancel route exists but returns 500 error - this is the problem!');
        } else {
            console.log('\n❌ Cancel route is not accessible');
        }
    }
}

checkAllRoutes().catch(console.error);