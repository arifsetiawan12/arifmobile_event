// ============================================
// TypeScript Types untuk Tiket Event System
// ============================================

// Auth Types
export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string | null;
    no_telepon?: string;
    role: 'customer' | 'organizer' | 'admin';
    created_at: string;
    updated_at: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    no_telepon?: string;
    role: 'customer' | 'organizer';
}

export interface AuthResponse {
    user: User;
    token: string;
}

// Event Types
export interface Event {
    id: number;
    nama_event: string;
    deskripsi: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    lokasi: string;
    kapasitas: number;
    harga: number;
    status: 'draft' | 'published' | 'cancelled' | 'completed';
    gambar_url?: string;
    organizer_id: number;
    organizer?: User;
    created_at: string;
    updated_at: string;
}

export interface CreateEventRequest {
    nama_event: string;
    deskripsi: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    lokasi: string;
    kapasitas: number;
    harga: number;
    status?: 'draft' | 'published';
    gambar_url?: string;
}

export interface UpdateEventRequest extends Partial<CreateEventRequest> { }

// Pemesanan (Order) Types
export interface Pemesanan {
    id: number;
    user_id: number;
    event_id: number;
    jumlah_tiket: number;
    total_harga: number;
    status: 'pending' | 'paid' | 'cancelled' | 'expired';
    metode_pembayaran?: string;
    tanggal_pemesanan: string;
    tanggal_pembayaran?: string | null;
    user?: User;
    event?: Event;
    tikets?: Tiket[];
    created_at: string;
    updated_at: string;
}

export interface CreatePemesananRequest {
    event_id: number;
    jumlah_tiket: number;
    metode_pembayaran?: string;
}

export interface UpdatePemesananRequest {
    status?: 'pending' | 'paid' | 'cancelled' | 'expired';
    metode_pembayaran?: string;
}

// Tiket Types
export interface Tiket {
    id: number;
    pemesanan_id: number;
    kode_tiket: string;
    status: 'active' | 'used' | 'cancelled';
    qr_code?: string;
    tanggal_digunakan?: string | null;
    pemesanan?: Pemesanan;
    created_at: string;
    updated_at: string;
}

export interface VerifyTiketRequest {
    kode_tiket: string;
}

export interface VerifyTiketResponse {
    valid: boolean;
    message: string;
    tiket?: Tiket;
}

// Pagination Types
export interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface ApiError {
    message: string;
    errors?: Record<string, string[]>;
}

// Filter & Query Types
export interface EventFilters {
    search?: string;
    status?: 'draft' | 'published' | 'cancelled' | 'completed';
    tanggal_mulai?: string;
    tanggal_selesai?: string;
    min_harga?: number;
    max_harga?: number;
    page?: number;
    per_page?: number;
}

export interface PemesananFilters {
    status?: 'pending' | 'paid' | 'cancelled' | 'expired';
    event_id?: number;
    page?: number;
    per_page?: number;
}

export interface TiketFilters {
    status?: 'active' | 'used' | 'cancelled';
    pemesanan_id?: number;
    page?: number;
    per_page?: number;
}

// Statistics Types
export interface EventStatistics {
    total_events: number;
    published_events: number;
    draft_events: number;
    cancelled_events: number;
    completed_events: number;
}

export interface OrganizerStatistics {
    total_events: number;
    total_revenue: number;
    total_tickets_sold: number;
    upcoming_events: number;
}

export interface CustomerStatistics {
    total_orders: number;
    total_tickets: number;
    total_spent: number;
    upcoming_events: number;
}
