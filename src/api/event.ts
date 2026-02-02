import apiClient from './client';
import type {
    ApiResponse,
    Event,
    PaginatedResponse,
} from '../types';

// ============================================
// Event API Service
// ============================================

export interface EventFilters {
    search?: string;
    status?: string;
    tanggal_event?: string;
    page?: number;
    per_page?: number;
}

export interface CreateEventRequest {
    nama_event: string;
    deskripsi: string;
    tanggal_event: string;
    waktu_mulai: string;
    waktu_selesai: string;
    lokasi: string;
    kapasitas: number;
    harga_tiket: number;
    foto_banner?: File;
}

export interface UpdateEventRequest extends Partial<CreateEventRequest> { }

export const eventApi = {
    // Get All Events (with filters)
    getAll: async (filters?: EventFilters): Promise<PaginatedResponse<Event>> => {
        const response = await apiClient.get<ApiResponse<PaginatedResponse<Event>>>(
            '/events',
            { params: filters }
        );
        return response.data.data;
    },

    // Get Single Event
    getById: async (id: number): Promise<Event> => {
        const response = await apiClient.get<ApiResponse<Event>>(`/events/${id}`);
        return response.data.data;
    },

    // Create Event (Organizer only)
    create: async (data: CreateEventRequest): Promise<Event> => {
        const response = await apiClient.post<ApiResponse<Event>>('/events', data);
        return response.data.data;
    },

    // Update Event (Organizer only)
    update: async (id: number, data: UpdateEventRequest): Promise<Event> => {
        const response = await apiClient.put<ApiResponse<Event>>(
            `/events/${id}`,
            data
        );
        return response.data.data;
    },

    // Delete Event (Organizer only)
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/events/${id}`);
    },

    // Get My Events (Organizer only)
    getMyEvents: async (filters?: EventFilters): Promise<PaginatedResponse<Event>> => {
        const response = await apiClient.get<ApiResponse<PaginatedResponse<Event>>>(
            '/events/my-events',
            { params: filters }
        );
        return response.data.data;
    },

    // Publish Event (Organizer only)
    publish: async (id: number): Promise<Event> => {
        const response = await apiClient.post<ApiResponse<Event>>(
            `/events/${id}/publish`
        );
        return response.data.data;
    },

    // Cancel Event (Organizer only)
    cancel: async (id: number): Promise<Event> => {
        const response = await apiClient.post<ApiResponse<Event>>(
            `/events/${id}/cancel`
        );
        return response.data.data;
    },

    // Get Upcoming Events
    getUpcoming: async (): Promise<Event[]> => {
        const response = await apiClient.get<ApiResponse<Event[]>>('/events/upcoming');
        return response.data.data;
    },
};
