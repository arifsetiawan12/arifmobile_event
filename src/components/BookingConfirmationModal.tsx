import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Animated,
    Dimensions,
    StatusBar,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import type { Event, KategoriTiket } from '../types';

const { width, height } = Dimensions.get('window');

interface BookingConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    event: Event | null;
    selectedTicket: KategoriTiket | null;
    quantity: number;
    loading?: boolean;
}

const BookingConfirmationModal: React.FC<BookingConfirmationModalProps> = ({
    visible,
    onClose,
    onConfirm,
    event,
    selectedTicket,
    quantity,
    loading = false,
}) => {
    const [slideAnim] = useState(new Animated.Value(height));
    const [fadeAnim] = useState(new Animated.Value(0));
    const [scaleAnim] = useState(new Animated.Value(0.8));

    useEffect(() => {
        if (visible) {
            // Show animation
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    tension: 100,
                    friction: 8,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 100,
                    friction: 8,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Hide animation
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: height,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 0.8,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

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

    const totalPrice = selectedTicket ? selectedTicket.harga * quantity : (event?.harga_tiket || 0) * quantity;

    if (!event) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <StatusBar backgroundColor="rgba(0,0,0,0.5)" barStyle="light-content" />
            
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                <TouchableOpacity
                    style={styles.backdropTouchable}
                    activeOpacity={1}
                    onPress={onClose}
                />
            </Animated.View>

            {/* Modal Content */}
            <Animated.View
                style={[
                    styles.modalContainer,
                    {
                        transform: [
                            { translateY: slideAnim },
                            { scale: scaleAnim },
                        ],
                    },
                ]}
            >
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.modalGradient}
                >
                    {/* Handle Bar */}
                    <View style={styles.handleBar} />

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerIcon}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                                style={styles.iconGradient}
                            >
                                <Text style={styles.headerEmoji}>🎫</Text>
                            </LinearGradient>
                        </View>
                        <Text style={styles.headerTitle}>Konfirmasi Pemesanan</Text>
                        <Text style={styles.headerSubtitle}>
                            Pastikan detail pesanan Anda sudah benar
                        </Text>
                    </View>

                    {/* Content */}
                    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                        {/* Event Info Card */}
                        <View style={styles.card}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
                                style={styles.cardGradient}
                            >
                                <View style={styles.cardHeader}>
                                    <Text style={styles.cardTitle}>🎪 Detail Event</Text>
                                </View>
                                
                                <View style={styles.eventInfo}>
                                    <Text style={styles.eventName}>{event.nama_event}</Text>
                                    
                                    <View style={styles.eventDetails}>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailIcon}>📅</Text>
                                            <Text style={styles.detailText}>
                                                {formatDate(event.tanggal_event)}
                                            </Text>
                                        </View>
                                        
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailIcon}>🕐</Text>
                                            <Text style={styles.detailText}>
                                                {event.waktu_mulai} - {event.waktu_selesai} WIB
                                            </Text>
                                        </View>
                                        
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailIcon}>📍</Text>
                                            <Text style={styles.detailText} numberOfLines={2}>
                                                {event.lokasi}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Ticket Info Card */}
                        <View style={styles.card}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
                                style={styles.cardGradient}
                            >
                                <View style={styles.cardHeader}>
                                    <Text style={styles.cardTitle}>🎫 Detail Tiket</Text>
                                </View>
                                
                                <View style={styles.ticketInfo}>
                                    <View style={styles.ticketRow}>
                                        <Text style={styles.ticketLabel}>Kategori</Text>
                                        <Text style={styles.ticketValue}>
                                            {selectedTicket?.nama_kategori || 'Tiket Reguler'}
                                        </Text>
                                    </View>
                                    
                                    <View style={styles.ticketRow}>
                                        <Text style={styles.ticketLabel}>Harga per Tiket</Text>
                                        <Text style={styles.ticketValue}>
                                            {formatPrice(selectedTicket?.harga || event.harga_tiket)}
                                        </Text>
                                    </View>
                                    
                                    <View style={styles.ticketRow}>
                                        <Text style={styles.ticketLabel}>Jumlah Tiket</Text>
                                        <View style={styles.quantityContainer}>
                                            <View style={styles.quantityBadge}>
                                                <Text style={styles.quantityText}>{quantity}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    {selectedTicket?.benefit && (
                                        <View style={styles.benefitContainer}>
                                            <Text style={styles.benefitLabel}>💎 Benefit</Text>
                                            <Text style={styles.benefitText}>{selectedTicket.benefit}</Text>
                                        </View>
                                    )}
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Price Summary Card */}
                        <View style={styles.card}>
                            <LinearGradient
                                colors={['#ff9a9e', '#fecfef']}
                                style={styles.cardGradient}
                            >
                                <View style={styles.priceHeader}>
                                    <Text style={styles.priceTitle}>💰 Ringkasan Pembayaran</Text>
                                </View>
                                
                                <View style={styles.priceBreakdown}>
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>
                                            {quantity} × {formatPrice(selectedTicket?.harga || event.harga_tiket)}
                                        </Text>
                                        <Text style={styles.priceAmount}>
                                            {formatPrice(totalPrice)}
                                        </Text>
                                    </View>
                                    
                                    <View style={styles.priceDivider} />
                                    
                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>Total Pembayaran</Text>
                                        <Text style={styles.totalAmount}>
                                            {formatPrice(totalPrice)}
                                        </Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        </View>

                        {/* Terms & Conditions */}
                        <View style={styles.termsContainer}>
                            <Text style={styles.termsTitle}>📋 Syarat & Ketentuan</Text>
                            <View style={styles.termsList}>
                                <Text style={styles.termsItem}>
                                    • Tiket yang sudah dibeli tidak dapat dikembalikan
                                </Text>
                                <Text style={styles.termsItem}>
                                    • Harap datang 30 menit sebelum acara dimulai
                                </Text>
                                <Text style={styles.termsItem}>
                                    • Dilarang membawa makanan dan minuman dari luar
                                </Text>
                            </View>
                        </View>
                    </ScrollView>

                    {/* Action Buttons */}
                    <View style={styles.actionContainer}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                            disabled={loading}
                        >
                            <Text style={styles.cancelButtonText}>Batal</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
                            onPress={onConfirm}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={loading ? ['#ccc', '#999'] : ['#ff9a9e', '#fecfef']}
                                style={styles.confirmButtonGradient}
                            >
                                {loading ? (
                                    <View style={styles.loadingContent}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={styles.confirmButtonText}>Memproses...</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.confirmButtonText}>🎫 Pesan Sekarang</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    backdropTouchable: {
        flex: 1,
    },
    modalContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: height * 0.85, // Kurangi tinggi maksimal
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        overflow: 'hidden',
    },
    modalGradient: {
        flex: 1,
        paddingTop: 12,
    },
    handleBar: {
        width: 40,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    header: {
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    headerIcon: {
        marginBottom: 16,
    },
    iconGradient: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerEmoji: {
        fontSize: 36,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        lineHeight: 22,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        maxHeight: height * 0.55, // Batasi tinggi content area
    },
    card: {
        marginBottom: 16,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    cardGradient: {
        padding: 20,
    },
    cardHeader: {
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    eventInfo: {
        gap: 16,
    },
    eventName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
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
    ticketInfo: {
        gap: 16,
    },
    ticketRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ticketLabel: {
        fontSize: 15,
        color: '#666',
        flex: 1,
    },
    ticketValue: {
        fontSize: 15,
        color: '#333',
        fontWeight: '600',
        textAlign: 'right',
    },
    quantityContainer: {
        alignItems: 'flex-end',
    },
    quantityBadge: {
        backgroundColor: '#667eea',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        minWidth: 40,
        alignItems: 'center',
    },
    quantityText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: 'bold',
    },
    benefitContainer: {
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        padding: 16,
        borderRadius: 12,
        marginTop: 8,
    },
    benefitLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#667eea',
        marginBottom: 6,
    },
    benefitText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    priceHeader: {
        marginBottom: 16,
    },
    priceTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    priceBreakdown: {
        gap: 12,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    priceLabel: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.9)',
    },
    priceAmount: {
        fontSize: 15,
        color: '#fff',
        fontWeight: '600',
    },
    priceDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.3)',
        marginVertical: 8,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
    },
    totalLabel: {
        fontSize: 18,
        color: '#fff',
        fontWeight: 'bold',
    },
    totalAmount: {
        fontSize: 22,
        color: '#fff',
        fontWeight: 'bold',
    },
    termsContainer: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
    },
    termsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    termsList: {
        gap: 8,
    },
    termsItem: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        lineHeight: 20,
    },
    actionContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 34,
        paddingTop: 20,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButtonFull: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '600',
    },
    confirmButton: {
        flex: 2,
        borderRadius: 16,
        overflow: 'hidden',
    },
    confirmButtonDisabled: {
        opacity: 0.6,
    },
    confirmButtonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
    },
    loadingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
});

export default BookingConfirmationModal;