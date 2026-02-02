// API Configuration
export const API_CONFIG = {
    // ngrok URL - pastikan tanpa trailing slash
    BASE_URL: 'https://nonportable-anika-supereminently.ngrok-free.dev/api',
    TIMEOUT: 60000, // 60 seconds - increased for better reliability with uploads
    
    // React Native specific network configuration
    NETWORK_CONFIG: {
        // Retry configuration
        MAX_RETRIES: 3,
        RETRY_DELAY: 1000, // 1 second - reduced from 2 seconds
        
        // Connection timeout
        CONNECTION_TIMEOUT: 10000, // 10 seconds - optimized for mobile
        
        // Upload specific timeout (keep longer for uploads)
        UPLOAD_TIMEOUT: 120000, // 2 minutes - for large file uploads
        
        // Headers for React Native
        DEFAULT_HEADERS: {
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true',
            'User-Agent': 'TiketEventApp/1.0',
            'Cache-Control': 'no-cache',
            'X-Requested-With': 'XMLHttpRequest',
        },
    },
    
    // Upload specific configuration
    UPLOAD_CONFIG: {
        MAX_FILE_SIZE: Infinity, // No limit
        ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
        CHUNK_SIZE: 1024 * 1024, // 1MB chunks for large files
        MAX_RETRIES: 2, // Reduced from 3 to prevent long waits
        RETRY_DELAY: 1500, // 1.5 seconds - balanced retry timing
    },
};

// App Configuration
export const APP_CONFIG = {
    APP_NAME: 'Tiket Event',
    VERSION: '1.0.0',
};
