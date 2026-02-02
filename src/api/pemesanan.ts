import apiClient from './client';
import type {
    ApiResponse,
    Pemesanan,
    CreatePemesananRequest,
    ConfirmPaymentRequest,
    SubmitPaymentProofRequest,
} from '../types';

// ============================================
// Pemesanan (Order) API Service
// ============================================

export const pemesananApi = {
    // Create Pemesanan (Booking)
    create: async (data: CreatePemesananRequest): Promise<Pemesanan> => {
        try {
            console.log('🚀 Creating pemesanan with data:', data);
            
            const response = await apiClient.post<ApiResponse<Pemesanan>>(
                '/pemesanan',
                data,
                {
                    timeout: 30000, // 30 second timeout
                    headers: {
                        'ngrok-skip-browser-warning': 'true',
                        'User-Agent': 'TiketEventApp/1.0',
                    }
                }
            );
            
            console.log('✅ Pemesanan API response:', {
                status: response.status,
                statusText: response.statusText,
                data: response.data,
                success: response.data?.success
            });
            
            // Enhanced response validation
            if (!response.data) {
                console.error('❌ No response data received');
                throw new Error('Server tidak mengembalikan data response');
            }
            
            if (response.status >= 400) {
                console.error('❌ HTTP error status:', response.status);
                throw new Error(`Server error: ${response.status} ${response.statusText}`);
            }
            
            // Check if response has the expected structure
            if (!response.data.data) {
                console.error('❌ Invalid response structure - missing data field:', response.data);
                
                // Check if response contains error information
                if (response.data.message) {
                    throw new Error(response.data.message);
                }
                
                // Check if response indicates success but with different structure
                if (response.data.success === false) {
                    throw new Error(response.data.message || 'Pemesanan gagal');
                }
                
                throw new Error('Format response server tidak valid');
            }
            
            // Validate the returned pemesanan data
            const pemesanan = response.data.data;
            if (!pemesanan.id || !pemesanan.kode_booking) {
                console.error('❌ Invalid pemesanan data:', pemesanan);
                throw new Error('Data pemesanan tidak lengkap dari server');
            }
            
            console.log('✅ Pemesanan created successfully:', {
                id: pemesanan.id,
                kode_booking: pemesanan.kode_booking,
                status: pemesanan.status_pembayaran
            });
            
            return pemesanan;
        } catch (error: any) {
            console.error('❌ Pemesanan API error:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
                code: error.code,
                config: {
                    url: error.config?.url,
                    method: error.config?.method,
                    data: error.config?.data,
                    timeout: error.config?.timeout
                }
            });
            
            // Enhanced error handling
            if (error.code === 'ECONNABORTED') {
                throw new Error('Koneksi timeout. Server membutuhkan waktu terlalu lama untuk merespons.');
            }
            
            if (error.response?.status === 422) {
                const validationErrors = error.response.data?.errors;
                if (validationErrors) {
                    const errorMessages = Object.values(validationErrors).flat();
                    throw new Error(`Validasi gagal: ${errorMessages.join(', ')}`);
                }
            }
            
            if (error.response?.status === 500) {
                // Don't modify the error for 500 - let the component handle it
                throw error;
            }
            
            // Re-throw the error for handling in the component
            throw error;
        }
    },

    // Submit Payment Proof
    submitPaymentProof: async (formData: FormData): Promise<Pemesanan> => {
        const response = await apiClient.post<ApiResponse<Pemesanan>>(
            '/pemesanan/submit-payment-proof',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'ngrok-skip-browser-warning': 'true', // Penting untuk ngrok
                    'User-Agent': 'TiketEventApp/1.0',
                },
                timeout: 120000, // 2 menit untuk ngrok yang bisa lambat
            }
        );
        return response.data.data;
    },

    // Confirm Payment (Admin only)
    confirmPayment: async (id: number): Promise<Pemesanan> => {
        const response = await apiClient.post<ApiResponse<Pemesanan>>(
            `/pemesanan/${id}/confirm`
        );
        return response.data.data;
    },

    // Reject Payment (Admin only)
    rejectPayment: async (id: number, reason: string): Promise<Pemesanan> => {
        const response = await apiClient.post<ApiResponse<Pemesanan>>(
            `/pemesanan/${id}/cancel`,
            { rejection_reason: reason }
        );
        return response.data.data;
    },

    // Get My Pemesanan
    getMyOrders: async (): Promise<Pemesanan[]> => {
        try {
            const response = await apiClient.get<ApiResponse<Pemesanan[]>>(
                '/pemesanan/my'
            );
            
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
                console.log('📝 API returned empty orders array - user has no orders (normal after data deletion)');
                return [];
            }
            
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Error getting my orders:', error);
            
            // Handle 404 as empty data, not error
            if (error.response?.status === 404) {
                console.log('📝 404 on orders endpoint - treating as empty data (normal after database cleanup)');
                return [];
            }
            
            // Handle authentication errors
            if (error.response?.status === 401) {
                console.log('🔐 Authentication error - user needs to login again');
                throw new Error('Authentication required. Please login again.');
            }
            
            // Handle server errors
            if (error.response?.status >= 500) {
                console.log('🚨 Server error detected - backend issue');
                throw new Error('Server error. Please try again later.');
            }
            
            // For other errors, return empty array to prevent crashes
            console.log('🔄 Returning empty array to prevent crash');
            console.log('💡 This usually means:');
            console.log('   1. User has no orders in database (normal after data deletion)');
            console.log('   2. Backend endpoint configuration issue');
            console.log('   3. Database is completely empty');
            
            return [];
        }
    },

    // Get Pemesanan Detail
    getById: async (id: number): Promise<Pemesanan> => {
        const response = await apiClient.get<ApiResponse<Pemesanan>>(
            `/pemesanan/${id}`
        );
        return response.data.data;
    },

    // Cancel Pemesanan
    cancel: async (id: number): Promise<Pemesanan> => {
        try {
            console.log('🚫 Calling cancel API for pemesanan ID:', id);
            
            // First, let's get the current order to check its status
            try {
                const currentOrder = await apiClient.get<ApiResponse<Pemesanan>>(`/pemesanan/${id}`);
                console.log('📋 Current order status:', currentOrder.data.data.status_pembayaran);
                
                // Check if order can be cancelled
                if (currentOrder.data.data.status_pembayaran !== 'pending') {
                    throw new Error(`Pesanan tidak dapat dibatalkan karena status saat ini adalah "${currentOrder.data.data.status_pembayaran}". Hanya pesanan dengan status "pending" yang dapat dibatalkan.`);
                }
            } catch (checkError: any) {
                if (checkError.response?.status === 404) {
                    throw new Error('Pesanan tidak ditemukan atau sudah dihapus.');
                } else if (checkError.message.includes('tidak dapat dibatalkan')) {
                    throw checkError; // Re-throw our custom error
                }
                console.warn('Could not check order status before cancel:', checkError.message);
                // Continue with cancel attempt even if status check fails
            }
            
            const response = await apiClient.post<ApiResponse<Pemesanan>>(
                `/pemesanan/${id}/cancel`,
                {}, // Empty body for cancel request
                {
                    headers: {
                        'ngrok-skip-browser-warning': 'true',
                        'User-Agent': 'TiketEventApp/1.0',
                    },
                    timeout: 10000, // 10 seconds timeout for cancel operation
                }
            );
            console.log('✅ Cancel API response:', response.data);
            return response.data.data;
        } catch (error: any) {
            console.error('❌ Cancel API error:', error);
            
            // Handle specific error cases
            if (error.response) {
                const status = error.response.status;
                const responseData = error.response.data;
                const message = responseData?.message || error.message;
                
                console.error('❌ Server response:', {
                    status,
                    message,
                    data: responseData,
                    errors: responseData?.errors
                });
                
                if (status === 500) {
                    // Enhanced 500 error handling with specific backend debugging
                    console.error('🔍 500 Error Debug Info:', {
                        url: error.config?.url,
                        method: error.config?.method,
                        headers: error.config?.headers,
                        data: error.config?.data,
                        responseData: responseData
                    });
                    
                    if (message.includes('SQLSTATE') || message.includes('database')) {
                        throw new Error('Terjadi kesalahan database. Kemungkinan penyebab:\n• Pesanan sudah tidak ada di database\n• Constraint database mencegah pembatalan\n• Koneksi database bermasalah\n\nSilakan refresh halaman dan coba lagi.');
                    } else if (message.includes('validation') || responseData?.errors) {
                        const validationErrors = responseData?.errors ? Object.values(responseData.errors).flat().join(', ') : '';
                        throw new Error(`Validasi gagal: ${validationErrors || message}`);
                    } else if (message.includes('Method') && message.includes('not allowed')) {
                        throw new Error('Endpoint pembatalan tidak tersedia. Kemungkinan:\n• Route tidak terdaftar di Laravel\n• Method POST tidak diizinkan\n• Middleware memblokir request\n\nSilakan hubungi customer service.');
                    } else if (message.includes('Class') && message.includes('not found')) {
                        throw new Error('Controller atau method tidak ditemukan di backend. Silakan hubungi customer service.');
                    } else {
                        // Generic 500 error with better debugging info
                        throw new Error(`Server error (500): ${message}\n\nKemungkinan penyebab:\n• Backend logic error di PemesananController@cancel\n• Database constraint violation\n• Missing foreign key relationships\n• Pesanan dalam status yang tidak valid\n\nSilakan coba lagi atau hubungi customer service.`);
                    }
                } else if (status === 404) {
                    throw new Error('Pesanan tidak ditemukan. Kemungkinan:\n• ID pesanan tidak valid\n• Pesanan sudah dihapus\n• Route tidak ditemukan\n\nSilakan refresh halaman.');
                } else if (status === 400 || status === 422) {
                    throw new Error(message || 'Pesanan tidak dapat dibatalkan. Status pesanan mungkin sudah berubah.');
                } else if (status === 401) {
                    throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
                } else if (status === 403) {
                    throw new Error('Anda tidak memiliki izin untuk membatalkan pesanan ini.');
                } else {
                    throw new Error(`Gagal membatalkan pesanan (${status}): ${message}`);
                }
            } else if (error.request) {
                // Network error
                if (error.code === 'ECONNABORTED') {
                    throw new Error('Koneksi timeout. Pembatalan membutuhkan waktu terlalu lama. Silakan periksa koneksi internet dan coba lagi.');
                } else {
                    throw new Error('Tidak dapat terhubung ke server. Kemungkinan:\n• Koneksi internet bermasalah\n• Server sedang down\n• ngrok tunnel expired\n\nPeriksa koneksi dan coba lagi.');
                }
            } else {
                throw new Error(error.message || 'Terjadi kesalahan tidak terduga. Silakan coba lagi.');
            }
        }
    },

    // Get All Pemesanan (Admin only)
    getAll: async (filters?: any): Promise<{ data: Pemesanan[] }> => {
        const response = await apiClient.get<ApiResponse<Pemesanan[]>>(
            '/pemesanan',
            { params: filters }
        );
        return { data: response.data.data };
    },

    // Get Pending Payment Confirmations (Admin only)
    getPendingPayments: async (): Promise<Pemesanan[]> => {
        const response = await apiClient.get<ApiResponse<Pemesanan[]>>(
            '/pemesanan',
            { params: { status: 'waiting_confirmation' } }
        );
        return response.data.data;
    },

    update: async (id: number, data: any): Promise<Pemesanan> => {
        // This would need specific implementation based on requirements
        throw new Error('Update pemesanan not implemented in current backend');
    },
};
