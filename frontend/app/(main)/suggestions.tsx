import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const SUGGESTION_TYPES = [
  { id: 'feature', label: 'Nueva funcionalidad', icon: 'bulb-outline', color: COLORS.primary },
  { id: 'improvement', label: 'Mejora de algo existente', icon: 'trending-up-outline', color: COLORS.success },
  { id: 'bug', label: 'Algo no funciona bien', icon: 'bug-outline', color: COLORS.error },
  { id: 'content', label: 'Sugerencia de contenido', icon: 'document-text-outline', color: COLORS.secondary },
  { id: 'other', label: 'Otra cosa', icon: 'chatbubble-outline', color: COLORS.textSecondary },
];

export default function SuggestionsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState('');
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType) {
      Alert.alert('Selecciona un tipo', 'Por favor, indica qué tipo de sugerencia es.');
      return;
    }
    if (!suggestion.trim()) {
      Alert.alert('Escribe tu sugerencia', 'Cuéntanos qué tienes en mente.');
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(`${API_URL}/api/suggestions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          message: suggestion,
          contact_email: email || null,
          user_id: user?.id || null,
          user_mode: user?.user_mode || 'anonymous',
        }),
      });

      if (response.ok) {
        setSent(true);
      } else {
        Alert.alert('Error', 'No se pudo enviar la sugerencia. Inténtalo de nuevo.');
      }
    } catch (error) {
      Alert.alert('Error', 'Error de conexión. Inténtalo de nuevo.');
    } finally {
      setIsSending(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="heart" size={64} color={COLORS.primary} />
          </View>
          <Text style={styles.successTitle}>¡Gracias por tu aportación!</Text>
          <Text style={styles.successText}>
            Tu sugerencia nos ayuda a mejorar la app para ti y para todas las personas que la utilizan.
          </Text>
          <Text style={styles.successSubtext}>
            Revisamos todas las sugerencias personalmente.
          </Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Volver a la app</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backArrow}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Buzón de sugerencias</Text>
        </View>

        <Card style={styles.introCard}>
          <View style={styles.introHeader}>
            <Ionicons name="sparkles" size={28} color={COLORS.primary} />
            <Text style={styles.introTitle}>Ayúdanos a mejorar</Text>
          </View>
          <Text style={styles.introText}>
            Somos una app que está empezando y nos encantaría contar con tu opinión. 
            Cada sugerencia que recibimos nos ayuda a crear una herramienta más útil para ti y para todas las personas en proceso de recuperación.
          </Text>
        </Card>

        <Text style={styles.sectionTitle}>¿Qué tipo de sugerencia es?</Text>
        <View style={styles.typeGrid}>
          {SUGGESTION_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.typeCard,
                selectedType === type.id && styles.typeCardSelected,
                selectedType === type.id && { borderColor: type.color },
              ]}
              onPress={() => setSelectedType(type.id)}
            >
              <Ionicons 
                name={type.icon as any} 
                size={24} 
                color={selectedType === type.id ? type.color : COLORS.textSecondary} 
              />
              <Text style={[
                styles.typeLabel,
                selectedType === type.id && { color: type.color },
              ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Cuéntanos tu idea</Text>
        <TextInput
          style={styles.textArea}
          placeholder="¿Qué te gustaría que mejoráramos o añadiéramos? ¿Hay algo que no funciona como esperabas? Cuéntanos todo lo que tengas en mente..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          value={suggestion}
          onChangeText={setSuggestion}
          textAlignVertical="top"
        />

        <Text style={styles.sectionTitle}>¿Quieres que te respondamos?</Text>
        <Text style={styles.optionalText}>Opcional - déjanos tu email si quieres que te contactemos</Text>
        <TextInput
          style={styles.emailInput}
          placeholder="tu@email.com"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TouchableOpacity 
          style={[styles.submitButton, isSending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSending}
        >
          {isSending ? (
            <Text style={styles.submitButtonText}>Enviando...</Text>
          ) : (
            <>
              <Ionicons name="paper-plane" size={20} color={COLORS.textLight} />
              <Text style={styles.submitButtonText}>Enviar sugerencia</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.privacyNote}>
          Tu sugerencia se envía de forma anónima si no incluyes email. 
          No compartimos tus datos con terceros.
        </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backArrow: {
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  introCard: {
    backgroundColor: COLORS.primary + '10',
    marginBottom: SPACING.xl,
  },
  introHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  introTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.primary,
  },
  introText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  typeCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  typeCardSelected: {
    backgroundColor: COLORS.primary + '10',
  },
  typeLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  textArea: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    minHeight: 150,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  optionalText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  emailInput: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  submitButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  privacyNote: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.lg,
    lineHeight: 18,
  },
  // Success screen
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  successTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  successText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  successSubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  backButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
  },
  backButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
