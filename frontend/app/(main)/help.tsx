import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: '¿Esta app sustituye la terapia profesional?',
    answer: 'No. Esta app es una herramienta de acompañamiento y reflexión personal. Está diseñada para complementar un proceso terapéutico, no para sustituirlo. Si sientes que necesitas ayuda profesional, te animamos a buscar un terapeuta especializado.',
  },
  {
    question: '¿Por qué hay un orden específico en las fases?',
    answer: 'El orden de las fases está diseñado siguiendo un proceso terapéutico lógico: primero obtienes perspectiva externa (personas de confianza), luego te proteges (riesgo y protección), después estructuras tu vida (programación), y finalmente conectas con tu mundo interno (libreta de sentimientos). Este orden maximiza la efectividad del proceso.',
  },
  {
    question: '¿Qué es la "Libreta de Sentimientos"?',
    answer: 'Es un diario terapéutico estructurado que te ayuda a conectar pensamientos, emociones y comportamientos. Se utiliza después de situaciones significativas para reflexionar y aprender. Incluye una "ruleta de emociones" para ayudarte a identificar lo que sientes.',
  },
  {
    question: '¿Qué son las "Personas de Confianza"?',
    answer: 'Es el primer paso del proceso. Consiste en hablar con 3 personas que te quieren y que pueden darte una perspectiva honesta sobre tu situación. Sus observaciones te ayudan a ver tu realidad con mayor claridad.',
  },
  {
    question: '¿Para qué sirve la "Programación Semanal"?',
    answer: 'La programación semanal te ayuda a anticiparte a situaciones de riesgo, estructurar tu tiempo y equilibrar todas las áreas de tu vida (personal, familiar, laboral, social, ocio). Es fundamental para generar estabilidad.',
  },
  {
    question: '¿Qué diferencia hay entre el perfil "Usuario" y "Familia"?',
    answer: 'El perfil "Usuario" está diseñado para personas que quieren trabajar en su propia relación con el consumo. El perfil "Familia" está pensado para quienes acompañan a un ser querido, con herramientas adaptadas a esa situación.',
  },
  {
    question: '¿Mis datos están seguros?',
    answer: 'Sí. Toda tu información se almacena de forma segura y encriptada. Solo tú puedes acceder a tus datos. No compartimos información con terceros bajo ninguna circunstancia.',
  },
  {
    question: '¿Puedo eliminar mis datos?',
    answer: 'Sí. Puedes solicitar la eliminación completa de tu cuenta y todos tus datos en cualquier momento desde la sección de Perfil.',
  },
  {
    question: '¿Qué hago si tengo una emergencia?',
    answer: 'Si estás en una situación de emergencia, llama inmediatamente al 112. También puedes llamar al Teléfono de la Esperanza (717 003 717) o a la Línea de Atención a la Conducta Suicida (024). Puedes encontrar más recursos en la sección "Recursos de Ayuda".',
  },
  {
    question: '¿Con qué frecuencia debo usar la app?',
    answer: 'No hay una frecuencia obligatoria. Lo ideal es usar la Libreta de Sentimientos lo antes posible después de situaciones significativas, y hacer la Programación Semanal cada semana. Pero lo más importante es que vayas a tu propio ritmo.',
  },
];

const TIPS = [
  {
    icon: 'time-outline',
    title: 'Sé constante',
    description: 'Los pequeños pasos diarios suman grandes cambios a largo plazo.',
  },
  {
    icon: 'heart-outline',
    title: 'Sé compasivo contigo',
    description: 'El cambio no es lineal. Los tropiezos son parte del proceso.',
  },
  {
    icon: 'people-outline',
    title: 'Busca apoyo',
    description: 'No tienes que hacer esto solo/a. Apóyate en personas de confianza.',
  },
  {
    icon: 'calendar-outline',
    title: 'Estructura tu vida',
    description: 'La programación semanal es una de las herramientas más poderosas.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(expandedIndex === index ? null : index);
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
          <Text style={styles.title}>Ayuda</Text>
        </View>

        {/* Intro */}
        <Card style={styles.introCard} variant="elevated">
          <Ionicons name="help-circle" size={40} color={COLORS.primary} />
          <View style={styles.introContent}>
            <Text style={styles.introTitle}>¿Cómo puedo ayudarte?</Text>
            <Text style={styles.introText}>
              Aquí encontrarás respuestas a las preguntas más frecuentes y consejos para aprovechar mejor la app.
            </Text>
          </View>
        </Card>

        {/* Tips Section */}
        <Text style={styles.sectionTitle}>Consejos para tu proceso</Text>
        <View style={styles.tipsGrid}>
          {TIPS.map((tip, index) => (
            <View key={index} style={styles.tipCard}>
              <View style={styles.tipIcon}>
                <Ionicons name={tip.icon as any} size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDescription}>{tip.description}</Text>
            </View>
          ))}
        </View>

        {/* FAQ Section */}
        <Text style={styles.sectionTitle}>Preguntas frecuentes</Text>
        {FAQ_ITEMS.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.faqCard}
            onPress={() => toggleExpand(index)}
            activeOpacity={0.7}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{item.question}</Text>
              <Ionicons
                name={expandedIndex === index ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.textMuted}
              />
            </View>
            {expandedIndex === index && (
              <Text style={styles.faqAnswer}>{item.answer}</Text>
            )}
          </TouchableOpacity>
        ))}

        {/* Still need help? */}
        <Card style={styles.moreHelpCard}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color={COLORS.accent} />
          <View style={styles.moreHelpContent}>
            <Text style={styles.moreHelpTitle}>¿Necesitas más ayuda?</Text>
            <Text style={styles.moreHelpText}>
              Si tienes alguna pregunta que no está respondida aquí, recuerda que esta app es un complemento. 
              Para situaciones específicas, te recomendamos consultar con un profesional de la salud mental.
            </Text>
          </View>
        </Card>

        {/* Quick links */}
        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push('/(main)/resources')}
          >
            <Ionicons name="call-outline" size={20} color={COLORS.primary} />
            <Text style={styles.quickLinkText}>Recursos de emergencia</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => router.push('/(main)/privacy')}
          >
            <Ionicons name="shield-outline" size={20} color={COLORS.primary} />
            <Text style={styles.quickLinkText}>Política de privacidad</Text>
          </TouchableOpacity>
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
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  introCard: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.primary + '10',
    marginBottom: SPACING.xl,
  },
  introContent: {
    flex: 1,
  },
  introTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  introText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  tipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  tipCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  tipTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  tipDescription: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  faqCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
    marginRight: SPACING.sm,
  },
  faqAnswer: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  moreHelpCard: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.accent + '10',
    marginTop: SPACING.lg,
  },
  moreHelpContent: {
    flex: 1,
  },
  moreHelpTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  moreHelpText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  quickLinks: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  quickLink: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickLinkText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.primary,
  },
});
