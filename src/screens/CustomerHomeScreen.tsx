import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
    StatusBar,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { eventApi } from '../api/event';
import { API_CONFIG } from '../constants/config';
import type { Event } from '../types';
import ModernAppIcon from '../components/ModernAppIcon';
import ModernBottomNav from '../components/ModernBottomNav';

const { width } = Dimensions.get('window');

interface CustomerHomeScreenProps {
    navigation: any;
}

const CustomerHomeScreen: React.FC<CustomerHomeScreenProps> = ({ navigation }) => {
    const { user, forceLogout } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [connectionError, setConnectionError] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { id: 'all', name: 'Semua', iconImage: require('../../assets/images/all.png') },
        { id: 'music', name: 'Musik', iconImage: require('../../assets/images/musik.png') },
        { id: 'sports', name: 'Olahraga', iconImage: require('../../assets/images/olahraga.png') },
        { id: 'technology', name: 'Teknologi', iconImage: require('../../assets/images/teknologi.png') },
        { id: 'food', name: 'Kuliner', iconImage: require('../../assets/images/kuliner.png') },
        { id: 'art', name: 'Seni', iconImage: require('../../assets/images/seni.png') },
    ];

    const filterTabs = [
        { id: 'open', name: 'Tersedia', icon: '🎫', color: '#FF6B6B' },
    ];

    useEffect(() => {
        loadEvents();
    }, [searchQuery, selectedCategory]);

    const loadEvents = async (retryCount = 0) => {
        try {
            setLoading(true);
            setConnectionError(false);
            const filters: any = {
                status: 'open',
                per_page: 20,
            };

            if (searchQuery) {
                filters.search = searchQuery;
            }

            const response = await eventApi.getAll(filters);
            let eventsData = response.data || [];
            
            // Apply category filtering
            if (selectedCategory !== 'all') {
                const categoryKeywords = {
                    music: ['musik', 'konser', 'band', 'singer'],
                    sports: ['olahraga', 'sepak', 'basket', 'tennis', 'marathon', 'run', 'lari', 'maraton'],
                    technology: ['tech', 'teknologi', 'coding', 'developer'],
                    food: ['kuliner', 'food', 'makan', 'restoran'],
                    art: ['seni', 'art', 'pameran', 'galeri'],
                };

                const keywords = categoryKeywords[selectedCategory as keyof typeof categoryKeywords] || [];
                eventsData = eventsData.filter(event =>
                    keywords.some(keyword =>
                        event.nama_event.toLowerCase().includes(keyword) ||
                        event.deskripsi.toLowerCase().includes(keyword)
                    )
                );
            }
            
            setEvents(eventsData);
        } catch (error: any) {
            console.error('Error loading events:', error);
            setConnectionError(true);
            
            let errorMessage = 'Gagal memuat events';
            
            // Handle specific error types
            if (error?.response?.status === 502) {
                errorMessage = 'Server sedang bermasalah. Mencoba lagi...';
                // Retry up to 3 times for 502 errors
                if (retryCount < 3) {
                    setTimeout(() => {
                        loadEvents(retryCount + 1);
                    }, 2000 * (retryCount + 1)); // Exponential backoff
                    return;
                }
            } else if (error?.response?.status === 500) {
                errorMessage = 'Server error. Silakan coba lagi nanti.';
            } else if (error?.response?.status === 404) {
                errorMessage = 'Endpoint tidak ditemukan.';
            } else if (error?.response) {
                errorMessage = error.response.data?.message || `Error: ${error.response.status}`;
            } else if (error?.request) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            console.error('Full error:', errorMessage);
            
            // Show alert for critical errors
            if (retryCount >= 3 || error?.response?.status === 500) {
                Alert.alert(
                    'Koneksi Bermasalah',
                    errorMessage,
                    [
                        { text: 'Coba Lagi', onPress: () => loadEvents(0) },
                        { text: 'OK', style: 'cancel' }
                    ]
                );
            }
            
            setEvents([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadEvents();
    };

    const handleSearch = () => {
        loadEvents();
    };

    const formatDate = (dateString: string, timeStart?: string, timeEnd?: string) => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleDateString('id-ID', { month: 'short' });
        const year = date.getFullYear().toString().slice(-2);
        
        if (timeStart && timeEnd) {
            return `${day} ${month} '${year} • ${timeStart} - ${timeEnd} WIB`;
        }
        
        return `${day} ${month} '${year}`;
    };

    const formatPrice = (price: number) => {
        if (price === 0) return 'GRATIS';
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            {/* Simple Gray Background */}
            <View style={styles.headerBackgroundGray} />
            
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Modern Header with App Icon */}
            <View style={styles.modernHeaderTop}>
                <View style={styles.appBrandContainer}>
                    <ModernAppIcon size={44} />
                    <View style={styles.appBrandText}>
                        <Text style={styles.appName}>TiketKu</Text>
                        <Text style={styles.appTagline}>Premium Event Platform</Text>
                    </View>
                </View>
                
                <View style={styles.headerActions}>
                    {/* Debug Logout Button - Remove in production */}
                    {__DEV__ && (
                        <TouchableOpacity 
                            style={styles.modernHeaderButton}
                            onPress={async () => {
                                Alert.alert(
                                    'Debug: Force Logout',
                                    'This will clear all authentication data and show the login screen.',
                                    [
                                        { text: 'Cancel', style: 'cancel' },
                                        { 
                                            text: 'Logout', 
                                            onPress: async () => {
                                                await forceLogout();
                                                // Force navigation reset
                                                navigation.reset({
                                                    index: 0,
                                                    routes: [{ name: 'Login' }],
                                                });
                                            }
                                        }
                                    ]
                                );
                            }}
                        >
                            <LinearGradient
                                colors={['rgba(255, 100, 100, 1)', 'rgba(255, 150, 150, 1)']}
                                style={styles.headerButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Text style={styles.headerButtonIcon}>🚪</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                    
                    <TouchableOpacity 
                        style={styles.modernHeaderButton}
                        onPress={() => navigation.navigate('Payment', { pemesananId: 1 })}
                    >
                        <LinearGradient
                            colors={['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 1)']}
                            style={styles.headerButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.headerButtonIcon}>💳</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.modernHeaderButton}>
                        <LinearGradient
                            colors={['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 1)']}
                            style={styles.headerButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.headerButtonIcon}>💬</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.modernHeaderButton}>
                        <LinearGradient
                            colors={['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 1)']}
                            style={styles.headerButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.headerButtonIcon}>🔔</Text>
                        </LinearGradient>
                        <View style={styles.notificationBadge}>
                            <Text style={styles.notificationBadgeText}>3</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Date Display */}
            <View style={styles.dateContainer}>
                <Text style={styles.dateText}>
                    {new Date().toLocaleDateString('id-ID', { 
                        weekday: 'long',
                        day: '2-digit', 
                        month: 'long',
                        year: 'numeric'
                    })}
                </Text>
            </View>

            {/* Modern Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.modernSearchBar}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
                        style={styles.searchBarGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.searchIconContainer}>
                            <Text style={styles.searchIcon}>🔍</Text>
                        </View>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Temukan event impian Anda..."
                            placeholderTextColor="#777"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            onSubmitEditing={handleSearch}
                        />
                        <TouchableOpacity style={styles.searchFilterButton}>
                            <Text style={styles.searchFilterIcon}>⚙️</Text>
                        </TouchableOpacity>
                    </LinearGradient>
                </View>
            </View>
        </View>
    );

    const modernBanners = [
        {
            id: 1,
            title: 'Terbesar',
            subtitle: 'Konser Spektakuler 2025',
            image: require('../../assets/images/1.jpeg'),
            gradient: ['#FF6B6B', '#FF8E8E'],
            icon: ''
        },
        {
            id: 2,
            title: 'Tech Conference',
            subtitle: 'Innovation Summit',
            image: require('../../assets/images/2.jpeg'),
            gradient: ['#4ECDC4', '#44A08D'],
            icon: ''
        },
        {
            id: 3,
            title: 'Art Exhibition',
            subtitle: 'Modern Art Gallery',
            image: require('../../assets/images/3.jpeg'),
            gradient: ['#667eea', '#764ba2'],
            icon: ''
        }
    ];

    const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

    const renderBanner = () => (
        <View style={styles.bannerContainer}>
            <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                style={styles.bannerScroll}
                onMomentumScrollEnd={(event) => {
                    const index = Math.round(event.nativeEvent.contentOffset.x / (width - 40));
                    setCurrentBannerIndex(index);
                }}
            >
                {modernBanners.map((banner, index) => (
                    <TouchableOpacity
                        key={banner.id}
                        style={styles.bannerItem}
                        onPress={() => {
                            if (events.length > index) {
                                navigation.navigate('EventDetail', { eventId: events[index].id });
                            }
                        }}
                    >
                        <View style={styles.modernBannerCard}>
                            <Image
                                source={banner.image}
                                style={styles.bannerImage}
                                resizeMode="cover"
                            />
                            <LinearGradient
                                colors={[...banner.gradient, 'transparent']}
                                style={styles.bannerOverlay}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            />
                            <View style={styles.bannerContent}>
                                <View style={styles.bannerIconContainer}>
                                    <Text style={styles.bannerIcon}>{banner.icon}</Text>
                                </View>
                                <Text style={styles.bannerTitle}>{banner.title}</Text>
                                <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
                                <View style={styles.bannerButton}>
                                    <Text style={styles.bannerButtonText}>Jelajahi</Text>
                                </View>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <View style={styles.bannerDots}>
                {modernBanners.map((_, index) => (
                    <View 
                        key={index} 
                        style={[
                            styles.dot, 
                            index === currentBannerIndex && styles.activeDot
                        ]} 
                    />
                ))}
            </View>
        </View>
    );

    const renderCategoryTabs = () => (
        <View style={styles.categoryContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
            >
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category.id}
                        style={[
                            styles.categoryTab,
                            selectedCategory === category.id && styles.categoryTabActive
                        ]}
                        onPress={() => setSelectedCategory(category.id)}
                    >
                        <Image 
                            source={category.iconImage} 
                            style={styles.categoryIcon}
                            resizeMode="contain"
                        />
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === category.id && styles.categoryTextActive
                        ]}>
                            {category.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );



    const renderEventCard = ({ item }: { item: Event }) => {
        return (
            <TouchableOpacity
                style={styles.eventCard}
                onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
            >
                <View style={styles.eventImageContainer}>
                    {item.foto_banner ? (
                        <Image
                            source={{ uri: `${API_CONFIG.BASE_URL.replace('/api', '')}/storage/${item.foto_banner}` }}
                            style={styles.eventImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.eventImage}
                        >
                            <Text style={styles.eventImagePlaceholder}>🎫</Text>
                        </LinearGradient>
                    )}
                    
                    <View style={[styles.statusBadge, 
                        item.status === 'open' ? styles.statusOpen : 
                        item.status === 'closed' ? styles.statusClosed : styles.statusCancelled
                    ]}>
                        <Text style={styles.statusText}>
                            {item.status === 'open' ? 'Tersedia' : 
                             item.status === 'closed' ? 'Tutup' : 'Dibatalkan'}
                        </Text>
                    </View>
                </View>

                <View style={styles.eventContent}>
                    <Text style={styles.eventTitle} numberOfLines={2}>
                        {item.nama_event}
                    </Text>

                    <View style={styles.eventDetails}>
                        <View style={styles.eventDetailRow}>
                            <Text style={styles.eventDetailIcon}>👥</Text>
                            <Text style={styles.eventDetailText}>
                                Kapasitas: {item.kapasitas} orang
                            </Text>
                        </View>

                        <View style={styles.eventDetailRow}>
                            <Text style={styles.eventDetailIcon}>📍</Text>
                            <Text style={styles.eventDetailText} numberOfLines={1}>
                                {item.lokasi}
                            </Text>
                        </View>

                        <View style={styles.eventDetailRow}>
                            <Text style={styles.eventDetailIcon}>📅</Text>
                            <Text style={styles.eventDetailText}>
                                {formatDate(item.tanggal_event, item.waktu_mulai, item.waktu_selesai)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.eventFooter}>
                        <Text style={styles.eventPrice}>{formatPrice(item.harga_tiket)}</Text>
                        <TouchableOpacity style={styles.bookButton}>
                            <Text style={styles.bookButtonText}>Tersedia</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <LinearGradient
            colors={[
                '#F8FAFF',
                '#F0F4FF', 
                '#E8F2FF',
                '#F8FAFF'
            ]}
            style={styles.container}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            {renderHeader()}

            <ScrollView
                style={styles.content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {renderBanner()}

                {renderCategoryTabs()}

                {/* Modern Event Section Header */}
                <View style={styles.modernSectionContainer}>
                    <LinearGradient
                        colors={['#667eea', '#764ba2']}
                        style={styles.modernSectionHeader}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <View style={styles.modernSectionIconContainer}>
                            <Image 
                                source={require('../../assets/images/eventtersedia.png')} 
                                style={styles.modernSectionIconImage}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={styles.modernSectionTextContainer}>
                            <Text style={styles.modernSectionTitle}>Event Tersedia</Text>
                            <Text style={styles.modernSectionSubtitle}>Temukan event menarik untuk Anda</Text>
                        </View>
                        <View style={styles.modernSectionBadge}>
                            <Text style={styles.modernSectionBadgeText}>{events.length}</Text>
                        </View>
                    </LinearGradient>
                </View>

                {/* Modern Filter Section */}
                <View style={styles.modernFilterContainer}>
                    <LinearGradient
                        colors={['#FF6B6B', '#FF8E8E']}
                        style={styles.modernFilterHeader}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <View style={styles.modernFilterIconContainer}>
                            <Image 
                                source={require('../../assets/images/kategori.png')} 
                                style={styles.modernFilterIconImage}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={styles.modernFilterTextContainer}>
                            <Text style={styles.modernFilterTitle}>Kategori Event</Text>
                            <Text style={styles.modernFilterSubtitle}>Filter berdasarkan kategori</Text>
                        </View>
                    </LinearGradient>
                    
                    <View style={styles.modernFilterContent}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.modernFilterScroll}
                        >
                            {filterTabs.map((tab) => (
                                <TouchableOpacity
                                    key={tab.id}
                                    style={styles.modernFilterChip}
                                    onPress={() => {
                                        const filters: any = {
                                            status: tab.id,
                                            per_page: 20,
                                        };
                                        if (searchQuery) {
                                            filters.search = searchQuery;
                                        }
                                        setLoading(true);
                                        eventApi.getAll(filters).then(response => {
                                            setEvents(response.data || []);
                                            setLoading(false);
                                        }).catch(error => {
                                            console.error('Filter error:', error);
                                            setLoading(false);
                                        });
                                    }}
                                >
                                    <LinearGradient
                                        colors={[tab.color, `${tab.color}DD`]}
                                        style={styles.modernFilterChipGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                    >
                                        <View style={styles.modernFilterChipIconContainer}>
                                            <Image 
                                                source={require('../../assets/images/tersedia.png')} 
                                                style={styles.modernFilterChipIconImage}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <Text style={styles.modernFilterChipText}>{tab.name}</Text>
                                        <View style={styles.modernFilterChipArrow}>
                                            <Text style={styles.modernFilterChipArrowText}>→</Text>
                                        </View>
                                    </LinearGradient>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#E91E63" />
                    </View>
                ) : (
                    <View style={styles.eventsGrid}>
                        {events.map((event) => (
                            <View key={event.id} style={styles.eventCardWrapper}>
                                {renderEventCard({ item: event })}
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Bottom Navigation */}
            <ModernBottomNav
                activeItemId="home"
                items={[
                    { id: 'home', iconImage: require('../../assets/images/beranda.png'), label: 'Beranda' },
                    { id: 'explore', iconImage: require('../../assets/images/jelajah.png'), label: 'Jelajah', badge: 2 },
                    { id: 'orders', iconImage: require('../../assets/images/pesanan.png'), label: 'Pesanan' },
                    { id: 'profile', iconImage: require('../../assets/images/profil.png'), label: 'Profil' },
                ]}
                onItemPress={(itemId) => {
                    switch (itemId) {
                        case 'explore':
                            navigation.navigate('Explore');
                            break;
                        case 'orders':
                            navigation.navigate('MyOrders');
                            break;
                        case 'profile':
                            navigation.navigate('Profile');
                            break;
                        default:
                            break;
                    }
                }}
            />
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFF',
    },
    headerContainer: {
        position: 'relative',
        paddingTop: 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
        height: 280,
        overflow: 'hidden',
    },
    headerBackgroundGray: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#F8FAFF', // Sama dengan background utama
    },
    modernHeaderTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        position: 'relative',
        zIndex: 3,
        paddingTop: 10,
    },
    appBrandContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    appBrandText: {
        justifyContent: 'center',
        marginLeft: 12,
    },
    appName: {
        color: '#1F2937', // Gelap untuk background putih
        fontSize: 26,
        fontWeight: 'bold',
        textShadowColor: 'rgba(255,255,255,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
        letterSpacing: 0.8,
    },
    appTagline: {
        color: '#6B7280', // Abu-abu untuk background putih
        fontSize: 12,
        fontWeight: '600',
        textShadowColor: 'rgba(255,255,255,0.2)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
        letterSpacing: 0.3,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modernHeaderButton: {
        position: 'relative',
    },
    headerButtonGradient: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    headerButtonIcon: {
        fontSize: 20,
    },
    notificationBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: '#FF6B6B',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    notificationBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    dateContainer: {
        marginBottom: 20,
        position: 'relative',
        zIndex: 3,
        alignItems: 'center',
    },
    dateText: {
        color: '#374151', // Gelap untuk background putih
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
        textShadowColor: 'rgba(255,255,255,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
        letterSpacing: 0.5,
    },
    searchContainer: {
        marginTop: 5,
        position: 'relative',
        zIndex: 3,
    },
    modernSearchBar: {
        borderRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
    },
    searchBarGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 30,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    searchIconContainer: {
        marginRight: 12,
    },
    searchIcon: {
        fontSize: 20,
        opacity: 0.7,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
    },
    searchFilterButton: {
        marginLeft: 12,
        padding: 4,
    },
    searchFilterIcon: {
        fontSize: 18,
        opacity: 0.6,
    },
    content: {
        flex: 1,
    },
    bannerContainer: {
        marginTop: 15,
        marginBottom: 20,
    },
    bannerScroll: {
        paddingHorizontal: 20,
    },
    bannerItem: {
        width: width - 40,
        marginRight: 16,
    },
    modernBannerCard: {
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 12,
        position: 'relative',
    },
    bannerImage: {
        width: '100%',
        height: 180,
    },
    bannerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.8,
    },
    bannerContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
    },
    bannerIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    bannerIcon: {
        fontSize: 24,
    },
    bannerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 4,
    },
    bannerSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 16,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    bannerButton: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    bannerButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    bannerDots: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 16,
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(102, 126, 234, 0.3)',
    },
    activeDot: {
        backgroundColor: '#667eea',
        width: 24,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 4,
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2C3E50',
    },
    filterContainer: {
        marginBottom: 24,
    },
    sectionHeaderWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#667eea',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionIcon: {
        fontSize: 16,
        color: '#fff',
    },
    filterTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2C3E50',
    },
    filterScroll: {
        paddingHorizontal: 20,
        gap: 12,
    },
    modernFilterTab: {
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
    filterTabGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 24,
        gap: 8,
    },
    filterIcon: {
        fontSize: 18,
    },
    modernFilterText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
    },
    eventsGrid: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    eventCardWrapper: {
        marginBottom: 20,
    },
    eventCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
    },
    eventImageContainer: {
        position: 'relative',
    },
    eventImage: {
        width: '100%',
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    eventImagePlaceholder: {
        fontSize: 60,
        color: '#fff',
    },
    statusBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    statusOpen: {
        backgroundColor: '#4CAF50',
    },
    statusClosed: {
        backgroundColor: '#FF9800',
    },
    statusCancelled: {
        backgroundColor: '#F44336',
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    eventContent: {
        padding: 20,
    },
    eventTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 16,
        lineHeight: 26,
    },
    eventDetails: {
        marginBottom: 20,
    },
    eventDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    eventDetailIcon: {
        fontSize: 16,
        marginRight: 12,
        width: 24,
    },
    eventDetailText: {
        fontSize: 15,
        color: '#5D6D7E',
        flex: 1,
        lineHeight: 22,
        fontWeight: '500',
    },
    eventFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F8F9FA',
        paddingTop: 16,
    },
    eventPrice: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#667eea',
    },
    bookButton: {
        backgroundColor: '#667eea',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 24,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    categoryContainer: {
        marginBottom: 20,
        paddingVertical: 8,
    },
    categoryScroll: {
        paddingHorizontal: 20,
        gap: 12,
    },
    categoryTab: {
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#F8F9FA',
        borderWidth: 1,
        borderColor: '#E9ECEF',
        minWidth: 80,
    },
    categoryTabActive: {
        backgroundColor: '#667eea',
        borderColor: '#667eea',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    categoryIcon: {
        width: 24,
        height: 24,
        marginBottom: 4,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6C757D',
    },
    categoryTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    
    // Modern Section Styles
    modernSectionContainer: {
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    modernSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    modernSectionIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    modernSectionIcon: {
        fontSize: 24,
        color: '#fff',
    },
    modernSectionIconImage: {
        width: 24,
        height: 24,
        tintColor: '#fff',
    },
    modernSectionTextContainer: {
        flex: 1,
    },
    modernSectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 2,
    },
    modernSectionSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '500',
    },
    modernSectionBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    modernSectionBadgeText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    
    // Modern Filter Styles
    modernFilterContainer: {
        marginHorizontal: 20,
        marginBottom: 24,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    modernFilterHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    modernFilterIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    modernFilterIcon: {
        fontSize: 20,
        color: '#fff',
    },
    modernFilterIconImage: {
        width: 20,
        height: 20,
        tintColor: '#fff',
    },
    modernFilterTextContainer: {
        flex: 1,
    },
    modernFilterTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 2,
    },
    modernFilterSubtitle: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '500',
    },
    modernFilterContent: {
        paddingBottom: 16,
    },
    modernFilterScroll: {
        paddingHorizontal: 20,
        gap: 12,
    },
    modernFilterChip: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    modernFilterChipGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        minWidth: 120,
    },
    modernFilterChipIconContainer: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    modernFilterChipIcon: {
        fontSize: 14,
        color: '#fff',
    },
    modernFilterChipIconImage: {
        width: 14,
        height: 14,
        tintColor: '#fff',
    },
    modernFilterChipText: {
        flex: 1,
        fontSize: 13,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    modernFilterChipArrow: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modernFilterChipArrowText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: 'bold',
    },
});

export default CustomerHomeScreen;