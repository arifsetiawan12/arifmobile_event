/**
 * Upload Service for React Native
 * Uses native fetch API for better FormData support
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from '../constants/config';

export interface UploadResult {
    success: boolean;
    data?: any;
    message?: string;
    error?: string;
}

/**
 * Upload file using native fetch API (better React Native support than axios)
 */
export const uploadFileWithFetch = async (
    endpoint: string,
    fileUri: string,
    fileName: string,
    fileType: string,
    fieldName: string = 'bukti_transfer'
): Promise<UploadResult> => {
    try {
        console.log('📤 Upload Service - Starting upload...');
        console.log('- Endpoint:', endpoint);
        console.log('- File URI:', fileUri);
        console.log('- File Name:', fileName);
        console.log('- File Type:', fileType);
        console.log('- Field Name:', fieldName);

        // Get token
        const token = await AsyncStorage.getItem('token');
        if (!token) {
            throw new Error('No authentication token found');
        }

        console.log('🔑 Token found:', token.substring(0, 20) + '...');

        // Create FormData
        const formData = new FormData();
        
        // CRITICAL: React Native FormData format
        const file = {
            uri: fileUri,
            type: fileType,
            name: fileName,
        };
        
        formData.append(fieldName, file as any);

        console.log('📦 FormData created with file:', file);

        // Build full URL
        const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;
        console.log('🌐 Full URL:', fullUrl);

        // Make request using fetch (better React Native support)
        console.log('🚀 Sending request...');
        console.log('Request details:');
        console.log('- Method: POST');
        console.log('- URL:', fullUrl);
        console.log('- Headers:', {
            'Authorization': `Bearer ${token.substring(0, 20)}...`,
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true',
        });
        console.log('- Body: FormData with file');
        
        const response = await fetch(fullUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                // DON'T set Content-Type - let fetch handle it for FormData
            },
            body: formData,
        });

        console.log('📥 Response received');
        console.log('- Status:', response.status);
        console.log('- Status Text:', response.statusText);
        console.log('- OK:', response.ok);

        // Parse response
        const responseText = await response.text();
        console.log('📄 Response text:', responseText.substring(0, 200));

        let responseData;
        try {
            responseData = JSON.parse(responseText);
        } catch (e) {
            console.error('❌ Failed to parse JSON response');
            throw new Error('Invalid response from server');
        }

        // Check if successful
        if (response.ok) {
            console.log('✅ Upload successful!');
            return {
                success: true,
                data: responseData.data,
                message: responseData.message,
            };
        } else {
            console.error('❌ Upload failed with status:', response.status);
            console.error('Response data:', responseData);
            
            return {
                success: false,
                error: responseData.message || `Upload failed with status ${response.status}`,
            };
        }

    } catch (error: any) {
        console.error('❌ Upload Service Error:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);

        return {
            success: false,
            error: error.message || 'Upload failed',
        };
    }
};

/**
 * Upload payment proof with multiple endpoint fallback
 */
export const uploadPaymentProof = async (
    ticketId: number,
    fileUri: string,
    fileName: string,
    fileType: string
): Promise<UploadResult> => {
    console.log('🎯 Upload Payment Proof - Starting...');
    console.log('- Ticket ID:', ticketId);
    console.log('- File URI:', fileUri);
    console.log('- File Name:', fileName);
    console.log('- File Type:', fileType);

    // Try multiple endpoints
    const endpoints = [
        `/tiket/${ticketId}/upload-bukti`,
        `/tiket/${ticketId}/upload-payment-proof`,
        `/tiket/${ticketId}/bukti-transfer`,
    ];

    let lastError: string | undefined;

    for (let i = 0; i < endpoints.length; i++) {
        const endpoint = endpoints[i];
        console.log(`\n🔄 Trying endpoint ${i + 1}/${endpoints.length}: ${endpoint}`);

        const result = await uploadFileWithFetch(
            endpoint,
            fileUri,
            fileName,
            fileType,
            'bukti_transfer'
        );

        if (result.success) {
            console.log(`✅ Upload successful via ${endpoint}`);
            return result;
        }

        console.log(`❌ Endpoint ${endpoint} failed:`, result.error);
        lastError = result.error;

        // If 404, try next endpoint
        if (result.error?.includes('404') || result.error?.includes('not found')) {
            console.log('→ Endpoint not found, trying next...');
            continue;
        }

        // For other errors, stop trying
        console.log('→ Non-404 error, stopping attempts');
        break;
    }

    console.error('❌ All endpoints failed');
    return {
        success: false,
        error: lastError || 'All upload endpoints failed',
    };
};
