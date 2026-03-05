import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useDataStore } from '../../src/store/dataStore';
import Slider from '@react-native-community/slider';

const CRAVING_EXPLANATION = `El registro de deseos de consumo te ayuda a:

• Identificar CUÁNDO aparece el deseo
• Observar QUÉ lo desencadena
• Medir su INTENSIDAD
• Ver cómo EVOLUCIONA con el tiempo

El deseo de consumir es normal en un proceso de recuperación. No significa que vayas a recaer. Registrarlo te ayuda a conocerlo y gestionarlo mejor.

EJEMPLO PRÁCTICO:
Fecha: Viernes 8pm
Situación: Salí del trabajo estresado, pasé por delante del bar.
Intensidad: 7/10
Duración: 20 minutos
Qué hice: Llamé a mi hermano y caminé hasta casa por otro camino.
Resultado: El deseo bajó a 3/10 después de hablar.`;

export default function CravingsScreen() {
  const router = useRouter();
  const { cravings, fetchCravings, createCraving, deleteCraving, isLoading } = useDataStore();
  const [showForm, setShowForm] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Form state
  const [situation, setSituation] = useState('');
  const [trigger, setTrigger] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [duration, setDuration] = useState('');
  const [whatIDid, setWhatIDid] = useState('');
  const [result, setResult] = useState('');
  const [finalIntensity, setFinalIntensity] = useState(5);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCravings();
  }, []);

  const resetForm = () => {
    setSituation('');
    setTrigger('');
    setIntensity(5);
    setDuration('');
    setWhatIDid('');
    setResult('');
    setFinalIntensity(5);
  };

  const handleSubmit = async () => {
    if (!situation.trim()) {
      Alert.alert('Campo requerido', 'Describe la situación en la que apareció el deseo.');
      return;
    }

    setIsSaving(true);
    try {
      await createCraving({
        situation,
        trigger,
        intensity,
        duration,
        what_i_did: whatIDid,
        result,
        final_intensity: finalIntensity,
      });
      resetForm();
      setShowForm(false);
      Alert.alert('Guardado', 'Tu registro de deseo ha sido guardado.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar registro',
      '¿Estás seguro de que quieres eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteCraving(id) },
      ]
    );
  };

  const getIntensityColor = (value: number) => {
    if (value <= 3) return COLORS.success;
    if (value <= 6) return COLORS.warning;
    return COLORS.error;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Registro de Deseos</Text>
          <TouchableOpacity onPress={() => setShowExplanation(true)} style={styles.infoButton}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Stats summary */}
        {cravings.length > 0 && (
          <Card style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{cravings.length}</Text>
              <Text style={styles.statLabel}>Registros</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {(cravings.reduce((sum: number, c: any) => sum + c.intensity, 0) / cravings.length).toFixed(1)}
              </Text>
              <Text style={styles.statLabel}>Intensidad media</Text>
            </View>
          </Card>
        )}

        {/* Add button */}
        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
          <Ionicons name="add-circle" size={24} color={COLORS.textLight} />
          <Text style={styles.addButtonText}>Registrar un deseo de consumo</Text>
        </TouchableOpacity>

        {/* Entries list */}
        {cravings.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>
              No tienes registros de deseos todavía.
            </Text>
            <Text style={styles.emptySubtext}>
              Registrar los deseos de consumo te ayuda a conocerlos y gestionarlos mejor.
            </Text>
          </Card>
        ) : (
          cravings.map((craving: any) => (
            <Card key={craving.id} style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryDate}>{formatDate(craving.created_at)}</Text>
                <TouchableOpacity onPress={() => handleDelete(craving.id)}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.entrySituation}>{craving.situation}</Text>
              
              {craving.trigger && (
                <View style={styles.entryDetail}>
                  <Text style={styles.entryDetailLabel}>Desencadenante:</Text>
                  <Text style={styles.entryDetailText}>{craving.trigger}</Text>
                </View>
              )}
              
              <View style={styles.intensityRow}>
                <View style={styles.intensityItem}>
                  <Text style={styles.intensityLabel}>Intensidad inicial</Text>
                  <View style={[styles.intensityBadge, { backgroundColor: getIntensityColor(craving.intensity) + '20' }]}>
                    <Text style={[styles.intensityValue, { color: getIntensityColor(craving.intensity) }]}>
                      {craving.intensity}/10
                    </Text>
                  </View>
                </View>
                {craving.final_intensity !== undefined && (
                  <>
                    <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} />
                    <View style={styles.intensityItem}>
                      <Text style={styles.intensityLabel}>Final</Text>
                      <View style={[styles.intensityBadge, { backgroundColor: getIntensityColor(craving.final_intensity) + '20' }]}>
                        <Text style={[styles.intensityValue, { color: getIntensityColor(craving.final_intensity) }]}>
                          {craving.final_intensity}/10
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </View>

              {craving.what_i_did && (
                <View style={styles.entryDetail}>
                  <Text style={styles.entryDetailLabel}>Qué hice:</Text>
                  <Text style={styles.entryDetailText}>{craving.what_i_did}</Text>
                </View>
              )}
            </Card>
          ))
        )}
      </ScrollView>

      {/* Form Modal */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => { resetForm(); setShowForm(false); }}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Nuevo registro</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            <Text style={styles.formLabel}>¿Qué situación desencadenó el deseo? *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Salí del trabajo estresado..."
              placeholderTextColor={COLORS.textMuted}
              value={situation}
              onChangeText={setSituation}
              multiline
            />

            <Text style={styles.formLabel}>¿Qué lo desencadenó específicamente?</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Ver el bar, oler alcohol, discusión..."
              placeholderTextColor={COLORS.textMuted}
              value={trigger}
              onChangeText={setTrigger}
              multiline
            />

            <Text style={styles.formLabel}>Intensidad del deseo: {intensity}/10</Text>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={intensity}
              onValueChange={setIntensity}
              minimumTrackTintColor={getIntensityColor(intensity)}
              maximumTrackTintColor={COLORS.border}
              thumbTintColor={getIntensityColor(intensity)}
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>Leve</Text>
              <Text style={styles.sliderLabel}>Intenso</Text>
            </View>

            <Text style={styles.formLabel}>¿Cuánto duró?</Text>
            <TextInput
              style={styles.textInputSmall}
              placeholder="Ej: 20 minutos, 1 hora..."
              placeholderTextColor={COLORS.textMuted}
              value={duration}
              onChangeText={setDuration}
            />

            <Text style={styles.formLabel}>¿Qué hiciste para gestionarlo?</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Llamé a alguien, salí a caminar..."
              placeholderTextColor={COLORS.textMuted}
              value={whatIDid}
              onChangeText={setWhatIDid}
              multiline
            />

            <Text style={styles.formLabel}>Intensidad después de gestionarlo: {finalIntensity}/10</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={10}
              step={1}
              value={finalIntensity}
              onValueChange={setFinalIntensity}
              minimumTrackTintColor={getIntensityColor(finalIntensity)}
              maximumTrackTintColor={COLORS.border}
              thumbTintColor={getIntensityColor(finalIntensity)}
            />

            <Text style={styles.formLabel}>Resultado / Reflexión</Text>
            <TextInput
              style={styles.textInput}
              placeholder="¿Qué aprendiste? ¿El deseo pasó?"
              placeholderTextColor={COLORS.textMuted}
              value={result}
              onChangeText={setResult}
              multiline
            />

            <TouchableOpacity
              style={[styles.submitButton, isSaving && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSaving}
            >
              <Text style={styles.submitButtonText}>
                {isSaving ? 'Guardando...' : 'Guardar registro'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Explanation Modal */}
      <Modal visible={showExplanation} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={{ width: 28 }} />
            <Text style={styles.modalTitle}>¿Qué es esto?</Text>
            <TouchableOpacity onPress={() => setShowExplanation(false)}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.explanationContent}>
            <Text style={styles.explanationText}>{CRAVING_EXPLANATION}</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backButton: {
    marginRight: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  infoButton: {
    padding: SPACING.xs,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
  },
  addButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  entryCard: {
    marginBottom: SPACING.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  entryDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  entrySituation: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  entryDetail: {
    marginTop: SPACING.sm,
  },
  entryDetailLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  entryDetailText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  intensityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  intensityItem: {
    alignItems: 'center',
  },
  intensityLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  intensityBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  intensityValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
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
  formContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  formLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textInputSmall: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
  },
  sliderLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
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
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  explanationContent: {
    padding: SPACING.lg,
  },
  explanationText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 26,
  },
});
