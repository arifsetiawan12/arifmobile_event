import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';
import type { Tiket } from '../types';

const { width } = Dimensions.get('window');

interface PhysicalTicketViewProps {
    ticket: Tiket;
    onPress?: () => void;
}

const PhysicalTicketView: React.FC<PhysicalTicketViewProps> = ({ ticket, onPress }) => {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        return `${timeString} WIB`;
    };

    const getTicketGradient = () => {
        switch (ticket.status_tiket) {
            case 'active':
                return ['#667eea', '#764ba2', '#f093fb']; // Blue-Purple gradient for active
            case 'used':
                return ['#95A5A6', '#7F8C8D', '#BDC3C7']; // Gray for used
            case 'paid':
                return ['#FF9800', '#F57C00', '#FFB74D']; // Orange for paid (waiting verification)
            case 'pending_payment':
                return ['#F44336', '#D32F2F', '#FFCDD2']; // Red for pending payment
            case 'rejected':
                return ['#F44336', '#B71C1C', '#FFCDD2']; // Dark red for rejected
            case 'cancelled':
                return ['#95A5A6', '#7F8C8D', '#BDC3C7']; // Gray for cancelled
            default:
                return ['#95A5A6', '#7F8C8D']; // Default gray
        }
    };

    const getStatusText = () => {
        switch (ticket.status_tiket) {
            case 'active':
                return '✓ AKTIF';
            case 'used':
                return '✓ SELESAI';
            case 'paid':
                return '⏳ VERIFIKASI';
            case 'pending_payment':
                return '💳 BELUM BAYAR';
            case 'rejected':
                return '❌ DITOLAK';
            case 'cancelled':
                return '❌ DIBATALKAN';
            default:
                return '⚠ UNKNOWN';
        }
    };

    return (
        <TouchableOpacity 
            style={styles.container} 
            onPress={onPress}
            activeOpacity={0.9}
        >
            <View style={styles.ticketWrapper}>
                {/* Main Ticket Body */}
                <LinearGradient
                    colors={getTicketGradient()}
                    style={styles.ticketBody}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    {/* Left Section - Event Info */}
                    <View style={styles.leftSection}>
                        {/* Event Title */}
                        <View style={styles.eventHeader}>
                            <Text style={styles.specialNight}>Special Night</Text>
                            <View style={styles.eventTitleContainer}>
                                <Text style={styles.eventTitle}>EVENT</Text>
                                <Text style={styles.eventTitle}>TICKET</Text>
                            </View>
                        </View>

                        {/* Event Details */}
                        <View style={styles.eventDetails}>
                            <Text style={styles.eventName} numberOfLines={2}>
                                {ticket.pemesanan?.event?.nama_event || 'Event Name'}
                            </Text>
                            
                            <View style={styles.eventMeta}>
                                <Text style={styles.metaLabel}>Date:</Text>
                                <Text style={styles.metaValue}>
                                    {ticket.pemesanan?.event?.tanggal_event 
                                        ? formatDate(ticket.pemesanan.event.tanggal_event)
                                        : 'TBD'}
                                </Text>
                            </View>

                            <View style={styles.eventMeta}>
                                <Text style={styles.metaLabel}>Time:</Text>
                                <Text style={styles.metaValue}>
                                    {ticket.pemesanan?.event?.waktu_mulai 
                                        ? formatTime(ticket.pemesanan.event.waktu_mulai)
                                        : 'TBD'}
                                </Text>
                            </View>

                            <View style={styles.eventMeta}>
                                <Text style={styles.metaLabel}>Venue:</Text>
                                <Text style={styles.metaValue} numberOfLines={2}>
                                    {ticket.pemesanan?.event?.lokasi || 'Venue Location'}
                                </Text>
                            </View>
                        </View>

                        {/* Sponsor Section */}
                        <View style={styles.sponsorSection}>
                            <Text style={styles.sponsorText}>TiketKu</Text>
                        </View>
                    </View>

                    {/* Perforated Line */}
                    <View style={styles.perforatedLine}>
                        {Array.from({ length: 15 }).map((_, index) => (
                            <View key={index} style={styles.perforation} />
                        ))}
                    </View>

                    {/* Right Section - Ticket Info */}
                    <View style={styles.rightSection}>
                        <View style={styles.ticketInfo}>
                            <Text style={styles.ticketLabel}>EVENT TICKET</Text>
                            
                            <View style={styles.ticketDetails}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Seat Information</Text>
                                </View>
                                
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailKey}>VIP:</Text>
                                    <Text style={styles.detailValue}>
                                        {ticket.pemesanan?.kategoriTiket?.nama_kategori || 'General'}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailKey}>GATE:</Text>
                                    <Text style={styles.detailValue}>A1</Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailKey}>ROW:</Text>
                                    <Text style={styles.detailValue}>
                                        {ticket.id.toString().padStart(2, '0')}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailKey}>SEAT:</Text>
                                    <Text style={styles.detailValue}>
                                        {String.fromCharCode(65 + (ticket.id % 26))}-{ticket.id % 10 + 1}
                                    </Text>
                                </View>
                            </View>

                            {/* Barcode Area */}
                            <View style={styles.barcodeArea}>
                                <View style={styles.barcode}>
                                    {Array.from({ length: 40 }).map((_, index) => (
                                        <View 
                                            key={index} 
                                            style={[
                                                styles.barcodeBar,
                                                { 
                                                    height: Math.random() * 20 + 10,
                                                    opacity: Math.random() * 0.5 + 0.5 
                                                }
                                            ]} 
                                        />
                                    ))}
                                </View>
                                <Text style={styles.ticketCode}>{ticket.kode_tiket}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Decorative Elements */}
                    <View style={styles.decorativeCircle1} />
                    <View style={styles.decorativeCircle2} />
                    <View style={styles.decorativeCircle3} />
                </LinearGradient>

                {/* Status Overlay for inactive tickets */}
                {ticket.status_tiket !== 'active' && (
                    <View style={styles.statusOverlay}>
                        <LinearGradient
                            colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.9)']}
                            style={styles.overlayGradient}
                        >
                            <Text style={styles.statusText}>
                                {getStatusText()}
                            </Text>
                        </LinearGradient>
                    </View>
                )}
            </View>

            {/* Ticket Shadow */}
            <View style={styles.ticketShadow} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginVertical: 16,
        alignItems: 'center',
    },
    ticketWrapper: {
        position: 'relative',
        width: width - 40,
        height: 200,
    },
    ticketBody: {
        flex: 1,
        flexDirection: 'row',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    leftSection: {
        flex: 2.5,
        padding: 20,
        justifyContent: 'space-between',
    },
    eventHeader: {
        marginBottom: 16,
    },
    specialNight: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: THEME.typography.medium,
        marginBottom: 8,
    },
    eventTitleContainer: {
        marginBottom: 12,
    },
    eventTitle: {
        fontSize: 24,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        lineHeight: 26,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    eventDetails: {
        flex: 1,
    },
    eventName: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 12,
        lineHeight: 20,
    },
    eventMeta: {
        flexDirection: 'row',
        marginBottom: 4,
        alignItems: 'center',
    },
    metaLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: THEME.typography.medium,
        width: 50,
    },
    metaValue: {
        fontSize: 12,
        color: '#fff',
        fontWeight: THEME.typography.semibold,
        flex: 1,
    },
    sponsorSection: {
        marginTop: 8,
    },
    sponsorText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: THEME.typography.bold,
        fontStyle: 'italic',
    },
    perforatedLine: {
        width: 2,
        height: '100%',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingVertical: 10,
    },
    perforation: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    rightSection: {
        flex: 1.5,
        backgroundColor: 'rgba(255,255,255,0.95)',
        padding: 16,
        justifyContent: 'space-between',
    },
    ticketInfo: {
        flex: 1,
    },
    ticketLabel: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: '#E91E63',
        marginBottom: 12,
        textAlign: 'center',
    },
    ticketDetails: {
        flex: 1,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 11,
        color: '#666',
        fontWeight: THEME.typography.medium,
        textAlign: 'center',
        width: '100%',
    },
    detailKey: {
        fontSize: 10,
        color: '#333',
        fontWeight: THEME.typography.bold,
        flex: 1,
    },
    detailValue: {
        fontSize: 10,
        color: '#333',
        fontWeight: THEME.typography.semibold,
        textAlign: 'right',
        flex: 1,
    },
    barcodeArea: {
        alignItems: 'center',
        marginTop: 12,
    },
    barcode: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        height: 30,
        marginBottom: 8,
        gap: 1,
    },
    barcodeBar: {
        width: 2,
        backgroundColor: '#333',
    },
    ticketCode: {
        fontSize: 8,
        color: '#666',
        fontWeight: THEME.typography.bold,
        letterSpacing: 1,
    },
    decorativeCircle1: {
        position: 'absolute',
        top: -20,
        right: 100,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -30,
        left: 50,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    decorativeCircle3: {
        position: 'absolute',
        top: 50,
        left: -20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    statusOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 12,
        overflow: 'hidden',
    },
    overlayGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusText: {
        fontSize: 24,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 4,
    },
    ticketShadow: {
        position: 'absolute',
        top: 8,
        left: 4,
        right: -4,
        bottom: -8,
        backgroundColor: 'rgba(0,0,0,0.15)',
        borderRadius: 12,
        zIndex: -1,
    },
});

export default PhysicalTicketView;