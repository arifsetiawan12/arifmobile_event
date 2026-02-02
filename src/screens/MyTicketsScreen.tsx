import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tiketApi } from '../api/tiket';
import { pemesananApi } from '../api/pemesanan';
import { useAuth } from '../context/AuthContext';
import { getNetworkErrorMessage, isNetworkError } from '../utils/networkUtils';
import { THEME } from '../constants/theme';
import ModernAppIcon from '../components/ModernAppIcon';
import TicketNotAvailableCard from '../components/TicketNotAvailableCard';
import PaymentSuccessCard from '../components/PaymentSuccessCard';
import type { Tiket, Pemesanan } from '../types';

interface MyTicketsScreenProps {
    navigation: any;
    route?: {
        params?: {
            fromOrderId?: number;
            orderCode?: string;
        };
    };
}

const MyTicketsScreen: React.FC<MyTicketsScreenProps> = ({ navigation, route }) => {
    const { user, isAuthenticated, checkAuth } = useAuth();
    const [tickets, setTickets] = useState<Tiket[]>([]);
    const [orderInfo, setOrderInfo] = useState<Pemesanan | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedTab, setSelectedTab] = useState<string>('all');
    
    // Get parameters from navigation
    const fromOrderId = route?.params?.fromOrderId;
    const orderCode = route?.params?.orderCode;

    const tabs = [
        { id: 'all', name: 'Semua' },
        { id: 'active', name: 'Aktif' },
        { id: 'paid', name: 'Verifikasi' },
        { id: 'used', name: 'Selesai' },
        { id: 'pending_payment', name: 'Belum Bayar' },
        { id: 'rejected', name: 'Ditolak' },
        { id: 'cancelled', name: 'Dibatalkan' },
    ];

    useEffect(() => {
        console.log('MyTicketsScreen mounted, loading tickets...');
        
        // Only load tickets if user is authenticated
        if (isAuthenticated && user) {
            loadTickets();
        } else {
            console.log('User not authenticated or no user data:', { isAuthenticated, user: !!user });
            setLoading(false);
            
            // Show alert if not authenticated
            if (!isAuthenticated) {
                Alert.alert(
                    'Belum Login',
                    'Anda perlu login terlebih dahulu untuk melihat tiket.',
                    [
                        {
                            text: 'Login',
                            onPress: () => navigation.navigate('Login')
                        },
                        {
                            text: 'Batal',
                            style: 'cancel'
                        }
                    ]
                );
            }
        }
    }, [isAuthenticated, user]);

    // Add focus listener to reload tickets when screen comes into focus
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('MyTicketsScreen focused, reloading tickets...');
            if (isAuthenticated && user) {
                loadTickets();
            }
        });

        return unsubscribe;
    }, [navigation, isAuthenticated, user]);

    const loadTickets = async () => {
        try {
            setLoading(true);
            console.log('=== LOADING TICKETS DEBUG ===');
            console.log('User authenticated:', isAuthenticated);
            console.log('User data:', user);
            console.log('API Base URL:', 'https://nonportable-anika-supereminently.ngrok-free.dev/api');
            
            // Test basic connectivity first
            try {
                console.log('🧪 Testing basic API connectivity...');
                const response = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('✅ Basic API test successful:', data);
                } else {
                    console.log('❌ Basic API test failed:', response.status, response.statusText);
                }
            } catch (connectError) {
                console.error('❌ Basic connectivity test failed:', connectError);
            }
            
            console.log('Calling tiketApi.getMyTickets()...');
            const tickets = await tiketApi.getMyTickets();
            console.log('Raw API response:', tickets);
            console.log('Tickets count:', tickets?.length || 0);
            
            // Enhanced empty data handling
            if (!tickets || tickets.length === 0) {
                console.log('📝 No tickets found - this is normal if:');
                console.log('1. User has never made any orders');
                console.log('2. All data was deleted from database');
                console.log('3. Payment not yet approved by admin');
                console.log('4. Backend ticket generation issue');
                
                // Set empty array to prevent crashes
                setTickets([]);
                
                // If coming from a specific order, try to get order info
                if (fromOrderId) {
                    try {
                        console.log('🔍 Checking order details for fromOrderId:', fromOrderId);
                        const orders = await pemesananApi.getMyOrders();
                        console.log('📋 Available orders:', orders.length);
                        
                        const currentOrder = orders.find(o => o.id === fromOrderId);
                        if (currentOrder) {
                            console.log('✅ Order found:', {
                                id: currentOrder.id,
                                status_pembayaran: currentOrder.status_pembayaran,
                                kode_booking: currentOrder.kode_booking,
                                created_at: currentOrder.created_at
                            });
                            setOrderInfo(currentOrder);
                        } else {
                            console.log('❌ Order not found - might have been deleted');
                            setOrderInfo(null);
                        }
                    } catch (orderError: any) {
                        console.error('Error checking order details:', orderError);
                        
                        // Handle empty orders gracefully
                        if (orderError.response?.status === 404 || 
                            (orderError.response?.data && Array.isArray(orderError.response.data) && orderError.response.data.length === 0)) {
                            console.log('📝 No orders found - database might be empty');
                            setOrderInfo(null);
                        }
                    }
                }
                
                return; // Exit early for empty state
            }
            
            // Process tickets if they exist
            if (tickets && tickets.length > 0) {
                console.log('✅ Tickets found:', tickets.length);
                console.log('Ticket details:', tickets.map(t => ({ 
                    id: t.id, 
                    kode_tiket: t.kode_tiket,
                    status_tiket: t.status_tiket, 
                    status_pembayaran: t.status_pembayaran,
                    pemesanan_id: t.pemesanan_id
                })));
                
                setTickets(tickets);

                // If coming from a specific order, also load order info
                if (fromOrderId) {
                    try {
                        const orders = await pemesananApi.getMyOrders();
                        const order = orders.find(o => o.id === fromOrderId);
                        if (order) {
                            setOrderInfo(order);
                            console.log('Order info loaded:', order);
                        }
                    } catch (orderError) {
                        console.error('Error loading order info:', orderError);
                    }
                }
            }
            
        } catch (error: any) {
            console.error('❌ Error loading tickets:', error);
            
            // Enhanced error handling for empty database scenarios
            if (error.response) {
                const status = error.response.status;
                const responseData = error.response.data;
                
                console.error('Response status:', status);
                console.error('Response data:', responseData);
                
                // Handle specific empty data scenarios
                if (status === 404) {
                    console.log('📝 404 Error - No tickets endpoint or no data found');
                    setTickets([]);
                    return; // Don't show error alert for 404, just empty state
                } else if (status === 500 && responseData?.message?.includes('empty')) {
                    console.log('📝 Server reports empty data - this is normal after data deletion');
                    setTickets([]);
                    return; // Don't show error alert for empty data
                } else if (status === 200 && (!responseData?.data || responseData.data.length === 0)) {
                    console.log('📝 API returned empty array - user has no tickets');
                    setTickets([]);
                    return; // Don't show error alert for empty response
                }
            }
            
            // Only show error alerts for actual errors, not empty data
            if (error.response?.status >= 500 && !error.response?.data?.message?.includes('empty')) {
                const errorMessage = getNetworkErrorMessage(error);
                Alert.alert(
                    'Error Server',
                    `Terjadi masalah pada server:\n\n${errorMessage}\n\nKemungkinan penyebab:\n• Server sedang bermasalah\n• Database tidak dapat diakses\n• Data sedang dalam proses pemulihan\n\nSilakan coba lagi dalam beberapa saat.`,
                    [
                        {
                            text: 'Coba Lagi',
                            onPress: () => loadTickets()
                        },
                        {
                            text: 'OK',
                            style: 'cancel'
                        }
                    ]
                );
            } else if (error.response?.status === 401) {
                Alert.alert(
                    'Sesi Berakhir',
                    'Sesi login Anda telah berakhir. Silakan login kembali.',
                    [
                        {
                            text: 'Login',
                            onPress: () => navigation.navigate('Login')
                        },
                        {
                            text: 'Batal',
                            style: 'cancel'
                        }
                    ]
                );
            } else if (isNetworkError(error)) {
                Alert.alert(
                    'Masalah Koneksi',
                    'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
                    [
                        {
                            text: 'Coba Lagi',
                            onPress: () => loadTickets()
                        },
                        {
                            text: 'OK',
                            style: 'cancel'
                        }
                    ]
                );
            }
            
            // Set empty array to prevent crashes
            setTickets([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadTickets();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return '#4CAF50'; // Green - Ready to use
            case 'used':
                return '#999'; // Gray - Already used
            case 'paid':
                return '#FF9800'; // Orange - Paid, waiting verification
            case 'pending_payment':
                return '#F44336'; // Red - Need payment
            case 'rejected':
                return '#F44336'; // Red - Rejected
            case 'cancelled':
                return '#999'; // Gray - Cancelled
            default:
                return '#999';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'active':
                return 'Aktif';
            case 'used':
                return 'Selesai';
            case 'paid':
                return 'Verifikasi';
            case 'pending_payment':
                return 'Belum Bayar';
            case 'rejected':
                return 'Ditolak';
            case 'cancelled':
                return 'Dibatalkan';
            default:
                return status;
        }
    };

    const getFilteredTickets = () => {
        let filteredTickets = tickets;
        
        // If coming from a specific order, filter tickets from that order
        if (fromOrderId) {
            filteredTickets = tickets.filter(ticket => 
                ticket.pemesanan?.id === fromOrderId
            );
        } else {
            // Normal filtering by tab
            if (selectedTab === 'all') {
                filteredTickets = tickets;
            } else {
                filteredTickets = tickets.filter(ticket => ticket.status_tiket === selectedTab);
            }
        }
        
        return filteredTickets;
    };

    const getTabCounts = () => {
        return {
            all: tickets.length,
            active: tickets.filter(t => t.status_tiket === 'active').length,
            paid: tickets.filter(t => t.status_tiket === 'paid').length,
            used: tickets.filter(t => t.status_tiket === 'used').length,
            pending_payment: tickets.filter(t => t.status_tiket === 'pending_payment').length,
            rejected: tickets.filter(t => t.status_tiket === 'rejected').length,
            cancelled: tickets.filter(t => t.status_tiket === 'cancelled').length,
        };
    };

    const renderTicketCard = ({ item }: { item: Tiket }) => {
        const isActive = item.status_tiket === 'active';
        const isUsed = item.status_tiket === 'used';

        return (
            <TouchableOpacity
                style={[
                    styles.modernTicketCard,
                    fromOrderId ? styles.ticketCardHighlighted : null
                ]}
                onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
                activeOpacity={0.9}
            >
                <LinearGradient
                    colors={
                        isActive
                            ? [THEME.colors.primary, THEME.colors.primaryDark]
                            : isUsed
                                ? ['#95A5A6', '#7F8C8D']
                                : ['#E67E22', '#D35400'] // expired
                    }
                    style={styles.ticketGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    {/* Modern Ticket Header */}
                    <View style={styles.modernTicketHeader}>
                        <View style={styles.ticketBrand}>
                            <ModernAppIcon size={32} />
                            <View style={styles.ticketBrandText}>
                                <Text style={styles.ticketBrandName}>TiketKu</Text>
                                <Text style={styles.ticketCode}>{item.kode_tiket}</Text>
                            </View>
                        </View>
                        
                        <View style={[
                            styles.modernStatusBadge, 
                            { backgroundColor: getStatusColor(item.status_tiket) }
                        ]}>
                            <Text style={styles.statusText}>{getStatusText(item.status_tiket)}</Text>
                        </View>
                    </View>

                    {/* Event Information */}
                    <View style={styles.modernTicketBody}>
                        <Text style={styles.modernEventName} numberOfLines={2}>
                            {item.pemesanan?.event?.nama_event || 'Event'}
                        </Text>

                        <View style={styles.modernTicketInfo}>
                            <View style={styles.modernInfoRow}>
                                <View style={styles.infoIconContainer}>
                                    <Text style={styles.infoIcon}>📅</Text>
                                </View>
                                <Text style={styles.modernInfoText}>
                                    {item.pemesanan?.event?.tanggal_event
                                        ? formatDate(item.pemesanan.event.tanggal_event)
                                        : '-'}
                                </Text>
                            </View>

                            <View style={styles.modernInfoRow}>
                                <View style={styles.infoIconContainer}>
                                    <Text style={styles.infoIcon}>🕐</Text>
                                </View>
                                <Text style={styles.modernInfoText}>
                                    {item.pemesanan?.event?.waktu_mulai && item.pemesanan?.event?.waktu_selesai
                                        ? `${item.pemesanan.event.waktu_mulai} - ${item.pemesanan.event.waktu_selesai} WIB`
                                        : '-'}
                                </Text>
                            </View>

                            <View style={styles.modernInfoRow}>
                                <View style={styles.infoIconContainer}>
                                    <Text style={styles.infoIcon}>📍</Text>
                                </View>
                                <Text style={styles.modernInfoText} numberOfLines={1}>
                                    {item.pemesanan?.event?.lokasi || '-'}
                                </Text>
                            </View>

                            <View style={styles.modernInfoRow}>
                                <View style={styles.infoIconContainer}>
                                    <Text style={styles.infoIcon}>🎟️</Text>
                                </View>
                                <Text style={styles.modernInfoText}>
                                    {item.pemesanan?.kategoriTiket?.nama_kategori || 'Tiket Reguler'}
                                </Text>
                            </View>
                        </View>

                        {/* Usage Information */}
                        {item.scan_time && (
                            <View style={styles.modernUsedInfo}>
                                <View style={styles.usedInfoHeader}>
                                    <Text style={styles.usedInfoIcon}>✅</Text>
                                    <Text style={styles.usedInfoTitle}>Tiket Telah Digunakan</Text>
                                </View>
                                <Text style={styles.usedInfoText}>
                                    {formatDate(item.scan_time)} {formatTime(item.scan_time)}
                                </Text>
                                {item.scanner && (
                                    <Text style={styles.usedInfoText}>
                                        Divalidasi oleh: {item.scanner.name}
                                    </Text>
                                )}
                            </View>
                        )}
                    </View>

                    {/* Modern Ticket Footer */}
                    <View style={styles.modernTicketFooter}>
                        <TouchableOpacity
                            style={styles.modernDetailButton}
                            onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
                        >
                            <LinearGradient
                                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                style={styles.detailButtonGradient}
                            >
                                <Text style={styles.modernDetailButtonText}>
                                    {isActive ? '📱 Lihat QR Code' : '📄 Lihat Detail'}
                                </Text>
                                <Text style={styles.detailButtonArrow}>→</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                    {/* Modern Decorative Elements */}
                    <View style={styles.modernLeftCircle} />
                    <View style={styles.modernRightCircle} />
                    
                    {/* Perforated Line */}
                    <View style={styles.perforatedLine}>
                        {Array.from({ length: 20 }).map((_, index) => (
                            <View key={index} style={styles.perforationDot} />
                        ))}
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    const filteredTickets = getFilteredTickets();
    const tabCounts = getTabCounts();

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={THEME.gradients.primary}
                style={styles.modernHeader}
            >
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.modernBackButton}
                        onPress={() => navigation.goBack()}
                    >
                        <LinearGradient
                            colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                            style={styles.backButtonGradient}
                        >
                            <Text style={styles.backIcon}>←</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <Text style={styles.modernHeaderTitle}>
                        {fromOrderId ? `Tiket ${orderCode}` : 'Tiket Saya'}
                    </Text>
                    <View style={styles.placeholder} />
                </View>
                
                {fromOrderId && (
                    <View style={styles.modernOrderInfoBanner}>
                        <LinearGradient
                            colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                            style={styles.orderInfoCard}
                        >
                            <View style={styles.orderInfoLeft}>
                                <Text style={styles.orderInfoText}>
                                    🎫 Tiket dari pesanan #{orderCode}
                                </Text>
                                <Text style={styles.orderInfoSubtext}>
                                    {filteredTickets.length} tiket tersedia untuk digunakan
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('MyTickets')}
                                style={styles.modernViewAllButton}
                            >
                                <Text style={styles.viewAllText}>Lihat Semua</Text>
                            </TouchableOpacity>
                        </LinearGradient>
                    </View>
                )}
            </LinearGradient>

            {/* Tabs - Hide if coming from specific order */}
            {!fromOrderId && (
                <View style={styles.tabsContainer}>
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[
                                styles.tab,
                                selectedTab === tab.id && styles.tabActive,
                            ]}
                            onPress={() => setSelectedTab(tab.id)}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    selectedTab === tab.id && styles.tabTextActive,
                                ]}
                            >
                                {tab.name}
                            </Text>
                            {tabCounts[tab.id as keyof typeof tabCounts] > 0 && (
                                <View style={[
                                    styles.tabBadge,
                                    selectedTab === tab.id && styles.tabBadgeActive,
                                ]}>
                                    <Text style={[
                                        styles.tabBadgeText,
                                        selectedTab === tab.id && styles.tabBadgeTextActive,
                                    ]}>
                                        {tabCounts[tab.id as keyof typeof tabCounts]}
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Tickets List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={THEME.colors.primary} />
                    <Text style={styles.loadingText}>Memuat tiket...</Text>
                </View>
            ) : fromOrderId && filteredTickets.length === 0 && orderInfo ? (
                // Show ticket not available card when coming from order but no tickets found
                <View style={styles.ticketNotAvailableContainer}>
                    <TicketNotAvailableCard
                        orderCode={orderCode || orderInfo.kode_booking}
                        eventName={orderInfo.event?.nama_event || 'Event'}
                        paymentStatus={orderInfo.status_pembayaran as any}
                        onPayPress={() => {
                            if (orderInfo.status_pembayaran === 'pending') {
                                navigation.navigate('Payment', { pemesananId: orderInfo.id });
                            }
                        }}
                        onRefresh={() => {
                            onRefresh();
                        }}
                    />
                    
                    {/* Additional Info */}
                    <View style={styles.additionalInfoCard}>
                        <Text style={styles.infoTitle}>💡 Informasi Tiket</Text>
                        
                        {orderInfo.status_pembayaran === 'pending' ? (
                            <>
                                <Text style={styles.infoText}>
                                    • Bukti pembayaran sedang diverifikasi oleh admin
                                </Text>
                                <Text style={styles.infoText}>
                                    • Proses verifikasi biasanya memakan waktu 1-24 jam
                                </Text>
                                <Text style={styles.infoText}>
                                    • Tiket akan otomatis tersedia setelah pembayaran dikonfirmasi
                                </Text>
                                <Text style={styles.infoText}>
                                    • Anda akan mendapat notifikasi ketika tiket sudah siap
                                </Text>
                            </>
                        ) : orderInfo.status_pembayaran === 'paid' ? (
                            <>
                                <Text style={styles.infoText}>
                                    • Pembayaran sudah dikonfirmasi oleh admin
                                </Text>
                                <Text style={styles.infoText}>
                                    • Tiket sedang diproses oleh sistem
                                </Text>
                                <Text style={styles.infoText}>
                                    • Jika tiket belum muncul, coba refresh halaman ini
                                </Text>
                                <Text style={styles.infoText}>
                                    • Hubungi admin jika tiket tidak muncul dalam 1 jam
                                </Text>
                            </>
                        ) : (
                            <>
                                <Text style={styles.infoText}>
                                    • Tiket akan otomatis tersedia setelah pembayaran dikonfirmasi oleh admin
                                </Text>
                                <Text style={styles.infoText}>
                                    • Proses konfirmasi biasanya memakan waktu 1-24 jam
                                </Text>
                                <Text style={styles.infoText}>
                                    • Anda akan mendapat notifikasi ketika tiket sudah siap
                                </Text>
                                <Text style={styles.infoText}>
                                    • Refresh halaman ini secara berkala untuk melihat update terbaru
                                </Text>
                            </>
                        )}
                    </View>
                    
                    {/* Status-specific action buttons */}
                    {orderInfo.status_pembayaran === 'pending' && (
                        <View style={styles.actionButtonsContainer}>
                            <TouchableOpacity
                                style={styles.refreshButton}
                                onPress={onRefresh}
                            >
                                <LinearGradient
                                    colors={['#4ECDC4', '#44A08D']}
                                    style={styles.refreshButtonGradient}
                                >
                                    <Text style={styles.refreshButtonText}>🔄 Cek Status Verifikasi</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    )}
                    
                    {orderInfo.status_pembayaran === 'paid' && (
                        <View style={styles.actionButtonsContainer}>
                            <TouchableOpacity
                                style={styles.refreshButton}
                                onPress={onRefresh}
                            >
                                <LinearGradient
                                    colors={['#4ECDC4', '#44A08D']}
                                    style={styles.refreshButtonGradient}
                                >
                                    <Text style={styles.refreshButtonText}>🔄 Refresh Tiket</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            ) : fromOrderId && filteredTickets.length > 0 && orderInfo?.status_pembayaran === 'paid' ? (
                // Show success card when tickets are available for the first time
                <View style={styles.successContainer}>
                    <PaymentSuccessCard
                        orderCode={orderCode || orderInfo.kode_booking}
                        eventName={orderInfo.event?.nama_event || 'Event'}
                        ticketCount={filteredTickets.length}
                        onViewTickets={() => {
                            // Scroll to tickets or show tickets directly
                        }}
                    />
                    
                    {/* Show tickets below */}
                    <FlatList
                        data={filteredTickets}
                        renderItem={renderTicketCard}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.ticketsList}
                        refreshControl={
                            <RefreshControl 
                                refreshing={refreshing} 
                                onRefresh={onRefresh}
                                colors={[THEME.colors.primary]}
                                tintColor={THEME.colors.primary}
                            />
                        }
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            ) : filteredTickets.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🎫</Text>
                    <Text style={styles.emptyTitle}>
                        {fromOrderId ? 'Tiket Belum Tersedia' : 'Belum Ada Tiket'}
                    </Text>
                    <Text style={styles.emptyText}>
                        {fromOrderId
                            ? `Tiket untuk pesanan #${orderCode} belum tersedia.\n\nKemungkinan penyebab:\n• Pembayaran belum dikonfirmasi admin\n• Data pesanan telah dihapus\n• Tiket sedang diproses sistem\n\nTiket akan muncul otomatis setelah pembayaran disetujui.`
                            : selectedTab === 'all'
                            ? 'Anda belum memiliki tiket apapun.\n\nKemungkinan penyebab:\n• Belum pernah memesan tiket\n• Semua data tiket telah dihapus\n• Pembayaran belum dikonfirmasi\n\nMulai pesan tiket event favorit Anda!'
                            : `Tidak ada tiket dengan status "${tabs.find(t => t.id === selectedTab)?.name}"\n\nSemua tiket Anda mungkin memiliki status yang berbeda atau data telah dihapus dari sistem.`
                        }
                    </Text>
                    
                    {/* Enhanced Empty State Actions */}
                    <View style={styles.emptyActionsContainer}>
                        {/* Debug Button - Always show for troubleshooting */}
                        <TouchableOpacity
                            style={styles.debugButton}
                            onPress={async () => {
                                console.log('=== COMPREHENSIVE DEBUG ===');
                                
                                try {
                                    // Check stored auth data
                                    const token = await AsyncStorage.getItem('token');
                                    const userData = await AsyncStorage.getItem('user');
                                    
                                    console.log('🔍 Auth Debug:');
                                    console.log('- Token exists:', !!token);
                                    console.log('- Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
                                    console.log('- User data exists:', !!userData);
                                    console.log('- User data:', userData ? JSON.parse(userData) : 'No user data');
                                    console.log('- Context isAuthenticated:', isAuthenticated);
                                    console.log('- Context user:', user);
                                    
                                    // Test API connectivity
                                    console.log('🧪 Testing API connectivity...');
                                    const response = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
                                        method: 'GET',
                                        headers: {
                                            'Accept': 'application/json',
                                            'Content-Type': 'application/json',
                                            'ngrok-skip-browser-warning': 'true',
                                            'ngrok-skip-browser-warning': 'true',
                                        },
                                    });
                                    
                                    if (response.ok) {
                                        const data = await response.json();
                                        console.log('✅ Basic API test successful:', data);
                                        
                                        // Test authenticated endpoint if we have a token
                                        if (token) {
                                            console.log('🔐 Testing authenticated endpoint...');
                                            try {
                                                const authResponse = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test-auth', {
                                                    method: 'GET',
                                                    headers: {
                                                        'Accept': 'application/json',
                                                        'Content-Type': 'application/json',
                                                        'ngrok-skip-browser-warning': 'true',
                                                        'Authorization': `Bearer ${token}`,
                                                        'ngrok-skip-browser-warning': 'true',
                                                    },
                                                });
                                                
                                                if (authResponse.ok) {
                                                    const authData = await authResponse.json();
                                                    console.log('✅ Auth test successful:', authData);
                                                    
                                                    Alert.alert(
                                                        'Debug: Sistem Normal ✅',
                                                        `Koneksi dan autentikasi berfungsi normal!\n\n` +
                                                        `User: ${user?.name || 'Unknown'}\n` +
                                                        `Email: ${user?.email || 'Unknown'}\n` +
                                                        `Authenticated: ${isAuthenticated}\n` +
                                                        `Tickets: ${tickets.length}\n\n` +
                                                        `Status: Tidak ada tiket karena:\n` +
                                                        `• Database kosong (data dihapus)\n` +
                                                        `• Belum pernah pesan tiket\n` +
                                                        `• Pembayaran belum disetujui admin\n\n` +
                                                        `Solusi: Pesan tiket baru atau tunggu konfirmasi admin.`
                                                    );
                                                } else {
                                                    console.log('❌ Auth test failed:', authResponse.status);
                                                    Alert.alert(
                                                        'Debug: Masalah Autentikasi ⚠️',
                                                        `API berfungsi tapi autentikasi bermasalah!\n\n` +
                                                        `Status: ${authResponse.status}\n` +
                                                        `Token mungkin expired atau invalid.\n\n` +
                                                        `Solusi: Login ulang untuk mendapatkan token baru.`
                                                    );
                                                }
                                            } catch (authError: any) {
                                                console.error('Auth test error:', authError);
                                                Alert.alert(
                                                    'Debug: Error Autentikasi ❌',
                                                    `Test autentikasi gagal!\n\n` +
                                                    `Error: ${authError.message}\n\n` +
                                                    `Kemungkinan:\n` +
                                                    `• Token rusak\n` +
                                                    `• Endpoint auth tidak tersedia\n` +
                                                    `• Masalah jaringan`
                                                );
                                            }
                                        } else {
                                            Alert.alert(
                                                'Debug: Tidak Ada Token ⚠️',
                                                `API berfungsi tapi tidak ada token autentikasi!\n\n` +
                                                `User belum login atau token hilang.\n\n` +
                                                `Solusi: Login untuk mendapatkan akses ke tiket.`
                                            );
                                        }
                                    } else {
                                        console.log('❌ API test failed:', response.status);
                                        Alert.alert(
                                            'Debug: API Bermasalah ❌',
                                            `Backend API tidak merespons!\n\n` +
                                            `Status: ${response.status}\n\n` +
                                            `Kemungkinan masalah:\n` +
                                            `• Backend server mati\n` +
                                            `• ngrok URL expired\n` +
                                            `• Masalah jaringan\n` +
                                            `• Server overload`
                                        );
                                    }
                                } catch (debugError: any) {
                                    console.error('🚨 Debug test failed:', debugError);
                                    Alert.alert(
                                        'Debug: Koneksi Gagal ❌',
                                        `Tidak dapat terhubung ke backend!\n\n` +
                                        `Error: ${debugError.message}\n\n` +
                                        `Kemungkinan masalah:\n` +
                                        `• Backend server tidak berjalan\n` +
                                        `• ngrok URL berubah/expired\n` +
                                        `• Firewall memblokir koneksi\n` +
                                        `• Masalah jaringan internet`
                                    );
                                }
                            }}
                        >
                            <Text style={styles.debugButtonText}>🔍 Debug Sistem</Text>
                        </TouchableOpacity>
                        
                        {/* Refresh Button */}
                        <TouchableOpacity
                            style={styles.refreshButton}
                            onPress={onRefresh}
                        >
                            <LinearGradient
                                colors={['#4ECDC4', '#44A08D']}
                                style={styles.refreshButtonGradient}
                            >
                                <Text style={styles.refreshButtonText}>🔄 Refresh Data</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                        
                        {/* Conditional Action Buttons */}
                        {!fromOrderId && (
                            <TouchableOpacity
                                style={styles.exploreButton}
                                onPress={() => navigation.navigate('CustomerHome')}
                            >
                                <LinearGradient
                                    colors={THEME.gradients.primary}
                                    style={styles.exploreButtonGradient}
                                >
                                    <Text style={styles.exploreButtonText}>🎯 Jelajahi Event</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        )}
                        
                        {/* Login Test Button */}
                        <TouchableOpacity
                            style={styles.loginTestButton}
                            onPress={() => {
                                Alert.alert(
                                    'Login Ulang',
                                    'Jika masalah berlanjut, coba login ulang untuk memperbarui sesi autentikasi.',
                                    [
                                        {
                                            text: 'Ya, Login Ulang',
                                            onPress: () => navigation.navigate('Login')
                                        },
                                        {
                                            text: 'Batal',
                                            style: 'cancel'
                                        }
                                    ]
                                );
                            }}
                        >
                            <LinearGradient
                                colors={['#9B59B6', '#8E44AD']}
                                style={styles.loginTestButtonGradient}
                            >
                                <Text style={styles.loginTestButtonText}>🔑 Login Ulang</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <FlatList
                    data={filteredTickets}
                    renderItem={renderTicketCard}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.ticketsList}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            colors={[THEME.colors.primary]}
                            tintColor={THEME.colors.primary}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.colors.background,
    },
    modernHeader: {
        paddingTop: 40,
        paddingBottom: 24,
        paddingHorizontal: 20,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    modernBackButton: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    backButtonGradient: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        fontSize: 24,
        color: '#fff',
    },
    modernHeaderTitle: {
        fontSize: 22,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    placeholder: {
        width: 40,
    },
    modernOrderInfoBanner: {
        marginTop: 8,
    },
    orderInfoCard: {
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderInfoLeft: {
        flex: 1,
    },
    orderInfoText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: THEME.typography.semibold,
        marginBottom: 4,
    },
    orderInfoSubtext: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: THEME.typography.medium,
    },
    modernViewAllButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    viewAllText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: THEME.typography.semibold,
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingHorizontal: 4,
        paddingVertical: 4,
        marginHorizontal: 20,
        marginTop: 16,
        marginBottom: 16,
        borderRadius: 16,
        ...THEME.shadows.md,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        gap: 6,
    },
    tabActive: {
        backgroundColor: THEME.colors.primary,
    },
    tabText: {
        fontSize: 13,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    tabTextActive: {
        color: '#fff',
        fontWeight: THEME.typography.semibold,
    },
    tabBadge: {
        backgroundColor: THEME.colors.borderLight,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 20,
        alignItems: 'center',
    },
    tabBadgeActive: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    tabBadgeText: {
        fontSize: 11,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.bold,
    },
    tabBadgeTextActive: {
        color: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: THEME.colors.textSecondary,
        fontWeight: THEME.typography.medium,
    },
    ticketNotAvailableContainer: {
        flex: 1,
        paddingTop: 20,
    },
    successContainer: {
        flex: 1,
    },
    additionalInfoCard: {
        backgroundColor: THEME.colors.surface,
        marginHorizontal: 20,
        marginTop: 16,
        padding: 20,
        borderRadius: 16,
        ...THEME.shadows.md,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 12,
    },
    infoText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        lineHeight: 20,
        marginBottom: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 80,
        marginBottom: 20,
        opacity: 0.6,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 12,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    exploreButton: {
        borderRadius: 16,
        overflow: 'hidden',
        ...THEME.shadows.lg,
        marginBottom: 16,
    },
    exploreButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    exploreButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: THEME.typography.bold,
    },
    refreshButton: {
        borderRadius: 16,
        overflow: 'hidden',
        ...THEME.shadows.lg,
    },
    refreshButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    refreshButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: THEME.typography.bold,
    },
    actionButtonsContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    emptyActionsContainer: {
        width: '100%',
        alignItems: 'center',
        gap: 12,
    },
    debugButton: {
        backgroundColor: '#FF6B6B',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        ...THEME.shadows.md,
        width: '100%',
    },
    debugButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: THEME.typography.semibold,
        textAlign: 'center',
    },
    loginTestButton: {
        borderRadius: 16,
        overflow: 'hidden',
        ...THEME.shadows.lg,
        width: '100%',
    },
    loginTestButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    ticketsList: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    modernTicketCard: {
        marginBottom: 24,
        borderRadius: 20,
        overflow: 'hidden',
        ...THEME.shadows.xl,
    },
    ticketCardHighlighted: {
        borderWidth: 3,
        borderColor: THEME.colors.success,
        shadowColor: THEME.colors.success,
        shadowOpacity: 0.4,
    },
    ticketGradient: {
        padding: 24,
        position: 'relative',
        minHeight: 280,
    },
    modernTicketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    ticketBrand: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    ticketBrandText: {
        justifyContent: 'center',
    },
    ticketBrandName: {
        fontSize: 14,
        fontWeight: THEME.typography.bold,
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 2,
    },
    ticketCode: {
        fontSize: 18,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        letterSpacing: 2,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    modernStatusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    statusText: {
        fontSize: 11,
        color: '#fff',
        fontWeight: THEME.typography.bold,
        textTransform: 'uppercase',
    },
    modernTicketBody: {
        marginBottom: 20,
    },
    modernEventName: {
        fontSize: 22,
        fontWeight: THEME.typography.bold,
        color: '#fff',
        marginBottom: 20,
        lineHeight: 28,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    modernTicketInfo: {
        gap: 12,
    },
    modernInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoIcon: {
        fontSize: 16,
    },
    modernInfoText: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.95)',
        flex: 1,
        fontWeight: THEME.typography.medium,
        lineHeight: 20,
    },
    modernUsedInfo: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.3)',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
        padding: 12,
    },
    usedInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    usedInfoIcon: {
        fontSize: 16,
    },
    usedInfoTitle: {
        fontSize: 14,
        color: '#fff',
        fontWeight: THEME.typography.semibold,
    },
    usedInfoText: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.8)',
        fontStyle: 'italic',
        marginBottom: 2,
    },
    modernTicketFooter: {
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.3)',
    },
    modernDetailButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    detailButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        borderRadius: 16,
    },
    modernDetailButtonText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: THEME.typography.semibold,
    },
    detailButtonArrow: {
        fontSize: 16,
        color: '#fff',
        fontWeight: THEME.typography.bold,
    },
    modernLeftCircle: {
        position: 'absolute',
        left: -20,
        top: '45%',
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: THEME.colors.background,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    modernRightCircle: {
        position: 'absolute',
        right: -20,
        top: '45%',
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: THEME.colors.background,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    perforatedLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '45%',
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    perforationDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: 'rgba(255,255,255,0.4)',
    },
    loginTestButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        textAlign: 'center',
    },
});

export default MyTicketsScreen;
