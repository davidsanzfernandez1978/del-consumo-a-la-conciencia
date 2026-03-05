import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';

const CALENDLY_URL = 'https://calendly.com/davidsanzfernandez1978/30min';
const WHATSAPP_NUMBER = '34657852516';
const WHATSAPP_MESSAGE = 'Hola, me gustaría reservar una sesión de orientación terapéutica de 45 minutos. ¿Cuál es tu disponibilidad?';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

const SESSION_BENEFITS = [
  {
    icon: 'person-outline',
    title: 'Atención personalizada',
    description: 'Sesión individual adaptada a tu situación específica',
  },
  {
    icon: 'shield-checkmark-outline',
    title: 'Espacio seguro',
    description: 'Confidencialidad total y ambiente de confianza',
  },
  {
    icon: 'compass-outline',
    title: 'Orientación profesional',
    description: 'Guía experta para tu proceso de cambio',
  },
  {
    icon: 'bulb-outline',
    title: 'Estrategias concretas',
    description: 'Herramientas prácticas para aplicar en tu día a día',
  },
];

const WHAT_INCLUDES = [
  'Evaluación de tu situación actual',
  'Identificación de objetivos personalizados',
  'Estrategias adaptadas a tus necesidades',
  'Resolución de dudas sobre tu proceso',
  'Plan de acción para los próximos pasos',
];

const FAQ_ITEMS = [
  {
    question: '¿Cómo es la sesión?',
    answer: 'La sesión es por videollamada, en un espacio privado y confidencial. Solo necesitas un lugar tranquilo y conexión a internet.',
  },
  {
    question: '¿Cómo se realiza el pago?',
    answer: 'El pago se realiza antes de la sesión por Bizum o transferencia bancaria. Recibirás las instrucciones al reservar.',
  },
  {
    question: '¿Puedo cancelar o cambiar la cita?',
    answer: 'Sí, puedes modificar o cancelar tu cita con al menos 24 horas de antelación desde el mismo enlace de confirmación.',
  },
];

