# 📤 Backend API Documentation - Upload Bukti Transfer

## 🎯 Overview
Dokumentasi lengkap backend API untuk fitur upload bukti transfer pembayaran tiket.

## 🌐 Base URL
```
Production: https://nonportable-anika-supereminently.ngrok-free.dev/api
Local: http://127.0.0.1:8000/api
```

---

## 📋 Upload Bukti Transfer

### Endpoint
```
POST /tiket/{id}/upload-bukti
```

### Alternative Endpoints
Semua endpoint berikut memiliki fungsi yang sama:
- `POST /tiket/{id}/upload-payment-proof`
- `POST /tiket/{id}/bukti-transfer`
- `POST /tiket/{id}/payment-proof`

### Authentication
**Required**: Yes (Bearer Token)

### Headers
```
Authorization: Bearer {token}
Accept: application/json
Content-Type: multipart/form-data
ngrok-skip-browser-warning: true (untuk ngrok)
```

### URL Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | ✅ Yes | ID tiket yang akan diupload bukti transfernya |

### Request Body (Form Data)
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `bukti_transfer` | file | ✅ Yes | File gambar bukti transfer |

### File Requirements
- **Format**: JPEG, JPG, PNG, WEBP
- **Max Size**: 10 MB (10,240 KB)
- **Field Name**: `bukti_transfer`

### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Bukti transfer berhasil diupload. Menunggu verifikasi admin.",
  "data": {
    "tiket": {
      "id": 58,
      "kode_tiket": "TIKHYIUXFRQPK",
      "status_pembayaran": "pending",
      "status_tiket": "paid",
      "bukti_transfer": "uploads/bukti-transfer/bukti_1738491151_jGskDvBQS7.jpg",
      "tanggal_upload_bukti": "2026-02-02T09:32:31.000000Z",
      "tanggal_verifikasi": null,
      "catatan_admin": null,
      "verified_by": null,
      "pemesanan": {
        "id": 26,
        "user_id": 2,
        "event_id": 1,
        "kategori_tiket_id": 1,
        "jumlah_tiket": 1,
        "total_harga": 500000,
        "status_pembayaran": "pending",
        "event": {
          "id": 1,
          "nama_event": "Concert Music Festival",
          "tanggal_event": "2026-03-15",
          "lokasi": "Jakarta Convention Center"
        },
        "kategori_tiket": {
          "id": 1,
          "nama_kategori": "VIP",
          "harga": 500000,
          "kuota": 100
        }
      }
    },
    "bukti_transfer_url": "https://nonportable-anika-supereminently.ngrok-free.dev/storage/uploads/bukti-transfer/bukti_1738491151_jGskDvBQS7.jpg"
  }
}
```

### Error Responses

#### 1. Validation Error (422 Unprocessable Entity)
```json
{
  "success": false,
  "message": "Validasi gagal",
  "errors": {
    "bukti_transfer": [
      "File bukti transfer wajib diupload"
    ]
  }
}
```

**Possible Validation Errors**:
- `"File bukti transfer wajib diupload"` - File tidak ada
- `"File harus berupa gambar"` - File bukan gambar
- `"Format file harus JPEG, PNG, JPG, atau WEBP"` - Format tidak didukung
- `"Ukuran file maksimal 10MB"` - File terlalu besar

#### 2. Ticket Not Found (404 Not Found)
```json
{
  "success": false,
  "message": "Tiket tidak ditemukan"
}
```

#### 3. Cannot Upload (400 Bad Request)
```json
{
  "success": false,
  "message": "Tidak dapat upload bukti transfer untuk tiket ini"
}
```

**Kondisi yang menyebabkan error ini**:
- Status pembayaran sudah `verified`
- Status pembayaran sudah `pending` (sudah upload sebelumnya)

#### 4. File Not Found (400 Bad Request)
```json
{
  "success": false,
  "message": "File bukti transfer tidak ditemukan. Pastikan koneksi internet stabil dan coba lagi."
}
```

#### 5. Invalid File (400 Bad Request)
```json
{
  "success": false,
  "message": "File tidak valid. Pastikan koneksi internet stabil dan coba upload ulang."
}
```

#### 6. File Too Large (400 Bad Request)
```json
{
  "success": false,
  "message": "Ukuran file terlalu besar. Maksimal 10MB."
}
```

#### 7. Server Error (500 Internal Server Error)
```json
{
  "success": false,
  "message": "Gagal upload bukti transfer. Silakan periksa koneksi internet dan coba lagi.",
  "error_code": "UPLOAD_FAILED"
}
```

**Error message variations based on error type**:
- Network error: `"Masalah koneksi internet. Pastikan koneksi stabil dan coba lagi."`
- Storage error: `"Masalah penyimpanan server. Silakan coba beberapa saat lagi."`
- Size error: `"File terlalu besar. Kompres gambar dan coba lagi."`

#### 8. Unauthorized (401 Unauthorized)
```json
{
  "success": false,
  "message": "Unauthenticated."
}
```

---

## 🔍 Check Upload Status

### Endpoint
```
GET /tiket/{id}/upload-status
```

### Authentication
**Required**: Yes (Bearer Token)

### Headers
```
Authorization: Bearer {token}
Accept: application/json
ngrok-skip-browser-warning: true (untuk ngrok)
```

### URL Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | ✅ Yes | ID tiket |

### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "tiket_id": 58,
    "kode_tiket": "TIKHYIUXFRQPK",
    "status_pembayaran": "pending",
    "status_tiket": "paid",
    "has_bukti_transfer": true,
    "bukti_transfer_url": "https://nonportable-anika-supereminently.ngrok-free.dev/storage/uploads/bukti-transfer/bukti_123.jpg",
    "tanggal_upload_bukti": "2026-02-02T09:32:31.000000Z",
    "tanggal_verifikasi": null,
    "catatan_admin": null,
    "can_upload": false,
    "can_be_verified": true,
    "display_status": "Menunggu Verifikasi",
    "status_color": "warning",
    "event": {
      "id": 1,
      "nama_event": "Concert Music Festival",
      "tanggal_event": "2026-03-15"
    }
  }
}
```

