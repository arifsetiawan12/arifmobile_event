// Upload optimizer untuk React Native
import { Alert } from 'react-native';

// Image compression utilities
export const compressImage = async (imageUri: string): Promise<{
    uri: string;
    size: number;
    compressed: boolean;
}> => {
    try {
        // Import image resizer if available
        let ImageResizer;
        try {
            ImageResizer = require('react-native-image-resizer');
        } catch (importError) {
            console.log('📷 Image resizer not available, using original image');
            return {
                uri: imageUri,
                size: 0,
                compressed: false,
            };
        }

        console.log('📷 Compressing image for better upload performance...');
        
        const compressedImage = await ImageResizer.createResizedImage(
            imageUri,
            1024, // max width
            1024, // max height
            'JPEG',
            80, // quality
            0, // rotation
            undefined, // output path
            false, // keep meta
            {
                mode: 'contain',
                onlyScaleDown: true,
            }
        );

        console.log('✅ Image compressed successfully:', {
            original: imageUri,
            compressed: compressedImage.uri,
            size: compressedImage.size,
        });

        return {
            uri: compressedImage.uri,
            size: compressedImage.size,
            compressed: true,
        };
    } catch (error: any) {
        console.log('⚠️ Image compression failed, using original:', error.message);
        return {
            uri: imageUri,
            size: 0,
            compressed: false,
        };
    }
};

// Network speed detection
export const detectNetworkSpeed = async (): Promise<{
    speed: 'fast' | 'medium' | 'slow';
    latency: number;
    recommendation: string;
}> => {
    const startTime = Date.now();
    
    try {
        // Test with small request to measure latency
        const response = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
            method: 'HEAD',
            headers: {
                'ngrok-skip-browser-warning': 'true',
            },
        });
        
        const latency = Date.now() - startTime;
        
        let speed: 'fast' | 'medium' | 'slow';
        let recommendation: string;
        
        if (latency < 500) {
            speed = 'fast';
            recommendation = 'Koneksi cepat - upload langsung tanpa kompresi';
        } else if (latency < 1500) {
            speed = 'medium';
            recommendation = 'Koneksi sedang - kompresi ringan direkomendasikan';
        } else {
            speed = 'slow';
            recommendation = 'Koneksi lambat - kompresi maksimal dan retry otomatis';
        }
        
        console.log('📶 Network speed detected:', {
            speed,
            latency: `${latency}ms`,
            recommendation,
        });
        
        return { speed, latency, recommendation };
    } catch (error: any) {
        console.log('⚠️ Network speed detection failed:', error.message);
        return {
            speed: 'medium',
            latency: 9999,
            recommendation: 'Tidak dapat mendeteksi kecepatan - gunakan pengaturan default',
        };
    }
};

// Upload strategy based on network conditions
export const getOptimalUploadStrategy = async (fileSize: number): Promise<{
    shouldCompress: boolean;
    maxRetries: number;
    timeout: number;
    chunkSize?: number;
    strategy: string;
}> => {
    const networkSpeed = await detectNetworkSpeed();
    const fileSizeInMB = fileSize / (1024 * 1024);
    
    let strategy = {
        shouldCompress: false,
        maxRetries: 3,
        timeout: 300000, // 5 minutes
        strategy: 'default',
    };
    
    // Adjust strategy based on network speed and file size
    if (networkSpeed.speed === 'slow' || fileSizeInMB > 5) {
        strategy = {
            shouldCompress: true,
            maxRetries: 5,
            timeout: 600000, // 10 minutes
            strategy: 'slow_network_large_file',
        };
    } else if (networkSpeed.speed === 'medium' || fileSizeInMB > 2) {
        strategy = {
            shouldCompress: true,
            maxRetries: 4,
            timeout: 450000, // 7.5 minutes
            strategy: 'medium_network_medium_file',
        };
    } else {
        strategy = {
            shouldCompress: false,
            maxRetries: 3,
            timeout: 300000, // 5 minutes
            strategy: 'fast_network_small_file',
        };
    }
    
    console.log('🎯 Optimal upload strategy:', {
        networkSpeed: networkSpeed.speed,
        fileSizeInMB: fileSizeInMB.toFixed(2),
        strategy: strategy.strategy,
        shouldCompress: strategy.shouldCompress,
        maxRetries: strategy.maxRetries,
        timeoutMinutes: strategy.timeout / 60000,
    });
    
    return strategy;
};

