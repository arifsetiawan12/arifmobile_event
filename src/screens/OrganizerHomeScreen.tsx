import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { authApi } from '../api/auth';

interface OrganizerHomeScreenProps {
    navigation: any;
}

const OrganizerHomeScreen: React.FC<OrganizerHomeScreenProps> = ({ navigation }) => {
    const handleLogout = async () => {
        await authApi.logout();
        navigation.replace('Login');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🎪 Organizer Home</Text>
            <Text style={styles.subtitle}>Selamat datang di halaman organizer!</Text>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        padding: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 32,
    },
    logoutButton: {
        backgroundColor: '#ff4757',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 8,
    },
    logoutText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default OrganizerHomeScreen;
