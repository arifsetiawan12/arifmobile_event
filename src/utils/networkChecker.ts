// Enhanced network connectivity checker for React Native
import { Alert } from 'react-native';

export interface NetworkTestResult {
    success: boolean;
    message: string;
    details: {
        internetAccess: boolean;
        ngrokAccess: boolean;
        apiAccess: boolean;
        latency: number;
    };
    suggestions: string[];
}

// Comprehensive network test
export const performNetworkTest = async (): Promise<NetworkTestResult> => {
    console.log('🔍 Starting comprehensive network test...');
    
    const result: NetworkTestResult = {
        success: false,
        message: '',
        details: {
            internetAccess: false,
            ngrokAccess: false,
            apiAccess: false,
            latency: 0,
        },
        suggestions: [],
    };
    
    const startTime = Date.now();
    
    try {
        // Test 1: Internet connectivity (Google DNS)
        console.log('🌐 Testing internet connectivity...');
        try {
            const internetResponse = await fetch('https://dns.google', {
                method: 'HEAD',
                timeout: 10000,
            });
            result.details.internetAccess = internetResponse.ok;
            console.log('✅ Internet access:', result.details.internetAccess);
        } catch (error) {
            console.log('❌ Internet access failed:', error);
            result.details.internetAccess = false;
        }
        
        // Test 2: Ngrok server access
        console.log('🚇 Testing ngrok server access...');
        try {
            const ngrokResponse = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev', {
                method: 'HEAD',
                headers: {
                    'ngrok-skip-browser-warning': 'true',
                },
                timeout: 15000,
            });
            result.details.ngrokAccess = ngrokResponse.ok || ngrokResponse.status === 404;
            console.log('✅ Ngrok access:', result.details.ngrokAccess, 'Status:', ngrokResponse.status);
        } catch (error) {
            console.log('❌ Ngrok access failed:', error);
            result.details.ngrokAccess = false;
        }
        
        // Test 3: API endpoint access
        console.log('🔌 Testing API endpoint access...');
        try {
            const apiResponse = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 15000,
            });
            result.details.apiAccess = apiResponse.ok;
            console.log('✅ API access:', result.details.apiAccess, 'Status:', apiResponse.status);
        } catch (error) {
            console.log('❌ API access failed:', error);
            result.details.apiAccess = false;
        }
        
        // Calculate latency
        result.details.latency = Date.now() - startTime;
        
        // Determine overall success
        result.success = result.details.internetAccess && result.details.ngrokAccess && result.details.apiAccess;
        
        // Generate message and suggestions
        if (result.success) {
            result.message = `✅ Semua test koneksi berhasil (${result.details.latency}ms)`;
        } else {
            result.message = '❌ Beberapa test koneksi gagal:';
            
            if (!result.details.internetAccess) {
                result.message += '\n• Tidak ada akses internet';
                result.suggestions.push('Periksa koneksi WiFi/mobile data');
                result.suggestions.push('Restart router atau modem');
                result.suggestions.push('Coba jaringan yang berbeda');
            }
            
            if (!result.details.ngrokAccess) {
                result.message += '\n• Tidak dapat mengakses server ngrok';
                result.suggestions.push('Server ngrok mungkin down atau expired');
                result.suggestions.push('Hubungi admin untuk memperbarui URL server');
                result.suggestions.push('Coba lagi dalam beberapa menit');
            }
            
            if (!result.details.apiAccess) {
                result.message += '\n• API endpoint tidak dapat diakses';
                result.suggestions.push('Backend server mungkin bermasalah');
                result.suggestions.push('Tunggu beberapa menit dan coba lagi');
                result.suggestions.push('Hubungi admin jika masalah berlanjut');
            }
            
            // General suggestions
            if (result.details.latency > 5000) {
                result.suggestions.push('Koneksi lambat - gunakan WiFi yang lebih cepat');
            }
            
            result.suggestions.push('Restart aplikasi');
            result.suggestions.push('Gunakan device fisik jika menggunakan emulator');
        }
        
        console.log('🏁 Network test completed:', result);
        return result;
        
    } catch (error: any) {
        console.error('❌ Network test failed:', error);
        
        result.success = false;
        result.message = `❌ Test koneksi gagal: ${error.message}`;
        result.suggestions = [
            'Restart aplikasi',
            'Periksa koneksi internet',
            'Coba jaringan WiFi yang berbeda',
            'Hubungi admin jika masalah berlanjut',
        ];
        
        return result;
    }
};

