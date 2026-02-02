/**
 * File Validator Utility
 * Validates files before upload to ensure they meet backend requirements
 */

export interface FileValidationResult {
    isValid: boolean;
    error?: string;
    fileInfo?: {
        size: number;
        type: string;
        name: string;
    };
}

export const validateUploadFile = (file: any): FileValidationResult => {
    console.log('🔍 Validating file:', file);

    // Check if file exists
    if (!file) {
        return {
            isValid: false,
            error: 'File tidak ditemukan'
        };
    }

    // Check if file has URI
    if (!file.uri) {
        return {
            isValid: false,
            error: 'File URI tidak valid'
        };
    }

    // Get file info
    const fileSize = file.fileSize || file.size || 0;
    const fileType = file.type || file.mime || '';
    const fileName = file.fileName || file.name || 'unknown';

    console.log('📄 File info:', {
        size: fileSize,
        type: fileType,
        name: fileName
    });

    // Validate file type
    const allowedTypes = [
        'image/jpeg',
        'image/jpg', 
        'image/png',
        'image/webp'
    ];

    const isValidType = allowedTypes.some(type => 
        fileType.toLowerCase().includes(type.split('/')[1])
    );

    if (!isValidType) {
        return {
            isValid: false,
            error: 'Format file harus JPEG, PNG, JPG, atau WEBP'
        };
    }

    // Validate file size (10MB = 10 * 1024 * 1024 bytes)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (fileSize > maxSize) {
        return {
            isValid: false,
            error: `File terlalu besar (${(fileSize / 1024 / 1024).toFixed(1)}MB). Maksimal 10MB.`
        };
    }

    // Validate file name
    if (!fileName || fileName === 'unknown') {
        console.warn('⚠️ File name not provided, using default');
    }

    return {
        isValid: true,
        fileInfo: {
            size: fileSize,
            type: fileType,
            name: fileName
        }
    };
};

export const createFormDataForUpload = (file: any, fieldName: string = 'bukti_transfer'): FormData => {
    console.log('📦 Creating FormData for upload...');
    
    // Validate file first
    const validation = validateUploadFile(file);
    if (!validation.isValid) {
        throw new Error(validation.error);
    }

    const formData = new FormData();
    
    // Create proper file object for React Native
    const fileObject = {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.fileName || file.name || 'bukti_pembayaran.jpg',
    };

    console.log('📎 Appending file to FormData:', {
        fieldName,
        fileObject
    });

    // Append file to FormData
    formData.append(fieldName, fileObject as any);

    console.log('✅ FormData created successfully');
    return formData;
};

export const logFormDataContents = (formData: FormData): void => {
    console.log('🔍 FormData contents:');
    
    // Note: FormData.entries() might not be available in all React Native versions
    try {
        // @ts-ignore
        if (formData._parts) {
            // @ts-ignore
            console.log('📋 FormData parts:', formData._parts);
        } else {
            console.log('📋 FormData created (contents not inspectable)');
        }
    } catch (error) {
        console.log('📋 FormData created (inspection failed)');
    }
};