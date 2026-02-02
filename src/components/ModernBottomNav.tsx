import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ImageSourcePropType,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface NavItem {
    id: string;
    icon?: string;
    iconImage?: ImageSourcePropType;
    label: string;
    badge?: number;
    isActive?: boolean;
}

interface ModernBottomNavProps {
    items: NavItem[];
    onItemPress: (itemId: string) => void;
    activeItemId: string;
}

const ModernBottomNav: React.FC<ModernBottomNavProps> = ({
    items,
    onItemPress,
    activeItemId,
}) => {
    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,1)']}
                style={styles.navContainer}
            >
                {items.map((item) => {
                    const isActive = item.id === activeItemId;
                    return (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.navItem}
                            onPress={() => onItemPress(item.id)}
                            activeOpacity={0.7}
                        >
                            {isActive && (
                                <LinearGradient
                                    colors={['#667eea', '#764ba2']}
                                    style={styles.activeBackground}
                                />
                            )}
                            
                            <View style={styles.iconContainer}>
                                {item.iconImage ? (
                                    <Image
                                        source={item.iconImage}
                                        style={[
                                            styles.iconImage,
                                            isActive && styles.activeIconImage,
                                        ]}
                                        resizeMode="contain"
                                    />
                                ) : (
                                    <Text
                                        style={[
                                            styles.icon,
                                            isActive && styles.activeIcon,
                                        ]}
                                    >
                                        {item.icon}
                                    </Text>
                                )}
                                {item.badge && item.badge > 0 && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>
                                            {item.badge > 99 ? '99+' : item.badge}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            
                            <Text
                                style={[
                                    styles.label,
                                    isActive && styles.activeLabel,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 16,
    },
    navContainer: {
        flexDirection: 'row',
        paddingVertical: 16,
        paddingBottom: 20,
        paddingHorizontal: 8,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 4,
        position: 'relative',
        borderRadius: 16,
    },
    activeBackground: {
        position: 'absolute',
        top: 0,
        left: 8,
        right: 8,
        bottom: 0,
        borderRadius: 16,
        opacity: 0.1,
    },
    iconContainer: {
        position: 'relative',
        marginBottom: 4,
    },
    icon: {
        fontSize: 24,
        opacity: 0.6,
    },
    activeIcon: {
        opacity: 1,
        transform: [{ scale: 1.1 }],
    },
    iconImage: {
        width: 24,
        height: 24,
        opacity: 0.6,
        tintColor: '#7F8C8D',
    },
    activeIconImage: {
        opacity: 1,
        transform: [{ scale: 1.1 }],
        tintColor: '#667eea',
    },
    badge: {
        position: 'absolute',
        top: -6,
        right: -10,
        backgroundColor: '#FF6B6B',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        shadowColor: '#FF6B6B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    label: {
        fontSize: 11,
        color: '#7F8C8D',
        fontWeight: '500',
        textAlign: 'center',
    },
    activeLabel: {
        color: '#667eea',
        fontWeight: 'bold',
    },
});

export default ModernBottomNav;