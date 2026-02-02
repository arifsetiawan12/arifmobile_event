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

interface PaymentConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    loading?: boolean;
}

const PaymentConfirmationModal: React.FC<PaymentConfirmationModalProps> = ({
    visible,
    onClose,
    onConfirm,
    loading = false,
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
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Konfirmasi Pembayaran</Text>
                        </View>

                        {/* Content */}
                        <View style={styles.content}>
                            <Text style={styles.message}>
                                Apakah Anda yakin ingin mengirim bukti pembayaran?
                            </Text>
                            
                            <Text style={styles.subMessage}>
                                Bukti pembayaran akan langsung dikirim ke admin untuk verifikasi.
                            </Text>
                        </View>

                        {/* Action Buttons */}
                        <View style={styles.actionButtons}>
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                onPress={onClose}
                                activeOpacity={0.8}
                                disabled={loading}
                            >
                                <Text style={styles.cancelButtonText}>BATAL</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.button, styles.confirmButton]}
                                onPress={onConfirm}
                                activeOpacity={0.8}
                                disabled={loading}
                            >
                                <LinearGradient
                                    colors={loading ? ['#95A5A6', '#7F8C8D'] : ['#4ECDC4', '#44A08D']}
                                    style={styles.confirmButtonGradient}
                                >
                                    <Text style={styles.confirmButtonText}>
                                        {loading ? 'MENGIRIM...' : 'KIRIM'}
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
    header: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: THEME.colors.borderLight,
    },
    title: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
    },
    content: {
        paddingHorizontal: 24,
        paddingVertical: 20,
    },
    message: {
        fontSize: 16,
        color: THEME.colors.textPrimary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 12,
        fontWeight: THEME.typography.medium,
    },
    subMessage: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        fontWeight: '400',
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
    cancelButton: {
        backgroundColor: THEME.colors.borderLight,
        borderWidth: 1,
        borderColor: THEME.colors.border,
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textSecondary,
        letterSpacing: 0.5,
    },
    confirmButton: {
        overflow: 'hidden',
    },
    confirmButtonGradient: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
    },
    confirmButtonText: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        letterSpacing: 0.5,
    },
});

export default PaymentConfirmationModal;