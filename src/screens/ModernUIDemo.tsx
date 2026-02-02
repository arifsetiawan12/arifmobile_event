import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import ModernAppIcon from '../components/ModernAppIcon';
import ModernBanner from '../components/ModernBanner';
import ThemedCard from '../components/ThemedCard';
import { THEME } from '../constants/theme';

const ModernUIDemo: React.FC = () => {
    const demoData = {
        id: 1,
        title: 'Demo Modern Banner',
        subtitle: 'Contoh implementasi banner modern',
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop',
        gradient: [THEME.colors.primary, THEME.colors.primaryDark],
        icon: '🎨'
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={THEME.colors.primary} />
            
            {/* Header */}
            <LinearGradient
                colors={THEME.gradients.primary}
                style={styles.header}
            >
                <ModernAppIcon size={60} showText />
                <Text style={styles.headerTitle}>Modern UI Demo</Text>
                <Text style={styles.headerSubtitle}>
                    Showcase komponen modern TiketKu
                </Text>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* App Icon Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>App Icons</Text>
                    <View style={styles.iconRow}>
                        <ModernAppIcon size={40} />
                        <ModernAppIcon size={60} />
                        <ModernAppIcon size={80} />
                    </View>
                </View>

                {/* Banner Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Modern Banner</Text>
                    <ModernBanner
                        data={demoData}
                        onPress={() => console.log('Banner pressed')}
                    />
                </View>

                {/* Cards Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Themed Cards</Text>
                    
                    <ThemedCard
                        title="Default Card"
                        subtitle="Card dengan style default"
                        style={styles.cardSpacing}
                    >
                        <Text style={styles.cardContent}>
                            Ini adalah contoh card dengan style default menggunakan theme system.
                        </Text>
                    </ThemedCard>

                    <ThemedCard
                        title="Gradient Card"
                        subtitle="Card dengan background gradient"
                        variant="gradient"
                        style={styles.cardSpacing}
                    >
                        <Text style={[styles.cardContent, { color: 'white' }]}>
                            Card ini menggunakan gradient background yang menarik.
                        </Text>
                    </ThemedCard>

                    <ThemedCard
                        title="Outlined Card"
                        subtitle="Card dengan border outline"
                        variant="outlined"
                        style={styles.cardSpacing}
                    >
                        <Text style={styles.cardContent}>
                            Card dengan style outlined untuk variasi tampilan.
                        </Text>
                    </ThemedCard>
                </View>

                {/* Color Palette Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Color Palette</Text>
                    <View style={styles.colorGrid}>
                        <View style={styles.colorRow}>
                            <View style={[styles.colorBox, { backgroundColor: THEME.colors.primary }]} />
                            <Text style={styles.colorLabel}>Primary</Text>
                        </View>
                        <View style={styles.colorRow}>
                            <View style={[styles.colorBox, { backgroundColor: THEME.colors.secondary }]} />
                            <Text style={styles.colorLabel}>Secondary</Text>
                        </View>
                        <View style={styles.colorRow}>
                            <View style={[styles.colorBox, { backgroundColor: THEME.colors.accent }]} />
                            <Text style={styles.colorLabel}>Accent</Text>
                        </View>
                        <View style={styles.colorRow}>
                            <View style={[styles.colorBox, { backgroundColor: THEME.colors.success }]} />
                            <Text style={styles.colorLabel}>Success</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.bottomSpacing} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.colors.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: THEME.spacing['2xl'],
        paddingHorizontal: THEME.spacing.xl,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: THEME.typography['3xl'],
        fontWeight: THEME.typography.bold,
        color: THEME.colors.surface,
        marginTop: THEME.spacing.md,
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: THEME.typography.base,
        color: 'rgba(255,255,255,0.9)',
        marginTop: THEME.spacing.sm,
        textAlign: 'center',
    },
    content: {
        flex: 1,
        paddingHorizontal: THEME.spacing.xl,
    },
    section: {
        marginTop: THEME.spacing['2xl'],
    },
    sectionTitle: {
        fontSize: THEME.typography.xl,
        fontWeight: THEME.typography.bold,
        color: THEME.colors.textPrimary,
        marginBottom: THEME.spacing.lg,
    },
    iconRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: THEME.spacing.lg,
    },
    cardSpacing: {
        marginBottom: THEME.spacing.lg,
    },
    cardContent: {
        fontSize: THEME.typography.base,
        color: THEME.colors.textSecondary,
        lineHeight: 22,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    colorRow: {
        alignItems: 'center',
        marginBottom: THEME.spacing.lg,
        width: '48%',
    },
    colorBox: {
        width: 60,
        height: 60,
        borderRadius: THEME.borderRadius.md,
        marginBottom: THEME.spacing.sm,
        ...THEME.shadows.sm,
    },
    colorLabel: {
        fontSize: THEME.typography.sm,
        fontWeight: THEME.typography.medium,
        color: THEME.colors.textSecondary,
    },
    bottomSpacing: {
        height: THEME.spacing['4xl'],
    },
});

export default ModernUIDemo;