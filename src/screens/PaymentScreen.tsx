import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { pemesananApi } from '../api/pemesanan';
import { tiketApi } from '../api/tiket';
import { uploadPaymentProofBlob } from '../utils/uploadServiceBlob';

interface PaymentScreenProps {
    navigation: any;
    route: any;
}

const PaymentScreen: React.FC<PaymentScreenProps> = ({ navigation, route }) => {
    const [orderData, setOrderData] = useState<any>(null);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(true);

    const pemesananId = route.params?.pemesananId;

    useEffect(() => {
        loadOrderData();
    }, []);

    const loadOrderData = async () => {
        try {
            setLoading(true);
            
            if (!pemesananId) {
                throw new Error('ID pemesanan tidak ditemukan');
            }
            
            const data = await pemesananApi.getById(pemesananId);
            setOrderData(data);
        } catch (error: any) {
            let errorMessage = 'Gagal memuat data pesanan';
            if (error && error.response && error.response.status === 404) {
                errorMessage = 'Pesanan tidak ditemukan. Silakan periksa kembali.';
            } else if (error && error.response && error.response.status >= 500) {
                errorMessage = 'Server bermasalah. Coba lagi nanti.';
            }
            
            Alert.alert('Error', errorMessage, [
                {
                    text: 'Coba Lagi',
                    onPress: () => loadOrderData()
                },
                {
                    text: 'Kembali',
                    style: 'cancel',
                    onPress: () => navigation.goBack()
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const selectImage = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 1024,
                maxHeight: 1024,
            },
            (response) => {
                if (response.didCancel || response.errorCode) {
                    return;
                }

                if (response.assets && response.assets[0]) {
                    const asset = response.assets[0];
                    setSelectedImage({
                        uri: asset.uri,
                        type: asset.type,
                        fileName: asset.fileName || 'bukti.jpg',
                    });
                }
            }
        );
    };

    const uploadProof = async () => {
        if (!selectedImage) {
            Alert.alert('Error', 'Pilih bukti pembayaran terlebih dahulu');
            return;
        }

        // Get ticket ID from tikets array (backend expects ticket ID, not pemesanan ID)
        let ticketId = null;
        
        if (orderData?.tikets && Array.isArray(orderData.tikets) && orderData.tikets.length > 0) {
            ticketId = orderData.tikets[0].id;
        } else {
            Alert.alert('Error', 'Data tiket tidak ditemukan. Silakan coba lagi.');
            return;
        }

        setUploading(true);

        try {
            console.log('📤 Memulai proses upload...');
            console.log('Gambar terpilih:', selectedImage);
            console.log('Ticket ID:', ticketId);
            
            // Gunakan upload service baru dengan rn-fetch-blob
            const result = await uploadPaymentProofBlob(
                ticketId,
                selectedImage.uri,
                selectedImage.fileName || `bukti_${Date.now()}.jpg`,
                selectedImage.type || 'image/jpeg'
            );
            
            if (result.success) {
                console.log('✅ Upload berhasil:', result);
                
                Alert.alert(
                    'Berhasil!',
                    result.message || 'Bukti transfer berhasil diupload. Menunggu verifikasi admin.',
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.navigate('MyTickets')
                        }
                    ]
                );
            } else {
                throw new Error(result.error || 'Upload gagal');
            }

        } catch (error: any) {
            console.log('🔍 DETAIL ERROR:');
            console.log('Error lengkap:', error);
            
            let errorMessage = 'Gagal upload bukti pembayaran.';
            
            if (error.message) {
                if (error.message.includes('Token autentikasi tidak ditemukan') || error.message.includes('No authentication token')) {
                    errorMessage = 'Sesi login berakhir. Silakan login kembali.';
                } else if (error.message.includes('Network request failed') || error.message.includes('network')) {
                    errorMessage = 'Masalah jaringan terdeteksi.\n\nCoba:\n• Periksa koneksi internet\n• Restart aplikasi\n• Coba lagi dalam beberapa menit\n\nJika masalah berlanjut, backend mungkin tidak berjalan.';
                } else if (error.message.includes('timeout')) {
                    errorMessage = 'Upload timeout. File terlalu besar atau koneksi lambat.\n\nCoba:\n• Pilih gambar yang lebih kecil\n• Periksa koneksi internet\n• Coba lagi nanti';
                } else if (error.message.includes('404') || error.message.includes('tidak ditemukan')) {
                    errorMessage = 'Tiket tidak ditemukan atau endpoint salah.';
                } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
                    errorMessage = 'Sesi login berakhir. Silakan login kembali.';
                } else if (error.message.includes('422') || error.message.includes('validasi')) {
                    errorMessage = 'Validasi gagal. Periksa format file dan ukuran.';
                } else if (error.message.includes('413')) {
                    errorMessage = 'File terlalu besar. Maksimal 10MB.';
                } else if (error.message.includes('500')) {
                    errorMessage = 'Server bermasalah. Silakan coba lagi nanti.';
                } else {
                    errorMessage = error.message;
                }
            }
            
            Alert.alert('Error Upload', errorMessage);
        } finally {
            setUploading(false);
        }
    };

    const formatPrice = (price: number) => {
        return `Rp ${price.toLocaleString('id-ID')}`;
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4ECDC4" />
                    <Text style={styles.loadingText}>Memuat data...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Upload Bukti Pembayaran</Text>
                </View>

                {/* Order Info */}
                {orderData && (
                    <View style={styles.orderCard}>
                        <Text style={styles.orderTitle}>{orderData.event?.nama_event}</Text>
                        <Text style={styles.orderDetail}>
                            Kategori: {
                                orderData.kategoriTiket?.nama_kategori || 
                                orderData.kategori_tiket?.nama_kategori || 
                                orderData.tikets?.[0]?.kategoriTiket?.nama_kategori ||
                                orderData.tikets?.[0]?.kategori_tiket?.nama_kategori ||
                                orderData.event?.kategoriTiket?.nama_kategori ||
                                'Tidak tersedia'
                            }
                        </Text>
                        <Text style={styles.orderDetail}>
                            Jumlah: {orderData.jumlah_tiket} tiket
                        </Text>
                        <Text style={styles.orderDetail}>
                            Total: {formatPrice(Number(orderData.total_harga) || 0)}
                        </Text>
                        <Text style={styles.orderDetail}>
                            Status: {orderData.status_pembayaran}
                        </Text>
                        {orderData.kode_booking && (
                            <Text style={styles.orderDetail}>
                                Kode Booking: {orderData.kode_booking}
                            </Text>
                        )}
                    </View>
                )}

                {/* Bank Info */}
                <View style={styles.bankCard}>
                    <Text style={styles.bankTitle}>Transfer ke:</Text>
                    <Text style={styles.bankDetail}>Bank BCA</Text>
                    <Text style={styles.bankDetail}>No. Rek: 1234567890</Text>
                    <Text style={styles.bankDetail}>A.n: PT Event Organizer</Text>
                </View>

                {/* Upload Section */}
                <View style={styles.uploadCard}>
                    <Text style={styles.uploadTitle}>Bukti Pembayaran</Text>
                    
                    {selectedImage ? (
                        <View style={styles.imagePreview}>
                            <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
                            <Text style={styles.imageName}>{selectedImage.fileName}</Text>
                        </View>
                    ) : (
                        <View style={styles.uploadPlaceholder}>
                            <Text style={styles.uploadIcon}>📷</Text>
                            <Text style={styles.uploadText}>Belum ada gambar dipilih</Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={selectImage}
                        disabled={uploading}
                    >
                        <Text style={styles.selectButtonText}>
                            {selectedImage ? 'Ganti Gambar' : 'Pilih Gambar'}
                        </Text>
                    </TouchableOpacity>

                    {selectedImage && (
                        <TouchableOpacity
                            style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
                            onPress={uploadProof}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.uploadButtonText}>Upload Bukti</Text>
                            )}
                        </TouchableOpacity>
                    )}
                </View>

                {/* Instructions */}
                <View style={styles.instructionsCard}>
                    <Text style={styles.instructionsTitle}>Petunjuk:</Text>
                    <Text style={styles.instructionText}>1. Transfer sesuai nominal yang tertera</Text>
                    <Text style={styles.instructionText}>2. Foto/screenshot bukti transfer</Text>
                    <Text style={styles.instructionText}>3. Upload bukti pembayaran</Text>
                    <Text style={styles.instructionText}>4. Tunggu verifikasi admin (1x24 jam)</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    backIcon: {
        fontSize: 20,
        color: '#333',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    orderCard: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    orderTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    orderDetail: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    bankCard: {
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 0,
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    bankTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    bankDetail: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    uploadCard: {
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 0,
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    imagePreview: {
        alignItems: 'center',
        marginBottom: 16,
    },
    previewImage: {
        width: 200,
        height: 200,
        borderRadius: 8,
        marginBottom: 8,
    },
    imageName: {
        fontSize: 12,
        color: '#666',
    },
    uploadPlaceholder: {
        alignItems: 'center',
        padding: 32,
        borderWidth: 2,
        borderColor: '#ddd',
        borderStyle: 'dashed',
        borderRadius: 8,
        marginBottom: 16,
    },
    uploadIcon: {
        fontSize: 48,
        marginBottom: 8,
    },
    uploadText: {
        fontSize: 14,
        color: '#666',
    },
    selectButton: {
        backgroundColor: '#4ECDC4',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    selectButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    uploadButton: {
        backgroundColor: '#2ECC71',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 12,
    },
    uploadButtonDisabled: {
        opacity: 0.6,
    },
    uploadButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    instructionsCard: {
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 0,
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    instructionText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 6,
        paddingLeft: 8,
    },
});

export default PaymentScreen;