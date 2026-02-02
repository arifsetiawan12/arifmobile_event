// Upload Helper Utilities for React Native
// Helps create proper FormData for file uploads

export interface ImageFile {
    uri: string;
    type?: string;
    fileName?: string;
    fileSize?: number;
}

export interface UploadResult {
    success: boolean;
    data?: any;
    error?: string;
}

/**
 * Create FormData for React Native file upload
 * Ensures proper format for backend consumption
 */
export const createUploadFormData = (image: ImageFile, fieldName: string = 'bukti_transfer'): FormData => {
    console.log('📋 Creating FormData for upload:', {
        uri: image.uri,
        type: image.type,
        fileName: image.fileName,
        fileSize: image.fileSize,
    });

    const formData = new FormData();
    
    // Get file extension
    const fileExtension = image.fileName?.split('.').pop()?.toLowerCase() || 'jpg';
    
    // Determine MIME type
    let mimeType = image.type;
    if (!mimeType) {
        switch (fileExtension) {
            case 'jpg':
            case 'jpeg':
                mimeType = 'image/jpeg';
                break;
            case 'png':
                mimeType = 'image/png';
                break;
            case 'webp':
                mimeType = 'image/webp';
                break;
            case 'gif':
                mimeType = 'image/gif';
                break;
            default:
                mimeType = 'image/jpeg';
        }
    }
    
    // Create filename if not provided
    const fileName = image.fileName || `upload_${Date.now()}.${fileExtension}`;
    
    // Create file object for React Native
    const fileObject = {
        uri: image.uri,
        type: mimeType,
        name: fileName,
    };
    
    console.log('📤 File object for FormData:', fileObject);
    
    // Append to FormData
    formData.append(fieldName, fileObject as any);
    
    console.log('✅ FormData created successfully');
    return formData;
};

/**
 * Validate image file before upload
 */
export const validateImageFile = (image: ImageFile): { valid: boolean; error?: string } => {
    // Check URI
    if (!image.uri) {
        return { valid: false, error: 'URI gambar tidak valid' };
    }
    
    // Check if URI starts with file:// (React Native requirement)
    if (!image.uri.startsWith('file://') && !image.uri.startsWith('content://')) {
        return { valid: false, error: 'Format URI tidak didukung' };
    }
    
    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (image.fileSize && image.fileSize > maxSize) {
        return { valid: false, error: 'Ukuran file terlalu besar. Maksimal 10MB.' };
    }
    
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const fileExtension = image.fileName?.split('.').pop()?.toLowerCase() || 'jpg';
    const mimeType = image.type || `image/${fileExtension}`;
    
    const isValidType = allowedTypes.some(type => 
        mimeType.includes(type) || fileExtension === type.replace('image/', '')
    );
    
    if (!isValidType) {
        return { 
            valid: false, 
            error: `Format file tidak didukung. Gunakan: ${allowedTypes.join(', ')}` 
        };
    }
    
    return { valid: true };
};

/**
 * Log FormData contents for debugging
 */
export const debugFormData = (formData: FormData, label: string = 'FormData') => {
    console.log(`🔍 ${label} Debug Info:`);
    
    try {
        // Try to log FormData entries (may not work in all React Native versions)
        if ('entries' in formData && typeof (formData as any).entries === 'function') {
            for (const [key, value] of (formData as any).entries()) {
                console.log(`  - ${key}:`, typeof value === 'object' ? JSON.stringify(value) : value);
            }
        } else {
            console.log('  - FormData.entries() not available in this React Native version');
        }
    } catch (error: any) {
        console.log('  - Could not debug FormData entries:', error?.message || 'Unknown error');
    }
    
    console.log(`  - FormData created: ${formData ? 'Yes' : 'No'}`);
    console.log(`  - FormData type: ${typeof formData}`);
};

/**
 * Create test FormData for debugging
 */
export const createTestFormData = (): FormData => {
    const formData = new FormData();
    
    // Add test file
    const testFile = {
        uri: 'file://test.jpg',
        type: 'image/jpeg',
        name: 'test.jpg',
    };
    
    formData.append('bukti_transfer', testFile as any);
    
    return formData;
};