### Error Responses

#### Ticket Not Found (404)
```json
{
  "success": false,
  "message": "Tiket tidak ditemukan"
}
```

#### Forbidden (403)
```json
{
  "success": false,
  "message": "Tidak memiliki akses ke tiket ini"
}
```

---

## 🗑️ Delete Payment Proof

### Endpoint
```
DELETE /tiket/{id}/delete-bukti
```

### Authentication
**Required**: Yes (Bearer Token)

### Headers
```
Authorization: Bearer {token}
Accept: application/json
ngrok-skip-browser-warning: true (untuk ngrok)
```

### URL Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | ✅ Yes | ID tiket |

### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Bukti transfer berhasil dihapus",
  "data": {
    "id": 58,
    "kode_tiket": "TIKHYIUXFRQPK",
    "status_pembayaran": "unpaid",
    "status_tiket": "unpaid",
    "bukti_transfer": null,
    "tanggal_upload_bukti": null
  }
}
```

### Error Responses

#### No Proof to Delete (400)
```json
{
  "success": false,
  "message": "Tidak ada bukti transfer untuk dihapus"
}
```

#### Cannot Delete Verified (400)
```json
{
  "success": false,
  "message": "Tidak dapat menghapus bukti transfer yang sudah diverifikasi"
}
```

---

## 📊 Status Pembayaran

### Status Flow
```
unpaid → pending → verified/rejected
```

### Status Details

| Status | Description | Can Upload? | Can Delete? |
|--------|-------------|-------------|-------------|
| `unpaid` | Belum upload bukti transfer | ✅ Yes | ❌ No |
| `pending` | Menunggu verifikasi admin | ❌ No | ❌ No |
| `verified` | Sudah diverifikasi admin | ❌ No | ❌ No |
| `rejected` | Ditolak admin | ✅ Yes | ✅ Yes |

### Display Status Mapping

| status_pembayaran | display_status | status_color |
|-------------------|----------------|--------------|
| `unpaid` | "Belum Bayar" | `danger` |
| `pending` | "Menunggu Verifikasi" | `warning` |
| `verified` | "Terverifikasi" | `success` |
| `rejected` | "Ditolak" | `danger` |

---

## 🔧 Backend Implementation

### Controller Method
**File**: `app/Http/Controllers/API/TiketController.php`

**Method**: `uploadPaymentProof(Request $request, $id)`

### Key Features
1. **User Ownership Check**: Memastikan user hanya bisa upload ke tiket miliknya
2. **Status Validation**: Cek apakah tiket bisa diupload (`canUploadProof()`)
3. **File Validation**: Validasi format, ukuran, dan integritas file
4. **Database Transaction**: Menggunakan transaction untuk data integrity
5. **Old File Cleanup**: Menghapus file lama jika ada
6. **UploadService**: Menggunakan service class untuk upload logic
7. **Comprehensive Logging**: Log semua upload attempt untuk debugging
8. **Error Handling**: User-friendly error messages dalam bahasa Indonesia

### Upload Service
**File**: `app/Services/UploadService.php`

**Features**:
- File validation (size, type, integrity)
- Unique filename generation
- Storage verification
- Error categorization
- Automatic cleanup on failure

### Middleware
**File**: `app/Http/Middleware/HandleUploadErrors.php`

**Purpose**: Pre-upload validation untuk catch common errors

### Configuration
**File**: `config/upload.php`

```php
return [
    'max_file_size' => 10240, // 10MB in KB
    'allowed_image_types' => ['jpeg', 'jpg', 'png', 'webp', 'gif'],
    'storage_disk' => 'public',
    'paths' => [
        'bukti_transfer' => 'uploads/bukti-transfer',
    ],
    'error_messages' => [
        'size_exceeded' => 'File terlalu besar. Maksimal :max_size MB.',
        'invalid_type' => 'Format file tidak didukung. Gunakan: :allowed_types',
        'upload_failed' => 'Gagal upload file. Periksa koneksi internet dan coba lagi.',
        'network_error' => 'Masalah koneksi internet. Pastikan koneksi stabil dan coba lagi.',
        'server_error' => 'Masalah server sementara. Coba beberapa saat lagi.',
    ]
];
```

---

## 🔐 Security Features

### 1. Authentication
- Menggunakan Laravel Sanctum
- Bearer token required untuk semua upload endpoints
- Token validation otomatis via middleware

### 2. Authorization
- User hanya bisa upload ke tiket miliknya sendiri
- Check ownership via `whereHas('pemesanan', function($query) use ($request) { $query->where('user_id', $request->user()->id); })`

### 3. File Validation
- **Server-side validation**: Tidak percaya client-side validation
- **File type check**: Hanya accept image types
- **File size limit**: Maximum 10MB
- **File integrity check**: Verify file is valid before processing

### 4. Storage Security
- **Unique filenames**: Prevent file overwrite attacks
- **Isolated storage**: Files stored in dedicated directory
- **Public disk**: Files accessible via URL but with unique names

### 5. Database Transactions
- Rollback on failure
- Cleanup uploaded files if database update fails
- Atomic operations untuk data consistency

---

## 📝 Database Schema

### Table: `tikets`

**Relevant Columns**:
```sql
id                    BIGINT UNSIGNED PRIMARY KEY
kode_tiket            VARCHAR(255) UNIQUE
pemesanan_id          BIGINT UNSIGNED
status_pembayaran     ENUM('unpaid', 'pending', 'verified', 'rejected')
status_tiket          ENUM('unpaid', 'paid', 'verified', 'rejected', 'used')
bukti_transfer        VARCHAR(255) NULLABLE
tanggal_upload_bukti  TIMESTAMP NULLABLE
tanggal_verifikasi    TIMESTAMP NULLABLE
verified_by           BIGINT UNSIGNED NULLABLE
catatan_admin         TEXT NULLABLE
```

### Model Methods

**File**: `app/Models/Tiket.php`

```php
// Check if can upload proof
public function canUploadProof(): bool
{
    return in_array($this->status_pembayaran, ['unpaid', 'rejected']);
}

// Check if can be verified
public function canBeVerified(): bool
{
    return $this->status_pembayaran === 'pending' 
        && !empty($this->bukti_transfer);
}

// Get bukti transfer URL
public function getBuktiTransferUrlAttribute(): ?string
{
    if (!$this->bukti_transfer) {
        return null;
    }
    
    return Storage::disk('public')->url($this->bukti_transfer);
}

// Get display status
public function getDisplayStatusAttribute(): string
{
    return match($this->status_pembayaran) {
        'unpaid' => 'Belum Bayar',
        'pending' => 'Menunggu Verifikasi',
        'verified' => 'Terverifikasi',
        'rejected' => 'Ditolak',
        default => 'Unknown'
    };
}

// Get status color
public function getStatusColorAttribute(): string
{
    return match($this->status_pembayaran) {
        'unpaid' => 'danger',
        'pending' => 'warning',
        'verified' => 'success',
        'rejected' => 'danger',
        default => 'secondary'
    };
}
```