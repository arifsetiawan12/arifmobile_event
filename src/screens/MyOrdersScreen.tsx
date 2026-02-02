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
import { pemesananApi } from '../api/pemesanan';
import CancelOrderModal from '../components/CancelOrderModal';
import type { Pemesanan } from '../types';

interface MyOrdersScreenProps {
    navigation: any;
}

const MyOrdersScreen: React.FC<MyOrdersScreenProps> = ({ navigation }) => {
    const [orders, setOrders] = useState<Pemesanan[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedTab, setSelectedTab] = useState<string>('all');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Pemesanan | null>(null);
    const [cancelling, setCancelling] = useState(false);

    const tabs = [
        { id: 'all', name: 'Aktif', count: 0 },
        { id: 'pending', name: 'Belum Bayar', count: 0 },
        { id: 'paid', name: 'Selesai', count: 0 },
        { id: 'cancelled', name: 'Dibatalkan', count: 0 },
    ];

    useEffect(() => {
        loadOrders();
    }, []);

    // Add focus listener to reload orders when screen comes into focus
    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            console.log('MyOrdersScreen focused, reloading orders...');
            // Add small delay to prevent race conditions
            setTimeout(() => {
                loadOrders();
            }, 100);
        });

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [navigation]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            console.log('📥 Loading orders...');
            
            // Add timeout for loading orders to prevent infinite loading
            const loadTimeout = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Loading timeout - memuat pesanan terlalu lama')), 15000);
            });
            
            const loadPromise = pemesananApi.getMyOrders();
            
            // Race between load API and timeout
            const orders = await Promise.race([loadPromise, loadTimeout]) as Pemesanan[];
            console.log('📋 Loaded orders:', orders?.length || 0, 'orders found');
            
            // Enhanced empty data handling
            if (!orders || orders.length === 0) {
                console.log('📝 No orders found - this is normal if:');
                console.log('1. User has never made any orders');
                console.log('2. All data was deleted from database');
                console.log('3. User account is new');
                console.log('4. Backend database is empty');
                
                // Set empty array to prevent crashes
                setOrders([]);
                console.log('✅ Empty orders handled gracefully');
                return; // Exit early for empty state
            }
            
            // Process orders if they exist
            console.log('✅ Orders found, processing...');
            
            // Log each order for debugging
            orders.forEach((order, index) => {
                console.log(`Order ${index + 1}:`, {
                    id: order.id,
                    kode_booking: order.kode_booking,
                    status: order.status,
                    status_pembayaran: order.status_pembayaran,
                    event: order.event?.nama_event,
                    user_id: order.user_id,
                    canCancel: (order.status === 'pending' || order.status_pembayaran === 'pending')
                });
            });
            
            // Perbaiki harga untuk setiap order dan map status
            const fixedOrders = orders.map(order => {
                let fixedOrder = { ...order };
                
                // Map status_pembayaran to status for UI consistency
                fixedOrder.status = order.status_pembayaran;
                
                // Fix total_harga calculation to use correct pricing hierarchy
                if (order.jumlah_tiket) {
                    let correctPrice = 0;
                    
                    // Priority 1: Use kategoriTiket.harga (most specific)
                    if (order.kategoriTiket?.harga && order.kategoriTiket.harga > 0) {
                        correctPrice = typeof order.kategoriTiket.harga === 'string' ? 
                                      parseFloat(order.kategoriTiket.harga) : 
                                      order.kategoriTiket.harga;
                        console.log('✅ MyOrdersScreen: Using kategoriTiket.harga:', correctPrice);
                    }
                    // Priority 2: Use event.harga_tiket (fallback)
                    else if (order.event?.harga_tiket && order.event.harga_tiket > 0) {
                        correctPrice = typeof order.event.harga_tiket === 'string' ? 
                                      parseFloat(order.event.harga_tiket) : 
                                      order.event.harga_tiket;
                        console.log('⚠️ MyOrdersScreen: Using event.harga_tiket (fallback):', correctPrice);
                    }
                    // Priority 3: Keep original total_harga if no price sources available
                    else {
                        console.log('ℹ️ MyOrdersScreen: No price sources available, keeping original total_harga');
                    }
                    
                    // Only update total_harga if we found a valid price
                    if (correctPrice > 0) {
                        const correctTotalHarga = correctPrice * order.jumlah_tiket;
                        console.log('💰 MyOrdersScreen: Corrected total_harga:', correctTotalHarga, '(', correctPrice, 'x', order.jumlah_tiket, ')');
                        fixedOrder.total_harga = correctTotalHarga;
                    }
                }
                
                // Pastikan ada kategori tiket default jika tidak ada
                if (!fixedOrder.kategoriTiket) {
                    fixedOrder.kategoriTiket = {
                        id: 1,
                        event_id: order.event_id,
                        nama_kategori: 'Tiket Reguler',
                        harga: order.event?.harga_tiket || 0,
                        kuota: order.event?.kapasitas || 0,
                        created_at: '',
                        updated_at: ''
                    };
                }
                
                return fixedOrder;
            });
            
            setOrders(fixedOrders);
            console.log('✅ Orders loaded and processed successfully');
        } catch (error: any) {
            console.error('❌ Error loading orders:', error);
            
            // Enhanced error handling for empty database scenarios
            if (error.response) {
                const status = error.response.status;
                const responseData = error.response.data;
                
                console.error('Response status:', status);
                console.error('Response data:', responseData);
                
                // Handle specific empty data scenarios
                if (status === 404) {
                    console.log('📝 404 Error - No orders endpoint or no data found');
                    setOrders([]);
                    return; // Don't show error alert for 404, just empty state
                } else if (status === 500 && responseData?.message?.includes('empty')) {
                    console.log('📝 Server reports empty data - this is normal after data deletion');
                    setOrders([]);
                    return; // Don't show error alert for empty data
                } else if (status === 200 && (!responseData?.data || responseData.data.length === 0)) {
                    console.log('📝 API returned empty array - user has no orders');
                    setOrders([]);
                    return; // Don't show error alert for empty response
                }
            }
            
            let errorMessage = 'Gagal memuat pesanan';
            
            if (error.message.includes('Loading timeout')) {
                errorMessage = 'Koneksi terlalu lambat. Silakan periksa koneksi internet dan coba lagi.';
            } else if (error.response?.status === 401) {
                errorMessage = 'Sesi login berakhir. Silakan login ulang.';
            } else if (error.response?.status >= 500) {
                errorMessage = 'Server bermasalah. Kemungkinan penyebab:\n• Database tidak dapat diakses\n• Data sedang dalam proses pemulihan\n• Server overload\n\nSilakan coba lagi dalam beberapa saat.';
            } else if (!error.response) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet.';
            }
            
            // Only show error alert for actual errors, not empty data
            if (error.response?.status >= 500 && !error.response?.data?.message?.includes('empty')) {
                // Use setTimeout to prevent activity error
                setTimeout(() => {
                    Alert.alert(
                        'Error Server',
                        errorMessage,
                        [
                            {
                                text: 'Coba Lagi',
                                onPress: () => loadOrders()
                            },
                            {
                                text: 'OK',
                                style: 'cancel'
                            }
                        ]
                    );
                }, 100);
            } else if (error.response?.status === 401) {
                setTimeout(() => {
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
                }, 100);
            }
            
            setOrders([]); // Set empty array on error to prevent crashes
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadOrders();
    };

    const handlePayment = async (orderId: number) => {
        // Navigate to payment screen instead of direct confirmation
        navigation.navigate('Payment', { pemesananId: orderId });
    };

    const handleCancelOrder = (order: Pemesanan) => {
        console.log('🚫 Preparing to cancel order:', {
            id: order.id,
            kode_booking: order.kode_booking,
            status: order.status,
            event: order.event?.nama_event,
            total_harga: order.total_harga
        });
        
        setSelectedOrder(order);
        setShowCancelModal(true);
    };

    const confirmCancelOrder = async () => {
        if (!selectedOrder) return;
        
        try {
            setCancelling(true);
            setShowCancelModal(false);
            
            console.log('🚫 Cancelling order:', selectedOrder.id);
            console.log('📋 Order details:', {
                id: selectedOrder.id,
                kode_booking: selectedOrder.kode_booking,
                status: selectedOrder.status,
                status_pembayaran: selectedOrder.status_pembayaran,
                event: selectedOrder.event?.nama_event,
                user_id: selectedOrder.user_id,
                created_at: selectedOrder.created_at
            });
            
            // Check if order is in cancellable status
            if (selectedOrder.status !== 'pending' && selectedOrder.status_pembayaran !== 'pending') {
                throw new Error(`Pesanan tidak dapat dibatalkan karena status saat ini adalah "${selectedOrder.status_pembayaran}". Hanya pesanan dengan status "pending" yang dapat dibatalkan.`);
            }
            
            // Call API to cancel the order with optimized timeout handling
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Timeout - pembatalan membutuhkan waktu terlalu lama')), 15000); // Reduced to 15 seconds
            });
            
            const cancelPromise = pemesananApi.cancel(selectedOrder.id);
            
            // Race between cancel API and timeout
            const result = await Promise.race([cancelPromise, timeoutPromise]);
            console.log('✅ Cancel successful:', result);
            
            // Show success message immediately
            Alert.alert(
                'Pesanan Dibatalkan ✅',
                `Pesanan "${selectedOrder.event?.nama_event || 'Event'}" dengan kode ${selectedOrder.kode_booking} telah berhasil dibatalkan.`,
                [{ 
                    text: 'OK',
                    onPress: () => {
                        // Reload orders after user acknowledges
                        loadOrders();
                    }
                }]
            );
            
        } catch (error: any) {
            console.error('❌ Cancel order error:', error);
            console.error('❌ Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                config: error.config
            });
            
            // Show detailed error message
            let errorMessage = 'Terjadi kesalahan saat membatalkan pesanan';
            let showRetryOption = true;
            
            if (error.message.includes('Timeout')) {
                errorMessage = 'Koneksi timeout. Pembatalan membutuhkan waktu terlalu lama. Silakan periksa koneksi internet dan coba lagi.';
            } else if (error.response?.status === 500) {
                errorMessage = 'Server sedang bermasalah. Kemungkinan penyebab:\n• Pesanan sudah dibatalkan sebelumnya\n• Status pesanan sudah berubah\n• Masalah koneksi ke database\n\nSilakan refresh halaman dan coba lagi.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Pesanan tidak ditemukan. Mungkin sudah dibatalkan atau dihapus sebelumnya.';
                showRetryOption = false;
            } else if (error.response?.status === 400) {
                errorMessage = 'Pesanan tidak dapat dibatalkan. Status pesanan sudah berubah.';
                showRetryOption = false;
            } else if (error.response?.status === 401) {
                errorMessage = 'Sesi login Anda telah berakhir. Silakan login ulang.';
                showRetryOption = false;
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            const alertButtons = [
                {
                    text: 'Refresh Data',
                    onPress: () => {
                        loadOrders();
                    }
                }
            ];
            
            if (showRetryOption) {
                alertButtons.unshift({
                    text: 'Coba Lagi',
                    onPress: () => {
                        // Show modal again for retry
                        setTimeout(() => {
                            setShowCancelModal(true);
                        }, 500);
                    }
                });
            }
            
            alertButtons.push({
                text: 'Tutup',
                style: 'cancel'
            } as any);
            
            Alert.alert(
                'Gagal Membatalkan Pesanan ❌',
                errorMessage,
                alertButtons
            );
        } finally {
            setCancelling(false);
            setSelectedOrder(null);
        }
    };

    const confirmPayment = async (orderId: number) => {
        try {
            await pemesananApi.confirmPayment(orderId);
            setTimeout(() => {
                Alert.alert(
                    'Pembayaran Berhasil! ✅',
                    'Tiket Anda telah aktif dan siap digunakan.',
                    [
                        {
                            text: 'Lihat Tiket',
                            onPress: () => navigation.navigate('MyTickets')
                        },
                        {
                            text: 'OK',
                            style: 'default'
                        }
                    ]
                );
            }, 100);
            loadOrders(); // Reload orders after confirmation
        } catch (error) {
            console.error('Error confirming payment:', error);
            setTimeout(() => {
                Alert.alert('Error', 'Gagal mengkonfirmasi pembayaran');
            }, 100);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#FF9800';
            case 'waiting_confirmation': return '#2196F3';
            case 'paid': return '#4CAF50';
            case 'cancelled': return '#F44336';
            default: return '#9E9E9E';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'pending': return 'Belum Bayar';
            case 'waiting_confirmation': return 'Menunggu Konfirmasi';
            case 'paid': return 'Selesai';
            case 'cancelled': return 'Dibatalkan';
            default: return status;
        }
    };

    const formatPrice = (price: number) => {
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getFilteredOrders = () => {
        if (selectedTab === 'all') {
            return orders.filter(order => order.status !== 'cancelled');
        } else if (selectedTab === 'pending') {
            return orders.filter(order => order.status === 'pending' || order.status === 'waiting_confirmation');
        } else if (selectedTab === 'paid') {
            return orders.filter(order => order.status === 'paid');
        } else if (selectedTab === 'cancelled') {
            return orders.filter(order => order.status === 'cancelled');
        }
        return orders;
    };

    const getTabCounts = () => {
        return {
            all: orders.filter(o => o.status !== 'cancelled').length,
            pending: orders.filter(o => o.status === 'pending' || o.status === 'waiting_confirmation').length,
            paid: orders.filter(o => o.status === 'paid').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length,
        };
    };

    const renderTabBar = () => {
        const counts = getTabCounts();
        
        return (
            <View style={styles.tabContainer}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.id}
                        style={[
                            styles.tab,
                            selectedTab === tab.id && styles.activeTab
                        ]}
                        onPress={() => {
                            setSelectedTab(tab.id);
                            loadOrders();
                        }}
                    >
                        <Text style={[
                            styles.tabText,
                            selectedTab === tab.id && styles.activeTabText
                        ]}>
                            {tab.name}
                        </Text>
                        <View style={[
                            styles.tabBadge,
                            selectedTab === tab.id && styles.activeTabBadge
                        ]}>
                            <Text style={[
                                styles.tabBadgeText,
                                selectedTab === tab.id && styles.activeTabBadgeText
                            ]}>
                                {counts[tab.id as keyof typeof counts]}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderOrderCard = ({ item }: { item: Pemesanan }) => {
        return (
            <TouchableOpacity
                style={styles.orderCard}
                onPress={() => navigation.navigate('SimpleOrderDetail', { orderId: item.id })}
            >
                <LinearGradient
                    colors={['#fff', '#f8f9fa']}
                    style={styles.cardGradient}
                >
                    <View style={styles.cardHeader}>
                        <View>
                            <Text style={styles.eventName} numberOfLines={2}>
                                {item.event?.nama_event || 'Event Tidak Ditemukan'}
                            </Text>
                            <Text style={styles.orderDate}>
                                {formatDate(item.created_at)}
                            </Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContent}>
                        <View style={styles.orderInfo}>
                            <Text style={styles.infoLabel}>Kategori:</Text>
                            <Text style={styles.infoValue}>
                                {item.kategoriTiket?.nama_kategori || 'Tiket Reguler'}
                            </Text>
                        </View>
                        <View style={styles.orderInfo}>
                            <Text style={styles.infoLabel}>Jumlah:</Text>
                            <Text style={styles.infoValue}>{item.jumlah_tiket} tiket</Text>
                        </View>
                        <View style={styles.orderInfo}>
                            <Text style={styles.infoLabel}>Total:</Text>
                            <Text style={styles.totalPrice}>{formatPrice(item.total_harga)}</Text>
                        </View>
                    </View>

                    <View style={styles.cardActions}>
                        {(item.status === 'pending' && item.status_pembayaran === 'pending') && (
                            <View style={styles.pendingActions}>
                                <TouchableOpacity
                                    style={styles.payButton}
                                    onPress={() => handlePayment(item.id)}
                                >
                                    <LinearGradient
                                        colors={['#667eea', '#764ba2']}
                                        style={styles.payButtonGradient}
                                    >
                                        <Text style={styles.payButtonText}>Bayar Sekarang</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                                
                                <TouchableOpacity
                                    style={[
                                        styles.cancelButton,
                                        cancelling && selectedOrder?.id === item.id && styles.cancelButtonDisabled
                                    ]}
                                    onPress={() => handleCancelOrder(item)}
                                    disabled={cancelling && selectedOrder?.id === item.id}
                                >
                                    <Text style={[
                                        styles.cancelButtonText,
                                        cancelling && selectedOrder?.id === item.id && styles.cancelButtonTextDisabled
                                    ]}>
                                        {cancelling && selectedOrder?.id === item.id ? 'Membatalkan...' : 'Batalkan'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        
                        {item.status === 'waiting_confirmation' && (
                            <TouchableOpacity
                                style={styles.waitingButton}
                                disabled={true}
                            >
                                <Text style={styles.waitingButtonText}>Menunggu Konfirmasi</Text>
                            </TouchableOpacity>
                        )}
                        
                        {item.status === 'paid' && (
                            <TouchableOpacity
                                style={styles.ticketButton}
                                onPress={() => navigation.navigate('MyTickets')}
                            >
                                <Text style={styles.ticketButtonText}>Lihat Tiket</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#667eea" />
                <Text style={styles.loadingText}>Memuat pesanan...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.headerTitle}>Pesanan Saya</Text>
                        <Text style={styles.headerSubtitle}>Kelola semua pesanan tiket Anda</Text>
                    </View>
                </View>
            </LinearGradient>

            {renderTabBar()}

            <FlatList
                data={getFilteredOrders()}
                renderItem={renderOrderCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    loading ? null : (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📋</Text>
                            <Text style={styles.emptyTitle}>
                                {selectedTab === 'all' ? 'Belum Ada Pesanan Aktif' : 
                                 selectedTab === 'pending' ? 'Tidak Ada Pesanan Belum Bayar' :
                                 selectedTab === 'paid' ? 'Tidak Ada Pesanan Selesai' :
                                 'Tidak Ada Pesanan Dibatalkan'}
                            </Text>
                            <Text style={styles.emptySubtext}>
                                {selectedTab === 'all' ? 
                                    'Mulai pesan tiket event favorit Anda!\n\nKemungkinan penyebab:\n• Belum pernah melakukan pemesanan\n• Semua data pesanan telah dihapus\n• Database sedang kosong\n\nPesanan akan muncul di sini setelah Anda melakukan pemesanan. Jelajahi berbagai event menarik dan dapatkan tiket dengan mudah.' :
                                 selectedTab === 'pending' ? 
                                    'Semua pesanan Anda sudah dibayar atau diproses.\n\nKemungkinan:\n• Tidak ada pesanan yang menunggu pembayaran\n• Semua pesanan sudah selesai\n• Data pesanan telah dihapus\n\nJika Anda baru saja melakukan pesanan, tunggu beberapa saat dan refresh halaman ini.' :
                                 selectedTab === 'paid' ? 
                                    'Belum ada pesanan yang selesai dibayar.\n\nKemungkinan:\n• Belum ada pembayaran yang dikonfirmasi\n• Semua pesanan masih dalam proses\n• Data pesanan telah dihapus\n\nSelesaikan pembayaran untuk pesanan yang belum bayar agar tiket Anda dapat digunakan.' :
                                    'Tidak ada pesanan yang dibatalkan.\n\nKemungkinan:\n• Semua pesanan masih aktif atau sudah selesai\n• Belum pernah membatalkan pesanan\n• Data pesanan telah dihapus\n\nSemua pesanan Anda masih aktif atau sudah selesai diproses.'}
                            </Text>
                            
                            {/* Enhanced Empty State Actions */}
                            <View style={styles.emptyActionsContainer}>
                                {/* Refresh Button */}
                                <TouchableOpacity
                                    style={styles.refreshButton}
                                    onPress={onRefresh}
                                >
                                    <LinearGradient
                                        colors={['#4ECDC4', '#44A08D']}
                                        style={styles.refreshButtonGradient}
                                    >
                                        <Text style={styles.refreshButtonText}>🔄 Refresh Pesanan</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                                
                                {/* Explore Events Button */}
                                {selectedTab === 'all' && (
                                    <TouchableOpacity
                                        style={styles.exploreButton}
                                        onPress={() => navigation.navigate('CustomerHome')}
                                    >
                                        <LinearGradient
                                            colors={['#667eea', '#764ba2']}
                                            style={styles.exploreButtonGradient}
                                        >
                                            <Text style={styles.exploreButtonText}>🎯 Jelajahi Event</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    )
                }
            />
            
            {/* Cancel Order Modal */}
            <CancelOrderModal
                visible={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                onConfirm={confirmCancelOrder}
                loading={cancelling}
                orderData={selectedOrder}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        paddingTop: 50,
        paddingBottom: 30,
        paddingHorizontal: 20,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },

    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        marginHorizontal: 5,
    },
    activeTab: {
        backgroundColor: '#667eea',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginRight: 8,
    },
    activeTabText: {
        color: '#fff',
    },
    tabBadge: {
        backgroundColor: '#e0e0e0',
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        minWidth: 20,
        alignItems: 'center',
    },
    activeTabBadge: {
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    tabBadgeText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#666',
    },
    activeTabBadgeText: {
        color: '#fff',
    },
    listContainer: {
        padding: 20,
    },
    orderCard: {
        marginBottom: 15,
        borderRadius: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    cardGradient: {
        borderRadius: 15,
        padding: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    eventName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
        marginRight: 10,
    },
    orderDate: {
        fontSize: 14,
        color: '#666',
        marginTop: 5,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    cardContent: {
        marginBottom: 15,
    },
    orderInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    infoLabel: {
        fontSize: 14,
        color: '#666',
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    totalPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#667eea',
    },
    cardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    pendingActions: {
        flexDirection: 'column',
        alignItems: 'stretch',
        width: '100%',
        gap: 8,
    },
    payButton: {
        borderRadius: 20,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    payButtonGradient: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        borderWidth: 1,
        borderColor: '#E74C3C',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
        alignItems: 'center',
    },
    cancelButtonDisabled: {
        backgroundColor: 'rgba(149, 165, 166, 0.1)',
        borderColor: '#95A5A6',
        opacity: 0.6,
    },
    cancelButtonText: {
        color: '#E74C3C',
        fontSize: 14,
        fontWeight: 'bold',
    },
    cancelButtonTextDisabled: {
        color: '#95A5A6',
    },
    ticketButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
    },
    ticketButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    waitingButton: {
        backgroundColor: '#9E9E9E',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
        opacity: 0.7,
    },
    waitingButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 80,
        marginBottom: 20,
        opacity: 0.6,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
    },
    emptyActionsContainer: {
        width: '100%',
        alignItems: 'center',
        gap: 12,
        marginTop: 16,
    },

    exploreButton: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
        width: '100%',
    },
    exploreButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    exploreButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    refreshButton: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
        width: '100%',
    },
    refreshButtonGradient: {
        paddingHorizontal: 32,
        paddingVertical: 16,
    },
    refreshButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default MyOrdersScreen;