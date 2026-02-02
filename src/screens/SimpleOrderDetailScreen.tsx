import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { pemesananApi } from '../api/pemesanan';
import type { Pemesanan } from '../types';

const SimpleOrderDetailScreen = ({ navigation, route }: any) => {
    const { orderId } = route.params;
    const [order, setOrder] = useState<Pemesanan | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrderDetail();
    }, [orderId]);

    const loadOrderDetail = async () => {
        try {
            setLoading(true);
            const orderData = await pemesananApi.getById(orderId);
            
            // Perbaiki harga seperti di PaymentScreen
            if (orderData.event && orderData.jumlah_tiket) {
                const correctTotalHarga = orderData.event.harga_tiket * orderData.jumlah_tiket;
                orderData.total_harga = correctTotalHarga;
            }
            
            // Pastikan ada kategori tiket default jika tidak ada
            if (!orderData.kategoriTiket) {
                orderData.kategoriTiket = {
                    id: 1,
                    event_id: orderData.event_id,
                    nama_kategori: 'Tiket Reguler',
                    harga: orderData.event?.harga_tiket || 0,
                    kuota: orderData.event?.kapasitas || 0,
                    created_at: '',
                    updated_at: ''
                };
            }
            
            setOrder(orderData);
        } catch (error) {
            console.error('Error loading order:', error);
            Alert.alert('Error', 'Gagal memuat detail pesanan');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price: number) => {
        return `Rp ${price.toLocaleString('id-ID')}`;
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid':
                return ['#4CAF50', '#66BB6A'];
            case 'waiting_confirmation':
                return ['#FF9800', '#FFB74D'];
            case 'pending':
                return ['#2196F3', '#42A5F5'];
            default:
                return ['#F44336', '#EF5350'];
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'paid':
                return '✅ Sudah Dibayar';
            case 'waiting_confirmation':
                return '⏳ Menunggu Konfirmasi';
            case 'pending':
                return '💳 Menunggu Pembayaran';
            default:
                return '❌ Dibatalkan';
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={StyleSheet.absoluteFillObject}
                />
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.loadingText}>Memuat detail pesanan...</Text>
            </View>
        );
    }

    if (!order) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Pesanan tidak ditemukan</Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Kembali</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={styles.headerBackButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.headerBackIcon}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Detail Pesanan</Text>
                        <Text style={styles.headerSubtitle}>#{order.kode_booking}</Text>
                    </View>
                    <View style={styles.headerRight} />
                </View>
            </LinearGradient>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Status Card */}
                <View style={styles.statusCard}>
                    <LinearGradient
                        colors={getStatusColor(order.status_pembayaran)}
                        style={styles.statusGradient}
                    >
                        <Text style={styles.statusText}>
                            {getStatusText(order.status_pembayaran)}
                        </Text>
                    </LinearGradient>
                </View>

                {/* Event Info */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>🎪 Detail Event</Text>
                    </View>
                    <View style={styles.cardContent}>
                        <Text style={styles.eventName}>{order.event?.nama_event}</Text>
                        <View style={styles.eventDetails}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailIcon}>📅</Text>
                                <Text style={styles.detailText}>
                                    {order.event?.tanggal_event ? formatDate(order.event.tanggal_event) : '-'}
                                </Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailIcon}>🕐</Text>
                                <Text style={styles.detailText}>
                                    {order.event?.waktu_mulai} - {order.event?.waktu_selesai} WIB
                                </Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailIcon}>📍</Text>
                                <Text style={styles.detailText}>{order.event?.lokasi}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Order Info */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>🎫 Detail Pesanan</Text>
                    </View>
                    <View style={styles.cardContent}>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Kode Booking</Text>
                            <Text style={styles.orderValue}>{order.kode_booking}</Text>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Kategori Tiket</Text>
                            <Text style={styles.orderValue}>
                                {order.kategoriTiket?.nama_kategori || 'Tiket Reguler'}
                            </Text>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Jumlah Tiket</Text>
                            <Text style={styles.orderValue}>{order.jumlah_tiket} tiket</Text>
                        </View>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderLabel}>Harga per Tiket</Text>
                            <Text style={styles.orderValue}>
                                {formatPrice(order.event?.harga_tiket || 0)}
                            </Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Total Pembayaran</Text>
                            <Text style={styles.totalValue}>{formatPrice(order.total_harga)}</Text>
                        </View>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    {order.status_pembayaran === 'pending' && (
                        <TouchableOpacity
                            style={styles.payButton}
                            onPress={() => navigation.navigate('Payment', { pemesananId: order.id })}
                        >
                            <LinearGradient
                                colors={['#ff9a9e', '#fecfef']}
                                style={styles.payButtonGradient}
                            >
                                <Text style={styles.payButtonText}>💳 Bayar Sekarang</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                    
                    {order.status_pembayaran === 'paid' && (
                        <TouchableOpacity
                            style={styles.ticketButton}
                            onPress={() => navigation.navigate('MyTickets', { 
                                fromOrderId: order.id, 
                                orderCode: order.kode_booking 
                            })}
                        >
                            <LinearGradient
                                colors={['#667eea', '#764ba2']}
                                style={styles.ticketButtonGradient}
                            >
                                <Text style={styles.ticketButtonText}>🎫 Lihat Tiket</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.bottomPadding} />
            </ScrollView>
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
    errorText: {
        fontSize: 18,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
    },
    header: {
        paddingTop: 40,
        paddingBottom: 20,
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
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 4,
    },
    headerRight: {
        width: 40,
    },
    scrollView: {
        flex: 1,
    },
    statusCard: {
        marginHorizontal: 20,
        marginTop: -10,
        marginBottom: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    statusGradient: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    card: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardHeader: {
        padding: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    cardContent: {
        padding: 20,
    },
    eventName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
        lineHeight: 26,
    },
    eventDetails: {
        gap: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    detailIcon: {
        fontSize: 16,
        width: 24,
        textAlign: 'center',
    },
    detailText: {
        fontSize: 15,
        color: '#666',
        flex: 1,
        lineHeight: 20,
    },
    orderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderLabel: {
        fontSize: 15,
        color: '#666',
        flex: 1,
    },
    orderValue: {
        fontSize: 15,
        color: '#333',
        fontWeight: '600',
        textAlign: 'right',
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 16,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 18,
        color: '#333',
        fontWeight: 'bold',
    },
    totalValue: {
        fontSize: 20,
        color: '#667eea',
        fontWeight: 'bold',
    },
    actionContainer: {
        marginHorizontal: 20,
        marginTop: 8,
        gap: 12,
    },
    payButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    payButtonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    payButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
    },
    ticketButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    ticketButtonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    ticketButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
    },
    backButton: {
        backgroundColor: '#667eea',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 20,
        alignSelf: 'center',
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bottomPadding: {
        height: 100,
    },
});

export default SimpleOrderDetailScreen;