// Progress tracking for uploads
export class UploadProgressTracker {
    private startTime: number = 0;
    private totalSize: number = 0;
    private uploadedSize: number = 0;
    
    start(totalSize: number) {
        this.startTime = Date.now();
        this.totalSize = totalSize;
        this.uploadedSize = 0;
        console.log('📤 Upload started:', {
            totalSize: `${(totalSize / (1024 * 1024)).toFixed(2)} MB`,
            startTime: new Date(this.startTime).toLocaleTimeString(),
        });
    }
    
    update(uploadedSize: number) {
        this.uploadedSize = uploadedSize;
        const progress = (uploadedSize / this.totalSize) * 100;
        const elapsed = Date.now() - this.startTime;
        const speed = uploadedSize / (elapsed / 1000); // bytes per second
        const eta = (this.totalSize - uploadedSize) / speed; // seconds
        
        console.log('📊 Upload progress:', {
            progress: `${progress.toFixed(1)}%`,
            uploaded: `${(uploadedSize / (1024 * 1024)).toFixed(2)} MB`,
            total: `${(this.totalSize / (1024 * 1024)).toFixed(2)} MB`,
            speed: `${(speed / 1024).toFixed(1)} KB/s`,
            eta: `${Math.round(eta)}s`,
        });
    }
    
    complete() {
        const elapsed = Date.now() - this.startTime;
        const avgSpeed = this.totalSize / (elapsed / 1000);
        
        console.log('✅ Upload completed:', {
            totalTime: `${(elapsed / 1000).toFixed(1)}s`,
            avgSpeed: `${(avgSpeed / 1024).toFixed(1)} KB/s`,
            totalSize: `${(this.totalSize / (1024 * 1024)).toFixed(2)} MB`,
        });
    }
    
    error(error: any) {
        const elapsed = Date.now() - this.startTime;
        console.log('❌ Upload failed:', {
            error: error.message,
            elapsed: `${(elapsed / 1000).toFixed(1)}s`,
            progress: `${((this.uploadedSize / this.totalSize) * 100).toFixed(1)}%`,
        });
    }
}

// Smart retry with exponential backoff
export const smartRetry = async <T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
): Promise<T> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔄 Smart retry attempt ${attempt}/${maxRetries}`);
            return await operation();
        } catch (error: any) {
            lastError = error;
            console.log(`❌ Attempt ${attempt} failed:`, error.message);
            
            if (attempt < maxRetries) {
                // Exponential backoff with jitter
                const delay = baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000;
                console.log(`⏳ Waiting ${Math.round(delay)}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    throw lastError!;
};

// Upload health check
export const uploadHealthCheck = async (): Promise<{
    healthy: boolean;
    issues: string[];
    recommendations: string[];
}> => {
    const issues: string[] = [];
    const recommendations: string[] = [];
    
    try {
        // Check network connectivity
        const networkSpeed = await detectNetworkSpeed();
        if (networkSpeed.speed === 'slow') {
            issues.push('Koneksi internet lambat');
            recommendations.push('Gunakan WiFi yang lebih cepat atau mobile data');
        }
        
        // Check server availability
        const response = await fetch('https://nonportable-anika-supereminently.ngrok-free.dev/api/test', {
            method: 'HEAD',
            headers: { 'ngrok-skip-browser-warning': 'true' },
        });
        
        if (!response.ok) {
            issues.push('Server tidak dapat diakses');
            recommendations.push('Periksa status server atau hubungi admin');
        }
        
        // Check memory usage (if available)
        if (global.performance && (global.performance as any).memory) {
            const memoryUsage = ((global.performance as any).memory as any).usedJSHeapSize / (1024 * 1024);
            if (memoryUsage > 100) { // > 100MB
                issues.push('Penggunaan memory tinggi');
                recommendations.push('Restart aplikasi untuk membersihkan memory');
            }
        }
        
        const healthy = issues.length === 0;
        
        console.log('🏥 Upload health check:', {
            healthy,
            issues,
            recommendations,
        });
        
        return { healthy, issues, recommendations };
    } catch (error: any) {
        console.error('❌ Health check failed:', error);
        return {
            healthy: false,
            issues: ['Gagal melakukan health check'],
            recommendations: ['Periksa koneksi internet dan coba lagi'],
        };
    }
};