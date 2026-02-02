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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';

const { width, height } = Dimensions.get('window');

interface CancelOrderModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    loading?: boolean;
    orderData?: any;
}

const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
    visible,
    onClose,
    onConfirm,
    loading = false,
    orderData,
}) => {
    const [fadeAnim] = useState(new Animated.Value(0));
    const [scaleAnim] = useState(new Animated.Value(0.8));
    const [slideAnim] = useState(new Animated.Value(50));

    useEffect(() => {
        if (visible) {
            // Show animation
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 100,
                    friction: 8,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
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
                Animated.spring(scaleAnim, {
                    toValue: 0.8,
                    tension: 100,
                    friction: 8,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 50,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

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
            <Animated.View 
                style={[
                    styles.backdrop,
                    {
                        opacity: fadeAnim,
                    }
                ]}
            >
                <TouchableOpacity 
                    style={styles.backdropTouchable}
                    activeOpacity={1}
                    onPress={onClose}
                />
            </Animated.View>

            {/* Modal Content */}
            <View style={styles.container}>
                <Animated.View
                    style={[
                        styles.modalContent,
                        {
                            opacity: fadeAnim,
                            transform: [
                                { scale: scaleAnim },
                                { translateY: slideAnim }
                            ],
                        }
                    ]}
                >
                    {/* Modal Card */}
                    <View style={styles.modalCard}>
                        {/* Warning Icon */}
                        <View style={styles.iconContainer}>
                            <View style={styles.warningIcon}>
                                <Text style={styles.warningIconText}>⚠️</Text>
                            </View>
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Batalkan Pesanan</Text>
                        </View>

                        {/* Content */}
                        <View style={styles.content}>
                            <Text style={styles.message}>
                                Apakah Anda yakin ingin membatalkan pesanan ini?
                            </Text>
                            
                            {orderData && (
                                <View style={styles.orderSummary}>
                                    <Text style={styles.eventName}>
                                        {orderData.event?.nama_event || 'Event'}
                                    </Text>
                                    <Text style={styles.bookingCode}>
                                        Kode: {orderData.kode_booking}
                                    </Text>
                                    <Text style={styles.orderAmount}>
                                        {orderData.jumlah_tiket} tiket • Rp {orderData.total_harga?.toLocaleString('id-ID')}
                                    </Text>
                                </View>
                            )}
                            
                            <Text style={styles.warningText}>
                                ⚠️ Pesanan yang dibatalkan tidak dapat dikembalikan dan Anda perlu membuat pesanan baru jika ingin membeli tiket.
                            </Text>
                        </View>

                        {/* Action Buttons */}
                        <View style={styles.actionButtons}>
                            <TouchableOpacity
                                style={[styles.button, styles.keepButton]}
                                onPress={onClose}
                                activeOpacity={0.8}
                                disabled={loading}
                            >
                                <Text style={styles.keepButtonText}>TETAP PESAN</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                onPress={onConfirm}
                                activeOpacity={0.8}
                                disabled={loading}
                            >
                                <LinearGradient
                                    colors={loading ? ['#95A5A6', '#7F8C8D'] : ['#E74C3C', '#C0392B']}
                                    style={styles.cancelButtonGradient}
                                >
                                    <Text style={styles.cancelButtonText}>
                                        {loading ? 'MEMBATALKAN...' : 'YA, BATALKAN'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </View>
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
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    backdropTouchable: {
        flex: 1,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
    },
    modalCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        ...THEME.shadows.xl,
    },
    iconContainer: {
        alignItems: 'center',
        paddingTop: 24,
        paddingBottom: 16,
    },
    warningIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FFF3E0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#FF9800',
    },
    warningIconText: {
        fontSize: 24,
    },
    header: {
        paddingHorizontal: 24,
        paddingBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
    },
    content: {
        paddingHorizontal: 24,
        paddingBottom: 20,
    },
    message: {
        fontSize: 16,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 16,
        fontWeight: THEME.typography.medium,
    },
    orderSummary: {
        backgroundColor: '#F8FAFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#4ECDC4',
    },
    eventName: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 4,
    },
    bookingCode: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        fontFamily: 'monospace',
        marginBottom: 4,
    },
    orderAmount: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.medium,
    },
    warningText: {
        fontSize: 13,
        color: '#E65100',
        textAlign: 'center',
        lineHeight: 18,
        fontStyle: 'italic',
        backgroundColor: '#FFF3E0',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FFB74D',
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 12,
    },
    button: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    keepButton: {
        backgroundColor: '#F5F5F5',
        borderWidth: 2,
        borderColor: '#4ECDC4',
    },
    keepButtonText: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: '#4ECDC4',
        letterSpacing: 0.5,
    },
    cancelButton: {
        overflow: 'hidden',
    },
    cancelButtonGradient: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        letterSpacing: 0.5,
    },
});

export default CancelOrderModal;