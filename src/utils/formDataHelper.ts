// React Native FormData helper utilities
import { Platform } from 'react-native';

export interface FileObject {
    uri: string;
    type: string;
    name: string;
    size?: number;
}

// Create React Native compatible FormData
export const createReactNativeFormData = (fileObject: FileObject, additionalFields?: Record<string, string>): FormData => {
    console.log('📝 Creating React Native compatible FormData...');
    
    try {
        const formData = new FormData();
        
        // Validate file object
        if (!fileObject.uri || !fileObject.uri.startsWith('file://')) {
            throw new Error('Invalid file URI - must start with file://');
        }
        
        if (!fileObject.type || !fileObject.name) {
            throw new Error('File type and name are required');
        }
        
        console.log('📁 File details:', {
            uri: fileObject.uri.substring(0, 50) + '...',
            type: fileObject.type,
            name: fileObject.name,
            size: fileObject.size || 'unknown',
        });
        
        // Create file object for React Native FormData
        // React Native expects this specific structure
        const fileForFormData = {
            uri: fileObject.uri,
            type: fileObject.type,
            name: fileObject.name,
        };
        
        // Append file to FormData
        formData.append('bukti_transfer', fileForFormData as any);
        console.log('✅ File appended to FormData');
        
        // Add additional fields if provided
        if (additionalFields) {
            Object.entries(additionalFields).forEach(([key, value]) => {
                if (value && value.trim()) {
                    formData.append(key, value.trim());
                    console.log(`📝 Added field ${key}:`, value.substring(0, 50));
                }
            });
        }
        
        // Test FormData creation
        console.log('🧪 Testing FormData...');
        try {
            // Try to iterate over FormData (this will fail if FormData is corrupted)
            const entries = [];
            for (const [key, value] of formData.entries()) {
                entries.push({ key, hasValue: !!value });
            }
            console.log('✅ FormData test passed:', entries);
        } catch (testError) {
            console.error('❌ FormData test failed:', testError);
            throw new Error('FormData creation failed - invalid structure');
        }
        
        return formData;
        
    } catch (error: any) {
        console.error('❌ Failed to create FormData:', error);
        throw new Error(`FormData creation failed: ${error.message}`);
    }
};

// Validate file for upload
export const validateFileForUpload = (fileObject: FileObject): { valid: boolean; error?: string } => {
    console.log('🔍 Validating file for upload...');
    
    // Check URI
    if (!fileObject.uri) {
        return { valid: false, error: 'File URI is required' };
    }
    
    if (!fileObject.uri.startsWith('file://')) {
        return { valid: false, error: 'Invalid file URI format - must start with file://' };
    }
    
    // Check type
    if (!fileObject.type) {
        return { valid: false, error: 'File type is required' };
    }
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(fileObject.type.toLowerCase())) {
        return { valid: false, error: `File type ${fileObject.type} not allowed. Use JPG or PNG.` };
    }
    
    // Check name
    if (!fileObject.name) {
        return { valid: false, error: 'File name is required' };
    }
    
    // Check file extension matches type
    const extension = fileObject.name.toLowerCase().split('.').pop();
    const expectedExtensions = {
        'image/jpeg': ['jpg', 'jpeg'],
        'image/jpg': ['jpg', 'jpeg'],
        'image/png': ['png'],
    };
    
    const validExtensions = expectedExtensions[fileObject.type.toLowerCase() as keyof typeof expectedExtensions];
    if (validExtensions && !validExtensions.includes(extension || '')) {
        return { valid: false, error: `File extension .${extension} doesn't match type ${fileObject.type}` };
    }
    
    console.log('✅ File validation passed');
    return { valid: true };
};

// Create optimized file object for React Native
export const createOptimizedFileObject = (
    uri: string, 
    type: string = 'image/jpeg', 
    customName?: string
): FileObject => {
    console.log('🔧 Creating optimized file object...');
    
    // Generate filename if not provided
    const timestamp = Date.now();
    const extension = type === 'image/png' ? 'png' : 'jpg';
    const fileName = customName || `payment_proof_${timestamp}.${extension}`;
    
    const fileObject: FileObject = {
        uri: uri,
        type: type,
        name: fileName,
    };
    
    console.log('✅ Optimized file object created:', {
        uri: fileObject.uri.substring(0, 50) + '...',
        type: fileObject.type,
        name: fileObject.name,
    });
    
    return fileObject;
};

// Debug FormData contents
export const debugFormData = (formData: FormData): void => {
    console.log('🔍 Debugging FormData contents...');
    
    try {
        const entries = [];
        for (const [key, value] of formData.entries()) {
            if (typeof value === 'object' && value !== null) {
                // File object
                entries.push({
                    key,
                    type: 'file',
                    value: {
                        uri: (value as any).uri?.substring(0, 50) + '...' || 'no uri',
                        type: (value as any).type || 'no type',
                        name: (value as any).name || 'no name',
                    }
                });
            } else {
                // String value
                entries.push({
                    key,
                    type: 'string',
                    value: String(value).substring(0, 100),
                });
            }
        }
        
        console.log('📋 FormData entries:', entries);
        console.log('📊 FormData summary:', {
            totalEntries: entries.length,
            fileEntries: entries.filter(e => e.type === 'file').length,
            stringEntries: entries.filter(e => e.type === 'string').length,
        });
        
    } catch (error) {
        console.error('❌ Failed to debug FormData:', error);
    }
};

// Test FormData compatibility
export const testFormDataCompatibility = (): boolean => {
    console.log('🧪 Testing FormData compatibility...');
    
    try {
        // Test basic FormData creation
        const testFormData = new FormData();
        testFormData.append('test_string', 'test_value');
        
        // Test file append
        const testFile = {
            uri: 'file://test.jpg',
            type: 'image/jpeg',
            name: 'test.jpg',
        };
        testFormData.append('test_file', testFile as any);
        
        // Test iteration
        let entryCount = 0;
        for (const [key, value] of testFormData.entries()) {
            entryCount++;
        }
        
        console.log('✅ FormData compatibility test passed:', {
            canCreate: true,
            canAppendString: true,
            canAppendFile: true,
            canIterate: true,
            entryCount,
        });
        
        return true;
        
    } catch (error) {
        console.error('❌ FormData compatibility test failed:', error);
        return false;
    }
};