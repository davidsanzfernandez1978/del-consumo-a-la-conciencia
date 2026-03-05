import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { IntensitySlider } from '../../src/components/IntensitySlider';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { WEEKLY_PROGRAM_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ProgrammingScreen() {
  const { weeklyPrograms, fetchWeeklyPrograms, createWeeklyProgram, deleteWeeklyProgram, updateObjectiveStatus, isLoading } = useDataStore();
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true); // Mostrar info por defecto
  const [formData, setFormData] = useState({
    week_start: format(new Date(), 'yyyy-MM-dd'),
    week_description: '',
    personal_objective: '',
    family_objective: '',
    couple_objective: '',
    social_objective: '',
    work_objective: '',
    leisure_objective: '',
    risk_moments: '',
    risk_strategies: '',
    motivation_level: 5,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchWeeklyPrograms();
  }, []);

  const resetForm = () => {
    setFormData({
      week_start: format(new Date(), 'yyyy-MM-dd'),
      week_description: '',
      personal_objective: '',
      family_objective: '',
      couple_objective: '',
      social_objective: '',
      work_objective: '',
      leisure_objective: '',
      risk_moments: '',
      risk_strategies: '',
      motivation_level: 5,
    });
  };

  const handleSave = async () => {
    if (!formData.week_description || !formData.personal_objective || !formData.risk_moments) {
      Alert.alert('Campos requeridos', 'Por favor completa al menos la descripción de la semana, un objetivo personal y los momentos de riesgo.');
      return;
    }

    setSaving(true);
    try {
      await createWeeklyProgram(formData);
      resetForm();
      setShowForm(false);
      Alert.alert('Éxito', 'Programación guardada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la programación');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar programación',
      '¿Estás seguro de que quieres eliminar esta programación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteWeeklyProgram(id),
        },
      ]
    );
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
            <Text style={styles.formTitle}>Nueva Programación Semanal</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="¿Cómo quiero que sea esta semana? *"
            placeholder="Describe tu visión para esta semana: ritmo, prioridades, autocuidado..."
            value={formData.week_description}
            onChangeText={(text) => setFormData({ ...formData, week_description: text })}
            multiline
          />

          <Text style={styles.sectionTitle}>Objetivos por áreas</Text>
          <Text style={styles.sectionHint}>Formula tus objetivos pensando en: Para qué, Cómo y Cuándo</Text>

          <Input
            label="Objetivo personal (actitudes a trabajar) *"
            placeholder="Ej: Practicar paciencia conmigo mismo cuando sienta frustración"
            value={formData.personal_objective}
            onChangeText={(text) => setFormData({ ...formData, personal_objective: text })}
            multiline
          />

          <Input
            label="Objetivo familiar"
            placeholder="Ej: Llamar a mi madre el miércoles para hablar 15 minutos"
            value={formData.family_objective}
            onChangeText={(text) => setFormData({ ...formData, family_objective: text })}
            multiline
          />

          <Input
            label="Objetivo de pareja"
            placeholder="Ej: Dedicar el domingo por la tarde a hacer algo juntos"
            value={formData.couple_objective}
            onChangeText={(text) => setFormData({ ...formData, couple_objective: text })}
            multiline
          />

          <Input
            label="Objetivo social"
            placeholder="Ej: Quedar con un amigo el viernes para tomar café"
            value={formData.social_objective}
            onChangeText={(text) => setFormData({ ...formData, social_objective: text })}
            multiline
          />

          <Input
            label="Objetivo laboral/académico"
            placeholder="Ej: Terminar el informe pendiente antes del jueves"
            value={formData.work_objective}
            onChangeText={(text) => setFormData({ ...formData, work_objective: text })}
            multiline
          />

          <Input
            label="Objetivo ocio/tiempo libre"
            placeholder="Ej: Dedicar 30 minutos diarios a leer o caminar"
            value={formData.leisure_objective}
            onChangeText={(text) => setFormData({ ...formData, leisure_objective: text })}
            multiline
          />

          <Text style={styles.sectionTitle}>Gestión del riesgo</Text>

          <Input
            label="Momentos de mayor riesgo o ansiedad esta semana *"
            placeholder="Sé concreto: días, horas, situaciones internas o externas"
            value={formData.risk_moments}
            onChangeText={(text) => setFormData({ ...formData, risk_moments: text })}
            multiline
          />

          <Input
            label="Estrategias para esos momentos"
            placeholder="¿Qué haré cuando lleguen esos momentos?"
            value={formData.risk_strategies}
            onChangeText={(text) => setFormData({ ...formData, risk_strategies: text })}
            multiline
          />

          <IntensitySlider
            label="Nivel de motivación esta semana"
            value={formData.motivation_level}
            onChange={(value) => setFormData({ ...formData, motivation_level: value })}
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
          <RefreshControl refreshing={isLoading} onRefresh={fetchWeeklyPrograms} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Programación Semanal</Text>
          <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <Text style={styles.infoText}>{WEEKLY_PROGRAM_EXPLANATION}</Text>
          </Card>
        )}

        <Button
          title="Nueva programación"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {weeklyPrograms.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="calendar-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Aún no tienes programaciones</Text>
            <Text style={styles.emptyHint}>Crea tu primera programación semanal para empezar a estructurar tu proceso</Text>
          </Card>
        ) : (
          weeklyPrograms.map((program) => (
            <Card key={program.id} style={styles.programCard} variant="elevated">
              <View style={styles.programHeader}>
                <Text style={styles.programDate}>
                  Semana del {format(new Date(program.week_start), "d 'de' MMMM", { locale: es })}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(program.id)}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.programDescription}>{program.week_description}</Text>
              
              <Text style={styles.objectivesTitle}>Objetivos de la semana</Text>
              <View style={styles.objectivesContainer}>
                {program.personal_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'personal', !program.personal_completed)}
                  >
                    <View style={[styles.checkbox, program.personal_completed && styles.checkboxChecked]}>
                      {program.personal_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="person-outline" size={16} color={program.personal_completed ? COLORS.success : COLORS.primary} />
                    <Text style={[styles.objectiveText, program.personal_completed && styles.objectiveCompleted]}>
                      {program.personal_objective}
                    </Text>
                  </TouchableOpacity>
                )}
                {program.family_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'family', !program.family_completed)}
                  >
                    <View style={[styles.checkbox, program.family_completed && styles.checkboxChecked]}>
                      {program.family_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="home-outline" size={16} color={program.family_completed ? COLORS.success : COLORS.secondary} />
                    <Text style={[styles.objectiveText, program.family_completed && styles.objectiveCompleted]}>
                      {program.family_objective}
                    </Text>
                  </TouchableOpacity>
                )}
                {program.couple_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'couple', !program.couple_completed)}
                  >
                    <View style={[styles.checkbox, program.couple_completed && styles.checkboxChecked]}>
                      {program.couple_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="heart-outline" size={16} color={program.couple_completed ? COLORS.success : COLORS.accent} />
                    <Text style={[styles.objectiveText, program.couple_completed && styles.objectiveCompleted]}>
                      {program.couple_objective}
                    </Text>
                  </TouchableOpacity>
                )}
                {program.social_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'social', !program.social_completed)}
                  >
                    <View style={[styles.checkbox, program.social_completed && styles.checkboxChecked]}>
                      {program.social_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="people-outline" size={16} color={program.social_completed ? COLORS.success : COLORS.warning} />
                    <Text style={[styles.objectiveText, program.social_completed && styles.objectiveCompleted]}>
                      {program.social_objective}
                    </Text>
                  </TouchableOpacity>
                )}
                {program.work_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'work', !program.work_completed)}
                  >
                    <View style={[styles.checkbox, program.work_completed && styles.checkboxChecked]}>
                      {program.work_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="briefcase-outline" size={16} color={program.work_completed ? COLORS.success : COLORS.info} />
                    <Text style={[styles.objectiveText, program.work_completed && styles.objectiveCompleted]}>
                      {program.work_objective}
                    </Text>
                  </TouchableOpacity>
                )}
                {program.leisure_objective && (
                  <TouchableOpacity 
                    style={styles.objectiveItem}
                    onPress={() => updateObjectiveStatus(program.id, 'leisure', !program.leisure_completed)}
                  >
                    <View style={[styles.checkbox, program.leisure_completed && styles.checkboxChecked]}>
                      {program.leisure_completed && <Ionicons name="checkmark" size={14} color={COLORS.textLight} />}
                    </View>
                    <Ionicons name="sunny-outline" size={16} color={program.leisure_completed ? COLORS.success : COLORS.primary} />
                    <Text style={[styles.objectiveText, program.leisure_completed && styles.objectiveCompleted]}>
                      {program.leisure_objective}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.riskSection}>
                <Text style={styles.riskLabel}>Momentos de riesgo:</Text>
                <Text style={styles.riskText}>{program.risk_moments}</Text>
              </View>

              <View style={styles.motivationBar}>
                <Text style={styles.motivationLabel}>Motivación:</Text>
                <View style={styles.motivationTrack}>
                  <View style={[styles.motivationFill, { width: `${program.motivation_level * 10}%` }]} />
                </View>
                <Text style={styles.motivationValue}>{program.motivation_level}/10</Text>
              </View>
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
  programCard: {
    marginBottom: SPACING.md,
  },
  programHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  programDate: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  programDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.md,
    lineHeight: 22,
  },
  objectivesTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  objectivesContainer: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  objectiveText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  objectiveCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  riskSection: {
    backgroundColor: COLORS.warning + '10',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  riskLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.warning,
    marginBottom: SPACING.xs,
  },
  riskText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  motivationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  motivationLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  motivationTrack: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  motivationFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  motivationValue: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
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
  sectionHint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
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
