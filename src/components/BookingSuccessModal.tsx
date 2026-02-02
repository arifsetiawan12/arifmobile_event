import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Animated,
    Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

interface BookingSuccessModalProps {
    visible: boolean;
    onClose: () => void;
    onViewOrder: () => void;
    onPayNow: () => void;
    bookingCode: string;
}

const BookingSuccessModal: React.FC<BookingSuccessModalProps> = ({
    visible,
    onClose,
    onViewOrder,
    onPayNow,
    bookingCode,
}) => {
    const [scaleAnim] = useState(new Animated.Value(0));
    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));
    const [rotateAnim] = useState(new Animated.Value(0));

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 80,
                    friction: 6,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    tension: 100,
                    friction: 8,
                    useNativeDriver: true,
                }),
                Animated.timing(rotateAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(scaleAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 50,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            {/* Enhanced Backdrop with Blur Effect */}
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                <LinearGradient
                    colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.4)']}
                    style={styles.backdropGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <TouchableOpacity
                        style={styles.backdropTouchable}
                        activeOpacity={1}
                        onPress={onClose}
                    />
                </LinearGradient>
            </Animated.View>

            {/* Floating Particles */}
            <View style={styles.particlesContainer}>
                {Array.from({ length: 8 }).map((_, index) => (
                    <Animated.View
                        key={index}
                        style={[
                            styles.particle,
                            {
                                left: Math.random() * width,
                                top: Math.random() * height,
                                transform: [{ rotate: spin }],
                                opacity: fadeAnim,
                            },
                        ]}
                    />
                ))}
            </View>

            {/* Modal Content */}
            <View style={styles.modalContainer}>
                <Animated.View
                    style={[
                        styles.modalContent,
                        {
                            transform: [
                                { scale: scaleAnim },
                                { translateY: slideAnim },
                            ],
                            opacity: fadeAnim,
                        },
                    ]}
                >
                    {/* Glass Morphism Background */}
                    <LinearGradient
                        colors={[
                            'rgba(255,255,255,0.25)',
                            'rgba(255,255,255,0.15)',
                            'rgba(255,255,255,0.1)',
                        ]}
                        style={styles.glassBackground}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        {/* Main Content Gradient */}
                        <LinearGradient
                            colors={[
                                '#667eea',
                                '#764ba2',
                                '#f093fb',
                                '#f5576c',
                            ]}
                            style={styles.modalGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            {/* Decorative Elements */}
                            <View style={styles.decorativeCircle1} />
                            <View style={styles.decorativeCircle2} />
                            <View style={styles.decorativeCircle3} />

                            {/* Success Icon with Animation */}
                            <Animated.View 
                                style={[
                                    styles.iconContainer,
                                    { transform: [{ rotate: spin }] }
                                ]}
                            >
                                <LinearGradient
                                    colors={[
                                        'rgba(255,255,255,0.4)',
                                        'rgba(255,255,255,0.2)',
                                        'rgba(255,255,255,0.1)',
                                    ]}
                                    style={styles.iconGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <View style={styles.iconInner}>
                                        <Text style={styles.successIcon}>🎉</Text>
                                        <View style={styles.iconGlow} />
                                    </View>
                                </LinearGradient>
                            </Animated.View>

                            {/* Title with Glow Effect */}
                            <View style={styles.titleContainer}>
                                <Text style={styles.titleGlow}>Pemesanan Berhasil!</Text>
                                <Text style={styles.title}>Pemesanan Berhasil!</Text>
                            </View>
                            
                            {/* Enhanced Booking Code */}
                            <View style={styles.codeContainer}>
                                <Text style={styles.codeLabel}>Kode Booking</Text>
                                <LinearGradient
                                    colors={[
                                        'rgba(255,255,255,0.3)',
                                        'rgba(255,255,255,0.2)',
                                        'rgba(255,255,255,0.1)',
                                    ]}
                                    style={styles.codeBadge}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    <Text style={styles.codeText}>{bookingCode}</Text>
                                    <View style={styles.codeGlow} />
                                </LinearGradient>
                            </View>

                            {/* Enhanced Message */}
                            <View style={styles.messageContainer}>
                                <Text style={styles.message}>
                                    🎫 Tiket Anda telah berhasil dipesan!
                                </Text>
                                <Text style={styles.subMessage}>
                                    Silakan lakukan pembayaran untuk mengaktifkan tiket.
                                </Text>
                            </View>

                            {/* Modern Action Buttons */}
                            <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={styles.secondaryButton}
                                    onPress={onViewOrder}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={[
                                            'rgba(255,255,255,0.25)',
                                            'rgba(255,255,255,0.15)',
                                        ]}
                                        style={styles.secondaryButtonGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <View style={styles.buttonContent}>
                                            <Text style={styles.buttonIcon}>📋</Text>
                                            <Text style={styles.secondaryButtonText}>Lihat Pesanan</Text>
                                        </View>
                                    </LinearGradient>
                                </TouchableOpacity>
                                
                                <TouchableOpacity
                                    style={styles.primaryButton}
                                    onPress={onPayNow}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={[
                                            '#ff9a9e',
                                            '#fecfef',
                                            '#fecfef',
                                            '#ff9a9e',
                                        ]}
                                        style={styles.primaryButtonGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <View style={styles.buttonContent}>
                                            <Text style={styles.buttonIcon}>💳</Text>
                                            <Text style={styles.primaryButtonText}>Bayar Sekarang</Text>
                                        </View>
                                        <View style={styles.buttonGlow} />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>

                            {/* Close Button */}
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={onClose}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={[
                                        'rgba(255,255,255,0.2)',
                                        'rgba(255,255,255,0.1)',
                                    ]}
                                    style={styles.closeButtonGradient}
                                >
                                    <Text style={styles.closeButtonText}>✕</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </LinearGradient>
                    </LinearGradient>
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
    },
    backdropGradient: {
        flex: 1,
    },
    backdropTouchable: {
        flex: 1,
    },
    particlesContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
    },
    particle: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.6)',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 380,
        borderRadius: 32,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.4,
        shadowRadius: 25,
        elevation: 20,
    },
    glassBackground: {
        borderRadius: 32,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    modalGradient: {
        padding: 40,
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    decorativeCircle1: {
        position: 'absolute',
        top: -50,
        right: -30,
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -40,
        left: -20,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    decorativeCircle3: {
        position: 'absolute',
        top: 100,
        left: -40,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    iconContainer: {
        marginBottom: 28,
        position: 'relative',
    },
    iconGradient: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    iconInner: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successIcon: {
        fontSize: 50,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 4,
    },
    iconGlow: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        opacity: 0.5,
    },
    titleContainer: {
        position: 'relative',
        marginBottom: 24,
    },
    titleGlow: {
        position: 'absolute',
        fontSize: 28,
        fontWeight: '900',
        color: 'rgba(255,255,255,0.3)',
        textAlign: 'center',
        top: 2,
        left: 2,
        right: 2,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        color: '#fff',
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.4)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 6,
        letterSpacing: 0.5,
    },
    codeContainer: {
        alignItems: 'center',
        marginBottom: 28,
    },
    codeLabel: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 12,
        fontWeight: '600',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    codeBadge: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    codeText: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 3,
        textShadowColor: 'rgba(0,0,0,0.4)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    codeGlow: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    messageContainer: {
        alignItems: 'center',
        marginBottom: 36,
    },
    message: {
        fontSize: 18,
        color: '#fff',
        textAlign: 'center',
        lineHeight: 26,
        marginBottom: 8,
        fontWeight: '700',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    subMessage: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.85)',
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '500',
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    buttonContainer: {
        width: '100%',
        gap: 16,
    },
    secondaryButton: {
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    secondaryButtonGradient: {
        paddingVertical: 18,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        borderRadius: 20,
    },
    primaryButton: {
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#ff9a9e',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
    },
    primaryButtonGradient: {
        paddingVertical: 20,
        alignItems: 'center',
        position: 'relative',
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    secondaryButtonText: {
        fontSize: 17,
        color: '#fff',
        fontWeight: '700',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    primaryButtonText: {
        fontSize: 18,
        color: '#fff',
        fontWeight: '800',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    buttonGlow: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20,
    },
    closeButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        overflow: 'hidden',
    },
    closeButtonGradient: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    closeButtonText: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: 'bold',
    },
});

export default BookingSuccessModal;