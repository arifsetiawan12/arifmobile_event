import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import { API_CONFIG } from '../constants/config';
import type { User } from '../types';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (user: User, token?: string) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    forceLogout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const checkAuth = async () => {
        try {
            setIsLoading(true);
            console.log('🔍 AuthContext: Checking authentication...');
            
            const token = await AsyncStorage.getItem('token');
            const userData = await AsyncStorage.getItem('user');
            
            console.log('🔍 AuthContext: Token exists:', !!token);
            console.log('🔍 AuthContext: User data exists:', !!userData);
            
            if (token && userData) {
                try {
                    // Validate token by making a test API call
                    console.log('🔍 AuthContext: Validating token...');
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000);
                    
                    const response = await fetch(`${API_CONFIG.BASE_URL}/profile`, {
                        method: 'GET',
                        signal: controller.signal,
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Accept': 'application/json',
                            'ngrok-skip-browser-warning': 'true',
                            'User-Agent': 'TiketEventApp/1.0',
                        },
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (response.ok) {
                        const parsedUser = JSON.parse(userData);
                        console.log('✅ AuthContext: Token valid, user authenticated:', parsedUser.name);
                        setUser(parsedUser);
                        setIsAuthenticated(true);
                    } else if (response.status === 401) {
                        console.log('❌ AuthContext: Token expired, clearing auth data');
                        await AsyncStorage.multiRemove(['token', 'user']);
                        setIsAuthenticated(false);
                        setUser(null);
                    } else {
                        console.log('⚠️ AuthContext: Token validation failed with status:', response.status);
                        // Keep user logged in for non-401 errors (might be temporary server issues)
                        const parsedUser = JSON.parse(userData);
                        setUser(parsedUser);
                        setIsAuthenticated(true);
                    }
                } catch (validationError) {
                    console.log('⚠️ AuthContext: Token validation error (network issue):', validationError);
                    // Keep user logged in if validation fails due to network issues
                    const parsedUser = JSON.parse(userData);
                    setUser(parsedUser);
                    setIsAuthenticated(true);
                }
            } else {
                console.log('❌ AuthContext: No valid authentication found - showing login screen');
                setIsAuthenticated(false);
                setUser(null);
            }
        } catch (error) {
            console.error('❌ AuthContext: Auth check error:', error);
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setIsLoading(false);
            console.log('🏁 AuthContext: Auth check completed - isAuthenticated:', isAuthenticated);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (userData: User, token?: string) => {
        try {
            console.log('🔐 AuthContext: Starting login process...');
            console.log('👤 AuthContext: User data:', userData.name, userData.email);
            console.log('🔑 AuthContext: Token provided:', !!token);
            
            if (token) {
                await AsyncStorage.setItem('token', token);
                console.log('✅ AuthContext: Token saved to storage');
            }
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            console.log('✅ AuthContext: User data saved to storage');
            
            setUser(userData);
            setIsAuthenticated(true);
            
            console.log('✅ AuthContext: Login completed - user authenticated');
        } catch (error) {
            console.error('❌ AuthContext: Login storage error:', error);
        }
    };

    const logout = async () => {
        try {
            console.log('🚪 AuthContext: Starting logout process...');
            
            // Try to call API logout
            try {
                await authApi.logout();
                console.log('✅ AuthContext: API logout successful');
            } catch (error) {
                console.log('⚠️ AuthContext: API logout failed, continuing with local logout');
            }
            
            // Force clear all authentication data
            await AsyncStorage.multiRemove(['token', 'user']);
            console.log('✅ AuthContext: Local storage cleared');
            
            // Reset state
            setUser(null);
            setIsAuthenticated(false);
            
            console.log('✅ AuthContext: Logout completed');
        } catch (error) {
            console.error('❌ AuthContext: Logout error:', error);
            
            // Force clear even if there's an error
            try {
                await AsyncStorage.multiRemove(['token', 'user']);
                setUser(null);
                setIsAuthenticated(false);
                console.log('✅ AuthContext: Force logout completed');
            } catch (clearError) {
                console.error('❌ AuthContext: Force clear failed:', clearError);
            }
        }
    };

    const forceLogout = async () => {
        console.log('🔥 AuthContext: Force logout initiated');
        
        try {
            // Clear AsyncStorage completely
            await AsyncStorage.clear();
            console.log('✅ AuthContext: AsyncStorage cleared completely');
        } catch (error) {
            console.error('❌ AuthContext: AsyncStorage clear failed:', error);
        }
        
        // Reset all state
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        
        console.log('✅ AuthContext: Force logout completed - user must login again');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                login,
                logout,
                checkAuth,
                forceLogout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
