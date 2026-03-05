import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { FUTURE_GOALS_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

const TIMEFRAMES = [
  { key: '6_months', label: '6 meses' },
  { key: '1_year', label: '1 año' },
  { key: '2_years', label: '2 años' },
  { key: '5_years', label: '5 años o más' },
];

const AREAS = [
  { key: 'personal', label: 'Personal', icon: 'person-outline' },
  { key: 'health', label: 'Salud', icon: 'fitness-outline' },
  { key: 'family', label: 'Familiar', icon: 'home-outline' },
  { key: 'work', label: 'Laboral', icon: 'briefcase-outline' },
  { key: 'social', label: 'Social', icon: 'people-outline' },
  { key: 'economic', label: 'Económico', icon: 'wallet-outline' },
];

export default function GoalsScreen() {
  const { futureGoals, fetchFutureGoals, createFutureGoal, toggleGoalAchieved, deleteFutureGoal, isLoading } = useDataStore();
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true); // Mostrar info por defecto
  const [formData, setFormData] = useState({
    goal_title: '',
    goal_description: '',
    timeframe: '',
    area: '',
    why_important: '',
    first_step: '',
    obstacles: '',
    support_needed: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchFutureGoals();
  }, []);

  const resetForm = () => {
    setFormData({
      goal_title: '',
      goal_description: '',
      timeframe: '',
      area: '',
      why_important: '',
      first_step: '',
      obstacles: '',
      support_needed: '',
    });
  };

  const handleSave = async () => {
    if (!formData.goal_title || !formData.why_important) {
      Alert.alert('Campos requeridos', 'Por favor indica el título de tu meta y por qué es importante para ti.');
      return;
    }

    setSaving(true);
    try {
      await createFutureGoal(formData);
      resetForm();
      setShowForm(false);
      Alert.alert('¡Excelente!', 'Tu ilusión ha sido guardada. Recuerda por qué luchas.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar meta',
      '¿Estás seguro de que quieres eliminar esta meta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteFutureGoal(id),
        },
      ]
    );
  };

  const getTimeframeLabel = (key: string) => {
    return TIMEFRAMES.find(t => t.key === key)?.label || key;
  };

  const getAreaInfo = (key: string) => {
    return AREAS.find(a => a.key === key) || { label: key, icon: 'flag-outline' };
  };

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
            <Text style={styles.formTitle}>Nueva Ilusión</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="¿Cuál es tu meta o ilusión? *"
            placeholder="Ej: Recuperar la relación con mi familia"
            value={formData.goal_title}
            onChangeText={(text) => setFormData({ ...formData, goal_title: text })}
          />

          <Input
            label="Descríbela con más detalle"
            placeholder="¿Cómo sería lograr esta meta? ¿Qué significaría para ti?"
            value={formData.goal_description}
            onChangeText={(text) => setFormData({ ...formData, goal_description: text })}
            multiline
          />

          <Text style={styles.fieldLabel}>¿En qué plazo te gustaría lograrlo?</Text>
          <View style={styles.optionsRow}>
            {TIMEFRAMES.map((tf) => (
              <TouchableOpacity
                key={tf.key}
                style={[
                  styles.optionChip,
                  formData.timeframe === tf.key && styles.optionChipSelected,
                ]}
                onPress={() => setFormData({ ...formData, timeframe: tf.key })}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    formData.timeframe === tf.key && styles.optionChipTextSelected,
                  ]}
                >
                  {tf.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Área de vida</Text>
          <View style={styles.optionsRow}>
            {AREAS.map((area) => (
              <TouchableOpacity
                key={area.key}
                style={[
                  styles.areaChip,
                  formData.area === area.key && styles.areaChipSelected,
                ]}
                onPress={() => setFormData({ ...formData, area: area.key })}
              >
                <Ionicons
                  name={area.icon as any}
                  size={16}
                  color={formData.area === area.key ? COLORS.textLight : COLORS.textSecondary}
                />
                <Text
                  style={[
                    styles.areaChipText,
                    formData.area === area.key && styles.areaChipTextSelected,
                  ]}
                >
                  {area.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="¿Por qué es importante para ti? *"
            placeholder="Esta es la parte más importante. Conecta con tu motivación profunda..."
            value={formData.why_important}
            onChangeText={(text) => setFormData({ ...formData, why_important: text })}
            multiline
          />

          <Input
            label="¿Cuál podría ser el primer paso?"
            placeholder="Un paso pequeño y concreto que podrías dar..."
            value={formData.first_step}
            onChangeText={(text) => setFormData({ ...formData, first_step: text })}
            multiline
          />

          <Input
            label="Posibles obstáculos"
            placeholder="¿Qué podría dificultar conseguir esta meta?"
            value={formData.obstacles}
            onChangeText={(text) => setFormData({ ...formData, obstacles: text })}
            multiline
          />

          <Input
            label="Apoyo que necesitarías"
            placeholder="¿Qué ayuda o recursos necesitarías?"
            value={formData.support_needed}
            onChangeText={(text) => setFormData({ ...formData, support_needed: text })}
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

  const activeGoals = futureGoals.filter((g: any) => !g.achieved);
  const achievedGoals = futureGoals.filter((g: any) => g.achieved);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchFutureGoals} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Mis Ilusiones</Text>
          <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <Text style={styles.infoText}>{FUTURE_GOALS_EXPLANATION}</Text>
          </Card>
        )}

        <Button
          title="Nueva ilusión"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {futureGoals.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="rocket-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Aún no tienes ilusiones registradas</Text>
            <Text style={styles.emptyHint}>
              ¿Qué te gustaría conseguir en el futuro? Tener metas te da motivos para seguir adelante.
            </Text>
          </Card>
        ) : (
          <>
            {activeGoals.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Metas activas ({activeGoals.length})</Text>
                {activeGoals.map((goal: any) => {
                  const areaInfo = getAreaInfo(goal.area);
                  return (
                    <Card key={goal.id} style={styles.goalCard} variant="elevated">
                      <View style={styles.goalHeader}>
                        <View style={[styles.goalIconContainer, { backgroundColor: COLORS.primary + '20' }]}>
                          <Ionicons name={areaInfo.icon as any} size={20} color={COLORS.primary} />
                        </View>
                        <View style={styles.goalInfo}>
                          <Text style={styles.goalTitle}>{goal.goal_title}</Text>
                          <View style={styles.goalMeta}>
                            {goal.timeframe && (
                              <Text style={styles.goalTimeframe}>{getTimeframeLabel(goal.timeframe)}</Text>
                            )}
                            {goal.area && (
                              <Text style={styles.goalArea}>{areaInfo.label}</Text>
                            )}
                          </View>
                        </View>
                      </View>

                      <View style={styles.whySection}>
                        <Text style={styles.whyLabel}>Por qué es importante:</Text>
                        <Text style={styles.whyText}>{goal.why_important}</Text>
                      </View>

                      {goal.first_step && (
                        <View style={styles.firstStepSection}>
                          <Ionicons name="footsteps-outline" size={14} color={COLORS.accent} />
                          <Text style={styles.firstStepText}>Primer paso: {goal.first_step}</Text>
                        </View>
                      )}

                      <View style={styles.goalActions}>
                        <TouchableOpacity
                          style={styles.achieveButton}
                          onPress={() => toggleGoalAchieved(goal.id)}
                        >
                          <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
                          <Text style={styles.achieveButtonText}>Marcar como lograda</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(goal.id)}>
                          <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                        </TouchableOpacity>
                      </View>
                    </Card>
                  );
                })}
              </>
            )}

            {achievedGoals.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Metas logradas ({achievedGoals.length})</Text>
                {achievedGoals.map((goal: any) => (
                  <Card key={goal.id} style={[styles.goalCard, styles.achievedCard]} variant="outlined">
                    <View style={styles.achievedHeader}>
                      <Ionicons name="trophy" size={24} color={COLORS.success} />
                      <Text style={styles.achievedTitle}>{goal.goal_title}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.unachieveButton}
                      onPress={() => toggleGoalAchieved(goal.id)}
                    >
                      <Text style={styles.unachieveButtonText}>Volver a activar</Text>
                    </TouchableOpacity>
                  </Card>
                ))}
              </>
            )}
          </>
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
  infoCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.accent + '10',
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
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  goalCard: {
    marginBottom: SPACING.md,
  },
  achievedCard: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success + '40',
  },
  goalHeader: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  goalIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  goalMeta: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  goalTimeframe: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  goalArea: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  whySection: {
    backgroundColor: COLORS.surfaceAlt,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  whyLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  whyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  firstStepSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  firstStepText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.accent,
    flex: 1,
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  achieveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  achieveButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '500',
  },
  achievedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  achievedTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.success,
    flex: 1,
    textDecorationLine: 'line-through',
  },
  unachieveButton: {
    marginTop: SPACING.sm,
  },
  unachieveButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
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
  fieldLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  optionChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  optionChipTextSelected: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  areaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  areaChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  areaChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  areaChipTextSelected: {
    color: COLORS.textLight,
    fontWeight: '600',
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
