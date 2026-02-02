// ============================================
// Type Definitions untuk Tiket Event System
// ============================================

// Navigation Types
export type RootStackParamList = {
    Login: undefined;
    Register: undefined;
    CustomerHome: undefined;
    EventDetail: { eventId: number };
    Explore: undefined;
    MyOrders: undefined;
    OrderDetail: { orderId: number };
    Payment: { pemesananId: number };
    MyTickets: { fromOrderId?: number; orderCode?: string } | undefined;
    Notifications: undefined;
    Profile: undefined;
    TicketDetail: { ticketId: number };
};

// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

// Auth Types
export interface User {
    id: number;
    name: string;
    email: string;
    role: 'customer' | 'organizer' | 'admin';
    no_telepon?: string;
    foto_profil?: string;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    user: User;
    token: string;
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
    role: 'customer' | 'organizer' | 'admin';
}

// Event Types
export interface Event {
    id: number;
    nama_event: string;
    deskripsi: string;
    tanggal_event: string;
    waktu_mulai: string;
    waktu_selesai: string;
    lokasi: string;
    kapasitas: number;
    harga_tiket: number;
    status: 'open' | 'closed' | 'cancelled';
    foto_banner?: string;
    created_at: string;
    updated_at: string;
    kategoriTikets?: KategoriTiket[];
}

// Kategori Tiket Types
export interface KategoriTiket {
    id: number;
    event_id: number;
    nama_kategori: string;
    harga: number;
    kuota: number;
    benefit?: string;
    created_at: string;
    updated_at: string;
}

// Pemesanan Types
export interface Pemesanan {
    id: number;
    user_id: number;
    event_id: number;
    kategori_tiket_id: number;
    kode_booking: string;
    jumlah_tiket: number;
    total_harga: number;
    status_pembayaran: 'pending' | 'paid' | 'cancelled' | 'waiting_confirmation';
    status: 'pending' | 'paid' | 'cancelled' | 'waiting_confirmation'; // Alias for status_pembayaran for UI consistency
    tanggal_pesan: string;
    created_at: string;
    updated_at: string;
    user?: User;
    event?: Event;
    kategoriTiket?: KategoriTiket;
    tikets?: Tiket[];
    payment_proof?: PaymentProof;
}

// Payment Proof Types
export interface PaymentProof {
    id: number;
    pemesanan_id: number;
    sender_account_number: string;
    sender_account_name: string;
    transfer_amount: number;
    payment_proof_image: string;
    notes?: string;
    status: 'pending' | 'approved' | 'rejected';
    verified_by?: number;
    verified_at?: string;
    rejection_reason?: string;
    created_at: string;
    updated_at: string;
}

export interface SubmitPaymentProofRequest {
    pemesanan_id: number;
    sender_account_number: string;
    sender_account_name: string;
    transfer_amount: number;
    payment_proof: File | FormData;
    notes?: string;
}

// Booking/Order Types
export interface CreatePemesananRequest {
    event_id: number;
    kategori_tiket_id: number;
    jumlah_tiket: number;
}

export interface ConfirmPaymentRequest {
    pemesanan_id: number;
}

// Tiket Types - Updated sesuai dengan Backend Laravel
export interface Tiket {
    id: number;
    pemesanan_id: number;
    kode_tiket: string;
    qr_code?: string;
    status_tiket: 'pending_payment' | 'paid' | 'active' | 'used' | 'cancelled' | 'rejected';
    status_pembayaran: 'pending' | 'verified' | 'rejected';
    bukti_transfer?: string;
    bukti_transfer_url?: string;
    display_status?: string;
    status_color?: string;
    tanggal_upload_bukti?: string;
    tanggal_verifikasi?: string;
    catatan_admin?: string;
    verified_by?: number;
    scan_time?: string;
    scanned_by?: number;
    created_at: string;
    updated_at: string;
    pemesanan?: Pemesanan;
    verifier?: User;
    scanner?: User;
}

// Ticket Scan Types
export interface TicketScanRequest {
    kode_tiket: string;
}

export interface TicketScanResponse {
    success: boolean;
    message: string;
    data?: {
        scan_time?: string;
        scanned_by?: string;
    };
}
