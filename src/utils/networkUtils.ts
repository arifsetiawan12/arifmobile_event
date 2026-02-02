import { API_CONFIG } from '../constants/config';
import NetInfo from '@react-native-community/netinfo';

// Test konektivitas ke backend dengan berbagai metode
export const checkBackendConnection = async (): Promise<{
    success: boolean;
    method: string;
    status?: number;
    error?: string;
}> => {
    const ngrokUrl = API_CONFIG.BASE_URL.replace('/api', '');
    
    // Test 1: Check network connectivity first
    try {
        console.log('🔍 Checking network connectivity...');
        const netInfoState = await NetInfo.fetch();
        
        if (!netInfoState.isConnected) {
            return { 
                success: false, 
                method: 'network-check', 
                error: 'No internet connection' 
            };
        }
        
        console.log('✅ Network connectivity confirmed:', netInfoState.type);
    } catch (error: any) {
        console.log('⚠️ NetInfo check failed, continuing with basic test:', error.message);
    }
    
    // Test 2: Basic connectivity test
    try {
        console.log('🔍 Testing basic connectivity to ngrok...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // Reduced to 10 seconds
        
        const response = await fetch(ngrokUrl, {
            method: 'HEAD',
            signal: controller.signal,
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': '*/*',
            },
        });
        
        clearTimeout(timeoutId);
        console.log('✅ Basic connectivity test passed:', response.status);
        
        if (response.ok || response.status === 404 || response.status === 405) {
            return { success: true, method: 'basic', status: response.status };
        }
    } catch (error: any) {
        console.log('❌ Basic connectivity test failed:', error.message);
    }
    
    // Test 3: API endpoint test
    try {
        console.log('🔍 Testing API endpoint...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // Reduced to 10 seconds
        
        const response = await fetch(`${API_CONFIG.BASE_URL}/test`, {
            method: 'GET',
            signal: controller.signal,
            headers: {
                'ngrok-skip-browser-warning': 'true',
                'User-Agent': 'TiketEventApp/1.0',
                'Accept': 'application/json',
            },
        });
        
        clearTimeout(timeoutId);
        console.log('✅ API endpoint test result:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ API response:', data);
            return { success: true, method: 'api', status: response.status };
        }
    } catch (error: any) {
        console.log('❌ API endpoint test failed:', error.message);
    }
    
    return { 
        success: false, 
        method: 'all-failed', 
        error: 'All connection tests failed' 
    };
};

export const getNetworkErrorMessage = (error: any): string => {
    if (error.response?.status === 404) {
        return 'Data tidak ditemukan. Mungkin sudah dihapus atau URL backend berubah.';
    } else if (error.response?.status === 500) {
        // Enhanced 500 error handling with specific database error detection
        const errorMessage = error.response?.data?.message || '';
        const errorDetails = JSON.stringify(error.response?.data || {});
        
        // Check for specific database constraint violations
        if (errorMessage.includes('kode_tiket') || errorMessage.includes('kode_booking')) {
            return 'Terjadi masalah dengan pembuatan kode booking di server.\n\nKemungkinan penyebab:\n• Sistem pembuatan kode booking bermasalah\n• Database constraint error\n• Backend configuration issue\n\nSilakan coba lagi atau hubungi admin jika masalah berlanjut.';
        } else if (errorMessage.includes('SQLSTATE') || errorMessage.includes('Integrity constraint')) {
            return 'Terjadi masalah database di server.\n\nKemungkinan penyebab:\n• Data tidak sesuai format yang diharapkan\n• Constraint violation di database\n• Missing required fields\n\nSilakan coba lagi dengan data yang berbeda atau hubungi admin.';
        } else if (errorMessage.includes('Column') && errorMessage.includes('cannot be null')) {
            return 'Server tidak dapat memproses data karena ada field yang kosong.\n\nKemungkinan penyebab:\n• Backend tidak mengisi field yang wajib\n• Database schema issue\n• Data validation error\n\nSilakan coba lagi atau hubungi admin untuk perbaikan.';
        } else {
            return 'Server sedang bermasalah. Silakan coba lagi nanti.';
        }
    } else if (error.response?.status === 401) {
        return 'Sesi Anda telah berakhir. Silakan login ulang.';
    } else if (error.response?.status === 422) {
        // Handle validation errors
        const errors = error.response?.data?.errors;
        if (errors && typeof errors === 'object') {
            const errorMessages = Object.values(errors).flat();
            return `Validasi gagal:\n${errorMessages.join('\n')}`;
        } else {
            return error.response?.data?.message || 'Data yang dikirim tidak valid.';
        }
    } else if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
        return 'Tidak dapat terhubung ke server. Periksa koneksi internet atau URL backend.';
    } else if (error.response?.data?.message) {
        return error.response.data.message;
    } else {
        return 'Terjadi kesalahan yang tidak diketahui.';
    }
};

export const isNetworkError = (error: any): boolean => {
    return (
        error.code === 'NETWORK_ERROR' ||
        error.message?.includes('Network Error') ||
        error.message?.includes('timeout') ||
        !error.response
    );
};