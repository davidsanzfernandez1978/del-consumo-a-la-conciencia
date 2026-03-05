import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { DISCLAIMER_TEXT } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const isFamily = user?.profile_type === 'family';

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'videocam-outline',
      title: 'Sesiones personalizadas',
      description: 'Reserva una sesión individual',
      onPress: () => router.push('/(main)/sessions'),
      highlight: true,
    },
    {
      icon: 'book-outline',
      title: 'Recursos de ayuda',
      description: 'Información y recursos útiles',
      onPress: () => router.push('/(main)/resources'),
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Privacidad',
      description: 'Tus datos están seguros',
      onPress: () => router.push('/(main)/privacy'),
    },
    {
      icon: 'help-circle-outline',
      title: 'Ayuda',
      description: 'Preguntas frecuentes',
      onPress: () => router.push('/(main)/help'),
    },
    {
      icon: 'chatbubble-ellipses-outline',
      title: 'Buzón de sugerencias',
      description: 'Ayúdanos a mejorar la app',
      onPress: () => router.push('/(main)/suggestions'),
    },
    {
      icon: 'settings-outline',
      title: 'Panel de Administración',
      description: 'Gestión de códigos de entidades',
      onPress: () => router.push('/(main)/admin'),
      admin: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Perfil</Text>

        {/* User Info Card */}
        <Card style={styles.userCard} variant="elevated">
          <View style={styles.userHeader}>
            <View style={styles.avatar}>
              <Ionicons
                name={isFamily ? 'people' : 'person'}
                size={32}
                color={COLORS.primary}
              />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name || 'Usuario'}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <View style={styles.profileBadge}>
                <Text style={styles.profileBadgeText}>
                  {isFamily ? 'Perfil Familia' : 'Perfil Personal'}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                (item as any).highlight && styles.menuItemHighlight
              ]}
              onPress={item.onPress}
            >
              <View style={[
                styles.menuIcon,
                (item as any).highlight && styles.menuIconHighlight
              ]}>
                <Ionicons 
                  name={item.icon as any} 
                  size={22} 
                  color={(item as any).highlight ? COLORS.textLight : COLORS.primary} 
                />
              </View>
              <View style={styles.menuContent}>
                <Text style={[
                  styles.menuTitle,
                  (item as any).highlight && styles.menuTitleHighlight
                ]}>
                  {item.title}
                </Text>
                <Text style={[
                  styles.menuDescription,
                  (item as any).highlight && styles.menuDescriptionHighlight
                ]}>
                  {item.description}
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={(item as any).highlight ? COLORS.textLight : COLORS.textMuted} 
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Contact */}
        <Card style={styles.emergencyCard} variant="outlined">
          <View style={styles.emergencyHeader}>
            <Ionicons name="call-outline" size={24} color={COLORS.error} />
            <Text style={styles.emergencyTitle}>En caso de emergencia</Text>
          </View>
          <Text style={styles.emergencyText}>
            Si estás en una situación de riesgo inmediato, llama al 112 (España) o al servicio de emergencias de tu país.
          </Text>
          <TouchableOpacity style={styles.emergencyButton}>
            <Text style={styles.emergencyButtonText}>Teléfono de la Esperanza: 717 003 717</Text>
          </TouchableOpacity>
        </Card>

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.disclaimerText}>{DISCLAIMER_TEXT}</Text>
        </Card>

        {/* Logout Button */}
        <Button
          title="Cerrar sesión"
          onPress={handleLogout}
          variant="outline"
          icon={<Ionicons name="log-out-outline" size={20} color={COLORS.primary} />}
          style={styles.logoutButton}
        />

        {/* App Version */}
        <Text style={styles.version}>Versión 1.0.0</Text>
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
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  userCard: {
    marginBottom: SPACING.lg,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  userName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  profileBadge: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    marginTop: SPACING.sm,
  },
  profileBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  menuSection: {
    marginBottom: SPACING.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  menuItemHighlight: {
    backgroundColor: COLORS.primary,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIconHighlight: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  menuContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  menuTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  menuTitleHighlight: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  menuDescription: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  menuDescriptionHighlight: {
    color: 'rgba(255,255,255,0.8)',
  },
  emergencyCard: {
    borderColor: COLORS.error + '40',
    backgroundColor: COLORS.error + '05',
    marginBottom: SPACING.lg,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  emergencyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.error,
  },
  emergencyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  emergencyButton: {
    backgroundColor: COLORS.error + '15',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  emergencyButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    fontWeight: '600',
  },
  disclaimerCard: {
    flexDirection: 'row',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceAlt,
    marginBottom: SPACING.lg,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  logoutButton: {
    marginBottom: SPACING.lg,
  },
  version: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
