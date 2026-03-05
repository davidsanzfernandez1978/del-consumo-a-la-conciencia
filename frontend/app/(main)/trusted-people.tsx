import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { TRUSTED_PEOPLE_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function TrustedPeopleScreen() {
  const { trustedPeople, fetchTrustedPeople, createTrustedPerson, deleteTrustedPerson, isLoading } = useDataStore();
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true); // Show info by default for this important first step
  const [formData, setFormData] = useState({
    person_name: '',
    relationship: '',
    conversation_date: '',
    how_they_see_me: '',
    noticed_changes: '',
    aware_of_consumption: false,
    how_it_affects_daily_life: '',
    their_concerns: '',
    their_suggestions: '',
    my_reflection: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTrustedPeople();
  }, []);

  const resetForm = () => {
    setFormData({
      person_name: '',
      relationship: '',
      conversation_date: '',
      how_they_see_me: '',
      noticed_changes: '',
      aware_of_consumption: false,
      how_it_affects_daily_life: '',
      their_concerns: '',
      their_suggestions: '',
      my_reflection: '',
    });
  };

  const handleSave = async () => {
    if (!formData.person_name || !formData.how_they_see_me || !formData.my_reflection) {
      Alert.alert('Campos requeridos', 'Por favor completa el nombre, cómo te ven y tu reflexión.');
      return;
    }

    setSaving(true);
    try {
      await createTrustedPerson(formData);
      resetForm();
      setShowForm(false);
      
      const newCount = trustedPeople.length + 1;
      if (newCount >= 3) {
        Alert.alert(
          '¡Fase completada!',
          'Has hablado con 3 personas de confianza. Ahora puedes avanzar a la siguiente fase: identificar tus factores de riesgo y protección.',
          [{ text: 'Entendido' }]
        );
      } else {
        Alert.alert('Éxito', `Conversación guardada. Te faltan ${3 - newCount} persona(s) más.`);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar registro',
      '¿Estás seguro de que quieres eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteTrustedPerson(id),
        },
      ]
    );
  };

  const relationships = ['Familiar', 'Amigo/a', 'Pareja', 'Compañero/a', 'Otro'];

  if (showForm) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAwareScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formHeader}>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Ionicons name="arrow-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.formTitle}>Nueva Conversación</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="Nombre de la persona *"
            placeholder="¿Con quién has hablado?"
            value={formData.person_name}
            onChangeText={(text) => setFormData({ ...formData, person_name: text })}
          />

          <Text style={styles.fieldLabel}>Relación</Text>
          <View style={styles.relationshipOptions}>
            {relationships.map((rel) => (
              <TouchableOpacity
                key={rel}
                style={[
                  styles.relationshipChip,
                  formData.relationship === rel && styles.relationshipChipSelected,
                ]}
                onPress={() => setFormData({ ...formData, relationship: rel })}
              >
                <Text
                  style={[
                    styles.relationshipChipText,
                    formData.relationship === rel && styles.relationshipChipTextSelected,
                  ]}
                >
                  {rel}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Lo que me dijeron</Text>

          <Input
            label="¿Cómo me ven últimamente? *"
            placeholder="Lo que me comentaron sobre cómo me perciben..."
            value={formData.how_they_see_me}
            onChangeText={(text) => setFormData({ ...formData, how_they_see_me: text })}
            multiline
          />

          <Input
            label="¿Han notado cambios en mí?"
            placeholder="Cambios que han observado, cosas que les preocupan..."
            value={formData.noticed_changes}
            onChangeText={(text) => setFormData({ ...formData, noticed_changes: text })}
            multiline
          />

          <View style={styles.checkboxRow}>
            <TouchableOpacity
              style={[
                styles.checkbox,
                formData.aware_of_consumption && styles.checkboxSelected,
              ]}
              onPress={() => setFormData({ ...formData, aware_of_consumption: !formData.aware_of_consumption })}
            >
              {formData.aware_of_consumption && <Ionicons name="checkmark" size={16} color={COLORS.textLight} />}
            </TouchableOpacity>
            <Text style={styles.checkboxLabel}>¿Son conscientes de mi relación con el consumo?</Text>
          </View>

          <Input
            label="¿Cómo creen que me afecta en mi día a día?"
            placeholder="Su percepción de cómo esto impacta mi vida..."
            value={formData.how_it_affects_daily_life}
            onChangeText={(text) => setFormData({ ...formData, how_it_affects_daily_life: text })}
            multiline
          />

          <Input
            label="Sus preocupaciones"
            placeholder="Lo que les preocupa de mi situación..."
            value={formData.their_concerns}
            onChangeText={(text) => setFormData({ ...formData, their_concerns: text })}
            multiline
          />

          <Input
            label="Sus sugerencias"
            placeholder="Consejos o sugerencias que me dieron..."
            value={formData.their_suggestions}
            onChangeText={(text) => setFormData({ ...formData, their_suggestions: text })}
            multiline
          />

          <Text style={styles.sectionTitle}>Mi reflexión</Text>

          <Input
            label="¿Qué pienso después de esta conversación? *"
            placeholder="Cómo me sentí, qué he aprendido, qué me ha hecho pensar..."
            value={formData.my_reflection}
            onChangeText={(text) => setFormData({ ...formData, my_reflection: text })}
            multiline
          />

          <View style={styles.buttonRow}>
            <Button
              title="Cancelar"
              onPress={() => { resetForm(); setShowForm(false); }}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Guardar"
              onPress={handleSave}
              loading={saving}
              style={styles.saveButton}
            />
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchTrustedPeople} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Personas de Confianza</Text>
          <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Progress indicator */}
        <Card style={styles.progressCard} variant="elevated">
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>Progreso: {trustedPeople.length} de 3 personas</Text>
            <View style={styles.progressDots}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.progressDot,
                    i <= trustedPeople.length && styles.progressDotFilled,
                  ]}
                />
              ))}
            </View>
          </View>
          {trustedPeople.length >= 3 && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              <Text style={styles.completedText}>¡Fase completada!</Text>
            </View>
          )}
        </Card>

        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <Text style={styles.infoText}>{TRUSTED_PEOPLE_EXPLANATION}</Text>
          </Card>
        )}

        {trustedPeople.length < 3 && (
          <Button
            title="Registrar conversación"
            onPress={() => setShowForm(true)}
            icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
            style={styles.addButton}
          />
        )}

        {trustedPeople.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="people-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Aún no has registrado conversaciones</Text>
            <Text style={styles.emptyHint}>
              Habla con 3 personas de confianza y registra sus observaciones sobre tu situación.
            </Text>
          </Card>
        ) : (
          trustedPeople.map((person: any) => (
            <Card key={person.id} style={styles.personCard} variant="elevated">
              <View style={styles.personHeader}>
                <View style={styles.personInfo}>
                  <Text style={styles.personName}>{person.person_name}</Text>
                  {person.relationship && (
                    <Text style={styles.personRelationship}>{person.relationship}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => handleDelete(person.id)}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>

              <View style={styles.feedbackSection}>
                <Text style={styles.feedbackLabel}>Cómo me ven:</Text>
                <Text style={styles.feedbackText}>{person.how_they_see_me}</Text>
              </View>

              {person.noticed_changes && (
                <View style={styles.feedbackSection}>
                  <Text style={styles.feedbackLabel}>Cambios que notan:</Text>
                  <Text style={styles.feedbackText}>{person.noticed_changes}</Text>
                </View>
              )}

              {person.aware_of_consumption && (
                <View style={styles.awarenessBadge}>
                  <Ionicons name="eye-outline" size={14} color={COLORS.warning} />
                  <Text style={styles.awarenessText}>Consciente de mi relación con el consumo</Text>
                </View>
              )}

              <View style={styles.reflectionSection}>
                <Ionicons name="bulb-outline" size={16} color={COLORS.success} />
                <Text style={styles.reflectionText}>{person.my_reflection}</Text>
              </View>

              <Text style={styles.dateText}>
                {format(new Date(person.created_at), "d 'de' MMMM", { locale: es })}
              </Text>
            </Card>
          ))
        )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  progressCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.primary + '10',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressDots: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  progressDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  progressDotFilled: {
    backgroundColor: COLORS.primary,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  completedText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '600',
  },
  infoCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.primaryLight + '10',
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 22,
  },
  addButton: {
    marginBottom: SPACING.lg,
  },
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  personCard: {
    marginBottom: SPACING.md,
  },
  personHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  personInfo: {},
  personName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  personRelationship: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  feedbackSection: {
    marginBottom: SPACING.md,
  },
  feedbackLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  feedbackText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  awarenessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.warning + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  awarenessText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.warning,
    fontWeight: '500',
  },
  reflectionSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.success + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  reflectionText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    lineHeight: 20,
  },
  dateText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'right',
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  formTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  fieldLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  relationshipOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  relationshipChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  relationshipChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  relationshipChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  relationshipChipTextSelected: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
});
