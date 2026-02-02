import React, { Component, ReactNode } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: any;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI
        return {
            hasError: true,
            error,
            errorInfo: null,
        };
    }

    componentDidCatch(error: Error, errorInfo: any) {
        // Log error details
        console.error('🚨 ErrorBoundary caught an error:', error);
        console.error('🚨 Error info:', errorInfo);
        
        this.setState({
            error,
            errorInfo,
        });
    }

    handleRetry = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <View style={styles.container}>
                    <LinearGradient
                        colors={['#667eea', '#764ba2']}
                        style={styles.header}
                    >
                        <Text style={styles.headerTitle}>Oops! Terjadi Kesalahan</Text>
                        <Text style={styles.headerSubtitle}>
                            Aplikasi mengalami masalah tak terduga
                        </Text>
                    </LinearGradient>

                    <ScrollView style={styles.content}>
                        <View style={styles.errorCard}>
                            <Text style={styles.errorIcon}>⚠️</Text>
                            <Text style={styles.errorTitle}>Aplikasi Bermasalah</Text>
                            <Text style={styles.errorMessage}>
                                Terjadi kesalahan yang menyebabkan aplikasi tidak dapat berjalan normal. 
                                Ini biasanya disebabkan oleh:
                            </Text>
                            
                            <View style={styles.causesList}>
                                <Text style={styles.causeItem}>• Koneksi internet tidak stabil</Text>
                                <Text style={styles.causeItem}>• Server sedang bermasalah</Text>
                                <Text style={styles.causeItem}>• Data yang tidak valid</Text>
                                <Text style={styles.causeItem}>• Memori perangkat penuh</Text>
                            </View>

                            {__DEV__ && this.state.error && (
                                <View style={styles.debugInfo}>
                                    <Text style={styles.debugTitle}>Debug Info (Development):</Text>
                                    <Text style={styles.debugText}>
                                        {this.state.error.toString()}
                                    </Text>
                                    {this.state.errorInfo && (
                                        <Text style={styles.debugText}>
                                            {this.state.errorInfo.componentStack}
                                        </Text>
                                    )}
                                </View>
                            )}
                        </View>

                        <View style={styles.solutionCard}>
                            <Text style={styles.solutionTitle}>💡 Solusi yang Bisa Dicoba:</Text>
                            <Text style={styles.solutionItem}>1. Tekan tombol "Coba Lagi" di bawah</Text>
                            <Text style={styles.solutionItem}>2. Periksa koneksi internet Anda</Text>
                            <Text style={styles.solutionItem}>3. Tutup dan buka kembali aplikasi</Text>
                            <Text style={styles.solutionItem}>4. Restart perangkat jika masalah berlanjut</Text>
                        </View>
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.retryButton}
                            onPress={this.handleRetry}
                        >
                            <LinearGradient
                                colors={['#4ECDC4', '#44A08D']}
                                style={styles.retryButtonGradient}
                            >
                                <Text style={styles.retryButtonText}>🔄 Coba Lagi</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }

        return this.props.children;
    }
}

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
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    errorCard: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    errorIcon: {
        fontSize: 48,
        textAlign: 'center',
        marginBottom: 15,
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginBottom: 15,
    },
    errorMessage: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        textAlign: 'center',
        marginBottom: 20,
    },
    causesList: {
        backgroundColor: '#FFF3E0',
        borderRadius: 10,
        padding: 15,
        marginBottom: 20,
    },
    causeItem: {
        fontSize: 14,
        color: '#E65100',
        marginBottom: 5,
        lineHeight: 20,
    },
    debugInfo: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        padding: 15,
        marginTop: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#dc3545',
    },
    debugTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#dc3545',
        marginBottom: 10,
    },
    debugText: {
        fontSize: 12,
        color: '#666',
        fontFamily: 'monospace',
        lineHeight: 16,
    },
    solutionCard: {
        backgroundColor: '#E8F5E8',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#4CAF50',
    },
    solutionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2E7D32',
        marginBottom: 15,
    },
    solutionItem: {
        fontSize: 14,
        color: '#388E3C',
        marginBottom: 8,
        lineHeight: 20,
    },
    actions: {
        padding: 20,
        paddingBottom: 30,
    },
    retryButton: {
        borderRadius: 15,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    retryButtonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ErrorBoundary;