/**
 * Formatter utilities
 */

/**
 * Format currency to IDR
 */
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
};

/**
 * Format date to Indonesian format
 */
export const formatDate = (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(dateObj);
};

/**
 * Format date and time to Indonesian format
 */
export const formatDateTime = (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(dateObj);
};

/**
 * Format relative time (e.g., "2 hari lagi", "3 jam yang lalu")
 */
export const formatRelativeTime = (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = dateObj.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffDays > 0) {
        return `${diffDays} hari lagi`;
    } else if (diffDays < 0) {
        return `${Math.abs(diffDays)} hari yang lalu`;
    } else if (diffHours > 0) {
        return `${diffHours} jam lagi`;
    } else if (diffHours < 0) {
        return `${Math.abs(diffHours)} jam yang lalu`;
    } else if (diffMinutes > 0) {
        return `${diffMinutes} menit lagi`;
    } else if (diffMinutes < 0) {
        return `${Math.abs(diffMinutes)} menit yang lalu`;
    } else {
        return 'Sekarang';
    }
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};
