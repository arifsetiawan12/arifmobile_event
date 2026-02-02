import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Alert,
    Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';

const { width } = Dimensions.get('window');

interface ModernQRCodeProps {
    qrCode: string;
    ticketCode: string;
    eventName: string;
    isActive: boolean;
}

const ModernQRCode: React.FC<ModernQRCodeProps> = ({
    qrCode,
    ticketCode,
    eventName,
    isActive,
}) => {
    const [imageError, setImageError] = useState(false);

    const handleQRPress = () => {
        if (!isActive) {
            Alert.alert(
                'Tiket Tidak Aktif',
                'QR Code hanya dapat digunakan untuk tiket yang masih aktif.'
            );
            return;
        }

        Alert.alert(
            'QR Code Tiket',
            'Tunjukkan QR code ini kepada petugas di lokasi event untuk validasi tiket Anda.',
            [
                { text: 'Mengerti', style: 'default' }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={isActive ? THEME.gradients.primary : ['#95A5A6', '#7F8C8D']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>
                    {isActive ? '📱 QR Code Tiket' : '🔒 QR Code Tidak Aktif'}
                </Text>
                <Text style={styles.headerSubtitle}>
                    {isActive 
                        ? 'Tunjukkan kepada petugas di lokasi event'
                        : 'Tiket ini sudah tidak dapat digunakan'
                    }
                </Text>
            </LinearGradient>

            <View style={styles.qrContainer}>
                <View style={[
                    styles.qrWrapper,
                    !isActive && styles.qrWrapperInactive
                ]}>
                    {!imageError ? (
                        <Image
                            source={{ uri: `data:image/png;base64,${qrCode}` }}
                            style={[
                                styles.qrImage,
                                !isActive && styles.qrImageInactive
                            ]}
                            resizeMode="contain"
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <View style={styles.qrPlaceholder}>
                            <Text style={styles.qrPlaceholderIcon}>📱</Text>
                            <Text style={styles.qrPlaceholderText}>
                                QR Code tidak dapat dimuat
                            </Text>
                        </View>
                    )}

                    {!isActive && (
                        <View style={styles.inactiveOverlay}>
                            <Text style={styles.inactiveIcon}>🔒</Text>
                            <Text style={styles.inactiveText}>Tidak Aktif</Text>
                        </View>
                    )}
                </View>

                {/* Ticket Info */}
                <View style={styles.ticketInfo}>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Kode Tiket:</Text>
                        <Text style={styles.infoValue}>{ticketCode}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Event:</Text>
                        <Text style={styles.infoValue} numberOfLines={2}>
                            {eventName}
                        </Text>
                    </View>
                </View>

                {/* Action Button */}
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleQRPress}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={isActive ? THEME.gradients.primary : ['#BDC3C7', '#95A5A6']}
                        style={styles.buttonGradient}
                    >
                        <Text style={styles.buttonText}>
                            {isActive ? '🔍 Perbesar QR Code' : '📋 Info Tiket'}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            {/* Instructions */}
            {isActive && (
                <View style={styles.instructionsContainer}>
                    <Text style={styles.instructionsTitle}>📋 Petunjuk Penggunaan</Text>
                    
                    <View style={styles.instructionsList}>
                        <View style={styles.instructionItem}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepText}>1</Text>
                            </View>
                            <Text style={styles.instructionText}>
                                Datang ke lokasi event sesuai waktu yang tertera
                            </Text>
                        </View>

                        <View style={styles.instructionItem}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepText}>2</Text>
                            </View>
                            <Text style={styles.instructionText}>
                                Tunjukkan QR code ini kepada petugas validasi
                            </Text>
                        </View>

                        <View style={styles.instructionItem}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepText}>3</Text>
                            </View>
                            <Text style={styles.instructionText}>
                                Tunggu konfirmasi dari petugas untuk masuk ke area event
                            </Text>
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginVertical: 16,
    },
    header: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        fontWeight: THEME.typography.medium,
    },
    qrContainer: {
        backgroundColor: THEME.colors.surface,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        padding: 24,
        alignItems: 'center',
        ...THEME.shadows.lg,
    },
    qrWrapper: {
        position: 'relative',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        ...THEME.shadows.md,
    },
    qrWrapperInactive: {
        backgroundColor: '#F8F9FA',
        opacity: 0.7,
    },
    qrImage: {
        width: 200,
        height: 200,
    },
    qrImageInactive: {
        opacity: 0.5,
    },
    qrPlaceholder: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
    },
    qrPlaceholderIcon: {
        fontSize: 48,
        marginBottom: 12,
        opacity: 0.5,
    },
    qrPlaceholderText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
    },
    inactiveOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    inactiveIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    inactiveText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: THEME.typography.bold,
    },
    ticketInfo: {
        width: '100%',
        marginBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: THEME.colors.borderLight,
    },
    infoLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
        flex: 1,
    },
    infoValue: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.semibold,
        flex: 2,
        textAlign: 'right',
    },
    actionButton: {
        borderRadius: 16,
        overflow: 'hidden',
        width: '100%',
    },
    buttonGradient: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        alignItems: 'center',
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
    instructionsContainer: {
        backgroundColor: THEME.colors.surface,
        borderRadius: 16,
        padding: 20,
        marginTop: 16,
        ...THEME.shadows.md,
    },
    instructionsTitle: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 16,
        textAlign: 'center',
    },
    instructionsList: {
        gap: 16,
    },
    instructionItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: THEME.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    stepText: {
        fontSize: 12,
        fontWeight: THEME.typography.bold,
        color: '#fff',
    },
    instructionText: {
        flex: 1,
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 20,
        fontWeight: THEME.typography.medium,
    },
});

export default ModernQRCode;