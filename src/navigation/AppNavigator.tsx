import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import CustomerHomeScreen from '../screens/CustomerHomeScreen';
import EventDetailScreen from '../screens/EventDetailScreen';
import ExploreScreen from '../screens/ExploreScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import MyTicketsScreen from '../screens/MyTicketsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TicketDetailScreen from '../screens/TicketDetailScreen';

import PaymentScreen from '../screens/PaymentScreen';
import SimpleOrderDetailScreen from '../screens/SimpleOrderDetailScreen';
import NotificationScreen from '../screens/NotificationScreen';

const Stack = createNativeStackNavigator();

const AppNavigator: React.FC = () => {
    const { isAuthenticated, isLoading, user } = useAuth();

    console.log('🔍 AppNavigator: Current state:', {
        isAuthenticated,
        isLoading,
        userName: user?.name || 'No user'
    });

    if (isLoading) {
        console.log('⏳ AppNavigator: Showing loading screen');
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#667eea" />
            </View>
        );
    }

    console.log('🚀 AppNavigator: Rendering navigation with auth state:', isAuthenticated);

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                }}
            >
                {!isAuthenticated ? (
                    // Auth Screens
                    <>
                        {console.log('📱 AppNavigator: Rendering auth screens (Login/Register)')}
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                ) : (
                    // Main App Screens - Customer only
                    <>
                        {console.log('📱 AppNavigator: Rendering main app screens')}
                        <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
                        <Stack.Screen name="EventDetail" component={EventDetailScreen} />
                        <Stack.Screen name="Explore" component={ExploreScreen} />
                        <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
                        <Stack.Screen name="OrderDetail" component={SimpleOrderDetailScreen} />
                        <Stack.Screen name="Payment" component={PaymentScreen} />
                        <Stack.Screen name="MyTickets" component={MyTicketsScreen} />
                        <Stack.Screen name="Notifications" component={NotificationScreen} />
                        <Stack.Screen name="Profile" component={ProfileScreen} />
                        <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});

export default AppNavigator;
