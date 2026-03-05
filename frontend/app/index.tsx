import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { Button } from '../src/components/Button';
import { COLORS, SPACING, FONT_SIZES } from '../src/constants/theme';
import { INTRO_TEXT, DISCLAIMER_TEXT } from '../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.onboarding_completed) {
        router.replace('/(main)');
      } else {
        router.replace('/onboarding');
      }
    }
  }, [isAuthenticated, user]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Ionicons name="leaf-outline" size={48} color={COLORS.primary} />
          <Text style={styles.title}>Del Consumo{"\n"}a la Conciencia</Text>
          <Text style={styles.subtitle}>Tu compañero en el camino hacia el bienestar</Text>
        </View>

        <View style={styles.introContainer}>
          <Text style={styles.introText}>{INTRO_TEXT}</Text>
        </View>

        <View style={styles.disclaimerContainer}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.disclaimerText}>{DISCLAIMER_TEXT}</Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Comenzar"
            onPress={() => router.push('/(auth)/register')}
            size="large"
            style={styles.primaryButton}
          />
          <Button
            title="Ya tengo cuenta"
            onPress={() => router.push('/(auth)/login')}
            variant="outline"
            size="large"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  introContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  introText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 26,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  buttonContainer: {
    gap: SPACING.md,
  },
  primaryButton: {
    marginBottom: SPACING.xs,
  },
});
