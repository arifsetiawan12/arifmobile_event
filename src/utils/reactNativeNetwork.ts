// React Native specific network utilities
import { API_CONFIG } from '../constants/config';

// Enhanced fetch with React Native specific handling
export const reactNativeFetch = async (
    url: string, 
    options: RequestInit = {}
): Promise<Response> => {
    const { NETWORK_CONFIG } = API_CONFIG;
    
    // Default headers for React Native
    const defaultHeaders = {
        ...NETWORK_CONFIG.DEFAULT_HEADERS,
        ...options.headers,
    };
    
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        console.log('⏰ Request timeout, aborting...');
        controller.abort();
    }, NETWORK_CONFIG.CONNECTION_TIMEOUT);
    
    try {
        console.log('📤 React Native Fetch:', {
            url,
            method: options.method || 'GET',
            headers: defaultHeaders,
            hasBody: !!options.body,
        });
        
        const response = await fetch(url, {
            ...options,
            headers: defaultHeaders,
            signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        console.log('📥 React Native Response:', {
            url,
            status: response.status,
            ok: response.ok,
            headers: Object.fromEntries(response.headers.entries()),
        });
        
        return response;
    } catch (error: any) {
        clearTimeout(timeoutId);
        
        console.error('❌ React Native Fetch Error:', {
            url,
            error: error.message,
            name: error.name,
            code: error.code,
        });
        
        // Enhanced error for React Native
        if (error.name === 'AbortError') {
            throw new Error('Request timeout - koneksi terlalu lambat');
        } else if (error.message.includes('Network request failed')) {
            throw new Error('Network request failed - tidak dapat terhubung ke server');
        } else {
            throw error;
        }
    }
};

// Retry mechanism for React Native
export const reactNativeFetchWithRetry = async (
    url: string,
    options: RequestInit = {},
    maxRetries: number = API_CONFIG.NETWORK_CONFIG.MAX_RETRIES
): Promise<Response> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔄 Attempt ${attempt}/${maxRetries} for ${url}`);
            
            const response = await reactNativeFetch(url, options);
            
            if (response.ok || response.status < 500) {
                // Success or client error (don't retry client errors)
                return response;
            } else {
                // Server error, might be worth retrying
                throw new Error(`Server error: ${response.status}`);
            }
        } catch (error: any) {
            lastError = error;
            console.log(`❌ Attempt ${attempt} failed:`, error.message);
            
            if (attempt < maxRetries) {
                const delay = API_CONFIG.NETWORK_CONFIG.RETRY_DELAY * attempt;
                console.log(`⏳ Waiting ${delay}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    throw lastError!;
};

// Upload specific fetch for React Native
export const reactNativeUploadFetch = async (
    url: string,
    formData: FormData,
    token: string
): Promise<Response> => {
    console.log('📤 React Native Upload Fetch starting...');
    
    // Create AbortController with longer timeout for uploads
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
        console.log('⏰ Upload timeout, aborting...');
        controller.abort();
    }, API_CONFIG.NETWORK_CONFIG.UPLOAD_TIMEOUT);
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                // Don't set Content-Type for FormData in React Native
            },
            body: formData,
            signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        console.log('📥 Upload Response:', {
            status: response.status,
            ok: response.ok,
            statusText: response.statusText,
        });
        
        return response;
    } catch (error: any) {
        clearTimeout(timeoutId);
        
        console.error('❌ Upload Error:', {
            error: error.message,
            name: error.name,
            code: error.code,
        });
        
        // Enhanced error messages for uploads
        if (error.name === 'AbortError') {
            throw new Error('Upload timeout - file terlalu besar atau koneksi lambat');
        } else if (error.message.includes('Network request failed')) {
            throw new Error('Upload gagal - tidak dapat terhubung ke server');
        } else {
            throw error;
        }
    }
};

// Test React Native network connectivity
export const testReactNativeConnectivity = async (): Promise<{
    success: boolean;
    details: string;
    suggestions: string[];
}> => {
    const tests = [
        {
            name: 'Google DNS',
            url: 'https://dns.google',
        },
        {
            name: 'Ngrok Server',
            url: 'https://nonportable-anika-supereminently.ngrok-free.dev',
        },
        {
            name: 'API Test',
            url: 'https://nonportable-anika-supereminently.ngrok-free.dev/api/test',
        },
    ];
    
    const results = [];
    
    for (const test of tests) {
        try {
            console.log(`🔍 Testing ${test.name}...`);
            const response = await reactNativeFetch(test.url, { method: 'HEAD' });
            results.push({
                name: test.name,
                success: response.ok || response.status === 404,
                status: response.status,
            });
        } catch (error: any) {
            results.push({
                name: test.name,
                success: false,
                error: error.message,
            });
        }
    }
    
    const successCount = results.filter(r => r.success).length;
    const success = successCount >= 2; // At least 2 out of 3
    
    let details = `${successCount}/${results.length} tests passed\n`;
    results.forEach(r => {
        if (r.success) {
            details += `✅ ${r.name}: OK\n`;
        } else {
            details += `❌ ${r.name}: ${r.error || 'Failed'}\n`;
        }
    });
    
    const suggestions = [];
    if (!success) {
        suggestions.push('Restart aplikasi dan coba lagi');
        suggestions.push('Periksa koneksi internet device/emulator');
        suggestions.push('Coba dengan jaringan WiFi yang berbeda');
        suggestions.push('Gunakan device fisik instead of emulator');
        suggestions.push('Disable VPN jika aktif');
        suggestions.push('Clear React Native cache: npx react-native start --reset-cache');
    }
    
    return { success, details, suggestions };
};