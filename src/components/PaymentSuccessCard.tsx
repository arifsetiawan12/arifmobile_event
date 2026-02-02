import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';

const { width } = Dimensions.get('window');

interface PaymentSuccessCardProps {
    orderCode: string;
    eventName: string;
    ticketCount: number;
    onViewTickets: () => void;
}

const PaymentSuccessCard: React.FC<PaymentSuccessCardProps> = ({
    orderCode,
    eventName,
    ticketCount,
    onViewTickets,
}) => {
    return (
        <View style={styles.container}>
            {/* Success Card */}
            <View style={styles.successCard}>
                {/* Success Icon */}
                <View style={styles.successIconContainer}>
                    <LinearGradient
                        colors={['#4CAF50', '#66BB6A']}
                        style={styles.successIconGradient}
                    >
                        <Text style={styles.successIcon}>✓</Text>
                    </LinearGradient>
                </View>

                {/* Order Code */}
                <Text style={styles.orderCode}>#{orderCode}</Text>
                
                {/* Event Name */}
                <Text style={styles.eventName}>{eventName}</Text>

                {/* Success Message */}
                <View style={styles.successMessage}>
                    <Text style={styles.successTitle}>Pembayaran Berhasil</Text>
                    <Text style={styles.successSubtitle}>
                        Tiket Anda sudah siap! Refresh halaman untuk melihat tiket.
                    </Text>
                </View>

                {/* View Tickets Button */}
                <TouchableOpacity
                    style={styles.viewTicketsButton}
                    onPress={onViewTickets}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={['#4CAF50', '#66BB6A']}
                        style={styles.buttonGradient}
                    >
                        <Text style={styles.buttonText}>Lihat Tiket</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                    <Text style={styles.infoIcon}>💡</Text>
                    <Text style={styles.infoTitle}>Informasi Tiket</Text>
                </View>
                
                <View style={styles.infoList}>
                    <Text style={styles.infoItem}>
                        • Tiket akan otomatis tersedia setelah pembayaran dikonfirmasi oleh admin
                    </Text>
                    <Text style={styles.infoItem}>
                        • Proses konfirmasi biasanya memakan waktu 1-24 jam
                    </Text>
                    <Text style={styles.infoItem}>
                        • Anda akan mendapat notifikasi ketika tiket sudah siap
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    successCard: {
        backgroundColor: THEME.colors.success,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
        ...THEME.shadows.lg,
    },
    successIconContainer: {
        marginBottom: 16,
    },
    successIconGradient: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    successIcon: {
        fontSize: 28,
        color: '#fff',
        fontWeight: THEME.typography.bold,
    },
    orderCode: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 8,
        letterSpacing: 1,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    eventName: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 26,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    successMessage: {
        alignItems: 'center',
        marginBottom: 24,
    },
    successTitle: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    successSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 16,
    },
    viewTicketsButton: {
        borderRadius: 16,
        overflow: 'hidden',
        width: '100%',
    },
    buttonGradient: {
        paddingVertical: 16,
        paddingHorizontal: 32,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        borderRadius: 16,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    infoSection: {
        backgroundColor: THEME.colors.surface,
        borderRadius: 16,
        padding: 20,
        ...THEME.shadows.md,
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
    },
    infoIcon: {
        fontSize: 20,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
    },
    infoList: {
        gap: 8,
    },
    infoItem: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 20,
        fontWeight: THEME.typography.medium,
    },
});

export default PaymentSuccessCard;