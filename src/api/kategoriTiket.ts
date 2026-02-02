import apiClient from './client';
import type { ApiResponse, KategoriTiket } from '../types';

// ============================================
// Kategori Tiket API Service - Sesuai dengan Backend Laravel
// ============================================

export const kategoriTiketApi = {
    // Get kategori by event - sesuai dengan backend getByEvent()
    getByEvent: async (eventId: number): Promise<KategoriTiket[]> => {
        try {
            console.log('🔍 Getting kategori tiket for event:', eventId);
            const response = await apiClient.get<ApiResponse<KategoriTiket[]>>(
                `/kategori-tiket/event/${eventId}`
            );
            console.log('✅ Kategori tiket loaded:', response.data);
            return response.data.data || [];
        } catch (error: any) {
            console.error('❌ Failed to load kategori tiket:', error.response?.data || error.message);
            throw error;
        }
    },

    // Get single kategori tiket by ID - improved implementation
    getById: async (id: number, eventId?: number): Promise<KategoriTiket | null> => {
        try {
            console.log('🔍 Getting kategori tiket by ID:', id);
            
            // If we have eventId, use the getByEvent endpoint and filter
            if (eventId) {
                console.log('🔍 Using eventId to get kategori tiket:', eventId);
                const kategoris = await kategoriTiketApi.getByEvent(eventId);
                const kategori = kategoris.find(k => k.id === id);
                
                if (kategori) {
                    console.log('✅ Found kategori tiket by ID:', kategori);
                    return kategori;
                } else {
                    console.log('⚠️ Kategori tiket not found in event kategoris');
                    return null;
                }
            }
            
            // Try direct endpoint (if backend supports it in the future)
            try {
                const response = await apiClient.get<ApiResponse<KategoriTiket>>(
                    `/kategori-tiket/${id}`
                );
                console.log('✅ Kategori tiket loaded directly:', response.data);
                return response.data.data;
            } catch (directError: any) {
                console.log('⚠️ Direct kategori tiket endpoint not available:', directError.response?.status);
                
                // Fallback: return null to indicate we should use other data sources
                console.log('⚠️ Using workaround: kategori getById not available in backend');
                return null;
            }
        } catch (error: any) {
            console.error('❌ Failed to load kategori tiket by ID:', error.response?.data || error.message);
            return null;
        }
    },

    // Create kategori tiket (Admin only)
    create: async (data: {
        event_id: number;
        nama_kategori: string;
        harga: number;
        kuota: number;
        benefit?: string;
    }): Promise<KategoriTiket> => {
        const response = await apiClient.post<ApiResponse<KategoriTiket>>(
            '/kategori-tiket',
            data
        );
        return response.data.data;
    },

    // Update kategori tiket (Admin only)
    update: async (id: number, data: Partial<KategoriTiket>): Promise<KategoriTiket> => {
        const response = await apiClient.put<ApiResponse<KategoriTiket>>(
            `/kategori-tiket/${id}`,
            data
        );
        return response.data.data;
    },

    // Delete kategori tiket (Admin only)
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/kategori-tiket/${id}`);
    },
};