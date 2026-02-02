/**
 * Validation utilities
 */

export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const validatePassword = (password: string): {
    isValid: boolean;
    message?: string;
} => {
    if (password.length < 6) {
        return {
            isValid: false,
            message: 'Password minimal 6 karakter',
        };
    }
    return { isValid: true };
};

export const validateName = (name: string): {
    isValid: boolean;
    message?: string;
} => {
    if (name.trim().length < 3) {
        return {
            isValid: false,
            message: 'Nama minimal 3 karakter',
        };
    }
    return { isValid: true };
};

export const validatePasswordMatch = (
    password: string,
    confirmation: string
): {
    isValid: boolean;
    message?: string;
} => {
    if (password !== confirmation) {
        return {
            isValid: false,
            message: 'Password dan konfirmasi password tidak sama',
        };
    }
    return { isValid: true };
};
