import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { Button } from '../src/components/Button';
import { COLORS, SPACING, FONT_SIZES } from '../src/constants/theme';
import { INTRO_TEXT, FAMILY_INTRO_TEXT } from '../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, completeOnboarding } = useAuthStore();
  const [step, setStep] = useState(0);

  const isFamily = user?.profile_type === 'family';
  const introText = isFamily ? FAMILY_INTRO_TEXT : INTRO_TEXT;

  const handleComplete = async () => {
    await completeOnboarding();
    router.replace('/(main)');
  };

  const steps = [
    {
      icon: 'leaf-outline',
      title: isFamily ? 'Bienvenido/a, acompañante' : 'Bienvenido/a a tu proceso',
      content: introText,
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Tu privacidad importa',
      content: 'Toda la información que registres es privada y segura. Solo tú puedes acceder a ella. Esta app es una herramienta de reflexión personal, no un sistema de control ni vigilancia.',
    },
    {
      icon: 'footsteps-outline',
      title: 'A tu ritmo',
      content: 'No hay prisa ni presión. Cada persona tiene su propio proceso y tiempo. Las herramientas de la app están disponibles cuando tú las necesites. Puedes explorarlas en el orden que prefieras.',
    },
  ];

  const currentStep = steps[step];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index <= step && styles.progressDotActive,
              ]}
            />
          ))}
        </View>

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={currentStep.icon as any}
              size={64}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.title}>{currentStep.title}</Text>
          <Text style={styles.text}>{currentStep.content}</Text>
        </View>

        <View style={styles.buttonContainer}>
          {step > 0 && (
            <Button
              title="Anterior"
              onPress={() => setStep(step - 1)}
              variant="outline"
              style={styles.backButton}
            />
          )}
          
          {step < steps.length - 1 ? (
            <Button
              title="Siguiente"
              onPress={() => setStep(step + 1)}
              style={styles.nextButton}
            />
          ) : (
            <Button
              title="Comenzar"
              onPress={handleComplete}
              style={styles.nextButton}
            />
          )}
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
    flexGrow: 1,
    padding: SPACING.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});
