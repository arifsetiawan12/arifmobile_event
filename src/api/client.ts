import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from '../constants/config';

// Create Axios Instance
const apiClient: AxiosInstance = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT, // Default timeout for regular requests
    maxContentLength: Infinity, // No limit
    maxBodyLength: Infinity, // No limit
    headers: {
        // DON'T set Content-Type here - will be handled in request interceptor
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
        'User-Agent': 'TiketEventApp/1.0', // Custom user agent
    },
    // React Native specific configuration
    transformRequest: [(data, headers) => {
        // Don't transform FormData - let React Native handle it
        if (data instanceof FormData) {
            return data;
        }
        // For other data, use default JSON transformation
        if (headers && headers['Content-Type'] === 'application/json') {
            return JSON.stringify(data);
        }
        return data;
    }],
});

// Request Interceptor - Add Auth Token and Handle Content-Type
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const token = await AsyncStorage.getItem('token');
            
            console.log('🔑 Token from storage:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');
            
            if (token) {
                // CRITICAL: Ensure Authorization header is set properly
                // Use direct assignment to ensure it's not overwritten
                if (!config.headers) {
                    config.headers = {};
                }
                config.headers['Authorization'] = `Bearer ${token}`;
            } else {
                console.warn('⚠️ NO TOKEN FOUND - Request will be unauthorized');
            }
            
            // CRITICAL: Handle FormData uploads properly
            if (config.data instanceof FormData) {
                // For FormData uploads:
                // 1. Remove any Content-Type header
                // 2. Let axios set multipart/form-data with boundary
                delete config.headers['Content-Type'];
                
                // Add ngrok header for uploads
                config.headers['ngrok-skip-browser-warning'] = 'true';
                
                console.log('📤 FormData Upload Request:', {
                    method: config.method?.toUpperCase(),
                    url: config.url,
                    baseURL: config.baseURL,
                    hasAuth: !!token,
                    authHeader: config.headers['Authorization'] ? 'SET' : 'NOT SET',
                    timeout: config.timeout,
                    isFormData: true,
                    headers: Object.keys(config.headers)
                });
            } else {
                // For regular JSON requests
                config.headers['Content-Type'] = 'application/json';
                config.headers['ngrok-skip-browser-warning'] = 'true';
                
                console.log('📤 JSON Request:', {
                    method: config.method?.toUpperCase(),
                    url: config.url,
                    baseURL: config.baseURL,
                    hasAuth: !!token,
                    authHeader: config.headers['Authorization'] ? 'SET' : 'NOT SET',
                    timeout: config.timeout,
                    isFormData: false
                });
            }
            
        } catch (error) {
            console.error('❌ Error getting token from storage:', error);
        }
        return config;
    },
    (error) => {
        console.error('❌ Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Response Interceptor - Handle Errors and Validate Responses
apiClient.interceptors.response.use(
    (response) => {
        console.log('📥 API Response SUCCESS:', {
            status: response.status,
            url: response.config.url,
            method: response.config.method?.toUpperCase(),
            success: true
        });
        
        return response;
    },
    async (error: AxiosError) => {
        console.log('📥 API Response ERROR:');
        
        // Detailed error logging berdasarkan jenis error
        if (error.response) {
            // Server merespons dengan error status
            console.error('🚨 SERVER ERROR RESPONSE:');
            console.error('Status:', error.response.status);
            console.error('Status Text:', error.response.statusText);
            console.error('URL:', error.config?.url);
            console.error('Method:', error.config?.method?.toUpperCase());
            console.error('Response Data:', error.response.data);
            console.error('Response Headers:', error.response.headers);
        } else if (error.request) {
            // Request dibuat tapi tidak ada response
            console.error('🌐 NETWORK ERROR - NO RESPONSE:');
            console.error('URL:', error.config?.url);
            console.error('Method:', error.config?.method?.toUpperCase());
            console.error('Error Code:', error.code);
            console.error('Error Message:', error.message);
            console.error('Kemungkinan penyebab:');
            console.error('  • Backend tidak jalan');
            console.error('  • URL salah atau ngrok mati');
            console.error('  • Timeout (file terlalu besar)');
            console.error('  • Koneksi internet bermasalah');
        } else {
            // Error dalam setup request
            console.error('⚙️ REQUEST SETUP ERROR:');
            console.error('Message:', error.message);
            console.error('Config:', error.config);
        }

        // Handle specific error cases
        if (error.response?.status === 401) {
            // Unauthorized - Clear token and user data
            console.log('🔐 Unauthorized - clearing auth data');
            try {
                await AsyncStorage.removeItem('token');
                await AsyncStorage.removeItem('user');
                error.message = 'Sesi login telah berakhir. Silakan login kembali.';
            } catch (err) {
                console.error('Error clearing storage:', err);
            }
        } else if (error.response?.status === 422) {
            // Validation error - provide better error message
            const responseData = error.response.data as any;
            if (responseData?.errors) {
                const validationErrors = Object.values(responseData.errors).flat();
                error.message = `Validasi gagal: ${validationErrors.join(', ')}`;
            } else if (responseData?.message) {
                error.message = responseData.message;
            } else {
                error.message = 'Data tidak valid. Periksa input Anda.';
            }
        } else if (error.response && error.response.status >= 500) {
            // Server error - provide better error message
            error.message = 'Server sedang bermasalah. Silakan coba lagi nanti.';
        } else if (error.code === 'ECONNABORTED') {
            // Timeout error
            error.message = 'Koneksi timeout. Silakan coba lagi.';
        } else if (error.code === 'ECONNREFUSED') {
            // Connection refused
            error.message = 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
        } else if (!error.response) {
            // Network error - no response received
            error.message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
        }

        return Promise.reject(error);
    }
);

export default apiClient;