export default function SessionsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const isEntity = user?.user_mode === 'entity';

  // Redirect entity users - they shouldn't access this screen
  useEffect(() => {
    if (isEntity) {
      router.replace('/(main)/');
    }
  }, [isEntity]);

  // Show nothing while redirecting entity users
  if (isEntity) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.blockedContainer}>
          <Ionicons name="lock-closed-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.blockedTitle}>Acceso no disponible</Text>
          <Text style={styles.blockedText}>
            Las sesiones individuales no están disponibles para usuarios de entidades. 
            Contacta con tu centro para orientación.
          </Text>
          <TouchableOpacity 
            style={styles.blockedButton}
            onPress={() => router.replace('/(main)/')}
          >
            <Text style={styles.blockedButtonText}>Volver al inicio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleBookSession = async () => {
    // En web usamos window.open para mejor compatibilidad
    if (Platform.OS === 'web') {
      window.open(CALENDLY_URL, '_blank');
    } else {
      // En móvil usamos Linking
      const canOpen = await Linking.canOpenURL(CALENDLY_URL);
      if (canOpen) {
        await Linking.openURL(CALENDLY_URL);
      } else {
        // Fallback: intentar abrir de todas formas
        await Linking.openURL(CALENDLY_URL);
      }
    }
  };

  const handleWhatsApp = async () => {
    if (Platform.OS === 'web') {
      window.open(WHATSAPP_URL, '_blank');
    } else {
      const canOpen = await Linking.canOpenURL(WHATSAPP_URL);
      if (canOpen) {
        await Linking.openURL(WHATSAPP_URL);
      } else {
        // Fallback para móvil
        await Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}`);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Sesiones Personalizadas</Text>
        </View>

        {/* Main CTA Card */}
        <Card style={styles.mainCard} variant="elevated">
          <View style={styles.priceContainer}>
            <View style={styles.priceBox}>
              <Text style={styles.priceAmount}>45€</Text>
              <Text style={styles.priceDuration}>/ 45 min</Text>
            </View>
            <View style={styles.sessionType}>
              <Ionicons name="videocam-outline" size={20} color={COLORS.primary} />
              <Text style={styles.sessionTypeText}>Videollamada</Text>
            </View>
          </View>
          
          <Text style={styles.mainDescription}>
            Sesión individual de orientación terapéutica para profundizar en tu proceso 
            y recibir acompañamiento profesional personalizado.
          </Text>

          <View style={styles.ctaButtons}>
            <TouchableOpacity 
              style={styles.whatsappButton}
              onPress={handleWhatsApp}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-whatsapp" size={22} color="#FFFFFF" />
              <Text style={styles.whatsappButtonText}>Contactar por WhatsApp</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.calendlyButton}
              onPress={handleBookSession}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={styles.calendlyButtonText}>Ver disponibilidad</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Benefits */}
        <Text style={styles.sectionTitle}>¿Qué te ofrece una sesión?</Text>
        <View style={styles.benefitsGrid}>
          {SESSION_BENEFITS.map((benefit, index) => (
            <View key={index} style={styles.benefitCard}>
              <View style={styles.benefitIcon}>
                <Ionicons name={benefit.icon as any} size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.benefitTitle}>{benefit.title}</Text>
              <Text style={styles.benefitDescription}>{benefit.description}</Text>
            </View>
          ))}
        </View>

        {/* What includes */}
        <Text style={styles.sectionTitle}>La sesión incluye</Text>
        <Card style={styles.includesCard} variant="outlined">
          {WHAT_INCLUDES.map((item, index) => (
            <View key={index} style={styles.includesItem}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              <Text style={styles.includesText}>{item}</Text>
            </View>
          ))}
        </Card>

        {/* For whom */}
        <Text style={styles.sectionTitle}>¿Para quién es?</Text>
        <Card style={styles.forWhomCard} variant="outlined">
          <View style={styles.forWhomItem}>
            <Ionicons name="person" size={18} color={COLORS.primary} />
            <Text style={styles.forWhomText}>
              Personas que quieren profundizar en su proceso más allá de la app
            </Text>
          </View>
          <View style={styles.forWhomItem}>
            <Ionicons name="people" size={18} color={COLORS.accent} />
            <Text style={styles.forWhomText}>
              Familiares que necesitan orientación sobre cómo acompañar
            </Text>
          </View>
          <View style={styles.forWhomItem}>
            <Ionicons name="help-circle" size={18} color={COLORS.secondary} />
            <Text style={styles.forWhomText}>
              Cualquiera con dudas sobre su relación con el consumo
            </Text>
          </View>
        </Card>

        {/* FAQ */}
        <Text style={styles.sectionTitle}>Preguntas frecuentes</Text>
        {FAQ_ITEMS.map((item, index) => (
          <Card key={index} style={styles.faqCard} variant="outlined">
            <Text style={styles.faqQuestion}>{item.question}</Text>
            <Text style={styles.faqAnswer}>{item.answer}</Text>
          </Card>
        ))}

        {/* Bottom CTA */}
        <Card style={styles.bottomCta}>
          <Ionicons name="heart" size={32} color={COLORS.primary} />
          <Text style={styles.bottomCtaText}>
            Dar el paso de pedir ayuda profesional es un acto de valentía y autocuidado.
          </Text>
          <Button
            title="Reservar mi sesión"
            onPress={handleBookSession}
            size="large"
            style={styles.bottomButton}
          />
        </Card>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} />
          <Text style={styles.disclaimerText}>
            Las sesiones de orientación no sustituyen un tratamiento psicológico completo. 
            Si necesitas atención continuada, te orientaré hacia los recursos más adecuados.
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  mainCard: {
    backgroundColor: COLORS.primary + '08',
    marginBottom: SPACING.xl,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.primary,
  },
  priceDuration: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  sessionType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  sessionTypeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.primary,
  },
  mainDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  ctaButtons: {
    gap: SPACING.sm,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: '#25D366',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  whatsappButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  calendlyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: 'transparent',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  calendlyButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  benefitCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  benefitTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  benefitDescription: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  includesCard: {
    marginBottom: SPACING.lg,
  },
  includesItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  includesText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  forWhomCard: {
    marginBottom: SPACING.lg,
  },
  forWhomItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  forWhomText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  faqCard: {
    marginBottom: SPACING.sm,
  },
  faqQuestion: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  faqAnswer: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  bottomCta: {
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  bottomCtaText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 24,
    marginVertical: SPACING.md,
  },
  bottomButton: {
    width: '100%',
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  // Blocked screen styles for entity users
  blockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  blockedTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  blockedText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  blockedButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
  },
  blockedButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
