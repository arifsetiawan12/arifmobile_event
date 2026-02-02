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

interface TicketNotAvailableCardProps {
    orderCode: string;
    eventName: string;
    paymentStatus: 'pending' | 'waiting_confirmation' | 'paid';
    onPayPress?: () => void;
    onRefresh?: () => void;
}

const TicketNotAvailableCard: React.FC<TicketNotAvailableCardProps> = ({
    orderCode,
    eventName,
    paymentStatus,
    onPayPress,
    onRefresh,
}) => {
    const getStatusInfo = () => {
        switch (paymentStatus) {
            case 'pending':
                return {
                    icon: '⏳',
                    title: 'Menunggu Pembayaran',
                    message: 'Tiket akan tersedia setelah pembayaran selesai',
                    buttonText: 'Bayar Sekarang',
                    buttonAction: onPayPress,
                    gradient: [THEME.colors.warning, '#F39C12'],
                };
            case 'waiting_confirmation':
                return {
                    icon: '🔍',
                    title: 'Menunggu Konfirmasi Admin',
                    message: 'Pembayaran sedang diverifikasi oleh admin. Tiket akan tersedia setelah dikonfirmasi.',
                    buttonText: 'Refresh Status',
                    buttonAction: onRefresh,
                    gradient: [THEME.colors.info, '#3498DB'],
                };
            case 'paid':
                return {
                    icon: '✅',
                    title: 'Pembayaran Berhasil',
                    message: 'Tiket Anda sudah siap! Refresh halaman untuk melihat tiket.',
                    buttonText: 'Lihat Tiket',
                    buttonAction: onRefresh,
                    gradient: [THEME.colors.success, '#27AE60'],
                };
            default:
                return {
                    icon: '❓',
                    title: 'Status Tidak Diketahui',
                    message: 'Silakan hubungi customer service',
                    buttonText: 'Refresh',
                    buttonAction: onRefresh,
                    gradient: [THEME.colors.textSecondary, '#95A5A6'],
                };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={statusInfo.gradient}
                style={styles.card}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Status Icon */}
                <View style={styles.iconContainer}>
                    <View style={styles.iconBackground}>
                        <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
                    </View>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    <Text style={styles.orderCode}>#{orderCode}</Text>
                    <Text style={styles.eventName} numberOfLines={2}>
                        {eventName}
                    </Text>
                    
                    <View style={styles.statusContainer}>
                        <Text style={styles.statusTitle}>{statusInfo.title}</Text>
                        <Text style={styles.statusMessage}>{statusInfo.message}</Text>
                    </View>

                    {/* Action Button */}
                    {statusInfo.buttonAction && (
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={statusInfo.buttonAction}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.15)']}
                                style={styles.buttonGradient}
                            >
                                <Text style={styles.buttonText}>{statusInfo.buttonText}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Decorative Elements */}
                <View style={styles.decorativeCircle1} />
                <View style={styles.decorativeCircle2} />
                <View style={styles.decorativeCircle3} />
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginVertical: 16,
    },
    card: {
        borderRadius: 20,
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
        minHeight: 200,
        ...THEME.shadows.lg,
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    iconBackground: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    statusIcon: {
        fontSize: 28,
    },
    content: {
        alignItems: 'center',
    },
    orderCode: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 8,
        letterSpacing: 1,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    eventName: {
        fontSize: 18,
        fontWeight: THEME.typography.semibold,
        color: '#fff',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 24,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    statusContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    statusTitle: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    statusMessage: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 16,
    },
    actionButton: {
        borderRadius: 16,
        overflow: 'hidden',
        alignSelf: 'stretch',
    },
    buttonGradient: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        alignItems: 'center',
        borderWidth: 1,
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
    decorativeCircle1: {
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -30,
        left: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    decorativeCircle3: {
        position: 'absolute',
        top: '50%',
        right: -40,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
});

export default TicketNotAvailableCard;