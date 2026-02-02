import { Platform } from 'react-native';

// Network connectivity utilities for React Native
export const checkNetworkConnectivity = async (): Promise<{
    isConnected: boolean;
    connectionType?: string;
    error?: string;
}> => {
    try {
        // Try to import NetInfo if available
        let NetInfo;
        try {
            NetInfo = require('@react-native-community/netinfo');
        } catch (importError) {
            console.log('⚠️ NetInfo not available, using basic connectivity check');
        }
        
        if (NetInfo) {
            const netInfoState = await NetInfo.fetch();
            console.log('📶 NetInfo state:', netInfoState);
            
            return {
                isConnected: netInfoState.isConnected || false,
                connectionType: netInfoState.type,
            };
        } else {
            // Fallback: Basic connectivity test
            console.log('🔍 Using basic connectivity test...');
            
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                
                const response = await fetch('https://www.google.com', {
                    method: 'HEAD',
                    signal: controller.signal,
                });
                
                clearTimeout(timeoutId);
                
                return {
                    isConnected: response.ok,
                    connectionType: 'unknown',
                };
            } catch (error: any) {
                return {
                    isConnected: false,
                    connectionType: 'none',
                    error: error.message,
                };
            }
        }
    } catch (error: any) {
        console.error('❌ Network connectivity check failed:', error);
        return {
            isConnected: false,
            error: error.message,
        };
    }
};

// Test specific URL connectivity
export const testUrlConnectivity = async (url: string): Promise<{
    success: boolean;
    status?: number;
    error?: string;
    responseTime?: number;
}> => {
    const startTime = Date.now();
    
    try {
        console.log('🔍 Testing URL connectivity:', url);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        
        const response = await fetch(url, {
            method: 'HEAD',
            signal: controller.signal,
            headers: {
                'User-Agent': 'TiketEventApp/1.0',
                'ngrok-skip-browser-warning': 'true',
            },
        });
        
        clearTimeout(timeoutId);
        const responseTime = Date.now() - startTime;
        
        console.log('✅ URL connectivity test result:', {
            url,
            status: response.status,
            ok: response.ok,
            responseTime: `${responseTime}ms`
        });
        
        return {
            success: response.ok || response.status === 404, // 404 is OK for ngrok
            status: response.status,
            responseTime,
        };
    } catch (error: any) {
        const responseTime = Date.now() - startTime;
        
        console.log('❌ URL connectivity test failed:', {
            url,
            error: error.message,
            responseTime: `${responseTime}ms`
        });
        
        return {
            success: false,
            error: error.message,
            responseTime,
        };
    }
};

// Get network information for debugging
export const getNetworkDebugInfo = async (): Promise<{
    platform: string;
    connectivity: any;
    userAgent: string;
    timestamp: string;
}> => {
    const connectivity = await checkNetworkConnectivity();
    
    return {
        platform: Platform.OS,
        connectivity,
        userAgent: 'TiketEventApp/1.0',
        timestamp: new Date().toISOString(),
    };
};

// Test multiple URLs for comprehensive connectivity check
export const comprehensiveConnectivityTest = async (): Promise<{
    overall: boolean;
    tests: Array<{
        name: string;
        url: string;
        success: boolean;
        status?: number;
        error?: string;
        responseTime?: number;
    }>;
}> => {
    const tests = [
        {
            name: 'Google (Basic Internet)',
            url: 'https://www.google.com',
        },
        {
            name: 'Ngrok Server',
            url: 'https://nonportable-anika-supereminently.ngrok-free.dev',
        },
        {
            name: 'API Test Endpoint',
            url: 'https://nonportable-anika-supereminently.ngrok-free.dev/api/test',
        },
    ];
    
    console.log('🔍 Starting comprehensive connectivity test...');
    
    const results = await Promise.all(
        tests.map(async (test) => {
            const result = await testUrlConnectivity(test.url);
            return {
                name: test.name,
                url: test.url,
                ...result,
            };
        })
    );
    
    const successfulTests = results.filter(r => r.success).length;
    const overall = successfulTests >= 2; // At least 2 out of 3 should work
    
    console.log('📊 Comprehensive connectivity test results:', {
        overall,
        successful: successfulTests,
        total: results.length,
        results,
    });
    
    return {
        overall,
        tests: results,
    };
};