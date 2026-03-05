import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/store/authStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [profileType, setProfileType] = useState<'user' | 'family' | null>(null);
  const [userMode, setUserMode] = useState<'individual' | 'entity'>('individual');
  const [entityCode, setEntityCode] = useState('');
  const [entityName, setEntityName] = useState<string | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateEntityCode = async (code: string) => {
    if (!code.trim()) {
      setEntityName(null);
      return;
    }
    
    setValidatingCode(true);
    try {
      const response = await fetch(`${API_URL}/api/entity-codes/validate?code=${code.toUpperCase()}`);
      const data = await response.json();
      if (data.valid) {
        setEntityName(data.entity_name);
        setUserMode('entity'); // Auto-select entity mode
      } else {
        setEntityName(null);
        Alert.alert('Código inválido', data.message || 'El código no es válido');
      }
    } catch (error) {
      setEntityName(null);
    } finally {
      setValidatingCode(false);
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !profileType) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, profileType, userMode, entityCode.trim() || undefined, name || undefined);
      router.replace('/onboarding');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Crear cuenta</Text>
            <Text style={styles.subtitle}>Comienza tu proceso de autoconocimiento</Text>
          </View>

          <Text style={styles.sectionTitle}>¿Quién eres?</Text>
          <View style={styles.profileOptions}>
            <TouchableOpacity
              style={[
                styles.profileCard,
                profileType === 'user' && styles.profileCardSelected,
              ]}
              onPress={() => setProfileType('user')}
            >
              <Ionicons
                name="person-outline"
                size={32}
                color={profileType === 'user' ? COLORS.primary : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.profileTitle,
                  profileType === 'user' && styles.profileTitleSelected,
                ]}
              >
                Para mí
              </Text>
              <Text style={styles.profileDesc}>
                Busco reflexionar sobre mi relación con el consumo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.profileCard,
                profileType === 'family' && styles.profileCardSelected,
              ]}
              onPress={() => setProfileType('family')}
            >
              <Ionicons
                name="people-outline"
                size={32}
                color={profileType === 'family' ? COLORS.primary : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.profileTitle,
                  profileType === 'family' && styles.profileTitleSelected,
                ]}
              >
                Familia / Allegado
              </Text>
              <Text style={styles.profileDesc}>
                Acompaño a alguien en su proceso
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Tipo de acceso</Text>
          <View style={styles.modeOptions}>
            <TouchableOpacity
              style={[
                styles.modeCard,
                userMode === 'individual' && !entityCode && styles.modeCardSelected,
              ]}
              onPress={() => { setUserMode('individual'); setEntityCode(''); setEntityName(null); }}
            >
              <Ionicons
                name="person-circle-outline"
                size={28}
                color={userMode === 'individual' && !entityCode ? COLORS.primary : COLORS.textSecondary}
              />
              <View style={styles.modeTextContainer}>
                <Text
                  style={[
                    styles.modeTitle,
                    userMode === 'individual' && !entityCode && styles.modeTitleSelected,
                  ]}
                >
                  Usuario particular
                </Text>
                <Text style={styles.modeDesc}>
                  Acceso a sesiones individuales con terapeuta
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeCard,
                (userMode === 'entity' || entityCode) && styles.modeCardSelected,
              ]}
              onPress={() => setUserMode('entity')}
            >
              <Ionicons
                name="business-outline"
                size={28}
                color={(userMode === 'entity' || entityCode) ? COLORS.primary : COLORS.textSecondary}
              />
              <View style={styles.modeTextContainer}>
                <Text
                  style={[
                    styles.modeTitle,
                    (userMode === 'entity' || entityCode) && styles.modeTitleSelected,
                  ]}
                >
                  Entidad / Centro
                </Text>
                <Text style={styles.modeDesc}>
                  Para profesionales y usuarios de organizaciones
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Entity code field - shown when entity mode is selected */}
          {userMode === 'entity' && (
            <View style={styles.entityCodeSection}>
              <Text style={styles.entityCodeLabel}>¿Tienes un código de entidad?</Text>
              <Text style={styles.entityCodeHint}>
                Si tu centro u organización te ha proporcionado un código, introdúcelo aquí
              </Text>
              <View style={styles.entityCodeInputContainer}>
                <Input
                  placeholder="Ej: AURORA2025"
                  value={entityCode}
                  onChangeText={setEntityCode}
                  autoCapitalize="characters"
                />
                <TouchableOpacity 
                  style={styles.validateButton}
                  onPress={() => validateEntityCode(entityCode)}
                  disabled={validatingCode || !entityCode.trim()}
                >
                  {validatingCode ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Text style={styles.validateButtonText}>Validar</Text>
                  )}
                </TouchableOpacity>
              </View>
              {entityName && (
                <View style={styles.entityValidated}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                  <Text style={styles.entityValidatedText}>
                    Código válido para: {entityName}
                  </Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.form}>
            <Input
              label="Nombre (opcional)"
              placeholder="¿Cómo te gustaría que te llamemos?"
              value={name}
              onChangeText={setName}
            />

            <Input
              label="Correo electrónico *"
              placeholder="tu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <View style={styles.passwordContainer}>
              <Input
                label="Contraseña *"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <Button
              title="Crear cuenta"
              onPress={handleRegister}
              loading={loading}
              disabled={!profileType}
              size="large"
              style={styles.button}
            />

            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.linkText}>
                ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  header: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  profileOptions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  profileCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  profileCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '10',
  },
  profileTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  profileTitleSelected: {
    color: COLORS.primary,
  },
  profileDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  modeOptions: {
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  modeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '10',
  },
  modeTextContainer: {
    flex: 1,
  },
  modeTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  modeTitleSelected: {
    color: COLORS.primary,
  },
  modeDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  form: {
    gap: SPACING.sm,
  },
  passwordContainer: {
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 38,
    padding: 4,
  },
  button: {
    marginTop: SPACING.md,
  },
  linkText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.lg,
  },
  linkBold: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  // Entity code styles
  entityCodeSection: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.surfaceAlt,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  entityCodeLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  entityCodeHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  entityCodeInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  validateButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    minWidth: 80,
    alignItems: 'center',
    marginBottom: 8,
  },
  validateButtonText: {
    color: COLORS.textLight,
    fontWeight: '600',
    fontSize: FONT_SIZES.sm,
  },
  entityValidated: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.success + '15',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  entityValidatedText: {
    color: COLORS.success,
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
});
