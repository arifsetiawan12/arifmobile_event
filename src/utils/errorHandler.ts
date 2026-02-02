import { Alert } from 'react-native';

// Comprehensive error handling utility
export interface ErrorInfo {
    title: string;
    message: string;
    actions?: Array<{
        text: string;
        onPress?: () => void;
        style?: 'default' | 'cancel' | 'destructive';
    }>;
}

// Parse and format API errors
export const parseApiError = (error: any): ErrorInfo => {
    console.log('🔍 Parsing API error:', error);
    
    // Network errors (no response)
    if (!error.response) {
        if (error.code === 'ECONNABORTED') {
            return {
                title: 'Koneksi Timeout',
                message: 'Koneksi terlalu lambat. Periksa koneksi internet dan coba lagi.',
                actions: [
                    { text: 'Coba Lagi', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
        } else if (error.message?.includes('Network request failed')) {
            return {
                title: 'Koneksi Bermasalah',
                message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
                actions: [
                    { text: 'Coba Lagi', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
        } else {
            return {
                title: 'Koneksi Error',
                message: 'Terjadi masalah koneksi. Silakan coba lagi.',
                actions: [
                    { text: 'Coba Lagi', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
        }
    }
    
    const status = error.response.status;
    const responseData = error.response.data;
    
    // Handle specific HTTP status codes
    switch (status) {
        case 400:
            return {
                title: 'Data Tidak Valid',
                message: responseData?.message || 'Data yang dikirim tidak valid. Periksa input Anda.',
                actions: [
                    { text: 'OK', style: 'default' }
                ]
            };
            
        case 401:
            return {
                title: 'Sesi Berakhir',
                message: 'Sesi login Anda telah berakhir. Silakan login kembali.',
                actions: [
                    { text: 'Login Ulang', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
            
        case 403:
            return {
                title: 'Akses Ditolak',
                message: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
                actions: [
                    { text: 'OK', style: 'default' }
                ]
            };
            
        case 404:
            return {
                title: 'Data Tidak Ditemukan',
                message: responseData?.message || 'Data yang dicari tidak ditemukan.',
                actions: [
                    { text: 'Kembali', style: 'default' }
                ]
            };
            
        case 422:
            // Validation errors
            let validationMessage = 'Data tidak valid.';
            if (responseData?.errors) {
                const errors = Object.values(responseData.errors).flat();
                validationMessage = errors.join('\n');
            } else if (responseData?.message) {
                validationMessage = responseData.message;
            }
            
            return {
                title: 'Validasi Gagal',
                message: validationMessage,
                actions: [
                    { text: 'Perbaiki', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
            
        case 429:
            return {
                title: 'Terlalu Banyak Permintaan',
                message: 'Anda melakukan terlalu banyak permintaan. Tunggu sebentar dan coba lagi.',
                actions: [
                    { text: 'Tunggu', style: 'default' }
                ]
            };
            
        case 500:
        case 502:
        case 503:
        case 504:
            return {
                title: 'Server Bermasalah',
                message: 'Server sedang mengalami masalah. Silakan coba lagi nanti.',
                actions: [
                    { text: 'Coba Lagi', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
            
        default:
            return {
                title: 'Terjadi Kesalahan',
                message: responseData?.message || `Error ${status}: ${error.message}`,
                actions: [
                    { text: 'OK', style: 'default' }
                ]
            };
    }
};

// Show error alert with proper formatting
export const showErrorAlert = (error: any, customActions?: Array<{
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
}>) => {
    const errorInfo = parseApiError(error);
    
    const actions = customActions || errorInfo.actions || [
        { text: 'OK', style: 'default' as const }
    ];
    
    Alert.alert(
        errorInfo.title,
        errorInfo.message,
        actions.map(action => ({
            text: action.text,
            onPress: action.onPress,
            style: action.style
        }))
    );
};

// Handle upload-specific errors
export const parseUploadError = (error: any): ErrorInfo => {
    console.log('🔍 Parsing upload error:', error);
    
    if (error.message?.includes('File terlalu besar')) {
        return {
            title: 'File Terlalu Besar',
            message: 'Ukuran file melebihi batas maksimal 10MB. Kompres gambar dan coba lagi.',
            actions: [
                { text: 'Pilih Gambar Lain', style: 'default' },
                { text: 'Tutup', style: 'cancel' }
            ]
        };
    }
    
    if (error.message?.includes('Format file')) {
        return {
            title: 'Format File Tidak Didukung',
            message: 'Gunakan format gambar: JPEG, PNG, atau WEBP.',
            actions: [
                { text: 'Pilih Gambar Lain', style: 'default' },
                { text: 'Tutup', style: 'cancel' }
            ]
        };
    }
    
    if (error.response?.status === 422) {
        const responseData = error.response.data;
        if (responseData?.message?.includes('bukti_transfer')) {
            return {
                title: 'Upload Gagal',
                message: 'Format file bukti transfer tidak valid. Pastikan file adalah gambar dengan format JPEG, PNG, atau WEBP.',
                actions: [
                    { text: 'Pilih Gambar Lain', style: 'default' },
                    { text: 'Tutup', style: 'cancel' }
                ]
            };
        }
    }
    
    // Fallback to general API error parsing
    return parseApiError(error);
};

// Handle loading/timeout errors
export const parseLoadingError = (error: any): ErrorInfo => {
    if (error.message?.includes('timeout') || error.message?.includes('Request timeout')) {
        return {
            title: 'Loading Timeout',
            message: 'Memuat data terlalu lama. Periksa koneksi internet dan coba lagi.',
            actions: [
                { text: 'Coba Lagi', style: 'default' },
                { text: 'Kembali', style: 'cancel' }
            ]
        };
    }
    
    return parseApiError(error);
};

// Generic error handler for async operations
export const handleAsyncError = async (
    operation: () => Promise<any>,
    errorTitle: string = 'Terjadi Kesalahan',
    onRetry?: () => void
): Promise<any> => {
    try {
        return await operation();
    } catch (error) {
        console.error(`❌ ${errorTitle}:`, error);
        
        const actions = [];
        if (onRetry) {
            actions.push({ text: 'Coba Lagi', onPress: onRetry, style: 'default' as const });
        }
        actions.push({ text: 'Tutup', style: 'cancel' as const });
        
        showErrorAlert(error, actions);
        throw error;
    }
};