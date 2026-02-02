import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface ModernAppIconProps {
    size?: number;
    showText?: boolean;
    style?: any;
}

const ModernAppIcon: React.FC<ModernAppIconProps> = ({ 
    size = 48, 
    showText = false, 
    style 
}) => {
    return (
        <View style={[styles.container, style]}>
            <LinearGradient
                colors={['#8B5CF6', '#A855F7', '#EC4899']} // Purple to pink gradient like splash screen
                style={[styles.iconContainer, { width: size, height: size, borderRadius: size / 2 }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.innerIcon}>
                    <Image 
                        source={require('../../assets/images/logo.png')}
                        style={[styles.logoImage, { width: size * 0.6, height: size * 0.6 }]}
                        resizeMode="contain"
                    />
                </View>
            </LinearGradient>
            {showText && (
                <View style={styles.textContainer}>
                    <Text style={styles.appName}>TiketKu</Text>
                    <Text style={styles.appTagline}>Event Platform</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    innerIcon: {
        width: '80%',
        height: '80%',
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoImage: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 8,
        padding: 4,
    },
    iconText: {
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    textContainer: {
        marginTop: 8,
        alignItems: 'center',
    },
    appName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2C3E50',
    },
    appTagline: {
        fontSize: 12,
        color: '#7F8C8D',
        fontWeight: '500',
    },
});

export default ModernAppIcon;