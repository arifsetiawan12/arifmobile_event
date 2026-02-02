import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
    Platform,
    StatusBar,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import LinearGradient from 'react-native-linear-gradient';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import { API_CONFIG } from '../constants/config';
import type { User } from '../types';

interface ProfileScreenProps {
    navigation: any;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
    const { user, logout, login } = useAuth();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [isConnected, setIsConnected] = useState(true);

    // Form states
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [noTelepon, setNoTelepon] = useState(user?.no_telepon || '');
    const [fotoProfil, setFotoProfil] = useState(user?.foto_profil || '');

    // Password change states
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setNoTelepon(user.no_telepon || '');
            setFotoProfil(user.foto_profil || '');
        }
    }, [user]);

    // Check internet connection
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state: any) => {
            setIsConnected(state.isConnected ?? true);
        });

        return () => unsubscribe();
    }, []);

    const checkConnection = async (): Promise<boolean> => {
        try {
            const state = await NetInfo.fetch();
            return state.isConnected ?? false;
        } catch (error) {
            console.error('Error checking connection:', error);
            return false;
        }
    };

    const handleSelectPhoto = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 800,
                maxHeight: 800,
            },
            async (response) => {
                if (response.didCancel) {
                    return;
                }

                if (response.errorCode) {
                    Alert.alert('Error', 'Gagal memilih foto');
                    return;
                }

                if (response.assets && response.assets[0]) {
                    const asset = response.assets[0];

                    // Update local state immediately for UI
                    setFotoProfil(asset.uri || '');

                    // Don't auto-save photo, let user save manually
                    // The photo will be uploaded when user clicks save
                }
            }
        );
    };

    const handleUpdateProfile = async (updates?: Partial<User>) => {
        // Check internet connection first
        const connected = await checkConnection();
        if (!connected) {
            Alert.alert(
                'Tidak Ada Koneksi',
                'Periksa koneksi internet Anda dan coba lagi.',
                [
                    { text: 'OK', style: 'default' },
                    { text: 'Coba Lagi', onPress: () => handleUpdateProfile(updates) }
                ]
            );
            return;
        }

        setLoading(true);
        try {
            // Prepare form data for file upload
            const formData = new FormData();
            
            if (updates) {
                // If specific updates are provided (like from photo selection)
                Object.keys(updates).forEach(key => {
                    if (updates[key as keyof User] !== undefined) {
                        formData.append(key, updates[key as keyof User] as string);
                    }
                });
            } else {
                // Regular profile update
                formData.append('name', name.trim());
                if (noTelepon.trim()) {
                    formData.append('no_telepon', noTelepon.trim());
                }
                
                // Handle photo upload if there's a new photo
                if (fotoProfil && fotoProfil.startsWith('file://')) {
                    const photoUri = fotoProfil;
                    const filename = photoUri.split('/').pop() || 'profile.jpg';
                    const match = /\.(\w+)$/.exec(filename);
                    const type = match ? `image/${match[1]}` : 'image/jpeg';
                    
                    formData.append('foto_profil', {
                        uri: photoUri,
                        type: type,
                        name: filename,
                    } as any);
                }
            }

            const updatedUser = await authApi.updateProfile(formData);

            // Update auth context
            login(updatedUser);

            Alert.alert('Berhasil', 'Profil berhasil diperbarui');
            setEditing(false);
        } catch (error: any) {
            console.error('Error updating profile:', error);
            let message = 'Gagal memperbarui profil';
            
            // Handle network errors
            if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
                message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                message = 'Koneksi timeout. Coba lagi dalam beberapa saat.';
            } else if (!error.response) {
                // No response means network issue
                message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.response?.status >= 500) {
                message = 'Server sedang bermasalah. Coba lagi nanti.';
            } else if (error.response?.status === 401) {
                message = 'Sesi Anda telah berakhir. Silakan login kembali.';
            } else if (error.response?.data?.message) {
                message = error.response.data.message;
            } else if (error.response?.data?.errors) {
                // Handle validation errors
                const errors = error.response.data.errors;
                if (errors.foto_profil) {
                    message = 'Format foto tidak valid. Gunakan format JPG, PNG, atau JPEG.';
                } else {
                    message = Object.values(errors).flat().join(', ');
                }
            }
            
            Alert.alert('Error', message, [
                { text: 'OK', style: 'default' },
                ...(message.includes('koneksi') || message.includes('server') ? [
                    { text: 'Coba Lagi', onPress: () => handleUpdateProfile() }
                ] : [])
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Semua field password harus diisi');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'Password baru minimal 6 karakter');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Password baru dan konfirmasi tidak sama');
            return;
        }

        // Check internet connection first
        const connected = await checkConnection();
        if (!connected) {
            Alert.alert(
                'Tidak Ada Koneksi',
                'Periksa koneksi internet Anda dan coba lagi.',
                [
                    { text: 'OK', style: 'default' },
                    { text: 'Coba Lagi', onPress: () => handleChangePassword() }
                ]
            );
            return;
        }

        setLoading(true);
        try {
            await authApi.changePassword({
                current_password: currentPassword,
                new_password: newPassword,
            });

            Alert.alert('Berhasil', 'Password berhasil diubah');
            setShowPasswordForm(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Error changing password:', error);
            let message = 'Gagal mengubah password';
            
            // Handle network errors
            if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
                message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                message = 'Koneksi timeout. Coba lagi dalam beberapa saat.';
            } else if (!error.response) {
                message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.response?.status >= 500) {
                message = 'Server sedang bermasalah. Coba lagi nanti.';
            } else if (error.response?.status === 401) {
                message = 'Password saat ini salah.';
            } else if (error.response?.status === 422) {
                message = 'Data tidak valid. Periksa kembali password Anda.';
            } else if (error.response?.data?.message) {
                message = error.response.data.message;
            }
            
            Alert.alert('Error', message, [
                { text: 'OK', style: 'default' },
                ...(message.includes('koneksi') || message.includes('server') ? [
                    { text: 'Coba Lagi', onPress: () => handleChangePassword() }
                ] : [])
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Apakah Anda yakin ingin keluar?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Ya, Keluar',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    },
                },
            ]
        );
    };

    const getRoleText = (role: string) => {
        switch (role) {
            case 'customer':
                return 'Event Enthusiast';
            case 'organizer':
                return 'Penyelenggara';
            case 'admin':
                return 'Administrator';
            default:
                return role;
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#2C3E50" />
            
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <Text style={styles.userId}>id {user?.id || '101202'}</Text>
                </View>

                {/* Profile Photo and Name */}
                <View style={styles.profileSection}>
                    <TouchableOpacity
                        style={styles.photoWrapper}
                        onPress={editing ? handleSelectPhoto : undefined}
                        disabled={!editing}
                    >
                        {fotoProfil ? (
                            <Image
                                source={{ 
                                    uri: fotoProfil.startsWith('http') 
                                        ? fotoProfil 
                                        : fotoProfil.startsWith('file://') 
                                            ? fotoProfil 
                                            : `${API_CONFIG.BASE_URL.replace('/api', '')}/storage/${fotoProfil}`
                                }}
                                style={styles.profilePhoto}
                            />
                        ) : (
                            <View style={styles.photoPlaceholder}>
                                <Text style={styles.photoPlaceholderText}>
                                    {user?.name?.charAt(0).toUpperCase() || '👤'}
                                </Text>
                            </View>
                        )}
                        {editing && (
                            <View style={styles.photoEditIcon}>
                                <Text style={styles.photoEditText}>📷</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.userName}>{user?.name || 'Safira Artemieva'}</Text>
                    <Text style={styles.userEmail}>{user?.email || 'info@safiru.art'}</Text>
                    
                    <View style={styles.statsBadge}>
                        <Text style={styles.statsIcon}>🎫</Text>
                        <Text style={styles.statsText}>
                            {getRoleText(user?.role || 'customer')}
                        </Text>
                    </View>
                </View>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Connection Status */}
                {!isConnected && (
                    <View style={styles.connectionWarning}>
                        <Text style={styles.connectionWarningText}>
                            ⚠️ Tidak ada koneksi internet
                        </Text>
                    </View>
                )}

                {/* General Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>General</Text>
                    
                    <View style={styles.menuCard}>
                        <TouchableOpacity 
                            style={styles.menuItem}
                            onPress={() => setEditing(!editing)}
                        >
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#9C27B0' }]}>
                                    <Text style={styles.menuIconText}>✏️</Text>
                                </View>
                                <Text style={styles.menuItemTitle}>Edit Profile</Text>
                            </View>
                            <Text style={styles.menuArrow}>›</Text>
                        </TouchableOpacity>

                        <View style={styles.menuDivider} />

                        <TouchableOpacity style={styles.menuItem}>
                            <View style={styles.menuItemLeft}>
                                <View style={[styles.menuIcon, { backgroundColor: '#607D8B' }]}>
                                    <Text style={styles.menuIconText}>⚙️</Text>
                                </View>
                                <Text style={styles.menuItemTitle}>Settings</Text>
                            </View>
                            <Text style={styles.menuArrow}>›</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Edit Profile Form - Only show when editing */}
                {editing && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Edit Profile</Text>
                        
                        <View style={styles.editCard}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>👤 Safira Artemieva</Text>
                                <TextInput
                                    style={styles.input}
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Enter your name"
                                    placeholderTextColor="#666"
                                    editable={!loading}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>📧 Email</Text>
                                <View style={styles.emailContainer}>
                                    <Text style={styles.emailText}>{user?.email || 'info@safiru.art'}</Text>
                                    <View style={styles.verifyBadge}>
                                        <Text style={styles.verifyText}>Verify ✓</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>📧 New Email</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter new email"
                                    placeholderTextColor="#666"
                                    editable={!loading}
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                                onPress={() => handleUpdateProfile()}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.saveButtonText}>Save Change</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Password Section */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.sectionHeader}
                        onPress={() => setShowPasswordForm(!showPasswordForm)}
                    >
                        <Text style={styles.sectionTitle}>Change Password</Text>
                        <Text style={styles.expandIcon}>
                            {showPasswordForm ? '▼' : '▶'}
                        </Text>
                    </TouchableOpacity>

                    {showPasswordForm && (
                        <View style={styles.editCard}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>🔒 Enter Old Password</Text>
                                <TextInput
                                    style={styles.input}
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    placeholder="Current password"
                                    placeholderTextColor="#666"
                                    secureTextEntry
                                    editable={!loading}
                                />
                                <Text style={styles.errorText}>❌</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>🔒 Enter New Password</Text>
                                <TextInput
                                    style={styles.input}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="New password"
                                    placeholderTextColor="#666"
                                    secureTextEntry
                                    editable={!loading}
                                />
                                <Text style={styles.hideIcon}>👁️</Text>
                            </View>

                            <View style={styles.passwordRequirements}>
                                <View style={styles.requirementItem}>
                                    <Text style={styles.requirementIcon}>✓</Text>
                                    <Text style={styles.requirementText}>Must be at least 8 characters</Text>
                                </View>
                                <View style={styles.requirementItem}>
                                    <Text style={styles.requirementIcon}>✓</Text>
                                    <Text style={styles.requirementText}>Must contain one special character</Text>
                                </View>
                            </View>

                            <View style={styles.passwordButtons}>
                                <TouchableOpacity
                                    style={[styles.changePasswordButton, loading && styles.saveButtonDisabled]}
                                    onPress={handleChangePassword}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text style={styles.changePasswordText}>Change Password</Text>
                                    )}
                                </TouchableOpacity>
                                
                                <TouchableOpacity style={styles.incorrectPasswordButton}>
                                    <Text style={styles.incorrectPasswordText}>Incorrect Old Password</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>

                {/* Logout Button */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                    >
                        <Text style={styles.logoutIcon}>🚪</Text>
                        <Text style={styles.logoutText}>Log Out</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2C3E50',
    },
    header: {
        backgroundColor: '#2C3E50',
        paddingTop: 50,
        paddingBottom: 30,
        paddingHorizontal: 20,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        fontSize: 20,
        color: '#fff',
        fontWeight: 'bold',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    userId: {
        fontSize: 14,
        color: '#BDC3C7',
        fontWeight: '500',
    },
    profileSection: {
        alignItems: 'center',
    },
    photoWrapper: {
        position: 'relative',
        marginBottom: 16,
    },
    profilePhoto: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 3,
        borderColor: '#fff',
    },
    photoPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#34495E',
        borderWidth: 3,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    photoPlaceholderText: {
        fontSize: 32,
        color: '#fff',
        fontWeight: 'bold',
    },
    photoEditIcon: {
        position: 'absolute',
        bottom: -5,
        right: -5,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#3498DB',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#2C3E50',
    },
    photoEditText: {
        fontSize: 12,
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#BDC3C7',
        marginBottom: 16,
    },
    statsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#5DADE2',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    statsIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    statsText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: '600',
    },
    content: {
        flex: 1,
        backgroundColor: '#2C3E50',
    },
    connectionWarning: {
        backgroundColor: '#E74C3C',
        paddingVertical: 12,
        paddingHorizontal: 20,
        marginHorizontal: 20,
        marginTop: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    connectionWarningText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    section: {
        paddingHorizontal: 20,
        marginTop: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 16,
    },
    expandIcon: {
        fontSize: 14,
        color: '#BDC3C7',
    },
    menuCard: {
        backgroundColor: '#34495E',
        borderRadius: 16,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    menuItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuIconText: {
        fontSize: 16,
    },
    menuItemTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#fff',
    },
    menuArrow: {
        fontSize: 18,
        color: '#BDC3C7',
        fontWeight: 'bold',
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#2C3E50',
        marginHorizontal: 16,
    },
    editCard: {
        backgroundColor: '#34495E',
        borderRadius: 16,
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
        position: 'relative',
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#BDC3C7',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#2C3E50',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#fff',
        borderWidth: 1,
        borderColor: '#34495E',
    },
    emailContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#2C3E50',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#34495E',
    },
    emailText: {
        fontSize: 16,
        color: '#BDC3C7',
        flex: 1,
    },
    verifyBadge: {
        backgroundColor: '#27AE60',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    verifyText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '600',
    },
    errorText: {
        position: 'absolute',
        right: 16,
        top: 42,
        fontSize: 16,
    },
    hideIcon: {
        position: 'absolute',
        right: 16,
        top: 42,
        fontSize: 16,
    },
    passwordRequirements: {
        marginBottom: 20,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    requirementIcon: {
        fontSize: 14,
        color: '#27AE60',
        marginRight: 8,
        fontWeight: 'bold',
    },
    requirementText: {
        fontSize: 14,
        color: '#BDC3C7',
    },
    passwordButtons: {
        gap: 12,
    },
    saveButton: {
        backgroundColor: '#5DADE2',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    changePasswordButton: {
        backgroundColor: '#5DADE2',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    changePasswordText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    incorrectPasswordButton: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    incorrectPasswordText: {
        color: '#E74C3C',
        fontSize: 14,
        fontWeight: '500',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        borderRadius: 12,
        paddingVertical: 16,
    },
    logoutIcon: {
        fontSize: 18,
        marginRight: 8,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#E74C3C',
    },
    bottomPadding: {
        height: 40,
    },
});

export default ProfileScreen;