import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationData {
    id: string;
    title: string;
    message: string;
    type: 'payment_approved' | 'payment_rejected' | 'ticket_generated' | 'event_reminder';
    data?: any;
    timestamp: number;
    read: boolean;
}

class NotificationService {
    private notifications: NotificationData[] = [];
    private listeners: ((notifications: NotificationData[]) => void)[] = [];

    constructor() {
        this.loadNotifications();
    }

    // Load notifications from storage
    private async loadNotifications() {
        try {
            const stored = await AsyncStorage.getItem('notifications');
            if (stored) {
                this.notifications = JSON.parse(stored);
                this.notifyListeners();
            }
        } catch (error) {
            console.error('Error loading notifications:', error);
        }
    }

    // Save notifications to storage
    private async saveNotifications() {
        try {
            await AsyncStorage.setItem('notifications', JSON.stringify(this.notifications));
        } catch (error) {
            console.error('Error saving notifications:', error);
        }
    }

    // Add notification listener
    addListener(callback: (notifications: NotificationData[]) => void) {
        this.listeners.push(callback);
        callback(this.notifications); // Send current notifications
    }

    // Remove notification listener
    removeListener(callback: (notifications: NotificationData[]) => void) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    // Notify all listeners
    private notifyListeners() {
        this.listeners.forEach(listener => listener(this.notifications));
    }

    // Add new notification
    async addNotification(notification: Omit<NotificationData, 'id' | 'timestamp' | 'read'>) {
        const newNotification: NotificationData = {
            ...notification,
            id: Date.now().toString(),
            timestamp: Date.now(),
            read: false,
        };

        this.notifications.unshift(newNotification);
        await this.saveNotifications();
        this.notifyListeners();

        // Show alert for important notifications
        if (notification.type === 'payment_approved' || notification.type === 'payment_rejected') {
            Alert.alert(notification.title, notification.message);
        }
    }

    // Mark notification as read
    async markAsRead(notificationId: string) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            await this.saveNotifications();
            this.notifyListeners();
        }
    }

    // Mark all notifications as read
    async markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
        await this.saveNotifications();
        this.notifyListeners();
    }

    // Get unread count
    getUnreadCount(): number {
        return this.notifications.filter(n => !n.read).length;
    }

    // Get all notifications
    getNotifications(): NotificationData[] {
        return this.notifications;
    }

    // Clear all notifications
    async clearAll() {
        this.notifications = [];
        await this.saveNotifications();
        this.notifyListeners();
    }

    // Simulate payment approval notification
    async simulatePaymentApproval(orderCode: string, eventName: string) {
        await this.addNotification({
            title: 'Pembayaran Berhasil! ✅',
            message: `Pembayaran untuk ${eventName} (${orderCode}) telah dikonfirmasi. Tiket Anda sudah aktif!`,
            type: 'payment_approved',
            data: { orderCode, eventName },
        });
    }

    // Simulate payment rejection notification
    async simulatePaymentRejection(orderCode: string, eventName: string, reason: string) {
        await this.addNotification({
            title: 'Pembayaran Ditolak ❌',
            message: `Pembayaran untuk ${eventName} (${orderCode}) ditolak. Alasan: ${reason}`,
            type: 'payment_rejected',
            data: { orderCode, eventName, reason },
        });
    }

    // Simulate ticket generation notification
    async simulateTicketGeneration(orderCode: string, eventName: string, ticketCount: number) {
        await this.addNotification({
            title: 'Tiket Berhasil Dibuat! 🎫',
            message: `${ticketCount} tiket untuk ${eventName} telah dibuat dan siap digunakan.`,
            type: 'ticket_generated',
            data: { orderCode, eventName, ticketCount },
        });
    }

    // Simulate event reminder notification
    async simulateEventReminder(eventName: string, eventDate: string) {
        await this.addNotification({
            title: 'Pengingat Event 📅',
            message: `Event ${eventName} akan dimulai pada ${eventDate}. Jangan lupa hadir!`,
            type: 'event_reminder',
            data: { eventName, eventDate },
        });
    }
}

// Export singleton instance
export const notificationService = new NotificationService();
export default NotificationService;