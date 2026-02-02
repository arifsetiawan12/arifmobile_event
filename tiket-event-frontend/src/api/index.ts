// ============================================
// API Services untuk Tiket Event System
// ============================================

import axios, { AxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import type {
    ApiResponse,
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    User,
    Event,
    CreateEventRequest,
    UpdateEventRequest,
    EventFilters,
    Pemesanan,
    CreatePemesananRequest,
    UpdatePemesananRequest,
    PemesananFilters,
    Tiket,
    TiketFilters,
    VerifyTiketRequest,
    VerifyTiketResponse,
    PaginatedResponse,
    OrganizerStatistics,
    CustomerStatistics,
} from '../types';

// Base API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

// Create Axios Instance
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request Interceptor - Add Auth Token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor - Handle Errors
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Unauthorized - Clear token and redirect to login
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============================================
// Auth API
// ============================================
export const authApi = {
    // Login
    login: (data: LoginRequest) =>
        apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data),

    // Register
    register: (data: RegisterRequest) =>
        apiClient.post<ApiResponse<User>>('/auth/register', data),

    // Logout
    logout: () =>
        apiClient.post<ApiResponse<null>>('/auth/logout'),

    // Get Current User
    me: () =>
        apiClient.get<ApiResponse<User>>('/auth/me'),

    // Update Profile
    updateProfile: (data: Partial<User>) =>
        apiClient.put<ApiResponse<User>>('/auth/profile', data),

    // Change Password
    changePassword: (data: { current_password: string; new_password: string }) =>
        apiClient.post<ApiResponse<null>>('/auth/change-password', data),
};

// ============================================
// Event API
// ============================================
export const eventApi = {
    // Get All Events (with filters)
    getAll: (filters?: EventFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Event>>>('/events', { params: filters }),

    // Get Single Event
    getById: (id: number) =>
        apiClient.get<ApiResponse<Event>>(`/events/${id}`),

    // Create Event (Organizer only)
    create: (data: CreateEventRequest) =>
        apiClient.post<ApiResponse<Event>>('/events', data),

    // Update Event (Organizer only)
    update: (id: number, data: UpdateEventRequest) =>
        apiClient.put<ApiResponse<Event>>(`/events/${id}`, data),

    // Delete Event (Organizer only)
    delete: (id: number) =>
        apiClient.delete<ApiResponse<null>>(`/events/${id}`),

    // Get My Events (Organizer only)
    getMyEvents: (filters?: EventFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Event>>>('/events/my-events', { params: filters }),

    // Publish Event (Organizer only)
    publish: (id: number) =>
        apiClient.post<ApiResponse<Event>>(`/events/${id}/publish`),

    // Cancel Event (Organizer only)
    cancel: (id: number) =>
        apiClient.post<ApiResponse<Event>>(`/events/${id}/cancel`),
};

// ============================================
// Pemesanan (Order) API
// ============================================
export const pemesananApi = {
    // Get All Orders (Admin only)
    getAll: (filters?: PemesananFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Pemesanan>>>('/pemesanan', { params: filters }),

    // Get Single Order
    getById: (id: number) =>
        apiClient.get<ApiResponse<Pemesanan>>(`/pemesanan/${id}`),

    // Create Order (Customer only)
    create: (data: CreatePemesananRequest) =>
        apiClient.post<ApiResponse<Pemesanan>>('/pemesanan', data),

    // Update Order Status
    update: (id: number, data: UpdatePemesananRequest) =>
        apiClient.put<ApiResponse<Pemesanan>>(`/pemesanan/${id}`, data),

    // Cancel Order
    cancel: (id: number) =>
        apiClient.post<ApiResponse<Pemesanan>>(`/pemesanan/${id}/cancel`),

    // Get My Orders (Customer only)
    getMyOrders: (filters?: PemesananFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Pemesanan>>>('/pemesanan/my-orders', { params: filters }),

    // Confirm Payment
    confirmPayment: (id: number, data: { metode_pembayaran: string }) =>
        apiClient.post<ApiResponse<Pemesanan>>(`/pemesanan/${id}/confirm-payment`, data),
};

// ============================================
// Tiket API
// ============================================
export const tiketApi = {
    // Get All Tickets (Admin only)
    getAll: (filters?: TiketFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Tiket>>>('/tiket', { params: filters }),

    // Get Single Ticket
    getById: (id: number) =>
        apiClient.get<ApiResponse<Tiket>>(`/tiket/${id}`),

    // Get My Tickets (Customer only)
    getMyTickets: (filters?: TiketFilters) =>
        apiClient.get<ApiResponse<PaginatedResponse<Tiket>>>('/tiket/my-tickets', { params: filters }),

    // Verify Ticket (Organizer only)
    verify: (data: VerifyTiketRequest) =>
        apiClient.post<ApiResponse<VerifyTiketResponse>>('/tiket/verify', data),

    // Use Ticket (Organizer only)
    use: (id: number) =>
        apiClient.post<ApiResponse<Tiket>>(`/tiket/${id}/use`),

    // Cancel Ticket
    cancel: (id: number) =>
        apiClient.post<ApiResponse<Tiket>>(`/tiket/${id}/cancel`),

    // Download Ticket PDF
    downloadPdf: (id: number) =>
        apiClient.get(`/tiket/${id}/download`, { responseType: 'blob' }),
};

// ============================================
// Statistics API
// ============================================
export const statisticsApi = {
    // Get Organizer Statistics
    getOrganizerStats: () =>
        apiClient.get<ApiResponse<OrganizerStatistics>>('/statistics/organizer'),

    // Get Customer Statistics
    getCustomerStats: () =>
        apiClient.get<ApiResponse<CustomerStatistics>>('/statistics/customer'),

    // Get Event Statistics (for specific event - Organizer only)
    getEventStats: (eventId: number) =>
        apiClient.get<ApiResponse<any>>(`/statistics/event/${eventId}`),
};

// ============================================
// Upload API
// ============================================
export const uploadApi = {
    // Upload Image
    uploadImage: (file: File) => {
        const formData = new FormData();
        formData.append('image', file);
        return apiClient.post<ApiResponse<{ url: string }>>('/upload/image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};

// Export API Client for custom requests
export default apiClient;
