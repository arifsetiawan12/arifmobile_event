import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    RefreshControl,
    Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { eventApi } from '../api/event';
import { API_CONFIG } from '../constants/config';
import type { Event } from '../types';

interface ExploreScreenProps {
    navigation: any;
}

const ExploreScreen: React.FC<ExploreScreenProps> = ({ navigation }) => {
    const [events, setEvents] = useState<Event[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { id: 'all', name: 'Semua', iconImage: require('../../assets/images/all.png') },
        { id: 'music', name: 'Musik', iconImage: require('../../assets/images/musik.png') },
        { id: 'sports', name: 'Olahraga', iconImage: require('../../assets/images/olahraga.png') },
        { id: 'technology', name: 'Teknologi', iconImage: require('../../assets/images/teknologi.png') },
        { id: 'food', name: 'Kuliner', iconImage: require('../../assets/images/kuliner.png') },
        { id: 'art', name: 'Seni', iconImage: require('../../assets/images/seni.png') },
    ];

    useEffect(() => {
        loadEvents();
    }, []);

    useEffect(() => {
        filterEvents();
    }, [events, searchQuery, selectedCategory]);

    const loadEvents = async () => {
        try {
            setLoading(true);
            const response = await eventApi.getAll();
            setEvents(response.data || []);
        } catch (error) {
            console.error('Error loading events:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadEvents();
    };

    const filterEvents = () => {
        let filtered = events;

        // Filter by search query
        if (searchQuery.trim()) {
            filtered = filtered.filter(event =>
                event.nama_event.toLowerCase().includes(searchQuery.toLowerCase()) ||
                event.lokasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
                event.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter by category (simplified - in real app you'd have category field)
        if (selectedCategory !== 'all') {
            // For demo purposes, filter by event name containing category keywords
            const categoryKeywords = {
                music: ['musik', 'konser', 'band', 'singer'],
                sports: ['olahraga', 'sepak', 'basket', 'tennis', 'marathon', 'run', 'lari', 'maraton'],
                technology: ['tech', 'teknologi', 'coding', 'developer'],
                food: ['kuliner', 'food', 'makan', 'restoran'],
                art: ['seni', 'art', 'pameran', 'galeri'],
            };

            const keywords = categoryKeywords[selectedCategory as keyof typeof categoryKeywords] || [];
            filtered = filtered.filter(event =>
                keywords.some(keyword =>
                    event.nama_event.toLowerCase().includes(keyword) ||
                    event.deskripsi.toLowerCase().includes(keyword)
                )
            );
        }

        setFilteredEvents(filtered);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatPrice = (price: number) => {
        if (price === 0) return 'GRATIS';
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    const renderEventCard = ({ item }: { item: Event }) => (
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
                        style={styles.eventImagePlaceholder}
                    >
                        <Text style={styles.placeholderIcon}>🎪</Text>
                    </LinearGradient>
                )}
                
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>
                        {item.status === 'open' ? 'Tersedia' : 'Tutup'}
                    </Text>
                </View>
            </View>

            <View style={styles.eventContent}>
                <Text style={styles.eventTitle} numberOfLines={2}>
                    {item.nama_event}
                </Text>
                
                <View style={styles.eventMeta}>
                    <Text style={styles.eventDate}>📅 {formatDate(item.tanggal_event)}</Text>
                    <Text style={styles.eventLocation}>📍 {item.lokasi}</Text>
                    <Text style={styles.eventCapacity}>👥 {item.kapasitas} orang</Text>
                </View>

                <View style={styles.eventFooter}>
                    <Text style={styles.eventPrice}>{formatPrice(item.harga_tiket)}</Text>
                    <TouchableOpacity style={styles.bookButton}>
                        <Text style={styles.bookButtonText}>Lihat Detail</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderCategoryItem = ({ item }: { item: typeof categories[0] }) => (
        <TouchableOpacity
            style={[
                styles.categoryItem,
                selectedCategory === item.id && styles.categoryItemActive,
            ]}
            onPress={() => setSelectedCategory(item.id)}
        >
            <Image 
                source={item.iconImage} 
                style={styles.categoryIcon}
                resizeMode="contain"
            />
            <Text style={[
                styles.categoryText,
                selectedCategory === item.id && styles.categoryTextActive,
            ]}>
                {item.name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Jelajahi Event</Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Text style={styles.searchIcon}>🔍</Text>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Cari event, lokasi, atau kategori..."
                            placeholderTextColor="#999"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity
                                style={styles.clearButton}
                                onPress={() => setSearchQuery('')}
                            >
                                <Text style={styles.clearIcon}>✕</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </LinearGradient>

            {/* Categories */}
            <View style={styles.categoriesSection}>
                <FlatList
                    data={categories}
                    renderItem={renderCategoryItem}
                    keyExtractor={(item) => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesList}
                />
            </View>

            {/* Results Header */}
            <View style={styles.resultsHeader}>
                <Text style={styles.resultsText}>
                    {filteredEvents.length} event ditemukan
                </Text>
                {searchQuery.length > 0 && (
                    <Text style={styles.searchResultText}>
                        untuk "{searchQuery}"
                    </Text>
                )}
            </View>

            {/* Events List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#667eea" />
                    <Text style={styles.loadingText}>Memuat event...</Text>
                </View>
            ) : filteredEvents.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🔍</Text>
                    <Text style={styles.emptyTitle}>Tidak Ada Event</Text>
                    <Text style={styles.emptyText}>
                        {searchQuery.length > 0
                            ? `Tidak ditemukan event untuk "${searchQuery}"`
                            : 'Belum ada event tersedia untuk kategori ini'
                        }
                    </Text>
                    {searchQuery.length > 0 && (
                        <TouchableOpacity
                            style={styles.clearSearchButton}
                            onPress={() => setSearchQuery('')}
                        >
                            <Text style={styles.clearSearchText}>Hapus Pencarian</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <FlatList
                    data={filteredEvents}
                    renderItem={renderEventCard}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.eventsList}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    numColumns={2}
                    columnWrapperStyle={styles.eventRow}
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
        paddingTop: 40,
        paddingBottom: 20,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        fontSize: 20,
        color: '#fff',
        fontWeight: 'bold',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    placeholder: {
        width: 40,
    },
    searchContainer: {
        paddingHorizontal: 20,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 25,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    clearButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#ddd',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    clearIcon: {
        fontSize: 12,
        color: '#666',
    },
    categoriesSection: {
        backgroundColor: '#fff',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    categoriesList: {
        paddingHorizontal: 20,
    },
    categoryItem: {
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginRight: 12,
        borderRadius: 20,
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    categoryItemActive: {
        backgroundColor: '#667eea',
        borderColor: '#667eea',
    },
    categoryIcon: {
        width: 24,
        height: 24,
        marginBottom: 4,
    },
    categoryText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    },
    categoryTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    resultsHeader: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    resultsText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    searchResultText: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        color: '#666',
        marginTop: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    clearSearchButton: {
        backgroundColor: '#667eea',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 20,
    },
    clearSearchText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    eventsList: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    eventRow: {
        justifyContent: 'space-between',
    },
    eventCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        flex: 0.48,
    },
    eventImageContainer: {
        position: 'relative',
    },
    eventImage: {
        width: '100%',
        height: 120,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    eventImagePlaceholder: {
        width: '100%',
        height: 120,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderIcon: {
        fontSize: 30,
    },
    statusBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#4CAF50',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 10,
        color: '#fff',
        fontWeight: 'bold',
    },
    eventContent: {
        padding: 12,
    },
    eventTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
        lineHeight: 18,
    },
    eventMeta: {
        gap: 4,
        marginBottom: 12,
    },
    eventDate: {
        fontSize: 11,
        color: '#666',
    },
    eventLocation: {
        fontSize: 11,
        color: '#666',
    },
    eventCapacity: {
        fontSize: 11,
        color: '#666',
    },
    eventFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    eventPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#667eea',
    },
    bookButton: {
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    bookButtonText: {
        fontSize: 11,
        color: '#667eea',
        fontWeight: '600',
    },
});

export default ExploreScreen;