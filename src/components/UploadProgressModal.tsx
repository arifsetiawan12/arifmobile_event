import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    Animated,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';

const { width } = Dimensions.get('window');

interface UploadProgressModalProps {
    visible: boolean;
    progress: number; // 0-100
    status: 'preparing' | 'uploading' | 'processing' | 'success' | 'error';
    message?: string;
    networkSpeed?: 'fast' | 'medium' | 'slow';
    eta?: number; // seconds
    uploadedSize?: number; // bytes
    totalSize?: number; // bytes
}

const UploadProgressModal: React.FC<UploadProgressModalProps> = ({
    visible,
    progress,
    status,
    message,
    networkSpeed,
    eta,
    uploadedSize,
    totalSize,
}) => {
    const [progressAnim] = useState(new Animated.Value(0));
    const [pulseAnim] = useState(new Animated.Value(1));

    useEffect(() => {
        // Animate progress bar
        Animated.timing(progressAnim, {
            toValue: progress,
            duration: 500,
            useNativeDriver: false,
        }).start();
    }, [progress]);

    useEffect(() => {
        // Pulse animation for loading states
        if (status === 'preparing' || status === 'processing') {
            const pulseAnimation = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true,
                    }),
                ])
            );
            pulseAnimation.start();
            return () => pulseAnimation.stop();
        }
    }, [status]);

    const getStatusIcon = () => {
        switch (status) {
            case 'preparing':
                return '🔄';
            case 'uploading':
                return '📤';
            case 'processing':
                return '⚙️';
            case 'success':
                return '✅';
            case 'error':
                return '❌';
            default:
                return '📱';
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'preparing':
                return 'Mempersiapkan upload...';
            case 'uploading':
                return 'Mengirim bukti pembayaran...';
            case 'processing':
                return 'Memproses di server...';
            case 'success':
                return 'Upload berhasil!';
            case 'error':
                return 'Upload gagal';
            default:
                return 'Memproses...';
        }
    };

    const getNetworkSpeedColor = () => {
        switch (networkSpeed) {
            case 'fast':
                return '#4CAF50';
            case 'medium':
                return '#FF9800';
            case 'slow':
                return '#F44336';
            default:
                return '#9E9E9E';
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const formatTime = (seconds: number) => {
        if (seconds < 60) return `${Math.round(seconds)}s`;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.round(seconds % 60);
        return `${minutes}m ${remainingSeconds}s`;
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
        >
            {/* Backdrop */}
            <View style={styles.backdrop}>
                {/* Modal Content */}
                <View style={styles.container}>
                    <View style={styles.modalCard}>
                        {/* Header */}
                        <View style={styles.header}>
                            <Animated.View 
                                style={[
                                    styles.statusIconContainer,
                                    { transform: [{ scale: pulseAnim }] }
                                ]}
                            >
                                <Text style={styles.statusIcon}>
                                    {getStatusIcon()}
                                </Text>
                            </Animated.View>
                            <Text style={styles.title}>{getStatusText()}</Text>
                        </View>

                        {/* Progress Bar */}
                        {status === 'uploading' && (
                            <View style={styles.progressSection}>
                                <View style={styles.progressBarContainer}>
                                    <View style={styles.progressBarBackground}>
                                        <Animated.View
                                            style={[
                                                styles.progressBarFill,
                                                {
                                                    width: progressAnim.interpolate({
                                                        inputRange: [0, 100],
                                                        outputRange: ['0%', '100%'],
                                                    }),
                                                },
                                            ]}
                                        >
                                            <LinearGradient
                                                colors={['#4ECDC4', '#44A08D']}
                                                style={styles.progressGradient}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 0 }}
                                            />
                                        </Animated.View>
                                    </View>
                                </View>
                                <Text style={styles.progressText}>
                                    {Math.round(progress)}%
                                </Text>
                            </View>
                        )}

                        {/* Upload Details */}
                        <View style={styles.detailsSection}>
                            {/* Network Speed */}
                            {networkSpeed && (
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Kecepatan:</Text>
                                    <View style={styles.networkSpeedContainer}>
                                        <View 
                                            style={[
                                                styles.networkSpeedIndicator,
                                                { backgroundColor: getNetworkSpeedColor() }
                                            ]} 
                                        />
                                        <Text style={styles.detailValue}>
                                            {networkSpeed === 'fast' ? 'Cepat' : 
                                             networkSpeed === 'medium' ? 'Sedang' : 'Lambat'}
                                        </Text>
                                    </View>
                                </View>
                            )}

                            {/* File Size */}
                            {uploadedSize && totalSize && (
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Ukuran:</Text>
                                    <Text style={styles.detailValue}>
                                        {formatSize(uploadedSize)} / {formatSize(totalSize)}
                                    </Text>
                                </View>
                            )}

                            {/* ETA */}
                            {eta && eta > 0 && status === 'uploading' && (
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Sisa waktu:</Text>
                                    <Text style={styles.detailValue}>
                                        ~{formatTime(eta)}
                                    </Text>
                                </View>
                            )}

                            {/* Custom Message */}
                            {message && (
                                <View style={styles.messageContainer}>
                                    <Text style={styles.messageText}>{message}</Text>
                                </View>
                            )}
                        </View>

                        {/* Loading Indicator */}
                        {(status === 'preparing' || status === 'processing') && (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="#4ECDC4" />
                            </View>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        width: width - 40,
        maxWidth: 400,
    },
    modalCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        ...THEME.shadows.xl,
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    statusIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
    },
    progressSection: {
        marginBottom: 20,
    },
    progressBarContainer: {
        marginBottom: 8,
    },
    progressBarBackground: {
        height: 8,
        backgroundColor: '#E0E0E0',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    progressGradient: {
        flex: 1,
        borderRadius: 4,
    },
    progressText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
    },
    detailsSection: {
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    detailValue: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.medium,
    },
    networkSpeedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    networkSpeedIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    messageContainer: {
        marginTop: 12,
        padding: 12,
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
    },
    messageText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
    loadingContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
});

export default UploadProgressModal;