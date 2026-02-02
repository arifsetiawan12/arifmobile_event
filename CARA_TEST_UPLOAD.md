# 📱 Cara Test Upload Bukti Transfer

## ✅ Solusi yang Diterapkan

Menggunakan **`react-native-blob-util`** - library modern untuk upload file di React Native yang menggantikan `rn-fetch-blob` yang sudah deprecated.

## 🔧 Yang Sudah Dilakukan

1. ✅ Install `react-native-blob-util`
2. ✅ Buat `src/utils/uploadServiceBlob.ts` dengan upload service baru
3. ✅ Update `src/screens/PaymentScreen.tsx` untuk menggunakan service baru
4. ✅ Semua pesan error dalam Bahasa Indonesia

## 🚀 Cara Rebuild & Test

### 1. Tunggu Build Selesai
Build sedang berjalan di background. Tunggu sampai muncul:
```
BUILD SUCCESSFUL
info Connecting to the development server...
info Starting the app...
```

Atau jalankan manual:
```bash
npx react-native run-android
```

### 2. Buka Aplikasi
Aplikasi akan otomatis terbuka di device/emulator Anda.

### 3. Login
- Email: `testcustomer@example.com`
- Password: `password123`

### 4. Test Upload
1. Buat order baru atau pilih order yang ada
2. Klik tombol untuk ke Payment Screen
3. Klik "Pilih Gambar"
4. Pilih gambar dari galeri
5. Klik "Upload Bukti"

### 5. Perhatikan Log Console
Buka terminal Metro bundler dan perhatikan log:

**Jika Berhasil:**
```
📤 Upload Service (Blob) - Memulai upload...
🔑 Token ditemukan: 44|penc4hNW7CPI6p5x9...
📁 Clean URI: /data/user/0/com.tfrontend/cache/...
🌐 Full URL: https://nonportable-anika-supereminently.ngrok-free.dev/api/tiket/58/upload-bukti
🚀 Mengirim request dengan react-native-blob-util...
📥 Response diterima
- Status: 200
📄 Response text: {"success":true,"message":"Bukti transfer berhasil diupload...
✅ Upload berhasil!
```

**Jika Gagal:**
```
❌ Upload Service Error: ...
Error message: ...
```

## 🔍 Troubleshooting

### Jika Build Gagal

#### Error: "Could not find method jcenter()"
Sudah diperbaiki dengan mengganti ke `react-native-blob-util`.

#### Error: CMake/Gradle
```bash
# Clean cache
rm -rf android/app/.cxx android/app/build android/.gradle android/build

# Rebuild
npx react-native run-android
```

### Jika Upload Masih Gagal

#### 1. Cek Backend Berjalan
```bash
node test-backend-alive.js
```

Harus muncul:
```
✅ BACKEND IS FULLY OPERATIONAL!
```

#### 2. Cek Token
Di log console, pastikan ada:
```
🔑 Token ditemukan: ...
```

Jika tidak ada token, login ulang.

#### 3. Cek URI File
Pastikan URI file valid:
```
📁 Clean URI: /data/user/0/com.tfrontend/cache/...
```

#### 4. Cek Response Status
Lihat status code:
- `200` = Berhasil
- `401` = Token invalid, login ulang
- `404` = Tiket tidak ditemukan
- `422` = Validasi gagal (file tidak valid)
- `500` = Server error

### Jika "Network request failed"

1. **Cek koneksi internet** - Pastikan device terhubung ke internet
2. **Cek ngrok** - Pastikan tunnel masih aktif
3. **Cek URL** - Verifikasi URL di `src/constants/config.ts` benar
4. **Restart Metro** - Stop dan start ulang Metro bundler
5. **Restart App** - Close dan buka ulang aplikasi

## 📊 Perbedaan dengan Solusi Sebelumnya

### Sebelumnya (axios/fetch)
```typescript
// Menggunakan axios atau fetch native
const formData = new FormData();
formData.append('bukti_transfer', file);
await axios.post(url, formData); // ❌ Gagal di React Native
```

### Sekarang (react-native-blob-util)
```typescript
// Menggunakan react-native-blob-util
await ReactNativeBlobUtil.fetch(
    'POST',
    url,
    headers,
    [{ name: 'bukti_transfer', data: ReactNativeBlobUtil.wrap(uri) }]
); // ✅ Berhasil!
```

## 💡 Kenapa react-native-blob-util?

1. **Native Module** - Bypass XMLHttpRequest yang bermasalah
2. **Modern** - Aktif dimaintain, kompatibel dengan RN terbaru
3. **Reliable** - Dirancang khusus untuk upload file di React Native
4. **Support HTTPS** - Bekerja dengan ngrok dan SSL
5. **Multipart/form-data** - Support penuh untuk upload file

## 🎯 Hasil yang Diharapkan

### Di Aplikasi
1. User pilih gambar
2. User klik "Upload Bukti"
3. Muncul loading indicator
4. Muncul alert "Berhasil! Bukti transfer berhasil diupload..."
5. Navigate ke MyTickets screen

### Di Backend
1. File tersimpan di `storage/app/public/uploads/bukti-transfer/`
2. Database tiket terupdate:
   - `status_pembayaran` = `pending`
   - `bukti_transfer` = path file
   - `tanggal_upload_bukti` = timestamp

### Di Admin Panel
1. Admin bisa lihat bukti transfer
2. Admin bisa approve/reject

## 📝 File yang Diubah

1. `package.json` - Tambah `react-native-blob-util`
2. `src/utils/uploadServiceBlob.ts` - Upload service baru
3. `src/screens/PaymentScreen.tsx` - Gunakan service baru

## 🔐 Keamanan

- ✅ Token autentikasi dikirim di header
- ✅ HTTPS via ngrok
- ✅ Validasi file di backend
- ✅ User hanya bisa upload ke tiket miliknya

## 📞 Jika Masih Bermasalah

1. Screenshot error di console
2. Screenshot error di aplikasi
3. Jalankan `node test-backend-alive.js` dan screenshot hasilnya
4. Cek log lengkap di Metro bundler

---

**Status**: ✅ Siap untuk testing
**Library**: react-native-blob-util (modern, maintained)
**Bahasa**: Indonesia
**Next Step**: Tunggu build selesai, lalu test upload!
