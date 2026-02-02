import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { THEME } from '../constants/theme';

interface ThemedCardProps {
    title: string;
    subtitle?: string;
    children?: React.ReactNode;
    onPress?: () => void;
    variant?: 'default' | 'gradient' | 'outlined';
    style?: any;
}

const ThemedCard: React.FC<ThemedCardProps> = ({
    title,
    subtitle,
    children,
    onPress,
    variant = 'default',
    style,
}) => {
    const CardWrapper = onPress ? TouchableOpacity : View;

    const renderCard = () => (
        <View style={[styles.card, style]}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            {children && <View style={styles.content}>{children}</View>}
        </View>
    );

    if (variant === 'gradient') {
        return (
            <CardWrapper onPress={onPress} activeOpacity={0.9}>
                <LinearGradient
                    colors={THEME.gradients.primary}
                    style={[styles.gradientCard, style]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.header}>
                        <Text style={[styles.title, styles.titleLight]}>{title}</Text>
                        {subtitle && (
                            <Text style={[styles.subtitle, styles.subtitleLight]}>
                                {subtitle}
                            </Text>
                        )}
                    </View>
                    {children && <View style={styles.content}>{children}</View>}
                </LinearGradient>
            </CardWrapper>
        );
    }

    if (variant === 'outlined') {
        return (
            <CardWrapper onPress={onPress} activeOpacity={0.9}>
                <View style={[styles.outlinedCard, style]}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                    </View>
                    {children && <View style={styles.content}>{children}</View>}
                </View>
            </CardWrapper>
        );
    }

    return (
        <CardWrapper onPress={onPress} activeOpacity={0.9}>
            {renderCard()}
        </CardWrapper>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.borderRadius.lg,
        padding: THEME.spacing.lg,
        ...THEME.shadows.md,
    },
    gradientCard: {
        borderRadius: THEME.borderRadius.lg,
        padding: THEME.spacing.lg,
        ...THEME.shadows.lg,
    },
    outlinedCard: {
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.borderRadius.lg,
        padding: THEME.spacing.lg,
        borderWidth: 1,
        borderColor: THEME.colors.border,
        ...THEME.shadows.sm,
    },
    header: {
        marginBottom: THEME.spacing.md,
    },
    title: {
        fontSize: THEME.typography.xl,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: THEME.spacing.xs,
    },
    titleLight: {
        color: THEME.colors.surface,
    },
    subtitle: {
        fontSize: THEME.typography.base,
        fontWeight: THEME.typography.medium,
        color: THEME.colors.textSecondary,
    },
    subtitleLight: {
        color: 'rgba(255,255,255,0.9)',
    },
    content: {
        flex: 1,
    },
});

export default ThemedCard;