// Quick connectivity check for uploads
export const quickConnectivityCheck = async (): Promise<boolean> => {
    console.log('⚡ Quick connectivity check...');
    
    try {
        const response = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
            method: 'HEAD',
            headers: {
                'ngrok-skip-browser-warning': 'true',
            },
            timeout: 10000,
        });
        
        const isConnected = response.ok;
        console.log('⚡ Quick check result:', isConnected);
        return isConnected;
        
    } catch (error) {
        console.log('⚡ Quick check failed:', error);
        return false;
    }
};

// Show network diagnostic dialog
export const showNetworkDiagnostic = async (): Promise<void> => {
    try {
        const result = await performNetworkTest();
        
        let message = result.message;
        
        if (result.suggestions.length > 0) {
            message += '\n\n🔧 Saran perbaikan:';
            result.suggestions.forEach((suggestion, index) => {
                message += `\n${index + 1}. ${suggestion}`;
            });
        }
        
        Alert.alert(
            result.success ? '✅ Koneksi OK' : '❌ Masalah Koneksi',
            message,
            [
                { text: 'OK', style: 'default' },
                {
                    text: 'Test Ulang',
                    onPress: () => showNetworkDiagnostic(),
                },
            ]
        );
        
    } catch (error: any) {
        Alert.alert(
            '❌ Error',
            `Gagal melakukan test koneksi: ${error.message}`,
            [{ text: 'OK', style: 'default' }]
        );
    }
};

// Pre-upload network check
export const preUploadNetworkCheck = async (): Promise<{
    canProceed: boolean;
    message: string;
    shouldShowDialog: boolean;
}> => {
    console.log('🚀 Pre-upload network check...');
    
    try {
        const result = await performNetworkTest();
        
        if (result.success) {
            return {
                canProceed: true,
                message: 'Koneksi siap untuk upload',
                shouldShowDialog: false,
            };
        } else {
            let message = 'Masalah koneksi terdeteksi:\n' + result.message;
            
            if (result.suggestions.length > 0) {
                message += '\n\nSaran:\n';
                result.suggestions.slice(0, 3).forEach(suggestion => {
                    message += `• ${suggestion}\n`;
                });
            }
            
            message += '\nTetap lanjutkan upload?';
            
            return {
                canProceed: false,
                message: message,
                shouldShowDialog: true,
            };
        }
        
    } catch (error: any) {
        return {
            canProceed: false,
            message: `Test koneksi gagal: ${error.message}\n\nTetap lanjutkan upload?`,
            shouldShowDialog: true,
        };
    }
};

// Network speed test
export const testNetworkSpeed = async (): Promise<{
    speed: 'fast' | 'medium' | 'slow';
    latency: number;
    recommendation: string;
}> => {
    console.log('📶 Testing network speed...');
    
    const startTime = Date.now();
    
    try {
        // Test with small request to measure latency
        await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
            method: 'HEAD',
            headers: {
                'ngrok-skip-browser-warning': 'true',
            },
        });
        
        const latency = Date.now() - startTime;
        
        let speed: 'fast' | 'medium' | 'slow';
        let recommendation: string;
        
        if (latency < 500) {
            speed = 'fast';
            recommendation = 'Koneksi cepat - upload optimal';
        } else if (latency < 2000) {
            speed = 'medium';
            recommendation = 'Koneksi sedang - upload normal';
        } else {
            speed = 'slow';
            recommendation = 'Koneksi lambat - upload mungkin lama';
        }
        
        console.log('📶 Network speed result:', { speed, latency, recommendation });
        
        return { speed, latency, recommendation };
        
    } catch (error: any) {
        console.log('📶 Network speed test failed:', error);
        return {
            speed: 'slow',
            latency: 9999,
            recommendation: 'Tidak dapat mengukur kecepatan - koneksi bermasalah',
        };
    }
};