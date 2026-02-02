import { API_CONFIG } from '../constants/config';
import { checkBackendConnection } from './networkUtils';

// Enhanced connection testing utility
export const testConnection = async (): Promise<boolean> => {
    try {
        console.log('🔍 Testing connection to backend...');
        
        const result = await checkBackendConnection();
        
        if (result.success) {
            console.log('✅ Connection test passed via method:', result.method);
            return true;
        } else {
            console.log('❌ Connection test failed:', result.error);
            return false;
        }
    } catch (error: any) {
        console.error('❌ Connection test error:', error instanceof Error ? error.message : String(error));
        return false;
    }
};

// Test specific API endpoint
export const testApiEndpoint = async (endpoint: string): Promise<{
    success: boolean;
    status?: number;
    error?: string;
}> => {
    try {
        console.log(`🔍 Testing API endpoint: ${endpoint}`);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        
        const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
            method: 'GET',
            signal: controller.signal,
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json',
            },
        });
        
        clearTimeout(timeoutId);
        
        return {
            success: response.ok,
            status: response.status,
        };
    } catch (error: any) {
        return {
            success: false,
            error: error instanceof Error ? error.message : String(error),
        };
    }
};

// Comprehensive connection diagnostics
export const runConnectionDiagnostics = async (): Promise<{
    overall: boolean;
    tests: Array<{
        name: string;
        success: boolean;
        details?: any;
    }>;
}> => {
    const tests = [];
    let overallSuccess = true;
    
    // Test 1: Basic connectivity
    try {
        const basicTest = await checkBackendConnection();
        tests.push({
            name: 'Basic Connectivity',
            success: basicTest.success,
            details: basicTest,
        });
        if (!basicTest.success) overallSuccess = false;
    } catch (error) {
        tests.push({
            name: 'Basic Connectivity',
            success: false,
            details: { error: error instanceof Error ? error.message : String(error) },
        });
        overallSuccess = false;
    }
    
    // Test 2: API Test endpoint
    try {
        const apiTest = await testApiEndpoint('/test');
        tests.push({
            name: 'API Test Endpoint',
            success: apiTest.success,
            details: apiTest,
        });
        if (!apiTest.success) overallSuccess = false;
    } catch (error) {
        tests.push({
            name: 'API Test Endpoint',
            success: false,
            details: { error: error instanceof Error ? error.message : String(error) },
        });
        overallSuccess = false;
    }
    
    // Test 3: Events endpoint (public)
    try {
        const eventsTest = await testApiEndpoint('/events');
        tests.push({
            name: 'Events Endpoint',
            success: eventsTest.success,
            details: eventsTest,
        });
        if (!eventsTest.success) overallSuccess = false;
    } catch (error) {
        tests.push({
            name: 'Events Endpoint',
            success: false,
            details: { error: error instanceof Error ? error.message : String(error) },
        });
        overallSuccess = false;
    }
    
    return {
        overall: overallSuccess,
        tests,
    };
};