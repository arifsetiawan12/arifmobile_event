import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Dimensions,
    StatusBar,
    Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { eventApi } from '../api/event';
import { pemesananApi } from '../api/pemesanan';
import { kategoriTiketApi } from '../api/kategoriTiket';
import { API_CONFIG } from '../constants/config';
import { getNetworkErrorMessage } from '../utils/networkUtils';
import BookingConfirmationModal from '../components/BookingConfirmationModal';
import BookingSuccessModal from '../components/BookingSuccessModal';
import type { Event, KategoriTiket } from '../types';

const { height } = Dimensions.get('window');

interface EventDetailScreenProps {
    navigation: any;
    route: any;
}

const EventDetailScreen: React.FC<EventDetailScreenProps> = ({ navigation, route }) => {
    const { eventId } = route.params;
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [booking, setBooking] = useState(false);
    const [scrollY] = useState(new Animated.Value(0));
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [bookingCode, setBookingCode] = useState('');
    const [currentPemesananId, setCurrentPemesananId] = useState<number | null>(null);
    const [kategoriTikets, setKategoriTikets] = useState<KategoriTiket[]>([]);
    const [selectedKategori, setSelectedKategori] = useState<KategoriTiket | null>(null);

    useEffect(() => {
        loadEventDetail();
    }, [eventId]);

    const loadEventDetail = async () => {
        try {
            setLoading(true);
            const eventData = await eventApi.getById(eventId);
            setEvent(eventData);
            setSelectedKategori(null);
            try {
                const kategoris = await kategoriTiketApi.getByEvent(eventId);
                setKategoriTikets(kategoris || []);
                if (kategoris && kategoris.length > 0) {
                    setSelectedKategori(kategoris[0]);
                }
            } catch (_) {
                setKategoriTikets([]);
            }
        } catch (error: any) {
            console.error('Error loading event:', error);

            const errorMessage = getNetworkErrorMessage(error);

            Alert.alert(
                'Error',
                errorMessage,
                [
                    {
                        text: 'Coba Lagi',
                        onPress: () => loadEventDetail(),
                    },
                    {
                        text: 'Kembali',
                        onPress: () => navigation.goBack(),
                        style: 'cancel',
                    }
                ]
            );
        } finally {
            setLoading(false);
        }
    };

    const handleOrder = async () => {
        if (!event) return;

        if (event.status !== 'open') {
            Alert.alert('Tidak Tersedia', 'Event ini sudah tidak tersedia untuk pemesanan');
            return;
        }

        // Show modern confirmation modal
        setShowConfirmationModal(true);
    };

    const createBooking = async () => {
        if (!event) return;

        setBooking(true);
        try {
            const kategoriId = selectedKategori ? selectedKategori.id : 1;
            const hargaPerTiket = selectedKategori ? selectedKategori.harga : event.harga_tiket;
            const totalHarga = hargaPerTiket * quantity;
            console.log('Debug Booking:', {
                kategori_tiket_id: kategoriId,
                harga_per_tiket: hargaPerTiket,
                quantity: quantity,
                total_harga: totalHarga
            });

            const bookingData = {
                event_id: event.id,
                kategori_tiket_id: kategoriId,
                jumlah_tiket: quantity,
            };

            console.log('🚀 Sending booking request:', bookingData);
            const pemesanan = await pemesananApi.create(bookingData);
            console.log('✅ Booking successful:', pemesanan);

            // Simpan booking code dan tampilkan success modal
            setBookingCode(pemesanan.kode_booking);
            setCurrentPemesananId(pemesanan.id);
            setShowSuccessModal(true);
        } catch (error: any) {
            console.error('❌ Booking error:', error);
            console.error('Error details:', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message,
                code: error.code
            });

            // Enhanced error handling for booking
            if (error.response?.status === 500) {
                // Check if this might be a successful booking with response error
                console.log('🔍 Server error detected, checking if booking was actually successful...');

                try {
                    // Wait a moment for database to sync
                    await new Promise(resolve => setTimeout(resolve, 2000)); // Increased to 2 seconds

                    // Try to get recent orders to see if booking was created
                    const orders = await pemesananApi.getMyOrders();
                    console.log('📋 Recent orders:', orders);

                    // Look for a recent order with matching event_id and total_harga
                    const expectedTotal = (selectedKategori ? selectedKategori.harga : event.harga_tiket) * quantity;
                    const recentOrder = orders.find(order =>
                        order.event_id === event.id &&
                        Math.abs((order.total_harga || 0) - expectedTotal) < 1 &&
                        // Check if created within last 60 seconds (increased window)
                        new Date(order.created_at).getTime() > (Date.now() - 60000)
                    );

                    if (recentOrder) {
                        console.log('✅ Found recent matching order, booking was successful:', recentOrder);

                        // Show success modal with the found order
                        setBookingCode(recentOrder.kode_booking);
                        setCurrentPemesananId(recentOrder.id);
                        setShowSuccessModal(true);

                        // Show info about the server error but successful booking
                        setTimeout(() => {
                            Alert.alert(
                                'Pemesanan Berhasil! ✅',
                                `Pemesanan Anda berhasil dibuat meskipun ada masalah teknis pada server.\n\nKode Booking: ${recentOrder.kode_booking}\n\nData sudah tersimpan dengan aman di database.`,
                                [{ text: 'OK' }]
                            );
                        }, 500);

                        return; // Exit successfully
                    } else {
                        console.log('❌ No recent matching order found');
                        console.log('Search criteria:', {
                            event_id: event.id,
                            expected_total: expectedTotal,
                            time_window: '60 seconds',
                            orders_found: orders.length
                        });
                    }
                } catch (checkError: any) {
                    console.error('❌ Error checking recent orders:', checkError);
                }

                // If no recent order found, show server error with better options
                Alert.alert(
                    'Server Bermasalah',
                    'Terjadi masalah pada server. Pemesanan mungkin berhasil atau gagal.\n\nSilakan:\n1. Cek halaman "Pesanan Saya" untuk memastikan\n2. Jika tidak ada pesanan, coba lagi\n3. Jika pesanan ada, abaikan pesan ini',
                    [
                        {
                            text: 'Cek Pesanan Saya',
                            onPress: () => {
                                try {
                                    navigation.navigate('MyOrders');
                                } catch (navError) {
                                    console.error('Navigation error:', navError);
                                    // Fallback: try alternative navigation
                                    try {
                                        navigation.navigate('CustomerHome');
                                        setTimeout(() => {
                                            Alert.alert('Info', 'Silakan buka menu "Pesanan Saya" dari halaman utama.');
                                        }, 500);
                                    } catch (fallbackError) {
                                        console.error('Fallback navigation error:', fallbackError);
                                        Alert.alert('Error', 'Tidak dapat membuka halaman pesanan. Silakan coba dari menu utama.');
                                    }
                                }
                            }
                        },
                        {
                            text: 'Coba Lagi',
                            onPress: () => {
                                // Reset and allow retry
                                setBooking(false);
                            }
                        },
                        {
                            text: 'OK',
                            style: 'cancel'
                        }
                    ]
                );
            } else if (error.response?.status === 422) {
                // Validation error
                let errorMessage = 'Data pemesanan tidak valid.';
                if (error.response.data?.message) {
                    errorMessage = error.response.data.message;
                } else if (error.response.data?.errors) {
                    const errors = Object.values(error.response.data.errors).flat();
                    errorMessage = `Validasi gagal: ${errors.join(', ')}`;
                }
                Alert.alert('Validasi Gagal', errorMessage);
            } else if (error.code === 'ECONNABORTED') {
                // Timeout error
                Alert.alert(
                    'Koneksi Timeout',
                    'Server membutuhkan waktu terlalu lama untuk merespons. Silakan coba lagi.',
                    [
                        {
                            text: 'Coba Lagi',
                            onPress: () => setBooking(false)
                        },
                        {
                            text: 'OK',
                            style: 'cancel'
                        }
                    ]
                );
            } else if (!error.response) {
                // Network error
                Alert.alert(
                    'Masalah Koneksi',
                    'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
                    [
                        {
                            text: 'Coba Lagi',
                            onPress: () => setBooking(false)
                        },
                        {
                            text: 'OK',
                            style: 'cancel'
                        }
                    ]
                );
            } else {
                // Handle other types of errors normally
                const errorMessage = getNetworkErrorMessage(error);
                Alert.alert('Pemesanan Gagal', errorMessage);
            }
        } finally {
            setBooking(false);
        }
    };

    const confirmBooking = async () => {
        setShowConfirmationModal(false);
        await createBooking();
    };

    const handleViewOrder = () => {
        setShowSuccessModal(false);
        if (currentPemesananId) {
            navigation.navigate('OrderDetail', { orderId: currentPemesananId });
        }
    };

    const handlePayNow = () => {
        setShowSuccessModal(false);
        if (currentPemesananId) {
            navigation.navigate('Payment', { pemesananId: currentPemesananId });
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatPrice = (price: number) => {
        if (price === 0) return 'GRATIS';
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 200],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={StyleSheet.absoluteFillObject}
                />
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.loadingText}>Memuat detail event...</Text>
            </View>
        );
    }

    if (!event) {
        return null;
    }

    const pricePerTicket = selectedKategori ? selectedKategori.harga : event.harga_tiket;
    const totalPrice = pricePerTicket * quantity;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Animated Header */}
            <Animated.View style={[styles.animatedHeader, { opacity: headerOpacity }]}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.headerGradient}
                >
                    <View style={styles.headerContent}>
                        <TouchableOpacity
                            style={styles.headerBackButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Text style={styles.headerBackIcon}>←</Text>
                        </TouchableOpacity>
                        <Text style={styles.headerTitle} numberOfLines={1}>
                            {event.nama_event}
                        </Text>
                        <TouchableOpacity style={styles.headerShareButton}>
                            <Text style={styles.headerShareIcon}>♡</Text>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>

            <Animated.ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                {/* Hero Section */}
                <View style={styles.heroSection}>
                    {event.foto_banner ? (
                        <Image
                            source={{ uri: `${API_CONFIG.BASE_URL.replace('/api', '')}/storage/${event.foto_banner}` }}
                            style={styles.heroImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.heroGradient}
                        >
                            <Text style={styles.heroPlaceholderIcon}>🎪</Text>
                            <Text style={styles.heroPlaceholderText}>Event Image</Text>
                        </LinearGradient>
                    )}

                    {/* Floating Header Controls */}
                    <View style={styles.floatingControls}>
                        <TouchableOpacity
                            style={styles.floatingButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Text style={styles.floatingButtonIcon}>←</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.floatingButton}>
                            <Text style={styles.floatingButtonIcon}>♡</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Status Badge */}
                    <View style={styles.statusBadgeContainer}>
                        <LinearGradient
                            colors={
                                event.status === 'open'
                                    ? ['#4CAF50', '#66BB6A']
                                    : event.status === 'closed'
                                        ? ['#FF9800', '#FFB74D']
                                        : ['#F44336', '#EF5350']
                            }
                            style={styles.statusBadge}
                        >
                            <Text style={styles.statusText}>
                                {event.status === 'open' ? '🔥 Tersedia' :
                                    event.status === 'closed' ? '⏰ Tutup' : '❌ Dibatalkan'}
                            </Text>
                        </LinearGradient>
                    </View>
                </View>

                {/* Event Info Card */}
                <View style={styles.eventCard}>
                    <View style={styles.eventHeader}>
                        <Text style={styles.eventTitle}>{event.nama_event}</Text>
                        <View style={styles.eventDate}>
                            <Text style={styles.eventDateText}>
                                {formatDate(event.tanggal_event)}
                            </Text>
                        </View>
                    </View>

                    {/* Quick Info Grid */}
                    <View style={styles.quickInfoGrid}>
                        <View style={styles.quickInfoItem}>
                            <LinearGradient
                                colors={['#ff9a9e', '#fecfef']}
                                style={styles.quickInfoIcon}
                            >
                                <Text style={styles.quickInfoEmoji}>🕐</Text>
                            </LinearGradient>
                            <Text style={styles.quickInfoLabel}>Waktu</Text>
                            <Text style={styles.quickInfoValue}>
                                {event.waktu_mulai} - {event.waktu_selesai}
                            </Text>
                        </View>

                        <View style={styles.quickInfoItem}>
                            <LinearGradient
                                colors={['#a8edea', '#fed6e3']}
                                style={styles.quickInfoIcon}
                            >
                                <Text style={styles.quickInfoEmoji}>📍</Text>
                            </LinearGradient>
                            <Text style={styles.quickInfoLabel}>Lokasi</Text>
                            <Text style={styles.quickInfoValue} numberOfLines={2}>
                                {event.lokasi}
                            </Text>
                        </View>

                        <View style={styles.quickInfoItem}>
                            <LinearGradient
                                colors={['#ffecd2', '#fcb69f']}
                                style={styles.quickInfoIcon}
                            >
                                <Text style={styles.quickInfoEmoji}>👥</Text>
                            </LinearGradient>
                            <Text style={styles.quickInfoLabel}>Kapasitas</Text>
                            <Text style={styles.quickInfoValue}>
                                {event.kapasitas} orang
                            </Text>
                        </View>
                    </View>
                </View>

                {/* About Section */}
                <View style={styles.aboutSection}>
                    <Text style={styles.sectionTitle}>✨ Tentang Event</Text>
                    <View style={styles.aboutCard}>
                        <Text style={styles.aboutText}>{event.deskripsi}</Text>
                    </View>
                </View>

                {/* Category Selection Section */}
                {kategoriTikets.length > 0 && (
                    <View style={styles.categorySection}>
                        <Text style={styles.sectionTitle}>🎟️ Pilih Kategori Tiket</Text>
                        <View style={styles.categoryContainer}>
                            {kategoriTikets.map((kategori) => {
                                const isSelected = selectedKategori?.id === kategori.id;
                                return (
                                    <TouchableOpacity
                                        key={kategori.id}
                                        style={[
                                            styles.categoryCard,
                                            isSelected && styles.categoryCardSelected
                                        ]}
                                        onPress={() => setSelectedKategori(kategori)}
                                        activeOpacity={0.7}
                                    >
                                        {isSelected && (
                                            <LinearGradient
                                                colors={['#667eea', '#764ba2']}
                                                style={styles.categoryCardGradient}
                                            >
                                                <View style={styles.categoryCardContent}>
                                                    <View style={styles.categoryHeader}>
                                                        <View style={styles.categoryTitleRow}>
                                                            <Text style={styles.categoryNameSelected}>
                                                                {kategori.nama_kategori}
                                                            </Text>
                                                            <View style={styles.selectedBadge}>
                                                                <Text style={styles.selectedBadgeText}>✓</Text>
                                                            </View>
                                                        </View>
                                                        <Text style={styles.categoryPriceSelected}>
                                                            {formatPrice(kategori.harga)}
                                                        </Text>
                                                    </View>
                                                    <View style={styles.categoryInfo}>
                                                        <Text style={styles.categoryQuotaSelected}>
                                                            📊 Kuota: {kategori.kuota} tiket
                                                        </Text>
                                                        {kategori.benefit && (
                                                            <Text style={styles.categoryBenefitSelected} numberOfLines={2}>
                                                                ✨ {kategori.benefit}
                                                            </Text>
                                                        )}
                                                    </View>
                                                </View>
                                            </LinearGradient>
                                        )}
                                        {!isSelected && (
                                            <View style={styles.categoryCardContent}>
                                                <View style={styles.categoryHeader}>
                                                    <Text style={styles.categoryName}>
                                                        {kategori.nama_kategori}
                                                    </Text>
                                                    <Text style={styles.categoryPrice}>
                                                        {formatPrice(kategori.harga)}
                                                    </Text>
                                                </View>
                                                <View style={styles.categoryInfo}>
                                                    <Text style={styles.categoryQuota}>
                                                        📊 Kuota: {kategori.kuota} tiket
                                                    </Text>
                                                    {kategori.benefit && (
                                                        <Text style={styles.categoryBenefit} numberOfLines={2}>
                                                            ✨ {kategori.benefit}
                                                        </Text>
                                                    )}
                                                </View>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* Main Price Section */}
                <View style={styles.priceSection}>
                    <Text style={styles.sectionTitle}>💰 Harga Tiket</Text>
                    <LinearGradient
                        colors={['#667eea', '#764ba2']}
                        style={styles.priceCard}
                    >
                        {selectedKategori && (
                            <Text style={styles.kategoriLabel}>{selectedKategori.nama_kategori}</Text>
                        )}
                        <Text style={styles.mainPrice}>{formatPrice(pricePerTicket)}</Text>
                        <Text style={styles.capacityText}>Kapasitas: {event.kapasitas} orang</Text>
                    </LinearGradient>
                </View>

                {/* Quantity Selector */}
                <View style={styles.quantitySection}>
                    <Text style={styles.sectionTitle}>🔢 Jumlah Tiket</Text>
                    <View style={styles.quantityCard}>
                        <View style={styles.quantityContainer}>
                            <TouchableOpacity
                                style={styles.quantityButton}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                            >
                                <LinearGradient
                                    colors={['#ff9a9e', '#fecfef']}
                                    style={styles.quantityButtonGradient}
                                >
                                    <Text style={styles.quantityButtonText}>−</Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <View style={styles.quantityDisplay}>
                                <Text style={styles.quantityNumber}>{quantity}</Text>
                                <Text style={styles.quantityLabel}>tiket</Text>
                            </View>

                            <TouchableOpacity
                                style={styles.quantityButton}
                                onPress={() => setQuantity(quantity + 1)}
                            >
                                <LinearGradient
                                    colors={['#a8edea', '#fed6e3']}
                                    style={styles.quantityButtonGradient}
                                >
                                    <Text style={styles.quantityButtonText}>+</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View style={styles.bottomPadding} />
            </Animated.ScrollView>

            {/* Modern Bottom Bar */}
            <View style={styles.bottomBar}>
                <LinearGradient
                    colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
                    style={styles.bottomBarGradient}
                >
                    <View style={styles.bottomBarContent}>
                        <View style={styles.priceContainer}>
                            <Text style={styles.priceLabel}>Total Pembayaran</Text>
                            <Text style={styles.totalPrice}>{formatPrice(totalPrice)}</Text>
                            <Text style={styles.priceNote}>
                                {quantity} tiket × {formatPrice(pricePerTicket)}
                            </Text>
                        </View>

                        {/* Order Button */}
                        <TouchableOpacity
                            style={[
                                styles.orderButton,
                                (booking || event.status !== 'open') && styles.orderButtonDisabled
                            ]}
                            onPress={handleOrder}
                            disabled={booking || event.status !== 'open'}
                        >
                            <LinearGradient
                                colors={
                                    event.status !== 'open'
                                        ? ['#ccc', '#999']
                                        : ['#667eea', '#764ba2']
                                }
                                style={styles.orderButtonGradient}
                            >
                                {booking ? (
                                    <View style={styles.bookingContent}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={styles.orderButtonText}>Memproses...</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.orderButtonText}>
                                        {event.status === 'open' ? '🎫 Pesan Tiket' :
                                            event.status === 'closed' ? 'Tutup' : 'Tidak Tersedia'}
                                    </Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </View>

            {/* Booking Confirmation Modal */}
            <BookingConfirmationModal
                visible={showConfirmationModal}
                onClose={() => setShowConfirmationModal(false)}
                onConfirm={confirmBooking}
                event={event}
                selectedTicket={selectedKategori}
                quantity={quantity}
                loading={booking}
            />

            {/* Booking Success Modal */}
            <BookingSuccessModal
                visible={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                onViewOrder={handleViewOrder}
                onPayNow={handlePayNow}
                bookingCode={bookingCode}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#fff',
        fontSize: 16,
        marginTop: 16,
        fontWeight: '500',
    },
    animatedHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
    },
    headerGradient: {
        paddingTop: StatusBar.currentHeight || 40,
        paddingBottom: 16,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    headerBackButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerBackIcon: {
        fontSize: 20,
        color: '#fff',
        fontWeight: 'bold',
    },
    headerTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginHorizontal: 16,
    },
    headerShareButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerShareIcon: {
        fontSize: 18,
        color: '#fff',
    },
    scrollView: {
        flex: 1,
    },
    heroSection: {
        height: height * 0.4,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroPlaceholderIcon: {
        fontSize: 60,
        marginBottom: 12,
    },
    heroPlaceholderText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '500',
    },
    floatingControls: {
        position: 'absolute',
        top: (StatusBar.currentHeight || 40) + 16,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    floatingButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    floatingButtonIcon: {
        fontSize: 20,
        color: '#333',
        fontWeight: 'bold',
    },
    statusBadgeContainer: {
        position: 'absolute',
        top: (StatusBar.currentHeight || 40) + 80,
        right: 20,
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    eventCard: {
        backgroundColor: '#fff',
        marginTop: -30,
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    eventHeader: {
        marginBottom: 24,
    },
    eventTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
        lineHeight: 36,
    },
    eventDate: {
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
        alignSelf: 'flex-start',
    },
    eventDateText: {
        fontSize: 14,
        color: '#667eea',
        fontWeight: '600',
    },
    quickInfoGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickInfoItem: {
        flex: 1,
        alignItems: 'center',
        marginHorizontal: 4,
    },
    quickInfoIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    quickInfoEmoji: {
        fontSize: 20,
    },
    quickInfoLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 4,
        textAlign: 'center',
    },
    quickInfoValue: {
        fontSize: 13,
        color: '#333',
        fontWeight: '600',
        textAlign: 'center',
    },
    aboutSection: {
        marginHorizontal: 20,
        marginTop: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    aboutCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    aboutText: {
        fontSize: 15,
        color: '#666',
        lineHeight: 24,
    },
    categorySection: {
        marginHorizontal: 20,
        marginTop: 24,
    },
    categoryContainer: {
        gap: 12,
    },
    categoryCard: {
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#f0f0f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    categoryCardSelected: {
        borderColor: '#667eea',
        shadowColor: '#667eea',
        shadowOpacity: 0.3,
        elevation: 5,
    },
    categoryCardGradient: {
        padding: 16,
    },
    categoryCardContent: {
        padding: 16,
    },
    categoryHeader: {
        marginBottom: 12,
    },
    categoryTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    categoryName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    categoryNameSelected: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        flex: 1,
    },
    selectedBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    selectedBadgeText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
    },
    categoryPrice: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#667eea',
    },
    categoryPriceSelected: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    categoryInfo: {
        gap: 6,
    },
    categoryQuota: {
        fontSize: 13,
        color: '#666',
        fontWeight: '500',
    },
    categoryQuotaSelected: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '500',
    },
    categoryBenefit: {
        fontSize: 13,
        color: '#999',
        fontStyle: 'italic',
        lineHeight: 18,
    },
    categoryBenefitSelected: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.85)',
        fontStyle: 'italic',
        lineHeight: 18,
    },
    priceSection: {
        marginHorizontal: 20,
        marginTop: 24,
    },
    priceCard: {
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    kategoriLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    mainPrice: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    capacityText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        fontWeight: '500',
    },
    quantitySection: {
        marginHorizontal: 20,
        marginTop: 24,
    },
    quantityCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
    },
    quantityButton: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    quantityButtonGradient: {
        width: 56,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityButtonText: {
        fontSize: 24,
        color: '#fff',
        fontWeight: 'bold',
    },
    quantityDisplay: {
        alignItems: 'center',
        minWidth: 80,
    },
    quantityNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    quantityLabel: {
        fontSize: 14,
        color: '#999',
        fontWeight: '500',
    },
    bottomPadding: {
        height: 120,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    bottomBarGradient: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 34,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    bottomBarContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    priceContainer: {
        flex: 1,
    },
    priceLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 4,
    },
    totalPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 2,
    },
    priceNote: {
        fontSize: 11,
        color: '#999',
    },
    orderButton: {
        borderRadius: 20,
        overflow: 'hidden',
        marginLeft: 20,
    },
    orderButtonDisabled: {
        opacity: 0.6,
    },
    orderButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    orderButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    bookingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
});

export default EventDetailScreen;