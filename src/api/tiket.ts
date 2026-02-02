import apiClient from './client';
import type {
    ApiResponse,
    Tiket,
    PaginatedResponse,
} from '../types';

// ============================================
// Tiket API Service - Sesuai dengan Backend Laravel
// ============================================

export interface UploadPaymentProofRequest {
    bukti_transfer: File | FormData;
}

export interface VerifyPaymentRequest {
    status: 'verified' | 'rejected';
    catatan_admin?: string;
}

export const tiketApi = {
    // Get My Tickets - sesuai dengan backend myTickets()
    getMyTickets: async (): Promise<Tiket[]> => {
        try {
            console.log('🔍 Trying primary endpoint: /tiket/my');
            const response = await apiClient.get<ApiResponse<Tiket[]>>('/tiket/my');
            console.log('✅ Primary endpoint success:', response.data);
            
            // Handle empty response gracefully
            if (!response.data) {
                console.log('📝 API returned null/undefined data - treating as empty');
                return [];
            }
            
            if (!response.data.data) {
                console.log('📝 API returned no data property - treating as empty');
                return [];
            }
            
            if (Array.isArray(response.data.data) && response.data.data.length === 0) {
                console.log('📝 API returned empty tickets array - user has no tickets (normal after data deletion)');
                return [];
            }
            
            return response.data.data || [];
        } catch (error: any) {
            console.log('❌ Primary endpoint failed:', error.response?.status, error.response?.data);
            
            // Handle 404 as empty data, not error
            if (error.response?.status === 404) {
                console.log('📝 404 on primary endpoint - treating as empty data');
                return [];
            }
            
            console.log('🔄 Trying alternative endpoint: /tikets/my-tickets');
            
            try {
                // Try alternative endpoint for backward compatibility
                const response = await apiClient.get<ApiResponse<Tiket[]>>('/tikets/my-tickets');
                console.log('✅ Alternative endpoint success:', response.data);
                
                // Handle empty response gracefully
                if (!response.data?.data || response.data.data.length === 0) {
                    console.log('📝 Alternative API returned empty tickets array - user has no tickets');
                    return [];
                }
                
                return response.data.data || [];
            } catch (altError: any) {
                console.log('❌ Alternative endpoint also failed:', altError.response?.status, altError.response?.data);
                
                // Handle 404 as empty data, not error
                if (altError.response?.status === 404) {
                    console.log('📝 404 on alternative endpoint - treating as empty data');
                    return [];
                }
                
                console.log('🔄 Trying third option: /tiket/my-tickets');
                
                try {
                    // Try third endpoint variation
                    const response = await apiClient.get<ApiResponse<Tiket[]>>('/tiket/my-tickets');
                    console.log('✅ Third endpoint success:', response.data);
                    
                    // Handle empty response gracefully
                    if (!response.data?.data || response.data.data.length === 0) {
                        console.log('📝 Third API returned empty tickets array - user has no tickets');
                        return [];
                    }
                    
                    return response.data.data || [];
                } catch (thirdError: any) {
                    console.error('❌ All endpoints failed');
                    console.error('Primary error:', error.response?.status, error.response?.data);
                    console.error('Alternative error:', altError.response?.status, altError.response?.data);
                    console.error('Third error:', thirdError.response?.status, thirdError.response?.data);
                    
                    // Handle 404s as empty data across all endpoints
                    if (error.response?.status === 404 || altError.response?.status === 404 || thirdError.response?.status === 404) {
                        console.log('📝 All endpoints returned 404 - treating as empty data (normal after database cleanup)');
                        return [];
                    }
                    
                    // Check if it's an authentication issue
                    if (error.response?.status === 401 || altError.response?.status === 401 || thirdError.response?.status === 401) {
                        console.log('🔐 Authentication error detected - user needs to login again');
                        throw new Error('Authentication required. Please login again.');
                    }
                    
                    // Check if it's a server error
                    if (error.response?.status >= 500 || altError.response?.status >= 500 || thirdError.response?.status >= 500) {
                        console.log('🚨 Server error detected - backend issue');
                        throw new Error('Server error. Please try again later.');
                    }
                    
                    // Return empty array instead of throwing error to prevent app crash
                    console.log('🔄 Returning empty array to prevent crash');
                    console.log('💡 This usually means:');
                    console.log('   1. User has no tickets in database (normal after data deletion)');
                    console.log('   2. Payment not yet approved by admin');
                    console.log('   3. Backend endpoint configuration issue');
                    console.log('   4. Database is completely empty');
                    
                    return [];
                }
            }
        }
    },

    // Upload Payment Proof - MULTIPLE ENDPOINT SUPPORT
    uploadPaymentProof: async (id: number, data: FormData): Promise<Tiket> => {
        // Backend menyediakan 3 endpoint alternatif untuk upload bukti
        const uploadEndpoints = [
            `/tiket/${id}/upload-bukti`,           // Primary endpoint
            `/tiket/${id}/upload-payment-proof`,   // Alternative 1
            `/tiket/${id}/bukti-transfer`          // Alternative 2
        ];
        
        console.log('📋 FormData contents check:');
        console.log('- FormData type:', data.constructor.name);
        console.log('- Is FormData instance:', data instanceof FormData);
        
        let lastError: any = null;
        
        // Coba setiap endpoint sampai ada yang berhasil
        for (let i = 0; i < uploadEndpoints.length; i++) {
            const endpoint = uploadEndpoints[i];
            
            try {
                console.log(`🔄 API: Trying upload endpoint ${i + 1}/${uploadEndpoints.length}: ${endpoint}`);
                console.log('📦 Sending FormData to:', `${apiClient.defaults.baseURL}${endpoint}`);
                
                const response = await apiClient.post<ApiResponse<Tiket>>(
                    endpoint,
                    data,
                    {
                        timeout: 120000, // 2 minutes for uploads - CRITICAL: Must be in config object
                        // NO HEADERS - let axios handle everything automatically
                        // Authorization will be added by interceptor
                        // Content-Type will be set automatically for FormData
                    }
                );
                
                console.log(`✅ API: Upload successful via ${endpoint}`, response.data);
                
                return response.data?.data || {
                    id: id,
                    status_tiket: 'paid',
                    status_pembayaran: 'pending',
                } as Tiket;
                
            } catch (error: any) {
                console.log(`❌ API: Upload failed via ${endpoint}`);
                
                if (error?.response) {
                    console.error('Response Status:', error.response.status);
                    console.error('Response Data:', error.response.data);
                    console.error('Response Headers:', error.response.headers);
                } else if (error?.request) {
                    console.error('No response received');
                    console.error('Request config:', error.config);
                } else {
                    console.error('Error message:', error.message);
                }
                
                lastError = error;
                
                // Jika endpoint tidak ditemukan (404), coba endpoint berikutnya
                if (error?.response?.status === 404) {
                    console.log(`⏭️ API: Endpoint ${endpoint} not found, trying next...`);
                    continue;
                }
                
                // Jika 401 Unauthorized, kemungkinan token issue
                if (error?.response?.status === 401) {
                    console.error('🔐 UNAUTHORIZED - Token issue detected!');
                    console.error('This means Authorization header is missing or invalid');
                    console.error('Check if token exists in AsyncStorage');
                    // Don't try other endpoints - auth issue affects all
                    break;
                }
                
                // Jika error bukan 404, kemungkinan masalah lain (auth, validation, dll)
                // Tidak perlu coba endpoint lain
                break;
            }
        }
        
        // Jika semua endpoint gagal, throw error terakhir
        console.error('❌ API: All upload endpoints failed');
        throw lastError;
    },

    // Check Upload Status - New method based on backend documentation
    checkUploadStatus: async (id: number): Promise<any> => {
        try {
            const response = await apiClient.get<ApiResponse<any>>(`/tiket/${id}/upload-status`);
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Failed to check upload status:', error);
            throw error;
        }
    },

    // Delete Payment Proof - New method based on backend documentation
    deletePaymentProof: async (id: number): Promise<Tiket> => {
        try {
            const response = await apiClient.delete<ApiResponse<Tiket>>(`/tiket/${id}/delete-bukti`);
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Failed to delete payment proof:', error);
            
            if (error.response?.status === 400) {
                throw new Error('Bukti transfer tidak dapat dihapus karena sudah diverifikasi.');
            } else if (error.response?.status === 404) {
                throw new Error('Tiket tidak ditemukan atau bukti transfer tidak ada.');
            }
            
            throw error;
        }
    },

    // Verify Payment (Admin only) - sesuai dengan backend verifyPayment()
    verifyPayment: async (id: number, data: VerifyPaymentRequest): Promise<Tiket> => {
        const response = await apiClient.post<ApiResponse<Tiket>>(
            `/tiket/${id}/verify`,
            data
        );
        return response.data.data;
    },

    // Use Ticket (for event entry) - sesuai dengan backend useTicket()
    useTicket: async (id: number): Promise<Tiket> => {
        const response = await apiClient.post<ApiResponse<Tiket>>(
            `/tiket/${id}/use`
        );
        return response.data.data;
    },

    // Get Ticket Detail - sesuai dengan backend show()
    getById: async (id: number): Promise<Tiket> => {
        const response = await apiClient.get<ApiResponse<Tiket>>(`/tiket/${id}`);
        return response.data.data;
    },

    // Get Tickets Pending Verification (Admin only) - sesuai dengan backend pendingVerification()
    getPendingVerification: async (page = 1): Promise<PaginatedResponse<Tiket>> => {
        const response = await apiClient.get<ApiResponse<PaginatedResponse<Tiket>>>(
            '/tiket/pending-verification',
            { params: { page } }
        );
        return response.data.data;
    },

    // Get Upload Configuration - New method based on backend documentation
    getUploadConfig: async (): Promise<any> => {
        try {
            const response = await apiClient.get<ApiResponse<any>>('/upload/config');
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Failed to get upload config:', error);
            // Return default config if backend fails
            return {
                max_file_size: 10240, // 10MB in KB
                allowed_image_types: ['jpeg', 'jpg', 'png', 'webp', 'gif'],
                allowed_document_types: ['pdf', 'doc', 'docx', 'txt']
            };
        }
    },

    // Get Upload Limits (Public) - New method based on backend documentation
    getUploadLimits: async (): Promise<any> => {
        try {
            const response = await apiClient.get<ApiResponse<any>>('/public/upload/limits');
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Failed to get upload limits:', error);
            // Return default limits if backend fails
            return {
                max_file_size_mb: 10,
                max_file_size_bytes: 10485760,
                allowed_image_types: ['jpeg', 'jpg', 'png', 'webp', 'gif']
            };
        }
    },

    // Helper method untuk membuat FormData untuk upload bukti transfer
    createPaymentProofFormData: (file: File): FormData => {
        const formData = new FormData();
        formData.append('bukti_transfer', file);
        return formData;
    },

    // Legacy methods untuk backward compatibility
    getAll: async (): Promise<{ data: Tiket[] }> => {
        const tickets = await tiketApi.getMyTickets();
        return { data: tickets };
    },

    // Alias methods untuk konsistensi dengan naming convention lama
    getMyTikets: async (): Promise<Tiket[]> => {
        return tiketApi.getMyTickets();
    },

    useTiket: async (id: number): Promise<Tiket> => {
        return tiketApi.useTicket(id);
    },
};