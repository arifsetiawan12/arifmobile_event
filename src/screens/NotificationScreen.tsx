import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Animated,
    Dimensions,
    StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { notificationService, NotificationData } from '../services/NotificationService';

const { width, height } = Dimensions.get('window');

interface NotificationScreenProps {
    navigation: any;
}

const NotificationScreen: React.FC<NotificationScreenProps> = ({ navigation }) => {
    const [notifications, setNotifications] = useState<NotificationData[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [scrollY] = useState(new Animated.Value(0));

    const filters = [
        { id: 'all', name: 'Semua', icon: '📱' },
        { id: 'payment_approved', name: 'Pembayaran', icon: '💳' },
        { id: 'ticket_generated', name: 'Tiket', icon: '🎫' },
        { id: 'event_reminder', name: 'Pengingat', icon: '⏰' },
    ];

    useEffect(() => {
        loadNotifications();
        
        // Listen for new notifications
        const handleNotificationUpdate = (updatedNotifications: NotificationData[]) => {
            setNotifications(updatedNotifications);
        };

        notificationService.addListener(handleNotificationUpdate);

        return () => {
            notificationService.removeListener(handleNotificationUpdate);
        };
    }, []);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            const allNotifications = notificationService.getNotifications();
            setNotifications(allNotifications);
        } catch (error) {
            console.error('Error loading notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadNotifications();
    };

    const handleNotificationPress = async (notification: NotificationData) => {
        // Mark as read
        await notificationService.markAsRead(notification.id);
        
        // Navigate based on notification type
        switch (notification.type) {
            case 'payment_approved':
            case 'payment_rejected':
                navigation.navigate('MyOrders');
                break;
            case 'ticket_generated':
                navigation.navigate('MyTickets');
                break;
            case 'event_reminder':
                navigation.navigate('CustomerHome');
                break;
            default:
                break;
        }
    };

    const markAllAsRead = async () => {
        await notificationService.markAllAsRead();
    };

    const clearAllNotifications = async () => {
        await notificationService.clearAll();
    };

    const getFilteredNotifications = () => {
        if (selectedFilter === 'all') return notifications;
        return notifications.filter(notification => notification.type === selectedFilter);
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            const diffInMinutes = Math.floor(diffInHours * 60);
            return `${diffInMinutes}m`;
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)}h`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays}d`;
        }
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'payment_approved':
                return '✅';
            case 'payment_rejected':
                return '❌';
            case 'ticket_generated':
                return '🎫';
            case 'event_reminder':
                return '⏰';
            default:
                return '🔔';
        }
    };

    const getNotificationGradient = (type: string) => {
        switch (type) {
            case 'payment_approved':
                return ['#00C851', '#007E33'];
            case 'payment_rejected':
                return ['#ff4444', '#CC0000'];
            case 'ticket_generated':
                return ['#33b5e5', '#0099CC'];
            case 'event_reminder':
                return ['#ffbb33', '#FF8800'];
            default:
                return ['#9E9E9E', '#616161'];
        }
    };

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.9],
        extrapolate: 'clamp',
    });

    const renderFilterItem = ({ item }: { item: typeof filters[0] }) => {
        const isActive = selectedFilter === item.id;
        const count = item.id === 'all' 
            ? notifications.length 
            : notifications.filter(n => n.type === item.id).length;

        return (
            <TouchableOpacity
                style={[styles.filterItem, isActive && styles.filterItemActive]}
                onPress={() => setSelectedFilter(item.id)}
            >
                <LinearGradient
                    colors={isActive ? ['#667eea', '#764ba2'] : ['#f8f9fa', '#f8f9fa']}
                    style={styles.filterGradient}
                >
                    <Text style={styles.filterIcon}>{item.icon}</Text>
                    <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                        {item.name}
                    </Text>
                    {count > 0 && (
                        <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
                            <Text style={[styles.filterBadgeText, isActive && styles.filterBadgeTextActive]}>
                                {count > 99 ? '99+' : count}
                            </Text>
                        </View>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    const renderNotificationCard = ({ item, index }: { item: NotificationData; index: number }) => {
        const animatedValue = new Animated.Value(0);
        
        React.useEffect(() => {
            Animated.timing(animatedValue, {
                toValue: 1,
                duration: 300,
                delay: index * 100,
                useNativeDriver: true,
            }).start();
        }, []);

        const translateY = animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [50, 0],
        });

        const opacity = animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
        });

        return (
            <Animated.View style={[{ transform: [{ translateY }], opacity }]}>
                <TouchableOpacity
                    style={[
                        styles.notificationCard,
                        !item.read && styles.unreadCard,
                    ]}
                    onPress={() => handleNotificationPress(item)}
                    activeOpacity={0.8}
                >
                    <View style={styles.cardContent}>
                        {/* Icon Section */}
                        <View style={styles.iconSection}>
                            <LinearGradient
                                colors={getNotificationGradient(item.type)}
                                style={styles.iconContainer}
                            >
                                <Text style={styles.notificationIcon}>
                                    {getNotificationIcon(item.type)}
                                </Text>
                            </LinearGradient>
                            {!item.read && <View style={styles.unreadDot} />}
                        </View>

                        {/* Content Section */}
                        <View style={styles.contentSection}>
                            <View style={styles.titleRow}>
                                <Text style={[
                                    styles.notificationTitle,
                                    !item.read && styles.unreadTitle,
                                ]}>
                                    {item.title}
                                </Text>
                                <Text style={styles.timeText}>
                                    {formatDate(item.timestamp)}
                                </Text>
                            </View>
                            
                            <Text style={styles.notificationMessage} numberOfLines={2}>
                                {item.message}
                            </Text>

                            {/* Action Indicator */}
                            <View style={styles.actionIndicator}>
                                <Text style={styles.actionText}>Ketuk untuk melihat</Text>
                                <Text style={styles.actionArrow}>→</Text>
                            </View>
                        </View>
                    </View>

                    {/* Swipe Indicator */}
                    <View style={styles.swipeIndicator}>
                        <View style={styles.swipeLine} />
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const filteredNotifications = getFilteredNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Animated Header */}
            <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.headerGradient}
                >
                    <View style={styles.headerContent}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Text style={styles.backIcon}>←</Text>
                        </TouchableOpacity>
                        
                        <View style={styles.headerTitleSection}>
                            <Text style={styles.headerTitle}>Notifikasi</Text>
                            {unreadCount > 0 && (
                                <View style={styles.headerBadge}>
                                    <Text style={styles.headerBadgeText}>
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </Text>
                                </View>
                            )}
                        </View>
                        
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={markAllAsRead}
                        >
                            <Text style={styles.actionIcon}>✓</Text>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Filters */}
            <View style={styles.filtersSection}>
                <FlatList
                    data={filters}
                    renderItem={renderFilterItem}
                    keyExtractor={(item) => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtersList}
                />
            </View>

            {/* Stats Bar */}
            <View style={styles.statsBar}>
                <View style={styles.statsItem}>
                    <Text style={styles.statsNumber}>{filteredNotifications.length}</Text>
                    <Text style={styles.statsLabel}>
                        {selectedFilter === 'all' ? 'Total' : filters.find(f => f.id === selectedFilter)?.name}
                    </Text>
                </View>
                
                {notifications.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton}
                        onPress={clearAllNotifications}
                    >
                        <LinearGradient
                            colors={['#ff4444', '#CC0000']}
                            style={styles.clearButtonGradient}
                        >
                            <Text style={styles.clearButtonText}>🗑️ Hapus Semua</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <LinearGradient
                        colors={['#667eea', '#764ba2']}
                        style={styles.loadingGradient}
                    >
                        <ActivityIndicator size="large" color="#fff" />
                        <Text style={styles.loadingText}>Memuat notifikasi...</Text>
                    </LinearGradient>
                </View>
            ) : filteredNotifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <LinearGradient
                        colors={['#f8f9fa', '#e9ecef']}
                        style={styles.emptyGradient}
                    >
                        <Text style={styles.emptyIcon}>🔔</Text>
                        <Text style={styles.emptyTitle}>
                            {selectedFilter === 'all' ? 'Belum Ada Notifikasi' : 'Tidak Ada Notifikasi'}
                        </Text>
                        <Text style={styles.emptyText}>
                            {selectedFilter === 'all' 
                                ? 'Notifikasi akan muncul di sini ketika ada update terkait pesanan Anda'
                                : `Belum ada notifikasi untuk kategori ${filters.find(f => f.id === selectedFilter)?.name}`
                            }
                        </Text>
                        
                        {selectedFilter !== 'all' && (
                            <TouchableOpacity
                                style={styles.showAllButton}
                                onPress={() => setSelectedFilter('all')}
                            >
                                <Text style={styles.showAllText}>Lihat Semua Notifikasi</Text>
                            </TouchableOpacity>
                        )}
                    </LinearGradient>
                </View>
            ) : (
                <Animated.FlatList
                    data={filteredNotifications}
                    renderItem={renderNotificationCard}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.notificationsList}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            colors={['#667eea']}
                            tintColor="#667eea"
                        />
                    }
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                        { useNativeDriver: false }
                    )}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
    },
    headerGradient: {
        paddingTop: StatusBar.currentHeight || 40,
        paddingBottom: 20,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        fontSize: 20,
        color: '#fff',
        fontWeight: 'bold',
    },
    headerTitleSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerBadge: {
        backgroundColor: '#ff4444',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 8,
        minWidth: 24,
        alignItems: 'center',
    },
    headerBadgeText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: 'bold',
    },
    actionButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionIcon: {
        fontSize: 18,
        color: '#fff',
        fontWeight: 'bold',
    },
    filtersSection: {
        backgroundColor: '#fff',
        paddingVertical: 16,
        marginTop: (StatusBar.currentHeight || 40) + 84,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    filtersList: {
        paddingHorizontal: 20,
    },
    filterItem: {
        marginRight: 12,
        borderRadius: 20,
        overflow: 'hidden',
    },
    filterItemActive: {
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    filterGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    filterIcon: {
        fontSize: 16,
    },
    filterText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '600',
    },
    filterTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    filterBadge: {
        backgroundColor: '#e9ecef',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 20,
        alignItems: 'center',
    },
    filterBadgeActive: {
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    filterBadgeText: {
        fontSize: 11,
        color: '#666',
        fontWeight: 'bold',
    },
    filterBadgeTextActive: {
        color: '#fff',
    },
    statsBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    statsItem: {
        alignItems: 'center',
    },
    statsNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#667eea',
    },
    statsLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
    },
    clearButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    clearButtonGradient: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    clearButtonText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: 'bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        margin: 20,
        borderRadius: 20,
        overflow: 'hidden',
    },
    loadingGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#fff',
        fontSize: 16,
        marginTop: 16,
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        margin: 20,
        borderRadius: 20,
        overflow: 'hidden',
    },
    emptyGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 80,
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 24,
    },
    showAllButton: {
        backgroundColor: '#667eea',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 20,
    },
    showAllText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    notificationsList: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    notificationCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
        overflow: 'hidden',
    },
    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: '#667eea',
        shadowColor: '#667eea',
        shadowOpacity: 0.2,
    },
    cardContent: {
        flexDirection: 'row',
        padding: 20,
    },
    iconSection: {
        marginRight: 16,
        alignItems: 'center',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notificationIcon: {
        fontSize: 20,
    },
    unreadDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#ff4444',
        position: 'absolute',
        top: -2,
        right: -2,
        borderWidth: 2,
        borderColor: '#fff',
    },
    contentSection: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    notificationTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        flex: 1,
        marginRight: 12,
    },
    unreadTitle: {
        fontWeight: 'bold',
        color: '#000',
    },
    timeText: {
        fontSize: 12,
        color: '#999',
        fontWeight: '500',
    },
    notificationMessage: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        marginBottom: 12,
    },
    actionIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    actionText: {
        fontSize: 12,
        color: '#667eea',
        fontWeight: '600',
    },
    actionArrow: {
        fontSize: 14,
        color: '#667eea',
        fontWeight: 'bold',
    },
    swipeIndicator: {
        alignItems: 'center',
        paddingBottom: 8,
    },
    swipeLine: {
        width: 40,
        height: 4,
        backgroundColor: '#e9ecef',
        borderRadius: 2,
    },
});

export default NotificationScreen;