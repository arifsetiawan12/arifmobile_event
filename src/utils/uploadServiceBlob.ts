/**
 * Upload Service menggunakan react-native-blob-util
 * Library modern untuk upload file di React Native
 */

import ReactNativeBlobUtil from 'react-native-blob-util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from '../constants/config';

export interface UploadResult {
    success: boolean;
    data?: any;
    message?: string;
    error?: string;
}

/**
 * Upload file menggunakan rn-fetch-blob (lebih reliable untuk React Native)
 */
export const uploadFileWithBlob = async (
    endpoint: string,
    fileUri: string,
    fileName: string,
    fileType: string,
    fieldName: string = 'bukti_transfer'
): Promise<UploadResult> => {
    try {
        console.log('📤 Upload Service (Blob) - Memulai upload...');
        console.log('- Endpoint:', endpoint);
        console.log('- File URI:', fileUri);
        console.log('- File Name:', fileName);
        console.log('- File Type:', fileType);
        console.log('- Field Name:', fieldName);

        // Ambil token
        const token = await AsyncStorage.getItem('token');
        if (!token) {
            throw new Error('Token autentikasi tidak ditemukan');
        }

        console.log('🔑 Token ditemukan:', token.substring(0, 20) + '...');

        // Bersihkan URI (hapus file:// prefix jika ada)
        let cleanUri = fileUri;
        if (cleanUri.startsWith('file://')) {
            cleanUri = cleanUri.replace('file://', '');
        }

        console.log('📁 Clean URI:', cleanUri);

        // Build full URL
        const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;
        console.log('🌐 Full URL:', fullUrl);

        // Kirim request menggunakan react-native-blob-util
        console.log('🚀 Mengirim request dengan react-native-blob-util...');
        
        const response = await ReactNativeBlobUtil.fetch(
            'POST',
            fullUrl,
            {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                'Content-Type': 'multipart/form-data',
            },
            [
                {
                    name: fieldName,
                    filename: fileName,
                    type: fileType,
                    data: ReactNativeBlobUtil.wrap(cleanUri)
                }
            ]
        );

        console.log('📥 Response diterima');
        console.log('- Status:', response.info().status);

        const statusCode = response.info().status;
        const responseText = await response.text();
        
        console.log('📄 Response text:', responseText.substring(0, 200));

        let responseData;
        try {
            responseData = JSON.parse(responseText);
        } catch (e) {
            console.error('❌ Gagal parse JSON response');
            throw new Error('Response tidak valid dari server');
        }

        // Cek apakah berhasil
        if (statusCode >= 200 && statusCode < 300) {
            console.log('✅ Upload berhasil!');
            return {
                success: true,
                data: responseData.data,
                message: responseData.message,
            };
        } else {
            console.error('❌ Upload gagal dengan status:', statusCode);
            console.error('Response data:', responseData);
            
            return {
                success: false,
                error: responseData.message || `Upload gagal dengan status ${statusCode}`,
            };
        }

    } catch (error: any) {
        console.error('❌ Upload Service Error:', error);
        console.error('Error message:', error.message);

        return {
            success: false,
            error: error.message || 'Upload gagal',
        };
    }
};

/**
 * Upload bukti pembayaran dengan fallback ke multiple endpoints
 */
export const uploadPaymentProofBlob = async (
    ticketId: number,
    fileUri: string,
    fileName: string,
    fileType: string
): Promise<UploadResult> => {
    console.log('🎯 Upload Bukti Pembayaran - Memulai...');
    console.log('- Ticket ID:', ticketId);
    console.log('- File URI:', fileUri);
    console.log('- File Name:', fileName);
    console.log('- File Type:', fileType);

    // Coba multiple endpoints
    const endpoints = [
        `/tiket/${ticketId}/upload-bukti`,
        `/tiket/${ticketId}/upload-payment-proof`,
        `/tiket/${ticketId}/bukti-transfer`,
    ];

    let lastError: string | undefined;

    for (let i = 0; i < endpoints.length; i++) {
        const endpoint = endpoints[i];
        console.log(`\n🔄 Mencoba endpoint ${i + 1}/${endpoints.length}: ${endpoint}`);

        const result = await uploadFileWithBlob(
            endpoint,
            fileUri,
            fileName,
            fileType,
            'bukti_transfer'
        );

        if (result.success) {
            console.log(`✅ Upload berhasil via ${endpoint}`);
            return result;
        }

        console.log(`❌ Endpoint ${endpoint} gagal:`, result.error);
        lastError = result.error;

        // Jika 404, coba endpoint berikutnya
        if (result.error?.includes('404') || result.error?.includes('tidak ditemukan')) {
            console.log('→ Endpoint tidak ditemukan, mencoba berikutnya...');
            continue;
        }

        // Untuk error lain, stop
        console.log('→ Error bukan 404, menghentikan percobaan');
        break;
    }

    console.error('❌ Semua endpoint gagal');
    return {
        success: false,
        error: lastError || 'Semua endpoint upload gagal',
    };
};
