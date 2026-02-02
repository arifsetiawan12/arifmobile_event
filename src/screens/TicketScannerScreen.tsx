import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Dimensions,
    StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';
import { tiketApi } from '../api/tiket';

const { width, height } = Dimensions.get('window');

interface TicketScannerScreenProps {
    navigation: any;
    route: any;
}

const TicketScannerScreen: React.FC<TicketScannerScreenProps> = ({ navigation, route }) => {
    const [scanning, setScanning] = useState(false);
    const [scannedData, setScannedData] = useState<string | null>(null);

    useEffect(() => {
        // Set status bar style for scanner
        StatusBar.setBarStyle('light-content');
        return () => {
            StatusBar.setBarStyle('default');
        };
    }, []);

    const handleScanResult = async (qrCode: string) => {
        if (scanning) return; // Prevent multiple scans
        
        try {
            setScanning(true);
            setScannedData(qrCode);
            
            console.log('🔍 Scanning QR Code:', qrCode);
            
            // Validate the ticket using the API
            const ticket = await tiketApi.validateTicket(qrCode);
            
            console.log('✅ Ticket validated:', ticket);
            
            // Navigate to ticket validation screen with the validated ticket
            navigation.navigate('TicketValidation', { 
                ticket: ticket,
                qrCode: qrCode 
            });
            
        } catch (error: any) {
            console.error('❌ Ticket validation failed:', error);
            
            let errorMessage = 'QR Code tidak valid atau tiket tidak ditemukan';
            
            if (error.response?.status === 404) {
                errorMessage = 'Tiket tidak ditemukan';
            } else if (error.response?.status === 400) {
                errorMessage = 'Tiket sudah digunakan atau tidak valid';
            } else if (error.response?.status === 401) {
                errorMessage = 'Anda tidak memiliki izin untuk memvalidasi tiket';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            Alert.alert(
                'Validasi Gagal',
                errorMessage,
                [
                    {
                        text: 'Scan Lagi',
                        onPress: () => {
                            setScanning(false);
                            setScannedData(null);
                        }
                    },
                    {
                        text: 'Kembali',
                        onPress: () => navigation.goBack(),
                        style: 'cancel'
                    }
                ]
            );
        } finally {
            setScanning(false);
        }
    };

    const handleManualInput = () => {
        Alert.prompt(
            'Input Manual',
            'Masukkan kode tiket secara manual:',
            [
                {
                    text: 'Batal',
                    style: 'cancel'
                },
                {
                    text: 'Validasi',
                    onPress: (text?: string) => {
                        if (text && text.trim()) {
                            handleScanResult(text.trim());
                        }
                    }
                }
            ],
            'plain-text'
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#667eea" />
            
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
                        <Text style={styles.backButtonText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Scanner Tiket</Text>
                    <View style={styles.placeholder} />
                </View>
            </LinearGradient>

            {/* Scanner Area */}
            <View style={styles.scannerContainer}>
                <View style={styles.scannerFrame}>
                    <View style={styles.scannerOverlay}>
                        <Text style={styles.scannerText}>
                            {scanning ? 'Memvalidasi tiket...' : 'Arahkan kamera ke QR Code tiket'}
                        </Text>
                        
                        {scannedData && (
                            <View style={styles.scannedDataContainer}>
                                <Text style={styles.scannedDataLabel}>Data yang dipindai:</Text>
                                <Text style={styles.scannedDataText}>{scannedData}</Text>
                            </View>
                        )}
                    </View>
                    
                    {/* Scanner Frame Corners */}
                    <View style={[styles.corner, styles.topLeft]} />
                    <View style={[styles.corner, styles.topRight]} />
                    <View style={[styles.corner, styles.bottomLeft]} />
                    <View style={[styles.corner, styles.bottomRight]} />
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.scanButton]}
                    onPress={() => {
                        // Simulate QR scan for demo purposes
                        // In real implementation, this would trigger camera
                        const demoQR = `TICKET_${Date.now()}`;
                        handleScanResult(demoQR);
                    }}
                    disabled={scanning}
                >
                    <LinearGradient
                        colors={scanning ? ['#95A5A6', '#7F8C8D'] : ['#4ECDC4', '#44A08D']}
                        style={styles.actionButtonGradient}
                    >
                        <Text style={styles.actionButtonText}>
                            {scanning ? 'Memvalidasi...' : '📷 Scan QR Code'}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, styles.manualButton]}
                    onPress={handleManualInput}
                    disabled={scanning}
                >
                    <Text style={styles.manualButtonText}>⌨️ Input Manual</Text>
                </TouchableOpacity>
            </View>

            {/* Instructions */}
            <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsTitle}>Cara Menggunakan:</Text>
                <Text style={styles.instructionText}>• Arahkan kamera ke QR code pada tiket</Text>
                <Text style={styles.instructionText}>• Pastikan QR code terlihat jelas dalam frame</Text>
                <Text style={styles.instructionText}>• Atau gunakan input manual jika diperlukan</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.colors.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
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
        fontSize: 24,
        color: '#fff',
        fontWeight: 'bold',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: THEME.typography.bold,
        color: '#fff',
    },
    placeholder: {
        width: 40,
    },
    scannerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    scannerFrame: {
        width: width * 0.7,
        height: width * 0.7,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scannerOverlay: {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#4ECDC4',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    scannerText: {
        fontSize: 16,
        color: THEME.colors.textSecondary,
        textAlign: 'center',
        fontWeight: THEME.typography.medium,
    },
    scannedDataContainer: {
        marginTop: 20,
        padding: 15,
        backgroundColor: 'rgba(78, 205, 196, 0.1)',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#4ECDC4',
    },
    scannedDataLabel: {
        fontSize: 12,
        color: THEME.colors.textSecondary,
        marginBottom: 5,
    },
    scannedDataText: {
        fontSize: 14,
        color: THEME.colors.textPrimary,
        fontWeight: THEME.typography.semibold,
        fontFamily: 'monospace',
    },
    corner: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderColor: '#4ECDC4',
        borderWidth: 3,
    },
    topLeft: {
        top: -10,
        left: -10,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    topRight: {
        top: -10,
        right: -10,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
    },
    bottomLeft: {
        bottom: -10,
        left: -10,
        borderRightWidth: 0,
        borderTopWidth: 0,
    },
    bottomRight: {
        bottom: -10,
        right: -10,
        borderLeftWidth: 0,
        borderTopWidth: 0,
    },
    actionContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
        gap: 15,
    },
    actionButton: {
        borderRadius: 15,
        overflow: 'hidden',
    },
    scanButton: {
        ...THEME.shadows.md,
    },
    actionButtonGradient: {
        paddingVertical: 15,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#fff',
    },
    manualButton: {
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        borderWidth: 2,
        borderColor: '#667eea',
        paddingVertical: 15,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    manualButtonText: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: '#667eea',
    },
    instructionsContainer: {
        paddingHorizontal: 20,
        paddingBottom: 30,
        backgroundColor: THEME.colors.surface,
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 15,
        padding: 20,
        ...THEME.shadows.sm,
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: 10,
    },
    instructionText: {
        fontSize: 14,
        color: THEME.colors.textSecondary,
        marginBottom: 5,
        lineHeight: 20,
    },
});

export default TicketScannerScreen;
 