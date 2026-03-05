import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const PRIVACY_SECTIONS = [
  {
    icon: 'shield-checkmark-outline',
    title: 'Tus datos están protegidos',
    content: 'Toda la información que registras en la app se almacena de forma segura y encriptada. Solo tú puedes acceder a tus datos con tus credenciales de acceso.',
  },
  {
    icon: 'eye-off-outline',
    title: 'Privacidad total',
    content: 'No compartimos tu información personal ni tus registros con terceros bajo ninguna circunstancia. Tu proceso es completamente privado y confidencial.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Almacenamiento seguro',
    content: 'Utilizamos estándares de seguridad modernos para proteger tu información. Tus datos se almacenan en servidores seguros con encriptación.',
  },
  {
    icon: 'trash-outline',
    title: 'Derecho al olvido',
    content: 'Puedes solicitar la eliminación completa de tu cuenta y todos tus datos en cualquier momento. Una vez eliminados, no podremos recuperarlos.',
  },
  {
    icon: 'analytics-outline',
    title: 'Uso de datos',
    content: 'Los únicos datos que utilizamos son los necesarios para el funcionamiento de la app y tu experiencia personal. No vendemos ni comercializamos información.',
  },
  {
    icon: 'finger-print-outline',
    title: 'Autenticación segura',
    content: 'Tu contraseña se almacena de forma encriptada. Nunca la compartimos ni la almacenamos en texto plano. Recomendamos usar una contraseña única y segura.',
  },
];

const DATA_COLLECTED = [
  'Correo electrónico (para identificación)',
  'Nombre (opcional, para personalizar la experiencia)',
  'Registros que tú decides guardar (sentimientos, programaciones, etc.)',
  'Progreso en la app (para mostrarte tu evolución)',
];

const DATA_NOT_COLLECTED = [
  'Ubicación geográfica',
  'Contactos del teléfono',
  'Historial de navegación',
  'Datos de otras aplicaciones',
  'Información biométrica',
];

export default function PrivacyScreen() {
  const router = useRouter();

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
          <Text style={styles.title}>Privacidad</Text>
        </View>

        {/* Main message */}
        <Card style={styles.mainCard} variant="elevated">
          <View style={styles.mainCardContent}>
            <Ionicons name="shield" size={40} color={COLORS.success} />
            <View style={styles.mainCardText}>
              <Text style={styles.mainCardTitle}>Tu privacidad es nuestra prioridad</Text>
              <Text style={styles.mainCardSubtitle}>
                Esta app fue diseñada pensando en la confidencialidad que requiere un proceso terapéutico.
              </Text>
            </View>
          </View>
        </Card>

        {/* Privacy Sections */}
        <Text style={styles.sectionTitle}>Cómo protegemos tu información</Text>
        {PRIVACY_SECTIONS.map((section, index) => (
          <Card key={index} style={styles.privacyCard} variant="outlined">
            <View style={styles.privacyHeader}>
              <View style={styles.privacyIcon}>
                <Ionicons name={section.icon as any} size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.privacyTitle}>{section.title}</Text>
            </View>
            <Text style={styles.privacyContent}>{section.content}</Text>
          </Card>
        ))}

        {/* Data collected */}
        <Text style={styles.sectionTitle}>Datos que recopilamos</Text>
        <Card style={styles.dataCard} variant="outlined">
          {DATA_COLLECTED.map((item, index) => (
            <View key={index} style={styles.dataItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.dataText}>{item}</Text>
            </View>
          ))}
        </Card>

        {/* Data NOT collected */}
        <Text style={styles.sectionTitle}>Datos que NO recopilamos</Text>
        <Card style={styles.dataCard} variant="outlined">
          {DATA_NOT_COLLECTED.map((item, index) => (
            <View key={index} style={styles.dataItem}>
              <Ionicons name="close-circle" size={18} color={COLORS.error} />
              <Text style={styles.dataText}>{item}</Text>
            </View>
          ))}
        </Card>

        {/* Contact */}
        <Card style={styles.contactCard}>
          <Ionicons name="mail-outline" size={24} color={COLORS.primary} />
          <View style={styles.contactContent}>
            <Text style={styles.contactTitle}>¿Tienes preguntas sobre privacidad?</Text>
            <Text style={styles.contactText}>
              Si tienes alguna consulta sobre cómo manejamos tus datos, puedes contactarnos y te responderemos lo antes posible.
            </Text>
          </View>
        </Card>

        {/* Last updated */}
        <Text style={styles.lastUpdated}>Última actualización: Junio 2025</Text>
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
  mainCard: {
    backgroundColor: COLORS.success + '10',
    marginBottom: SPACING.xl,
  },
  mainCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  mainCardText: {
    flex: 1,
  },
  mainCardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  mainCardSubtitle: {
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
  privacyCard: {
    marginBottom: SPACING.sm,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  privacyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  privacyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  privacyContent: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginLeft: 40 + SPACING.md,
  },
  dataCard: {
    marginBottom: SPACING.md,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  dataText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  contactCard: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.primary + '10',
    marginTop: SPACING.lg,
  },
  contactContent: {
    flex: 1,
  },
  contactTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  contactText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  lastUpdated: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
