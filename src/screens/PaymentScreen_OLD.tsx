import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../types';
import { pemesananApi } from '../api/pemesanan';
import { tiketApi } from '../api/tiket';
import { kategoriTiketApi } from '../api/kategoriTiket';
import { THEME } from '../constants/theme';
import CancelOrderModal from '../components/CancelOrderModal';
import { showErrorAlert, parseUploadError, parseLoadingError } from '../utils/errorHandler';
import { createUploadFormData, validateImageFile, debugFormData } from '../utils/uploadHelper';

type PaymentScreenRouteProp = RouteProp<RootStackParamList, 'Payment'>;

interface PaymentScreenProps {}

const PaymentScreen: React.FC<PaymentScreenProps> = () => {
    const route = useRoute<PaymentScreenRouteProp>();
    const navigation = useNavigation();
    const { pemesananId } = route.params;

    const [orderData, setOrderData] = useState<any>(null);
    const [tiketData, setTiketData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        console.log('💳 PaymentScreen mounted with params:', route.params);
        console.log('🆔 Pemesanan ID:', pemesananId);
        
        if (!pemesananId) {
            console.error('❌ No pemesananId provided in route params');
            Alert.alert('Error', 'ID pemesanan tidak valid');
            navigation.goBack();
            return;
        }
        
        // Add timeout to prevent infinite loading - increased for complex data loading
        const loadTimeout = setTimeout(() => {
            if (loading) {
                console.error('⏰ Loading timeout - taking too long');
                setLoading(false);
                Alert.alert(
                    'Timeout',
                    'Memuat data terlalu lama. Ini mungkin karena koneksi internet lambat atau server sedang sibuk.',
                    [
                        {
                            text: 'Coba Lagi',
                            onPress: () => {
                                console.log('🔄 User requested retry after timeout');
                                loadOrderData();
                            }
                        },
                        {
                            text: 'Kembali',
                            onPress: () => {
                                console.log('🔙 User chose to go back after timeout');
                                navigation.goBack();
                            },
                            style: 'cancel'
                        }
                    ]
                );
            }
        }, 20000); // Increased from 10 seconds to 20 seconds for complex loading
        
        loadOrderData();
        
        return () => {
            clearTimeout(loadTimeout);
        };
    }, [pemesananId]);

    const formatPrice = (price: number) => {
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    const getTicketPrice = () => {
        try {
            console.log('🔍 Getting ticket price...');
            
            // Add null check first
            if (!orderData) {
                console.log('⚠️ No orderData available, returning 0');
                return 0;
            }
            
            console.log('📊 Available data sources:');
            console.log('  - orderData.kategoriTiket?.harga:', orderData.kategoriTiket?.harga);
            console.log('  - tiketData?.pemesanan?.kategoriTiket?.harga:', tiketData?.pemesanan?.kategoriTiket?.harga);
            console.log('  - orderData.total_harga:', orderData.total_harga);
            console.log('  - orderData.jumlah_tiket:', orderData.jumlah_tiket);
            console.log('  - orderData.event?.harga_tiket:', orderData.event?.harga_tiket);
            
            // Priority 1: orderData.kategoriTiket.harga (from pemesanan - most specific and reliable)
            if (orderData.kategoriTiket?.harga && orderData.kategoriTiket.harga > 0) {
                const price = typeof orderData.kategoriTiket.harga === 'string' ? 
                             parseFloat(orderData.kategoriTiket.harga) : 
                             orderData.kategoriTiket.harga;
                
                // Validate parsed price
                if (isNaN(price) || price <= 0) {
                    console.log('❌ Invalid price from kategoriTiket.harga:', price);
                } else {
                    console.log('✅ Using orderData.kategoriTiket.harga (PRIORITY):', price);
                    return price;
                }
            }
            
            // Priority 2: tiketData.pemesanan.kategoriTiket.harga (from tiket API)
            if (tiketData?.pemesanan?.kategoriTiket?.harga && tiketData.pemesanan.kategoriTiket.harga > 0) {
                const price = typeof tiketData.pemesanan.kategoriTiket.harga === 'string' ? 
                             parseFloat(tiketData.pemesanan.kategoriTiket.harga) : 
                             tiketData.pemesanan.kategoriTiket.harga;
                
                // Validate parsed price
                if (isNaN(price) || price <= 0) {
                    console.log('❌ Invalid price from tiketData.pemesanan.kategoriTiket.harga:', price);
                } else {
                    console.log('✅ Using tiketData.pemesanan.kategoriTiket.harga (category price from tiket API):', price);
                    return price;
                }
            }
            
            // Priority 3: event.harga_tiket (base event price - should be reliable)
            if (orderData.event?.harga_tiket && orderData.event.harga_tiket > 0) {
                const price = typeof orderData.event.harga_tiket === 'string' ? 
                             parseFloat(orderData.event.harga_tiket) : 
                             orderData.event.harga_tiket;
                
                // Validate parsed price
                if (isNaN(price) || price <= 0) {
                    console.log('❌ Invalid price from event.harga_tiket:', price);
                } else {
                    console.log('✅ Using event.harga_tiket (base event price):', price);
                    return price;
                }
            }
            
            // Priority 4: Calculate from total_harga / jumlah_tiket (ONLY as last resort)
            // This should NOT be used as primary source as it might contain incorrect backend data
            if (orderData.total_harga && orderData.jumlah_tiket && orderData.jumlah_tiket > 0) {
                const totalHarga = typeof orderData.total_harga === 'string' ? 
                                  parseFloat(orderData.total_harga) : 
                                  orderData.total_harga;
                
                // Validate total_harga and jumlah_tiket
                if (isNaN(totalHarga) || totalHarga <= 0) {
                    console.log('❌ Invalid total_harga:', totalHarga);
                } else {
                    const calculatedPrice = totalHarga / orderData.jumlah_tiket;
                    if (isNaN(calculatedPrice) || calculatedPrice <= 0) {
                        console.log('❌ Invalid calculated price:', calculatedPrice);
                    } else {
                        console.log('⚠️ FALLBACK: Calculated from total/quantity:', calculatedPrice);
                        console.log('⚠️ This is used as last resort - backend total_harga might be incorrect');
                        return calculatedPrice;
                    }
                }
            }
            
            console.log('❌ No valid price found, returning 0');
            return 0;
            
        } catch (error) {
            console.error('❌ Error in getTicketPrice:', error);
            return 0;
        }
    };

    const getTotalPrice = () => {
        console.log('🔍 Getting total price...');
        
        // Add null check first
        if (!orderData) {
            console.log('⚠️ No orderData available, returning 0');
            return 0;
        }
        
        // Priority 1: Calculate from correct ticket price * quantity (MOST RELIABLE)
        // This ensures we use the actual category/event price, not potentially incorrect stored total
        const ticketPrice = getTicketPrice();
        const quantity = orderData.jumlah_tiket || 1;
        
        if (ticketPrice > 0 && quantity > 0) {
            const calculatedTotal = ticketPrice * quantity;
            console.log('✅ PRIORITY: Calculated total from correct price:', calculatedTotal, '(', ticketPrice, 'x', quantity, ')');
            
            // Compare with backend total_harga to detect discrepancies
            if (orderData.total_harga) {
                const backendTotal = typeof orderData.total_harga === 'string' ? 
                                   parseFloat(orderData.total_harga) : 
                                   orderData.total_harga;
                
                if (Math.abs(calculatedTotal - backendTotal) > 1) { // Allow for small rounding differences
                    console.log('⚠️ PRICE MISMATCH DETECTED:');
                    console.log('   - Calculated total (correct):', calculatedTotal);
                    console.log('   - Backend total_harga (potentially wrong):', backendTotal);
                    console.log('   - Using calculated total to ensure accuracy');
                } else {
                    console.log('✅ Price verification: Calculated total matches backend total');
                }
            }
            
            return calculatedTotal;
        }
        
        // Priority 2: Use backend total_harga ONLY if we can't calculate from ticket price
        if (orderData.total_harga && orderData.total_harga > 0) {
            const totalHarga = typeof orderData.total_harga === 'string' ? 
                              parseFloat(orderData.total_harga) : 
                              orderData.total_harga;
            console.log('⚠️ FALLBACK: Using backend total_harga (could be incorrect):', totalHarga);
            console.log('⚠️ This should only happen if ticket price calculation failed');
            return totalHarga;
        }
        
        console.log('❌ No valid total price found, returning 0');
        console.log('❌ This indicates a serious data issue - check backend responses');
        return 0;
    };

    // Safe wrapper functions to prevent timeout issues
    const safeGetTicketPrice = () => {
        try {
            return getTicketPrice();
        } catch (error) {
            console.error('❌ Error in getTicketPrice:', error);
            return 0;
        }
    };

    const safeGetTotalPrice = () => {
        try {
            return getTotalPrice();
        } catch (error) {
            console.error('❌ Error in getTotalPrice:', error);
            return 0;
        }
    };

    const getEventImageUrl = () => {
        if (!orderData.event?.foto_banner) return null;
        
        const imageUrl = orderData.event.foto_banner;
        // If it's already a full URL, return as is
        if (imageUrl.startsWith('http')) {
            return imageUrl;
        }
        // If it's a relative path, prepend the ngrok URL
        return `https://nonportable-anika-supereminently.ngrok-free.dev/storage/${imageUrl}`;
    };

    const loadOrderData = async () => {
        try {
            setLoading(true);
            
            console.log('📋 Loading order data for pemesananId:', pemesananId);
            
            if (!pemesananId) {
                throw new Error('ID pemesanan tidak valid');
            }
            
            // Step 1: Get pemesanan data with timeout
            console.log('🔄 Step 1: Loading pemesanan data...');
            const pemesananPromise = pemesananApi.getById(pemesananId);
            const pemesananTimeout = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Timeout loading pemesanan data')), 15000)
            );
            
            let data: any = await Promise.race([pemesananPromise, pemesananTimeout]);
            console.log('✅ Step 1 complete: Pemesanan data loaded');
            
            // Step 2: If pemesanan has tikets, get the first ticket for additional info (with timeout)
            if (data.tikets && data.tikets.length > 0) {
                try {
                    console.log('🔄 Step 2: Loading tiket data...');
                    const tiketPromise = tiketApi.getById(data.tikets[0].id);
                    const tiketTimeout = new Promise((_, reject) => 
                        setTimeout(() => reject(new Error('Timeout loading tiket data')), 10000)
                    );
                    
                    const tiketDataResult: any = await Promise.race([tiketPromise, tiketTimeout]);
                    console.log('✅ Step 2 complete: Tiket data loaded');
                    setTiketData(tiketDataResult);
                    
                    // Merge tiket's pemesanan data if it has more complete info
                    if (tiketDataResult.pemesanan) {
                        data = {
                            ...data,
                            kategoriTiket: tiketDataResult.pemesanan.kategoriTiket || data.kategoriTiket,
                            event: tiketDataResult.pemesanan.event || data.event,
                            total_harga: data.total_harga || tiketDataResult.pemesanan.total_harga,
                            jumlah_tiket: data.jumlah_tiket || tiketDataResult.pemesanan.jumlah_tiket,
                        };
                        console.log('🔄 Merged data with tiket.pemesanan info');
                    }
                } catch (tiketError: any) {
                    console.log('⚠️ Step 2 failed, continuing with pemesanan data only:', tiketError.message);
                    // Don't throw error here, continue with pemesanan data
                }
            } else {
                console.log('ℹ️ No tikets found in pemesanan, skipping step 2');
            }
            
            // Step 3: If we still don't have kategoriTiket.harga, try to load it directly (with timeout)
            if (!data.kategoriTiket?.harga && data.kategori_tiket_id && data.event_id) {
                try {
                    console.log('🔄 Step 3: Loading kategori tiket data directly...');
                    const kategoriPromise = kategoriTiketApi.getByEvent(data.event_id);
                    const kategoriTimeout = new Promise((_, reject) => 
                        setTimeout(() => reject(new Error('Timeout loading kategori data')), 8000)
                    );
                    
                    const kategoris: any = await Promise.race([kategoriPromise, kategoriTimeout]);
                    const matchingKategori = kategoris.find((k: any) => k.id === data.kategori_tiket_id);
                    
                    if (matchingKategori) {
                        console.log('✅ Step 3 complete: Found matching kategori tiket');
                        data.kategoriTiket = matchingKategori;
                    } else {
                        console.log('⚠️ Step 3: No matching kategori tiket found');
                    }
                } catch (kategoriError: any) {
                    console.log('⚠️ Step 3 failed:', kategoriError.message);
                    // Don't throw error here, continue without kategori data
                }
            } else {
                console.log('ℹ️ Kategori tiket already available or missing IDs, skipping step 3');
            }
            
            console.log('✅ All steps completed, setting order data');
            setOrderData(data);
            
        } catch (error: any) {
            console.error('❌ Error loading order data:', error);
            
            let errorMessage = 'Gagal memuat data pesanan';
            let showRetry = true;
            
            if (error.message?.includes('Timeout')) {
                errorMessage = 'Koneksi terlalu lambat. Silakan periksa internet dan coba lagi.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Pesanan tidak ditemukan';
                showRetry = false;
            } else if (error.response?.status === 401) {
                errorMessage = 'Sesi login telah berakhir. Silakan login kembali.';
                showRetry = false;
            } else if (error.response?.status >= 500) {
                errorMessage = 'Server bermasalah. Silakan coba lagi nanti.';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            const alertButtons = [];
            
            if (showRetry) {
                alertButtons.push({
                    text: 'Muat Ulang',
                    onPress: () => {
                        console.log('🔄 User requested retry after error');
                        loadOrderData();
                    },
                });
            }
            
            alertButtons.push({
                text: 'Kembali',
                onPress: () => {
                    console.log('🔙 User chose to go back after error');
                    navigation.goBack();
                },
                style: 'cancel' as const
            });
            
            Alert.alert('Error', errorMessage, alertButtons);
        } finally {
            setLoading(false);
        }
    };

    const selectImage = () => {
        // Validate that we have a valid price before allowing image selection
        if (safeGetTotalPrice() === 0) {
            Alert.alert(
                'Harga Tidak Tersedia',
                'Tidak dapat melanjutkan pembayaran karena harga tiket tidak dapat dimuat. Silakan periksa koneksi internet dan coba lagi.',
                [
                    {
                        text: 'Muat Ulang',
                        onPress: () => loadOrderData(),
                    },
                    {
                        text: 'Kembali',
                        onPress: () => navigation.goBack(),
                        style: 'cancel',
                    },
                ]
            );
            return;
        }

        const options = {
            mediaType: 'photo' as MediaType,
            quality: 0.8 as any,
            maxWidth: 1920,
            maxHeight: 1920,
        };

        launchImageLibrary(options, (response: ImagePickerResponse) => {
            if (response.didCancel || response.errorMessage) {
                return;
            }

            if (response.assets && response.assets[0]) {
                const selectedFile = response.assets[0];
                setSelectedImage(selectedFile);
                
                // Auto upload setelah memilih gambar
                setTimeout(() => {
                    handleUpload(selectedFile);
                }, 500); // Delay singkat untuk UI feedback
            }
        });
    };

    const handleCancelOrder = async () => {
        try {
            setCancelling(true);
            setShowCancelModal(false);
            
            console.log('🚫 Cancelling order:', orderData.id);
            
            // Call API to cancel the order
            await pemesananApi.cancel(orderData.id);
            
            Alert.alert(
                'Pesanan Dibatalkan',
                'Pesanan Anda telah berhasil dibatalkan.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack(),
                    },
                ]
            );
            
        } catch (error: any) {
            console.error('Cancel order error:', error);
            Alert.alert(
                'Gagal Membatalkan',
                error.message || 'Terjadi kesalahan saat membatalkan pesanan'
            );
        } finally {
            setCancelling(false);
        }
    };

    const handleUpload = async (imageFile?: any) => {
        const imageToUpload = imageFile || selectedImage;
        
        if (!imageToUpload) {
            Alert.alert('Error', 'Silakan pilih bukti pembayaran terlebih dahulu');
            return;
        }

        // Validate that order data is loaded
        if (!orderData) {
            Alert.alert('Data Tidak Lengkap', 'Data pesanan belum dimuat. Silakan tunggu atau muat ulang halaman.');
            return;
        }

        // Validate total price before upload
        if (safeGetTotalPrice() === 0) {
            Alert.alert('Harga Tidak Valid', 'Tidak dapat melanjutkan upload karena harga tidak tersedia.');
            return;
        }

        setUploading(true);

        try {
            console.log('🚀 Starting simple upload process...');
            
            // Use upload helper for validation
            const validation = validateImageFile(imageToUpload);
            if (!validation.valid) {
                throw new Error(validation.error || 'File tidak valid');
            }
            
            console.log('📷 Uploading image:', {
                uri: imageToUpload.uri,
                type: imageToUpload.type,
                name: imageToUpload.fileName,
                size: imageToUpload.fileSize,
            });

            // Find upload ID
            let uploadId;
            if (tiketData?.id) {
                uploadId = tiketData.id;
            } else if (orderData?.tikets?.[0]?.id) {
                uploadId = orderData.tikets[0].id;
            } else {
                throw new Error('ID tiket tidak ditemukan untuk upload. Silakan refresh halaman.');
            }

            // Create FormData
            const formData = createUploadFormData(imageToUpload, 'bukti_transfer');
            
            console.log('📤 Uploading to ticket ID:', uploadId);
            
            // Upload
            const uploadResult = await tiketApi.uploadPaymentProof(uploadId, formData);
            console.log('✅ Upload successful:', uploadResult);
            
            // Show success message
            Alert.alert(
                'Upload Berhasil! ✅',
                'Bukti pembayaran berhasil diupload. Admin akan memverifikasi pembayaran Anda.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Refresh data to show updated status
                            loadOrderData();
                        }
                    }
                ]
            );
            
        } catch (error: any) {
            console.error('💥 Upload failed:', error);
            
            let errorMessage = 'Upload gagal. Silakan coba lagi.';
            
            if (error?.response?.status === 422) {
                const responseData = error.response.data;
                if (responseData?.errors?.bukti_transfer && Array.isArray(responseData.errors.bukti_transfer)) {
                    errorMessage = responseData.errors.bukti_transfer[0];
                } else if (responseData?.message) {
                    errorMessage = responseData.message;
                } else {
                    errorMessage = 'File bukti transfer tidak valid. Pastikan format dan ukuran file sesuai.';
                }
            } else if (error?.response?.status === 401) {
                errorMessage = 'Sesi login telah berakhir. Silakan login kembali.';
            } else if (error?.response?.status === 404) {
                errorMessage = 'Tiket tidak ditemukan. Silakan refresh halaman.';
            } else if (error?.response?.status >= 500) {
                errorMessage = 'Server bermasalah. Silakan coba lagi nanti.';
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            Alert.alert(
                'Upload Gagal ❌',
                errorMessage,
                [
                    {
                        text: 'Pilih Gambar Lain',
                        onPress: () => {
                            setSelectedImage(null);
                            selectImage();
                        }
                    },
                    {
                        text: 'Tutup',
                        style: 'cancel'
                    }
                ]
            );
            
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4ECDC4" />
                    <Text style={styles.loadingText}>Memuat data pembayaran...</Text>
                    <Text style={styles.loadingSubtext}>
                        Mohon tunggu, sedang mengambil data pesanan Anda
                    </Text>
                    <View style={styles.loadingProgressContainer}>
                        <Text style={styles.loadingProgressText}>
                            Proses ini mungkin membutuhkan waktu beberapa detik
                        </Text>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    if (!orderData) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Data pesanan tidak ditemukan</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerTextContainer}>
                            <Text style={styles.headerTitle}>Pembayaran</Text>
                            <Text style={styles.headerSubtitle}>Kirim bukti pembayaran Anda</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.cancelHeaderButton}
                            onPress={() => setShowCancelModal(true)}
                            activeOpacity={0.8}
                            disabled={cancelling}
                        >
                            <Text style={styles.cancelHeaderButtonText}>Batalkan</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Event Header Card */}
                <View style={styles.eventHeaderCard}>
                    {getEventImageUrl() && (
                        <Image 
                            source={{ uri: getEventImageUrl() }} 
                            style={styles.eventBanner}
                            resizeMode="cover"
                        />
                    )}
                    <LinearGradient
                        colors={getEventImageUrl() ? 
                            ['rgba(0,0,0,0.1)', 'rgba(78,205,196,0.85)', 'rgba(68,160,141,0.95)'] : 
                            ['#4ECDC4', '#44A08D', '#2E8B57']
                        }
                        style={[
                            styles.eventHeaderGradient,
                            getEventImageUrl() && styles.eventHeaderOverlay
                        ]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                    >
                        {/* Decorative Elements */}
                        <View style={styles.decorativeElements}>
                            <View style={[styles.decorativeCircle, styles.circle1]} />
                            <View style={[styles.decorativeCircle, styles.circle2]} />
                            <View style={[styles.decorativeCircle, styles.circle3]} />
                        </View>
                        
                        {/* Event Content */}
                        <View style={styles.eventContent}>
                            <View style={styles.eventTitleContainer}>
                                <Text style={styles.eventTitle}>{orderData.event?.nama_event || 'Event'}</Text>
                                <View style={styles.eventTitleUnderline} />
                            </View>
                            
                            <View style={styles.eventDetailsContainer}>
                                <View style={styles.eventDetailRow}>
                                    <View style={styles.eventDetailIcon}>
                                        <Text style={styles.iconText}>📅</Text>
                                    </View>
                                    <Text style={styles.eventDate}>
                                        {orderData.event?.tanggal_event ? 
                                            new Date(orderData.event.tanggal_event).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            }) : 'Tanggal belum ditentukan'
                                        }
                                    </Text>
                                </View>
                                
                                {orderData.event?.waktu_mulai && (
                                    <View style={styles.eventDetailRow}>
                                        <View style={styles.eventDetailIcon}>
                                            <Text style={styles.iconText}>🕐</Text>
                                        </View>
                                        <Text style={styles.eventTime}>
                                            {orderData.event.waktu_mulai} - {orderData.event.waktu_selesai || 'selesai'}
                                        </Text>
                                    </View>
                                )}
                                
                                <View style={styles.eventDetailRow}>
                                    <View style={styles.eventDetailIcon}>
                                        <Text style={styles.iconText}>📍</Text>
                                    </View>
                                    <Text style={styles.eventLocation}>
                                        {orderData.event?.lokasi || 'Lokasi belum ditentukan'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                        
                        {/* Price Badge */}
                        <View style={styles.priceBadge}>
                            <Text style={styles.priceBadgeText}>{formatPrice(getTotalPrice())}</Text>
                        </View>
                    </LinearGradient>
                </View>

                {/* Payment Status Card */}
                <View style={styles.statusCard}>
                    <View style={styles.statusHeader}>
                        <Text style={styles.statusTitle}>Status Pembayaran</Text>
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>
                                {orderData.status_pembayaran === 'pending' ? 'Menunggu Pembayaran' :
                                 orderData.status_pembayaran === 'paid' ? 'Sudah Dibayar' :
                                 orderData.status_pembayaran === 'waiting_confirmation' ? 'Menunggu Konfirmasi' :
                                 'Belum Dibayar'}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.statusDescription}>
                        {orderData.status_pembayaran === 'pending' ? 
                            'Silakan lakukan pembayaran dan upload bukti transfer' :
                         orderData.status_pembayaran === 'waiting_confirmation' ?
                            'Bukti pembayaran sedang diverifikasi oleh admin' :
                            'Upload bukti pembayaran setelah melakukan transfer'
                        }
                    </Text>
                </View>

                {/* Order Details Card */}
                <View style={styles.orderCard}>
                    <Text style={styles.sectionTitle}>Detail Pesanan</Text>
                    <View style={styles.orderDetailsContainer}>
                        <View style={styles.bookingCodeRow}>
                            <Text style={styles.bookingCodeLabel}>Kode Booking:</Text>
                            <View style={styles.bookingCodeContainer}>
                                <Text style={styles.bookingCodeValue}>{orderData.kode_booking || '-'}</Text>
                            </View>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Kategori Tiket:</Text>
                            <Text style={styles.orderValue}>
                                {orderData.kategoriTiket?.nama_kategori || 
                                 tiketData?.pemesanan?.kategoriTiket?.nama_kategori || 
                                 'Umum'}
                            </Text>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Jumlah Tiket:</Text>
                            <Text style={styles.orderValue}>{orderData.jumlah_tiket || 1} tiket</Text>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Harga per Tiket:</Text>
                            <Text style={[
                                styles.orderValue,
                                getTicketPrice() === 0 && styles.errorPrice
                            ]}>
                                {getTicketPrice() > 0 ? formatPrice(getTicketPrice()) : 'Harga tidak tersedia'}
                            </Text>
                        </View>
                        
                        {getTicketPrice() === 0 && (
                            <View style={styles.priceErrorContainer}>
                                <Text style={styles.priceErrorText}>
                                    ⚠️ Harga tiket tidak dapat dimuat. Periksa koneksi atau hubungi admin.
                                </Text>
                            </View>
                        )}
                        

                        
                        {(orderData.kategoriTiket?.benefit) && (
                            <View style={styles.benefitContainer}>
                                <Text style={styles.benefitLabel}>Benefit:</Text>
                                <Text style={styles.benefitText}>
                                    {orderData.kategoriTiket?.benefit}
                                </Text>
                            </View>
                        )}
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Total Pembayaran:</Text>
                            <Text style={[
                                styles.totalPrice,
                                getTotalPrice() === 0 && styles.errorPrice
                            ]}>
                                {getTotalPrice() > 0 ? formatPrice(getTotalPrice()) : 'Total tidak tersedia'}
                            </Text>
                        </View>
                        
                        {getTotalPrice() === 0 && (
                            <View style={styles.priceErrorContainer}>
                                <Text style={styles.priceErrorText}>
                                    ❌ Total pembayaran tidak dapat dihitung. Silakan kembali dan coba lagi.
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Bank Transfer Instructions */}
                <View style={styles.bankCard}>
                    <Text style={styles.sectionTitle}>Informasi Transfer</Text>
                    <View style={styles.bankInstructionContainer}>
                        <Text style={styles.instructionText}>
                            Silakan transfer sesuai dengan total pembayaran ke rekening berikut:
                        </Text>
                        <View style={styles.bankInfo}>
                            <View style={styles.bankRow}>
                                <Text style={styles.bankLabel}>Bank:</Text>
                                <Text style={styles.bankValue}>BCA (Bank Central Asia)</Text>
                            </View>
                            <View style={styles.bankRow}>
                                <Text style={styles.bankLabel}>No. Rekening:</Text>
                                <Text style={styles.accountNumber}>1234567890</Text>
                            </View>
                            <View style={styles.bankRow}>
                                <Text style={styles.bankLabel}>Atas Nama:</Text>
                                <Text style={styles.bankValue}>PT. Tiket Event Indonesia</Text>
                            </View>
                            <View style={styles.bankRow}>
                                <Text style={styles.bankLabel}>Jumlah Transfer:</Text>
                                <Text style={styles.transferAmount}>
                                    {formatPrice(getTotalPrice())}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.warningContainer}>
                            <Text style={styles.warningText}>
                                ⚠️ Pastikan jumlah transfer sesuai dengan total pembayaran
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Upload Section */}
                <View style={styles.uploadCard}>
                    <Text style={styles.sectionTitle}>Bukti Pembayaran</Text>
                    <Text style={styles.uploadInstruction}>
                        Pilih dan upload bukti transfer sesuai dengan jumlah: {formatPrice(getTotalPrice())}
                    </Text>
                    
                    {selectedImage ? (
                        <View style={styles.selectedImageContainer}>
                            <Image source={{ uri: selectedImage.uri }} style={styles.selectedImage} />
                            <View style={styles.imageInfo}>
                                <Text style={styles.imageInfoText}>
                                    📄 {selectedImage.fileName || 'bukti_pembayaran.jpg'}
                                </Text>
                                <Text style={styles.imageInfoSize}>
                                    📏 {selectedImage.fileSize ? `${(selectedImage.fileSize / 1024 / 1024).toFixed(2)} MB` : 'Ukuran tidak diketahui'}
                                </Text>
                                {uploading && (
                                    <View style={styles.uploadingContainer}>
                                        <ActivityIndicator size="small" color="#4ECDC4" />
                                        <Text style={styles.uploadingText}>Mengupload...</Text>
                                    </View>
                                )}
                            </View>
                            <TouchableOpacity
                                style={styles.changeImageButton}
                                onPress={selectImage}
                                disabled={uploading}
                            >
                                <Text style={styles.changeImageText}>
                                    {uploading ? 'Mengupload...' : 'Ganti Gambar'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.uploadButton}
                            onPress={selectImage}
                            activeOpacity={0.8}
                            disabled={getTotalPrice() === 0 || uploading}
                        >
                            <LinearGradient
                                colors={getTotalPrice() === 0 || uploading ? 
                                    ['#95A5A6', '#7F8C8D'] : 
                                    ['#4ECDC4', '#44A08D']
                                }
                                style={styles.uploadButtonGradient}
                            >
                                <Text style={styles.uploadIcon}>📷</Text>
                                <Text style={styles.uploadButtonText}>
                                    {uploading ? 'Mengupload...' :
                                     getTotalPrice() === 0 ? 'Harga Tidak Tersedia' : 
                                     'Pilih Bukti Pembayaran'}
                                </Text>
                                <Text style={styles.uploadHint}>
                                    {uploading ? 'Mohon tunggu...' :
                                     getTotalPrice() === 0 ? 'Periksa koneksi internet' : 
                                     'Gambar akan langsung diupload'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Action Buttons */}
                <View style={styles.submitContainer}>
                    <TouchableOpacity
                        style={styles.cancelOrderButton}
                        onPress={() => setShowCancelModal(true)}
                        disabled={uploading || cancelling}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.cancelOrderButtonText}>
                            {cancelling ? 'Membatalkan...' : 'Batalkan Pesanan'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Cancel Order Modal */}
            <CancelOrderModal
                visible={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                onConfirm={handleCancelOrder}
                loading={cancelling}
                orderData={orderData}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFF',
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    loadingSubtext: {
        marginTop: 8,
        fontSize: 14,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        opacity: 0.8,
    },
    loadingProgressContainer: {
        marginTop: 20,
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#F0F8FF',
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#4ECDC4',
    },
    loadingProgressText: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },

    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: THEME.colors.error,
    },
    header: {
        padding: 20,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
    },
    cancelHeaderButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E74C3C',
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
    },
    cancelHeaderButtonText: {
        fontSize: 14,
        fontWeight: THEME.typography.medium,
        color: '#E74C3C',
    },
    eventHeaderCard: {
        margin: 20,
        marginTop: 0,
        borderRadius: 20,
        overflow: 'hidden',
        ...THEME.shadows.xl,
        position: 'relative',
        elevation: 8,
    },
    eventBanner: {
        width: '100%',
        height: 180,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    eventHeaderGradient: {
        padding: 24,
        paddingTop: 32,
        paddingBottom: 32,
        minHeight: 180,
        justifyContent: 'center',
        position: 'relative',
    },
    eventHeaderOverlay: {
        position: 'relative',
        zIndex: 1,
    },
    decorativeElements: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
    },
    decorativeCircle: {
        position: 'absolute',
        borderRadius: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    circle1: {
        width: 100,
        height: 100,
        top: -30,
        right: -20,
    },
    circle2: {
        width: 60,
        height: 60,
        bottom: -10,
        left: -10,
    },
    circle3: {
        width: 40,
        height: 40,
        top: 20,
        left: 20,
    },
    eventContent: {
        zIndex: 1,
        alignItems: 'center',
    },
    eventTitleContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    eventTitle: {
        fontSize: 24,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
        letterSpacing: 0.5,
    },
    eventTitleUnderline: {
        width: 60,
        height: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 2,
    },
    eventDetailsContainer: {
        alignItems: 'flex-start',
        width: '100%',
        maxWidth: 280,
    },
    eventDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        width: '100%',
    },
    eventDetailIcon: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    iconText: {
        fontSize: 12,
    },
    eventDate: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.95)',
        fontWeight: THEME.typography.medium,
        flex: 1,
    },
    eventTime: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.95)',
        fontWeight: THEME.typography.medium,
        flex: 1,
    },
    eventLocation: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.95)',
        fontWeight: THEME.typography.medium,
        flex: 1,
    },
    priceBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        ...THEME.shadows.md,
        zIndex: 2,
    },
    priceBadgeText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#2E8B57',
        letterSpacing: 0.5,
    },
    statusCard: {
        margin: 20,
        marginTop: 0,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statusTitle: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
    },
    statusBadge: {
        backgroundColor: '#FFF3CD',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FFC107',
    },
    statusText: {
        fontSize: 12,
        fontWeight: THEME.typography.medium,
        color: '#856404',
    },
    statusDescription: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 20,
        textAlign: 'center',
    },
    benefitContainer: {
        backgroundColor: '#E8F5E8',
        borderRadius: 8,
        padding: 12,
        marginTop: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#4CAF50',
    },
    benefitLabel: {
        fontSize: 12,
        fontWeight: THEME.typography.bold,
        color: '#2E7D32',
        marginBottom: 4,
    },
    benefitText: {
        fontSize: 13,
        color: '#388E3C',
        lineHeight: 18,
    },
    bookingCodeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
        marginBottom: 8,
    },
    bookingCodeLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        flex: 1,
    },
    bookingCodeContainer: {
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#2196F3',
    },
    bookingCodeValue: {
        fontSize: 14,
        color: '#1976D2',
        fontWeight: THEME.typography.bold,
        letterSpacing: 1,
    },
    orderCard: {
        margin: 20,
        marginTop: 0,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 16,
    },
    orderDetailsContainer: {
        gap: 12,
    },
    orderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
    },
    orderLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        flex: 1,
    },
    orderValue: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.medium,
        flex: 1,
        textAlign: 'right',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: THEME.colors.borderLight,
        marginTop: 8,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
    },
    totalPrice: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: '#4ECDC4',
    },
    bankCard: {
        margin: 20,
        marginTop: 0,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    bankInstructionContainer: {
        gap: 16,
    },
    instructionText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 20,
        textAlign: 'center',
    },
    bankInfo: {
        backgroundColor: '#F8FAFF',
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    bankRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    bankLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        flex: 1,
    },
    bankValue: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.medium,
        flex: 1,
        textAlign: 'right',
    },
    accountNumber: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#4ECDC4',
        letterSpacing: 1,
        flex: 1,
        textAlign: 'right',
    },
    transferAmount: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#E74C3C',
        flex: 1,
        textAlign: 'right',
    },
    warningContainer: {
        backgroundColor: '#FFF3CD',
        borderRadius: 8,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#FFC107',
    },
    warningText: {
        fontSize: 12,
        color: '#856404',
        textAlign: 'center',
        fontWeight: THEME.typography.medium,
    },
    uploadCard: {
        margin: 20,
        marginTop: 0,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    uploadInstruction: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
        backgroundColor: '#F0F8FF',
        padding: 12,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#4ECDC4',
    },
    uploadButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    uploadButtonGradient: {
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadIcon: {
        fontSize: 32,
        marginBottom: 12,
    },
    uploadButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 4,
    },
    uploadHint: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    selectedImageContainer: {
        alignItems: 'center',
    },
    selectedImage: {
        width: 200,
        height: 200,
        borderRadius: 12,
        marginBottom: 12,
    },
    imageInfo: {
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#F8FAFF',
        padding: 12,
        borderRadius: 8,
        width: '100%',
    },
    imageInfoText: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.medium,
        marginBottom: 4,
    },
    imageInfoSize: {
        fontSize: 12,
        color: THEME.colors.textSecondary,
    },
    uploadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: THEME.colors.borderLight,
    },
    uploadingText: {
        fontSize: 12,
        color: '#4ECDC4',
        marginLeft: 8,
        fontWeight: THEME.typography.medium,
    },
    changeImageButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: THEME.colors.borderLight,
        borderRadius: 8,
    },
    changeImageText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    submitImageContainer: {
        marginTop: 16,
    },
    submitImageButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    submitImageButtonGradient: {
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitImageButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
    },

    errorPrice: {
        color: '#E74C3C',
        fontStyle: 'italic',
    },
    priceErrorContainer: {
        backgroundColor: '#FFEBEE',
        borderRadius: 8,
        padding: 12,
        marginTop: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#E74C3C',
    },
    priceErrorText: {
        fontSize: 12,
        color: '#C62828',
        textAlign: 'center',
        fontWeight: THEME.typography.medium,
    },
    submitContainer: {
        padding: 20,
    },
    submitButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    submitButtonGradient: {
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
    },
    cancelOrderButton: {
        marginTop: 12,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E74C3C',
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        alignItems: 'center',
    },
    cancelOrderButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#E74C3C',
    },
});

export default PaymentScreen;