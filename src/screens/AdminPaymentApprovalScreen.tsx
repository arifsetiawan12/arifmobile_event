import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Image,
    RefreshControl,
    Modal,
    TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { tiketApi } from '../api/tiket';
import { notificationService } from '../services/NotificationService';
import { API_CONFIG } from '../constants/config';
import type { Tiket } from '../types';

interface AdminPaymentApprovalScreenProps {
    navigation: any;
}

const AdminPaymentApprovalScreen: React.FC<AdminPaymentApprovalScreenProps> = ({ navigation }) => {
    const [pendingTickets, setPendingTickets] = useState<Tiket[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [processing, setProcessing] = useState<number | null>(null);
    const [rejectModalVisible, setRejectModalVisible] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<Tiket | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        loadPendingTickets();
    }, []);

    const loadPendingTickets = async () => {
        try {
            setLoading(true);
            console.log('Loading pending tickets...');
            
            // Add timeout wrapper for the API call
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Request timeout - server took too long to respond')), 30000);
            });
            
            const apiPromise = tiketApi.getPendingVerification();
            
            // Race between API call and timeout
            const ticketsResponse = await Promise.race([apiPromise, timeoutPromise]) as any;
            const tickets = ticketsResponse.data || [];
            console.log('Loaded pending tickets:', tickets.length, 'items');
            setPendingTickets(tickets);
        } catch (error: any) {
            console.error('Error loading pending tickets:', error);
            console.error('Error response:', error.response?.data);
            
            let errorMessage = 'Gagal memuat daftar tiket pending';
            
            if (error.message.includes('timeout')) {
                errorMessage = 'Koneksi timeout. Server membutuhkan waktu terlalu lama untuk merespons. Silakan coba lagi.';
            } else if (error.response?.status === 500) {
                errorMessage = 'Server sedang bermasalah. Silakan coba lagi dalam beberapa menit.';
            } else if (error.response?.status === 401) {
                errorMessage = 'Sesi login Anda telah berakhir. Silakan login kembali.';
            } else if (error.response?.status === 403) {
                errorMessage = 'Anda tidak memiliki izin untuk mengakses halaman ini.';
            } else if (!error.response) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else {
                errorMessage = error.response?.data?.message || error.message || errorMessage;
            }
            
            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadPendingTickets();
    };

    const handleApprovePayment = async (ticket: Tiket) => {
        Alert.alert(
            'Konfirmasi Persetujuan Pembayaran',
            `Apakah Anda yakin ingin menyetujui pembayaran untuk tiket ${ticket.kode_tiket}?`,
            [
                { text: 'Batal', style: 'cancel' },
                { text: 'Ya, Setujui', onPress: () => approvePayment(ticket) },
            ]
        );
    };

    const approvePayment = async (ticket: Tiket) => {
        try {
            setProcessing(ticket.id);
            console.log('Approving payment for ticket:', ticket.id, ticket.kode_tiket);
            
            const result = await tiketApi.verifyPayment(ticket.id, { status: 'verified' });
            console.log('Payment verification result:', result);
            
            // Send notification to customer
            await notificationService.simulatePaymentApproval(
                ticket.pemesanan?.kode_booking || ticket.kode_tiket,
                ticket.pemesanan?.event?.nama_event || 'Event'
            );

            Alert.alert(
                'Berhasil! ✅', 
                `Pembayaran untuk tiket ${ticket.kode_tiket} telah disetujui!\n\n✓ Status tiket diubah menjadi "Verified"\n✓ Customer dapat menggunakan tiket\n✓ Customer akan menerima notifikasi`,
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            console.log('Payment approved successfully, reloading pending tickets...');
                            loadPendingTickets();
                        }
                    }
                ]
            );
        } catch (error: any) {
            console.error('Error approving payment:', error);
            console.error('Error response:', error.response?.data);
            Alert.alert('Error', 'Gagal menyetujui pembayaran: ' + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(null);
        }
    };

    const handleRejectPayment = (ticket: Tiket) => {
        setSelectedTicket(ticket);
        setRejectionReason('');
        setRejectModalVisible(true);
    };

    const rejectPayment = async () => {
        if (!selectedTicket || !rejectionReason.trim()) {
            Alert.alert('Error', 'Silakan masukkan alasan penolakan');
            return;
        }

        try {
            setProcessing(selectedTicket.id);
            await tiketApi.verifyPayment(selectedTicket.id, { 
                status: 'rejected', 
                catatan_admin: rejectionReason 
            });
            
            // Send notification to customer
            await notificationService.simulatePaymentRejection(
                selectedTicket.pemesanan?.kode_booking || selectedTicket.kode_tiket,
                selectedTicket.pemesanan?.event?.nama_event || 'Event',
                rejectionReason
            );

            Alert.alert('Berhasil', 'Pembayaran telah ditolak dan customer akan menerima notifikasi');
            setRejectModalVisible(false);
            setSelectedTicket(null);
            loadPendingTickets();
        } catch (error) {
            console.error('Error rejecting payment:', error);
            Alert.alert('Error', 'Gagal menolak pembayaran');
        } finally {
            setProcessing(null);
        }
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

    const renderTicketCard = ({ item }: { item: Tiket }) => {
        const buktiTransferUrl = item.bukti_transfer_url || 
            (item.bukti_transfer ? `${API_CONFIG.BASE_URL.replace('/api', '')}/storage/${item.bukti_transfer}` : null);

        return (
            <View style={styles.card}>
                <LinearGradient
                    colors={['#ffffff', '#f8f9ff']}
                    style={styles.cardGradient}
                >
                    {/* Header */}
                    <View style={styles.cardHeader}>
                        <View style={styles.ticketInfo}>
                            <Text style={styles.ticketCode}>{item.kode_tiket}</Text>
                            <Text style={styles.eventName}>
                                {item.pemesanan?.event?.nama_event || 'Event'}
                            </Text>
                        </View>
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>Pending</Text>
                        </View>
                    </View>

                    {/* Customer Info */}
                    <View style={styles.customerInfo}>
                        <Text style={styles.customerName}>
                            👤 {item.pemesanan?.user?.name || 'Customer'}
                        </Text>
                        <Text style={styles.uploadDate}>
                            📅 Upload: {item.tanggal_upload_bukti ? formatDate(item.tanggal_upload_bukti) : '-'}
                        </Text>
                    </View>

                    {/* Payment Proof */}
                    {buktiTransferUrl && (
                        <View style={styles.proofSection}>
                            <Text style={styles.proofLabel}>Bukti Transfer:</Text>
                            <TouchableOpacity 
                                style={styles.proofImageContainer}
                                onPress={() => {
                                    // TODO: Implement image viewer
                                    Alert.alert('Info', 'Fitur preview gambar akan segera tersedia');
                                }}
                            >
                                <Image 
                                    source={{ uri: buktiTransferUrl }} 
                                    style={styles.proofImage}
                                    resizeMode="cover"
                                />
                                <View style={styles.imageOverlay}>
                                    <Text style={styles.imageOverlayText}>Tap untuk melihat</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Actions */}
                    <View style={styles.cardActions}>
                        <TouchableOpacity
                            style={styles.rejectButton}
                            onPress={() => handleRejectPayment(item)}
                            disabled={processing === item.id}
                        >
                            <Text style={styles.rejectButtonText}>Tolak</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={[styles.approveButton, processing === item.id && styles.processingButton]}
                            onPress={() => handleApprovePayment(item)}
                            disabled={processing === item.id}
                        >
                            <LinearGradient
                                colors={processing === item.id ? ['#cccccc', '#999999'] : ['#4CAF50', '#66BB6A']}
                                style={styles.approveButtonGradient}
                            >
                                {processing === item.id ? (
                                    <View style={styles.processingContent}>
                                        <ActivityIndicator color="#fff" size="small" />
                                        <Text style={styles.approveButtonText}>Memproses...</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.approveButtonText}>✓ Setujui</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </View>
        );
    };

    return (
        <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.container}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Verifikasi Pembayaran</Text>
                <View style={styles.headerRight} />
            </View>

            {/* Content */}
            <View style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#667eea" />
                        <Text style={styles.loadingText}>Memuat tiket pending...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={pendingTickets}
                        renderItem={renderTicketCard}
                        keyExtractor={(item) => item.id.toString()}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>✅ Tidak ada tiket yang perlu diverifikasi</Text>
                                <Text style={styles.emptySubtext}>Semua pembayaran sudah diproses</Text>
                            </View>
                        }
                        contentContainerStyle={styles.listContainer}
                    />
                )}
            </View>

            {/* Rejection Modal */}
            <Modal
                visible={rejectModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setRejectModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Tolak Pembayaran</Text>
                        <Text style={styles.modalSubtitle}>
                            Masukkan alasan penolakan untuk tiket {selectedTicket?.kode_tiket}
                        </Text>
                        
                        <TextInput
                            style={styles.textInput}
                            value={rejectionReason}
                            onChangeText={setRejectionReason}
                            placeholder="Masukkan alasan penolakan..."
                            multiline
                            numberOfLines={4}
                        />
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.modalCancelButton}
                                onPress={() => setRejectModalVisible(false)}
                            >
                                <Text style={styles.modalCancelText}>Batal</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={styles.modalRejectButton}
                                onPress={rejectPayment}
                                disabled={processing !== null}
                            >
                                <Text style={styles.modalRejectText}>
                                    {processing ? 'Memproses...' : 'Tolak Pembayaran'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    headerRight: {
        width: 40,
    },
    content: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        paddingTop: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    listContainer: {
        padding: 20,
    },
    card: {
        marginBottom: 16,
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardGradient: {
        padding: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    ticketInfo: {
        flex: 1,
    },
    ticketCode: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 4,
    },
    eventName: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    statusBadge: {
        backgroundColor: '#f39c12',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    customerInfo: {
        marginBottom: 16,
    },
    customerName: {
        fontSize: 14,
        color: '#2c3e50',
        marginBottom: 4,
    },
    uploadDate: {
        fontSize: 12,
        color: '#7f8c8d',
    },
    proofSection: {
        marginBottom: 20,
    },
    proofLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2c3e50',
        marginBottom: 8,
    },
    proofImageContainer: {
        position: 'relative',
        borderRadius: 8,
        overflow: 'hidden',
    },
    proofImage: {
        width: '100%',
        height: 120,
        backgroundColor: '#f8f9fa',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 8,
        alignItems: 'center',
    },
    imageOverlayText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
    },
    rejectButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#F44336',
        alignItems: 'center',
    },
    rejectButtonText: {
        fontSize: 14,
        color: '#F44336',
        fontWeight: '600',
    },
    approveButton: {
        flex: 2,
        borderRadius: 12,
    },
    processingButton: {
        opacity: 0.6,
    },
    approveButtonGradient: {
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    approveButtonText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: 'bold',
    },
    processingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#7f8c8d',
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        width: '100%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 20,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        textAlignVertical: 'top',
        marginBottom: 20,
        minHeight: 80,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modalCancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        alignItems: 'center',
    },
    modalCancelText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '600',
    },
    modalRejectButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: '#F44336',
        alignItems: 'center',
    },
    modalRejectText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: 'bold',
    },
});

export default AdminPaymentApprovalScreen;