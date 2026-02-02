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
import { tiketApi } from '../api/tiket';
import { THEME } from '../constants/theme';
import ModernQRCode from '../components/ModernQRCode';
import PhysicalTicketView from '../components/PhysicalTicketView';
import type { Tiket } from '../types';

interface TicketDetailScreenProps {
    navigation: any;
    route: any;
}

const TicketDetailScreen: React.FC<TicketDetailScreenProps> = ({ navigation, route }) => {
    const { ticketId } = route.params;
    const [ticket, setTicket] = useState<Tiket | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('🎫 TicketDetailScreen mounted with params:', route.params);
        console.log('🆔 Ticket ID:', ticketId);
        
        if (!ticketId) {
            console.error('❌ No ticketId provided in route params');
            Alert.alert('Error', 'ID tiket tidak valid');
            navigation.goBack();
            return;
        }
        
        loadTicketDetail();
    }, [ticketId]);

    const loadTicketDetail = async () => {
        try {
            setLoading(true);
            console.log('📥 Loading ticket detail for ID:', ticketId);
            
            const ticketData = await tiketApi.getById(ticketId);
            console.log('✅ Ticket data loaded:', ticketData);
            
            setTicket(ticketData);
        } catch (error: any) {
            console.error('❌ Error loading ticket detail:', error);
            
            let errorMessage = 'Gagal memuat detail tiket';
            
            if (error.response?.status === 404) {
                errorMessage = 'Tiket tidak ditemukan';
            } else if (error.response?.status === 401) {
                errorMessage = 'Sesi login telah berakhir. Silakan login kembali.';
            } else if (error.response?.status >= 500) {
                errorMessage = 'Server bermasalah. Silakan coba lagi nanti.';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            Alert.alert('Error', errorMessage, [
                {
                    text: 'Coba Lagi',
                    onPress: () => loadTicketDetail()
                },
                {
                    text: 'Kembali',
                    onPress: () => navigation.goBack(),
                    style: 'cancel'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return '#4CAF50'; // Green - Ready to use
            case 'used':
                return '#999'; // Gray - Already used
            case 'paid':
                return '#FF9800'; // Orange - Paid, waiting verification
            case 'pending_payment':
                return '#F44336'; // Red - Need payment
            case 'rejected':
                return '#F44336'; // Red - Rejected
            case 'cancelled':
                return '#999'; // Gray - Cancelled
            default:
                return '#999';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'active':
                return 'Aktif - Siap Digunakan';
            case 'used':
                return 'Selesai';
            case 'paid':
                return 'Menunggu Verifikasi';
            case 'pending_payment':
                return 'Belum Bayar';
            case 'rejected':
                return 'Ditolak';
            case 'cancelled':
                return 'Dibatalkan';
            default:
                return status;
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#667eea" />
                <Text style={styles.loadingText}>Memuat detail tiket...</Text>
            </View>
        );
    }

    if (!ticket) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Tiket tidak ditemukan</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={THEME.gradients.primary}
                style={styles.modernHeader}
            >
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.modernBackButton}
                        onPress={() => navigation.goBack()}
                    >
                        <LinearGradient
                            colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                            style={styles.backButtonGradient}
                        >
                            <Text style={styles.backIcon}>←</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <Text style={styles.modernHeaderTitle}>Detail Tiket</Text>
                    <View style={styles.placeholder} />
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Physical Ticket View */}
                <PhysicalTicketView 
                    ticket={ticket}
                    onPress={() => {
                        if (ticket.status_tiket === 'active') {
                            Alert.alert(
                                'Tiket Aktif',
                                'Tiket ini siap digunakan. Tunjukkan QR code kepada petugas di lokasi event.',
                                [{ text: 'OK' }]
                            );
                        } else {
                            Alert.alert(
                                'Status Tiket',
                                `Tiket ini berstatus: ${getStatusText(ticket.status_tiket)}`,
                                [{ text: 'OK' }]
                            );
                        }
                    }}
                />

                {/* QR Code Section */}
                {ticket.qr_code && (
                    <ModernQRCode
                        qrCode={ticket.qr_code}
                        ticketCode={ticket.kode_tiket}
                        eventName={ticket.pemesanan?.event?.nama_event || 'Event'}
                        isActive={ticket.status_tiket === 'active'}
                    />
                )}

                {/* Ticket Info */}
                <View style={styles.infoSection}>
                    <Text style={styles.infoTitle}>Informasi Tiket</Text>
                    
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Kode Booking</Text>
                            <Text style={styles.infoValue}>
                                {ticket.pemesanan?.kode_booking || '-'}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Tanggal Pesan</Text>
                            <Text style={styles.infoValue}>
                                {ticket.pemesanan?.tanggal_pesan
                                    ? formatDateTime(ticket.pemesanan.tanggal_pesan)
                                    : '-'}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Status Tiket</Text>
                            <View style={[styles.statusBadgeSmall, { backgroundColor: getStatusColor(ticket.status_tiket) }]}>
                                <Text style={styles.statusTextSmall}>{getStatusText(ticket.status_tiket)}</Text>
                            </View>
                        </View>

                        {ticket.scan_time && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Waktu Digunakan</Text>
                                <Text style={styles.infoValue}>
                                    {formatDateTime(ticket.scan_time)}
                                </Text>
                            </View>
                        )}

                        {ticket.scanner && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Divalidasi Oleh</Text>
                                <Text style={styles.infoValue}>
                                    {ticket.scanner.name}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Instructions */}
                {ticket.status_tiket === 'active' && (
                    <View style={styles.infoSection}>
                        <Text style={styles.infoTitle}>💡 Tips Penggunaan Tiket</Text>
                        
                        <View style={styles.infoCard}>
                            <Text style={styles.tipText}>
                                • Pastikan baterai ponsel Anda cukup saat datang ke event
                            </Text>
                            <Text style={styles.tipText}>
                                • Simpan screenshot QR code sebagai backup
                            </Text>
                            <Text style={styles.tipText}>
                                • Datang 30 menit sebelum event dimulai
                            </Text>
                            <Text style={styles.tipText}>
                                • Bawa identitas diri yang valid
                            </Text>
                        </View>
                    </View>
                )}

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: THEME.colors.background,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: THEME.colors.background,
    },
    errorText: {
        fontSize: 16,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    modernHeader: {
        paddingTop: 40,
        paddingBottom: 24,
        paddingHorizontal: 20,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    modernBackButton: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    backButtonGradient: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        fontSize: 24,
        color: '#fff',
    },
    modernHeaderTitle: {
        fontSize: 22,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    placeholder: {
        width: 40,
    },
    content: {
        flex: 1,
    },
    infoSection: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    infoTitle: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 16,
    },
    infoCard: {
        backgroundColor: THEME.colors.surface,
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: THEME.colors.borderLight,
    },
    infoLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        flex: 1,
        fontWeight: THEME.typography.medium,
    },
    infoValue: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.semibold,
        textAlign: 'right',
        flex: 1,
    },
    statusBadgeSmall: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusTextSmall: {
        fontSize: 10,
        color: '#fff',
        fontWeight: THEME.typography.bold,
        textTransform: 'uppercase',
    },
    tipText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 22,
        marginBottom: 8,
        fontWeight: THEME.typography.medium,
    },
    bottomPadding: {
        height: 40,
    },
});

export default TicketDetailScreen;