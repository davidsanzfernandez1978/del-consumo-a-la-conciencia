import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter } from 'expo-router';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { EmotionSelector } from '../../src/components/EmotionSelector';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { THOUGHT_RECONSTRUCTION_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Slider from '@react-native-community/slider';

const COGNITIVE_DISTORTIONS = [
  { id: 'all_or_nothing', label: 'Todo o nada', example: '"Si no es perfecto, es un fracaso"' },
  { id: 'catastrophizing', label: 'Catastrofización', example: '"Esto es terrible, no lo superaré"' },
  { id: 'mind_reading', label: 'Lectura mental', example: '"Seguro que piensan mal de mí"' },
  { id: 'fortune_telling', label: 'Adivinación', example: '"Nunca voy a mejorar"' },
  { id: 'negative_filter', label: 'Filtro negativo', example: 'Solo veo lo malo' },
  { id: 'personalization', label: 'Personalización', example: '"Todo es culpa mía"' },
  { id: 'labeling', label: 'Etiquetado', example: '"Soy un desastre"' },
  { id: 'should_statements', label: 'Los "debería"', example: '"Debería ser mejor"' },
  { id: 'emotional_reasoning', label: 'Razonamiento emocional', example: '"Me siento mal, luego soy malo"' },
];

export default function ThoughtReconstructionScreen() {
  const router = useRouter();
  const { thoughtReconstructions, fetchThoughtReconstructions, createThoughtReconstruction, deleteThoughtReconstruction, isLoading } = useDataStore();
  
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    situation: '',
    automatic_thought: '',
    emotions_felt: [] as string[],
    emotion_intensity: 5,
    cognitive_distortion: '',
    evidence_for: '',
    evidence_against: '',
    alternative_thought: '',
    new_emotion_intensity: 5,
  });

  useEffect(() => {
    fetchThoughtReconstructions();
  }, []);

  const resetForm = () => {
    setFormData({
      situation: '',
      automatic_thought: '',
      emotions_felt: [],
      emotion_intensity: 5,
      cognitive_distortion: '',
      evidence_for: '',
      evidence_against: '',
      alternative_thought: '',
      new_emotion_intensity: 5,
    });
    setStep(1);
  };

  const handleSave = async () => {
    if (!formData.situation || !formData.automatic_thought || !formData.alternative_thought) {
      Alert.alert('Campos requeridos', 'Por favor completa la situación, el pensamiento automático y el pensamiento alternativo.');
      return;
    }

    setSaving(true);
    try {
      await createThoughtReconstruction(formData);
      resetForm();
      setShowForm(false);
      Alert.alert('Guardado', 'Has reconstruido un pensamiento. ¡Bien hecho!');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro');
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
          onPress: () => deleteThoughtReconstruction(id),
        },
      ]
    );
  };

  const renderFormStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.stepTitle}>Paso 1: La situación y el pensamiento</Text>
            <Input
              label="¿Qué situación desencadenó el pensamiento? *"
              placeholder="Describe brevemente qué pasó..."
              value={formData.situation}
              onChangeText={(text) => setFormData({ ...formData, situation: text })}
              multiline
            />
            <Input
              label="¿Cuál fue tu pensamiento automático? *"
              placeholder="Escribe el pensamiento exacto que tuviste..."
              value={formData.automatic_thought}
              onChangeText={(text) => setFormData({ ...formData, automatic_thought: text })}
              multiline
            />
            <EmotionSelector
              label="¿Qué emociones sentiste?"
              selected={formData.emotions_felt}
              onSelect={(emotions) => setFormData({ ...formData, emotions_felt: emotions })}
            />
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderLabel}>Intensidad emocional: {formData.emotion_intensity}/10</Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={formData.emotion_intensity}
                onValueChange={(value) => setFormData({ ...formData, emotion_intensity: value })}
                minimumTrackTintColor={COLORS.primary}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.primary}
              />
            </View>
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.stepTitle}>Paso 2: Identifica la distorsión (opcional)</Text>
            <Text style={styles.stepHint}>¿Tu pensamiento podría estar distorsionado de alguna forma?</Text>
            <View style={styles.distortionsGrid}>
              {COGNITIVE_DISTORTIONS.map((distortion) => (
                <TouchableOpacity
                  key={distortion.id}
                  style={[
                    styles.distortionCard,
                    formData.cognitive_distortion === distortion.id && styles.distortionCardSelected,
                  ]}
                  onPress={() => setFormData({ 
                    ...formData, 
                    cognitive_distortion: formData.cognitive_distortion === distortion.id ? '' : distortion.id 
                  })}
                >
                  <Text style={[
                    styles.distortionLabel,
                    formData.cognitive_distortion === distortion.id && styles.distortionLabelSelected,
                  ]}>
                    {distortion.label}
                  </Text>
                  <Text style={styles.distortionExample}>{distortion.example}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.stepTitle}>Paso 3: Cuestiona el pensamiento</Text>
            <Card style={styles.thoughtCard} variant="outlined">
              <Text style={styles.thoughtLabel}>Tu pensamiento:</Text>
              <Text style={styles.thoughtText}>"{formData.automatic_thought}"</Text>
            </Card>
            <Input
              label="¿Qué evidencias apoyan este pensamiento?"
              placeholder="¿Hay hechos objetivos que lo confirmen?"
              value={formData.evidence_for}
              onChangeText={(text) => setFormData({ ...formData, evidence_for: text })}
              multiline
            />
            <Input
              label="¿Qué evidencias van en contra?"
              placeholder="¿Hay hechos que lo contradigan? ¿Otras formas de verlo?"
              value={formData.evidence_against}
              onChangeText={(text) => setFormData({ ...formData, evidence_against: text })}
              multiline
            />
          </>
        );
      case 4:
        return (
          <>
            <Text style={styles.stepTitle}>Paso 4: Crea un pensamiento alternativo</Text>
            <Card style={styles.comparisonCard} variant="outlined">
              <View style={styles.comparisonSection}>
                <Ionicons name="close-circle" size={20} color={COLORS.error} />
                <View style={styles.comparisonText}>
                  <Text style={styles.comparisonLabel}>Pensamiento original:</Text>
                  <Text style={styles.comparisonOriginal}>"{formData.automatic_thought}"</Text>
                </View>
              </View>
            </Card>
            <Input
              label="Pensamiento alternativo más realista *"
              placeholder="Escribe una forma más equilibrada y realista de ver la situación..."
              value={formData.alternative_thought}
              onChangeText={(text) => setFormData({ ...formData, alternative_thought: text })}
              multiline
            />
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderLabel}>
                ¿Cómo te sientes ahora? {formData.new_emotion_intensity}/10
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={10}
                step={1}
                value={formData.new_emotion_intensity}
                onValueChange={(value) => setFormData({ ...formData, new_emotion_intensity: value })}
                minimumTrackTintColor={COLORS.success}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.success}
              />
              {formData.new_emotion_intensity < formData.emotion_intensity && (
                <View style={styles.improvementBadge}>
                  <Ionicons name="trending-down" size={16} color={COLORS.success} />
                  <Text style={styles.improvementText}>
                    ¡La intensidad bajó {formData.emotion_intensity - formData.new_emotion_intensity} puntos!
                  </Text>
                </View>
              )}
            </View>
          </>
        );
      default:
        return null;
    }
  };

  if (showForm) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAwareScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formHeader}>
            <TouchableOpacity onPress={() => { resetForm(); setShowForm(false); }}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.formTitle}>Reconstruir Pensamiento</Text>
            <Text style={styles.stepIndicator}>{step}/4</Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBar}>
            {[1, 2, 3, 4].map((s) => (
              <View
                key={s}
                style={[
                  styles.progressStep,
                  s <= step && styles.progressStepActive,
                ]}
              />
            ))}
          </View>

          {renderFormStep()}

          <View style={styles.formButtons}>
            {step > 1 && (
              <Button
                title="Anterior"
                onPress={() => setStep(step - 1)}
                variant="outline"
                style={styles.navButton}
              />
            )}
            {step < 4 ? (
              <Button
                title="Siguiente"
                onPress={() => setStep(step + 1)}
                style={[styles.navButton, step === 1 && { flex: 1 }]}
                disabled={step === 1 && (!formData.situation || !formData.automatic_thought)}
              />
            ) : (
              <Button
                title="Guardar"
                onPress={handleSave}
                loading={saving}
                style={styles.navButton}
              />
            )}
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
          <RefreshControl refreshing={isLoading} onRefresh={fetchThoughtReconstructions} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Reconstrucción del Pensamiento</Text>
        </View>

        {/* Info Card */}
        <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
          <Card style={styles.infoCard} variant="outlined">
            <View style={styles.infoHeader}>
              <View style={styles.infoTitleRow}>
                <Ionicons name="bulb-outline" size={20} color={COLORS.warning} />
                <Text style={styles.infoTitle}>¿Qué es la reestructuración cognitiva?</Text>
              </View>
              <Ionicons name={showInfo ? "chevron-up" : "chevron-down"} size={20} color={COLORS.textMuted} />
            </View>
            {showInfo && (
              <Text style={styles.infoText}>{THOUGHT_RECONSTRUCTION_EXPLANATION}</Text>
            )}
          </Card>
        </TouchableOpacity>

        <Button
          title="Reconstruir un pensamiento"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="sparkles" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {/* Lista de registros */}
        {thoughtReconstructions.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="bulb-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No hay registros aún</Text>
            <Text style={styles.emptyHint}>
              Cada vez que identifiques un pensamiento negativo automático, regístralo aquí para reconstruirlo
            </Text>
          </Card>
        ) : (
          thoughtReconstructions.map((entry: any) => (
            <Card key={entry.id} style={styles.entryCard} variant="elevated">
              <View style={styles.entryHeader}>
                <Text style={styles.entryDate}>
                  {format(new Date(entry.created_at), "d 'de' MMMM, HH:mm", { locale: es })}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(entry.id)}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.entrySection}>
                <Text style={styles.entryLabel}>Situación:</Text>
                <Text style={styles.entryValue}>{entry.situation}</Text>
              </View>
              
              <View style={styles.thoughtComparison}>
                <View style={styles.originalThought}>
                  <Ionicons name="close-circle" size={16} color={COLORS.error} />
                  <Text style={styles.originalThoughtText}>"{entry.automatic_thought}"</Text>
                </View>
                <Ionicons name="arrow-down" size={20} color={COLORS.textMuted} />
                <View style={styles.newThought}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                  <Text style={styles.newThoughtText}>"{entry.alternative_thought}"</Text>
                </View>
              </View>

              {entry.emotion_intensity && entry.new_emotion_intensity && entry.new_emotion_intensity < entry.emotion_intensity && (
                <View style={styles.improvementTag}>
                  <Ionicons name="trending-down" size={14} color={COLORS.success} />
                  <Text style={styles.improvementTagText}>
                    Intensidad: {entry.emotion_intensity} → {entry.new_emotion_intensity}
                  </Text>
                </View>
              )}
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
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backButton: {
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  formTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  stepIndicator: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressBar: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  progressStep: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
  },
  progressStepActive: {
    backgroundColor: COLORS.primary,
  },
  stepTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  stepHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  sliderContainer: {
    marginVertical: SPACING.md,
  },
  sliderLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  distortionsGrid: {
    gap: SPACING.sm,
  },
  distortionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  distortionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  distortionLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  distortionLabelSelected: {
    color: COLORS.primary,
  },
  distortionExample: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  thoughtCard: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.error + '08',
  },
  thoughtLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  thoughtText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  comparisonCard: {
    marginBottom: SPACING.md,
  },
  comparisonSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  comparisonText: {
    flex: 1,
  },
  comparisonLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  comparisonOriginal: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    fontStyle: 'italic',
  },
  improvementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.sm,
  },
  improvementText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '500',
  },
  formButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  navButton: {
    flex: 1,
  },
  infoCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.warning + '08',
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flex: 1,
  },
  infoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 22,
    marginTop: SPACING.md,
  },
  addButton: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.warning,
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
  entryCard: {
    marginBottom: SPACING.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  entryDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  entrySection: {
    marginBottom: SPACING.sm,
  },
  entryLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.warning,
    marginBottom: 2,
  },
  entryValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  thoughtComparison: {
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  originalThought: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.error + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    width: '100%',
  },
  originalThoughtText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    fontStyle: 'italic',
  },
  newThought: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.success + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    width: '100%',
  },
  newThoughtText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
  },
  improvementTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  improvementTagText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.success,
  },
});
