import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Dimensions,
    TouchableOpacity,
} from 'react-native';

const { width } = Dimensions.get('window');

interface SuccessNotificationProps {
    visible: boolean;
    message: string;
    title?: string;
    icon?: string;
    duration?: number;
    onDismiss?: () => void;
}

export const SuccessNotification: React.FC<SuccessNotificationProps> = ({
    visible,
    message,
    title = 'Berhasil',
    icon = '✓',
    duration = 3000,
    onDismiss,
}) => {
    const slideAnim = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (visible) {
            // Slide in
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }).start();

            // Auto dismiss
            const timer = setTimeout(() => {
                Animated.timing(slideAnim, {
                    toValue: -100,
                    duration: 500,
                    useNativeDriver: true,
                }).start(() => {
                    onDismiss?.();
                });
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [visible, slideAnim, duration, onDismiss]);

    if (!visible) return null;

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [{ translateY: slideAnim }],
                },
            ]}
        >
            <View style={styles.notification}>
                {/* Icon Circle */}
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>{icon}</Text>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>
                </View>

                {/* Close Button */}
                <TouchableOpacity
                    onPress={() => {
                        Animated.timing(slideAnim, {
                            toValue: -100,
                            duration: 300,
                            useNativeDriver: true,
                        }).start(() => {
                            onDismiss?.();
                        });
                    }}
                >
                    <Text style={styles.closeBtn}>✕</Text>
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    notification: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#10B981',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    icon: {
        fontSize: 20,
        color: '#fff',
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 2,
    },
    message: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
        lineHeight: 18,
    },
    closeBtn: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.7)',
        fontWeight: 'bold',
        marginLeft: 12,
    },
});
