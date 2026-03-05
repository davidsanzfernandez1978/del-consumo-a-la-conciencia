import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const ADMIN_PASSWORD = 'DCC_ADMIN_2025'; // This should match the backend

export default function AdminScreen() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [entities, setEntities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<any>(null);
  const [entityUsers, setEntityUsers] = useState<any[]>([]);

  // Form state for creating new entity
  const [newEntity, setNewEntity] = useState({
    name: '',
    code: '',
    max_users: '50',
    contact_email: '',
    notes: '',
  });

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      fetchEntities();
    } else {
      Alert.alert('Error', 'Contraseña incorrecta');
    }
  };

  const fetchEntities = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/admin/entity-codes?admin_key=${ADMIN_PASSWORD}`);
      if (response.ok) {
        const data = await response.json();
        setEntities(data);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las entidades');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEntityUsers = async (entityId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/admin/entity-codes/${entityId}/users?admin_key=${ADMIN_PASSWORD}`);
      if (response.ok) {
        const data = await response.json();
        setEntityUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateEntity = async () => {
    if (!newEntity.name.trim() || !newEntity.code.trim()) {
      Alert.alert('Error', 'El nombre y el código son obligatorios');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/admin/entity-codes?admin_key=${ADMIN_PASSWORD}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newEntity.name,
          code: newEntity.code.toUpperCase(),
          max_users: parseInt(newEntity.max_users) || 50,
          contact_email: newEntity.contact_email || null,
          notes: newEntity.notes || null,
        }),
      });

      if (response.ok) {
        Alert.alert(
          '¡Código creado!', 
          `El código ${newEntity.code.toUpperCase()} está listo.\n\nEnvíaselo a la entidad "${newEntity.name}" para que sus usuarios puedan registrarse.`
        );
        setShowCreateModal(false);
        setNewEntity({ name: '', code: '', max_users: '50', contact_email: '', notes: '' });
        fetchEntities();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'No se pudo crear el código');
      }
    } catch (error) {
      Alert.alert('Error', 'Error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActive = async (entityId: string, currentActive: boolean) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/entity-codes/${entityId}?admin_key=${ADMIN_PASSWORD}&is_active=${!currentActive}`,
        { method: 'PUT' }
      );
      if (response.ok) {
        fetchEntities();
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar');
    }
  };

  const selectEntity = (entity: any) => {
    setSelectedEntity(entity);
    fetchEntityUsers(entity.id);
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loginContainer}>
          <View style={styles.loginHeader}>
            <Ionicons name="shield-checkmark" size={64} color={COLORS.primary} />
            <Text style={styles.loginTitle}>Panel de Administración</Text>
            <Text style={styles.loginSubtitle}>Gestión de códigos de entidades</Text>
          </View>

          <Card style={styles.loginCard}>
            <Text style={styles.inputLabel}>Contraseña de administrador</Text>
            <TextInput
              style={styles.passwordInput}
              placeholder="Introduce la contraseña"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginButtonText}>Acceder</Text>
            </TouchableOpacity>
          </Card>

          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backLinkText}>Volver a la app</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Admin panel
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Panel de Administración</Text>
          <TouchableOpacity onPress={() => setIsAuthenticated(false)}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
          </TouchableOpacity>
        </View>

        {/* Stats summary */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>{entities.length}</Text>
            <Text style={styles.statLabel}>Entidades</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>
              {entities.reduce((sum, e) => sum + (e.current_users || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Usuarios totales</Text>
          </Card>
        </View>

        {/* Create button */}
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add-circle" size={24} color={COLORS.textLight} />
          <Text style={styles.createButtonText}>Crear nuevo código de entidad</Text>
        </TouchableOpacity>

        {/* Entities list */}
        <Text style={styles.sectionTitle}>Entidades registradas</Text>
        
        {entities.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="business-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No hay entidades todavía</Text>
            <Text style={styles.emptySubtext}>Crea tu primer código para empezar a vender licencias</Text>
          </Card>
        ) : (
          entities.map((entity) => (
            <TouchableOpacity 
              key={entity.id} 
              onPress={() => selectEntity(entity)}
            >
              <Card style={[styles.entityCard, !entity.is_active && styles.entityCardInactive]}>
                <View style={styles.entityHeader}>
                  <View>
                    <Text style={styles.entityName}>{entity.name}</Text>
                    <View style={styles.codeContainer}>
                      <Ionicons name="key-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.entityCode}>{entity.code}</Text>
                    </View>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    entity.is_active ? styles.statusActive : styles.statusInactive
                  ]}>
                    <Text style={styles.statusText}>
                      {entity.is_active ? 'Activo' : 'Inactivo'}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.entityStats}>
                  <View style={styles.entityStat}>
                    <Ionicons name="people-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.entityStatText}>
                      {entity.current_users || 0} / {entity.max_users} usuarios
                    </Text>
                  </View>
                  {entity.contact_email && (
                    <View style={styles.entityStat}>
                      <Ionicons name="mail-outline" size={16} color={COLORS.textSecondary} />
                      <Text style={styles.entityStatText}>{entity.contact_email}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.entityActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleToggleActive(entity.id, entity.is_active)}
                  >
                    <Ionicons 
                      name={entity.is_active ? "pause-circle-outline" : "play-circle-outline"} 
                      size={20} 
                      color={entity.is_active ? COLORS.warning : COLORS.success} 
                    />
                    <Text style={[styles.actionText, { color: entity.is_active ? COLORS.warning : COLORS.success }]}>
                      {entity.is_active ? 'Desactivar' : 'Activar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}

        {/* Instructions */}
        <Card style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>¿Cómo funciona?</Text>
          <View style={styles.instructionStep}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
            <Text style={styles.stepText}>Crea un código para la entidad (ej: AURORA2025)</Text>
          </View>
          <View style={styles.instructionStep}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
            <Text style={styles.stepText}>Envía el código a la entidad cuando te paguen</Text>
          </View>
          <View style={styles.instructionStep}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
            <Text style={styles.stepText}>Sus usuarios se registran con ese código</Text>
          </View>
          <View style={styles.instructionStep}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>4</Text></View>
            <Text style={styles.stepText}>Automáticamente quedan vinculados y sin sesiones contigo</Text>
          </View>
        </Card>
      </ScrollView>

      {/* Create Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Nuevo código de entidad</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.inputLabel}>Nombre de la entidad *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Centro de Rehabilitación Aurora"
              placeholderTextColor={COLORS.textMuted}
              value={newEntity.name}
              onChangeText={(text) => setNewEntity(prev => ({ ...prev, name: text }))}
            />

            <Text style={styles.inputLabel}>Código de acceso *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: AURORA2025"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="characters"
              value={newEntity.code}
              onChangeText={(text) => setNewEntity(prev => ({ ...prev, code: text.toUpperCase() }))}
            />
            <Text style={styles.inputHint}>Este es el código que darás a la entidad</Text>

            <Text style={styles.inputLabel}>Máximo de usuarios</Text>
            <TextInput
              style={styles.input}
              placeholder="50"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              value={newEntity.max_users}
              onChangeText={(text) => setNewEntity(prev => ({ ...prev, max_users: text }))}
            />

            <Text style={styles.inputLabel}>Email de contacto</Text>
            <TextInput
              style={styles.input}
              placeholder="direccion@entidad.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={newEntity.contact_email}
              onChangeText={(text) => setNewEntity(prev => ({ ...prev, contact_email: text }))}
            />

            <Text style={styles.inputLabel}>Notas (para ti)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ej: Pago anual 500€, renovación enero 2026"
              placeholderTextColor={COLORS.textMuted}
              multiline
              value={newEntity.notes}
              onChangeText={(text) => setNewEntity(prev => ({ ...prev, notes: text }))}
            />

            <TouchableOpacity 
              style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
              onPress={handleCreateEntity}
              disabled={isLoading}
            >
              <Text style={styles.submitButtonText}>
                {isLoading ? 'Creando...' : 'Crear código'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Entity Detail Modal */}
      <Modal visible={!!selectedEntity} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => { setSelectedEntity(null); setEntityUsers([]); }}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedEntity?.name}</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Card style={styles.detailCard}>
              <Text style={styles.detailLabel}>Código de acceso</Text>
              <View style={styles.codeDisplay}>
                <Text style={styles.codeDisplayText}>{selectedEntity?.code}</Text>
              </View>
              <Text style={styles.detailHint}>Comparte este código con la entidad</Text>
            </Card>

            <Card style={styles.detailCard}>
              <Text style={styles.detailLabel}>Usuarios registrados</Text>
              <Text style={styles.detailValue}>
                {selectedEntity?.current_users || 0} de {selectedEntity?.max_users} permitidos
              </Text>
            </Card>

            {entityUsers.length > 0 && (
              <Card style={styles.usersCard}>
                <Text style={styles.detailLabel}>Lista de usuarios</Text>
                {entityUsers.map((user, index) => (
                  <View key={user.id} style={styles.userRow}>
                    <Ionicons name="person-circle-outline" size={20} color={COLORS.textSecondary} />
                    <Text style={styles.userEmail}>{user.email}</Text>
                  </View>
                ))}
              </Card>
            )}

            {selectedEntity?.notes && (
              <Card style={styles.detailCard}>
                <Text style={styles.detailLabel}>Tus notas</Text>
                <Text style={styles.detailNotes}>{selectedEntity.notes}</Text>
              </Card>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  // Login styles
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  loginHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  loginTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  loginSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  loginCard: {
    padding: SPACING.lg,
  },
  passwordInput: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  loginButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xl,
    gap: SPACING.xs,
  },
  backLinkText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
  },
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  // Create button
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xl,
  },
  createButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  // Section
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  // Empty state
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  // Entity card
  entityCard: {
    marginBottom: SPACING.md,
  },
  entityCardInactive: {
    opacity: 0.6,
  },
  entityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  entityName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: 4,
  },
  entityCode: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusActive: {
    backgroundColor: COLORS.success + '20',
  },
  statusInactive: {
    backgroundColor: COLORS.error + '20',
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
  entityStats: {
    gap: SPACING.xs,
  },
  entityStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  entityStatText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  entityActions: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  // Instructions
  instructionsCard: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary + '10',
  },
  instructionsTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  stepText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputHint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  submitButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  // Detail modal
  detailCard: {
    marginBottom: SPACING.md,
  },
  detailLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  detailValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  codeDisplay: {
    backgroundColor: COLORS.primary + '15',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  codeDisplayText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  detailHint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  detailNotes: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  usersCard: {
    marginBottom: SPACING.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
});
