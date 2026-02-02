// Network diagnostic utilities for React Native
import { Alert } from 'react-native';
import { testReactNativeConnectivity } from './reactNativeNetwork';

// Show network diagnostic modal
export const showNetworkDiagnostic = async (): Promise<void> => {
    try {
        console.log('🔍 Running network diagnostic...');
        const result = await testReactNativeConnectivity();
        
        let title = result.success ? '✅ Network OK' : '❌ Network Issues';
        let message = result.details;
        
        if (result.suggestions.length > 0) {
            message += '\n🔧 Saran:\n';
            result.suggestions.forEach(suggestion => {
                message += `• ${suggestion}\n`;
            });
        }
        
        Alert.alert(title, message, [
            { text: 'OK', style: 'default' }
        ]);
        
    } catch (error: any) {
        console.error('❌ Network diagnostic failed:', error);
        Alert.alert(
            '❌ Diagnostic Error',
            `Gagal menjalankan diagnostic network: ${error.message}`,
            [{ text: 'OK', style: 'default' }]
        );
    }
};

// Quick network test for upload
export const quickNetworkTest = async (): Promise<{
    canUpload: boolean;
    message: string;
}> => {
    try {
        const result = await testReactNativeConnectivity();
        
        if (result.success) {
            return {
                canUpload: true,
                message: 'Network connectivity OK - ready for upload'
            };
        } else {
            return {
                canUpload: false,
                message: `Network issues detected:\n${result.details}`
            };
        }
    } catch (error: any) {
        return {
            canUpload: false,
            message: `Network test failed: ${error.message}`
        };
    }
};

// Network troubleshooting steps
export const getNetworkTroubleshootingSteps = (): string[] => {
    return [
        '🔄 Restart aplikasi',
        '📱 Restart device/emulator',
        '🌐 Periksa koneksi internet',
        '📶 Coba WiFi yang berbeda',
        '🚫 Disable VPN jika aktif',
        '🧹 Clear app cache',
        '📲 Gunakan device fisik',
        '🔧 Restart Metro bundler',
    ];
};

// Check if error is network related
export const isNetworkError = (error: any): boolean => {
    const networkErrorPatterns = [
        'Network request failed',
        'Network Error',
        'NETWORK_ERROR',
        'Connection failed',
        'timeout',
        'ECONNABORTED',
        'ENOTFOUND',
        'ECONNREFUSED',
        'fetch failed',
    ];
    
    const errorMessage = error?.message?.toLowerCase() || '';
    const errorCode = error?.code?.toLowerCase() || '';
    
    return networkErrorPatterns.some(pattern => 
        errorMessage.includes(pattern.toLowerCase()) ||
        errorCode.includes(pattern.toLowerCase())
    );
};

// Get user-friendly network error message
export const getNetworkErrorMessage = (error: any): string => {
    if (!isNetworkError(error)) {
        return error.message || 'Unknown error';
    }
    
    const errorMessage = error?.message?.toLowerCase() || '';
    
    if (errorMessage.includes('network request failed')) {
        return '🌐 Tidak dapat terhubung ke server.\n\n' +
               '🔧 Solusi:\n' +
               '• Periksa koneksi internet\n' +
               '• Restart aplikasi\n' +
               '• Coba jaringan WiFi lain\n' +
               '• Gunakan device fisik jika pakai emulator';
    } else if (errorMessage.includes('timeout')) {
        return '⏰ Koneksi timeout.\n\n' +
               '🔧 Solusi:\n' +
               '• Koneksi internet lambat\n' +
               '• Coba jaringan yang lebih cepat\n' +
               '• Tunggu dan coba lagi';
    } else if (errorMessage.includes('connection failed')) {
        return '🔌 Gagal terhubung ke server.\n\n' +
               '🔧 Solusi:\n' +
               '• Server mungkin down\n' +
               '• Periksa URL server\n' +
               '• Hubungi admin';
    } else {
        return `🌐 Masalah jaringan: ${error.message}\n\n` +
               '🔧 Coba restart aplikasi dan periksa koneksi internet.';
    }
};