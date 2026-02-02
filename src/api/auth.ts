import apiClient from './client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
    ApiResponse,
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    User,
} from '../types';

// ============================================
// Auth API Service
// ============================================
export const authApi = {
    // Login
    login: async (data: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/login',
            data
        );

        // Save token and user to AsyncStorage
        if (response.data.success && response.data.data) {
            await AsyncStorage.setItem('token', response.data.data.token);
            await AsyncStorage.setItem('user', JSON.stringify(response.data.data.user));
        }

        return response.data.data;
    },

    // Register
    register: async (data: RegisterRequest): Promise<User> => {
        const response = await apiClient.post<ApiResponse<User>>(
            '/auth/register',
            data
        );
        
        console.log('Register API response:', response.data);
        
        // Handle different response formats
        if (response.data?.success && response.data?.data) {
            return response.data.data;
        } else if (response.data?.data) {
            return response.data.data;
        } else {
            console.warn('Unexpected response format:', response.data);
            throw new Error('Invalid response format from register');
        }
    },

    // Logout
    logout: async (): Promise<void> => {
        try {
            await apiClient.post('/logout');
        } finally {
            // Always clear local storage
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
        }
    },

    // Get Current User Profile
    me: async (): Promise<User> => {
        const response = await apiClient.get<ApiResponse<User>>('/profile');

        // Update user in AsyncStorage
        if (response.data.success && response.data.data) {
            await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
        }

        return response.data.data;
    },

    // Update Profile
    updateProfile: async (data: Partial<User> | FormData): Promise<User> => {
        let response;
        
        if (data instanceof FormData) {
            // Handle FormData for file uploads
            response = await apiClient.put<ApiResponse<User>>(
                '/profile',
                data,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
        } else {
            // Handle regular JSON data
            response = await apiClient.put<ApiResponse<User>>(
                '/profile',
                data
            );
        }

        // Update user in AsyncStorage
        if (response.data.success && response.data.data) {
            await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
        }

        return response.data.data;
    },

    // Change Password (if backend supports it)
    changePassword: async (data: {
        current_password: string;
        new_password: string;
    }): Promise<void> => {
        await apiClient.post('/profile/change-password', data);
    },

    // Get stored user
    getStoredUser: async (): Promise<User | null> => {
        try {
            const userStr = await AsyncStorage.getItem('user');
            return userStr ? JSON.parse(userStr) : null;
        } catch (error) {
            console.error('Error getting stored user:', error);
            return null;
        }
    },

    // Get stored token
    getStoredToken: async (): Promise<string | null> => {
        try {
            return await AsyncStorage.getItem('token');
        } catch (error) {
            console.error('Error getting stored token:', error);
            return null;
        }
    },

    // Check if user is authenticated
    isAuthenticated: async (): Promise<boolean> => {
        const token = await AsyncStorage.getItem('token');
        return !!token;
    },
};
