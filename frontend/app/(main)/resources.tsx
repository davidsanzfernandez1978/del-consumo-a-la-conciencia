import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface ResourceItem {
  icon: string;
  title: string;
  description: string;
  action: string;
  actionType: 'phone' | 'link' | 'info';
}

const EMERGENCY_RESOURCES: ResourceItem[] = [
  {
    icon: 'call-outline',
    title: 'Emergencias',
    description: 'Servicio de emergencias general',
    action: '112',
    actionType: 'phone',
  },
  {
    icon: 'heart-outline',
    title: 'Teléfono de la Esperanza',
    description: 'Atención en crisis emocional 24h',
    action: '717003717',
    actionType: 'phone',
  },
  {
    icon: 'shield-outline',
    title: 'Línea de Atención a la Conducta Suicida',
    description: 'Apoyo especializado 24h',
    action: '024',
    actionType: 'phone',
  },
];

const SUPPORT_RESOURCES: ResourceItem[] = [
  {
    icon: 'medkit-outline',
    title: 'Centros de Atención a Drogodependencias',
    description: 'Red de centros públicos especializados en adicciones',
    action: 'Busca "CAD" + tu ciudad',
    actionType: 'info',
  },
  {
    icon: 'people-outline',
    title: 'Alcohólicos Anónimos España',
    description: 'Grupos de apoyo mutuo para personas con problemas con el alcohol',
    action: '914420403',
    actionType: 'phone',
  },
  {
    icon: 'leaf-outline',
    title: 'Narcóticos Anónimos',
    description: 'Grupos de apoyo para personas con adicciones',
    action: '902114147',
    actionType: 'phone',
  },
  {
    icon: 'home-outline',
    title: 'Proyecto Hombre',
    description: 'Organización de atención a adicciones',
    action: '900161515',
    actionType: 'phone',
  },
];

const INFO_RESOURCES = [
  {
    icon: 'book-outline',
    title: 'Plan Nacional sobre Drogas',
    description: 'Información oficial sobre drogas y adicciones',
    url: 'https://pnsd.sanidad.gob.es/',
  },
  {
    icon: 'information-circle-outline',
    title: 'Ministerio de Sanidad',
    description: 'Recursos sobre salud mental',
    url: 'https://www.sanidad.gob.es/',
  },
];

export default function ResourcesScreen() {
  const router = useRouter();

  const handleCall = (number: string) => {
    Linking.openURL(`tel:${number}`);
  };

  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  const renderResourceCard = (resource: ResourceItem, index: number, isEmergency = false) => (
    <TouchableOpacity
      key={index}
      style={[styles.resourceCard, isEmergency && styles.emergencyCard]}
      onPress={() => {
        if (resource.actionType === 'phone') {
          handleCall(resource.action);
        }
      }}
      disabled={resource.actionType === 'info'}
    >
      <View style={[styles.resourceIcon, isEmergency && styles.emergencyIcon]}>
        <Ionicons 
          name={resource.icon as any} 
          size={24} 
          color={isEmergency ? COLORS.error : COLORS.primary} 
        />
      </View>
      <View style={styles.resourceContent}>
        <Text style={[styles.resourceTitle, isEmergency && styles.emergencyTitle]}>
          {resource.title}
        </Text>
        <Text style={styles.resourceDescription}>{resource.description}</Text>
        {resource.actionType === 'phone' ? (
          <View style={styles.actionRow}>
            <Ionicons name="call" size={14} color={COLORS.primary} />
            <Text style={styles.actionText}>{resource.action}</Text>
          </View>
        ) : (
          <Text style={styles.infoText}>{resource.action}</Text>
        )}
      </View>
      {resource.actionType === 'phone' && (
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      )}
    </TouchableOpacity>
  );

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
          <Text style={styles.title}>Recursos de Ayuda</Text>
        </View>

        <Text style={styles.subtitle}>
          Si necesitas apoyo profesional o estás en una situación de emergencia, aquí encontrarás recursos disponibles.
        </Text>

        {/* Emergency Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="warning-outline" size={20} color={COLORS.error} />
            <Text style={styles.sectionTitle}>En caso de emergencia</Text>
          </View>
          <Card style={styles.emergencySection} variant="outlined">
            {EMERGENCY_RESOURCES.map((resource, index) => renderResourceCard(resource, index, true))}
          </Card>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="heart-outline" size={20} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Centros y líneas de apoyo</Text>
          </View>
          {SUPPORT_RESOURCES.map((resource, index) => renderResourceCard(resource, index))}
        </View>

        {/* Information Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="book-outline" size={20} color={COLORS.accent} />
            <Text style={styles.sectionTitle}>Información y recursos online</Text>
          </View>
          {INFO_RESOURCES.map((resource, index) => (
            <TouchableOpacity
              key={index}
              style={styles.resourceCard}
              onPress={() => handleOpenLink(resource.url)}
            >
              <View style={styles.resourceIcon}>
                <Ionicons name={resource.icon as any} size={24} color={COLORS.accent} />
              </View>
              <View style={styles.resourceContent}>
                <Text style={styles.resourceTitle}>{resource.title}</Text>
                <Text style={styles.resourceDescription}>{resource.description}</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.disclaimerText}>
            Esta app no sustituye la ayuda profesional. Los recursos listados son orientativos. 
            Si estás en una situación de emergencia, llama inmediatamente al 112.
          </Text>
        </Card>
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
    marginBottom: SPACING.md,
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
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  emergencySection: {
    borderColor: COLORS.error + '40',
    backgroundColor: COLORS.error + '05',
    padding: 0,
    overflow: 'hidden',
  },
  resourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  emergencyCard: {
    backgroundColor: 'transparent',
    borderRadius: 0,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.error + '20',
    marginBottom: 0,
  },
  resourceIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyIcon: {
    backgroundColor: COLORS.error + '15',
  },
  resourceContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  resourceTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  emergencyTitle: {
    color: COLORS.error,
  },
  resourceDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  infoText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: SPACING.xs,
  },
  disclaimerCard: {
    flexDirection: 'row',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
