import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuthStore } from '../../src/store/authStore';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { EmotionSelector } from '../../src/components/EmotionSelector';
import { EmotionWheel } from '../../src/components/EmotionWheel';
import { IntensitySlider } from '../../src/components/IntensitySlider';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { FEELINGS_JOURNAL_EXPLANATION, FAMILY_RECORD_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function FeelingsScreen() {
  const { user } = useAuthStore();
  const isFamily = user?.profile_type === 'family';
  
  const {
    feelingsEntries, fetchFeelingsEntries, createFeelingsEntry, deleteFeelingsEntry,
    familyRecords, fetchFamilyRecords, createFamilyRecord, deleteFamilyRecord,
    isLoading,
  } = useDataStore();
  
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true); // Mostrar info por defecto
  const [saving, setSaving] = useState(false);

  // User form data
  const [userForm, setUserForm] = useState({
    situation: '',
    thoughts: '',
    emotions: [] as string[],
    emotion_intensity: 5,
    behavior: '',
    behavior_type: 'neutral',
    had_consumption: false,
    craving_appeared: false,
    craving_intensity: '',
    craving_duration: '',
    current_thoughts: '',
    current_emotions: [] as string[],
    learning: '',
    different_next_time: '',
    current_emotional_intensity: 5,
  });

  // Family form data
  const [familyForm, setFamilyForm] = useState({
    situation: '',
    own_emotion: '',
    own_thought: '',
    reaction: '',
    effect_on_relationship: '',
    useful_alternative: '',
  });

  useEffect(() => {
    if (isFamily) {
      fetchFamilyRecords();
    } else {
      fetchFeelingsEntries();
    }
  }, [isFamily]);

  const resetUserForm = () => {
    setUserForm({
      situation: '',
      thoughts: '',
      emotions: [],
      emotion_intensity: 5,
      behavior: '',
      behavior_type: 'neutral',
      had_consumption: false,
      craving_appeared: false,
      craving_intensity: '',
      craving_duration: '',
      current_thoughts: '',
      current_emotions: [],
      learning: '',
      different_next_time: '',
      current_emotional_intensity: 5,
    });
  };

  const resetFamilyForm = () => {
    setFamilyForm({
      situation: '',
      own_emotion: '',
      own_thought: '',
      reaction: '',
      effect_on_relationship: '',
      useful_alternative: '',
    });
  };

  const handleSaveUser = async () => {
    if (!userForm.situation || userForm.emotions.length === 0) {
      Alert.alert('Campos requeridos', 'Por favor describe la situación y selecciona al menos una emoción.');
      return;
    }

    setSaving(true);
    try {
      await createFeelingsEntry(userForm);
      resetUserForm();
      setShowForm(false);
      Alert.alert('Éxito', 'Entrada guardada correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la entrada');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFamily = async () => {
    if (!familyForm.situation || !familyForm.own_emotion) {
      Alert.alert('Campos requeridos', 'Por favor describe la situación y cómo te sentiste.');
      return;
    }

    setSaving(true);
    try {
      await createFamilyRecord(familyForm);
      resetFamilyForm();
      setShowForm(false);
      Alert.alert('Éxito', 'Registro guardado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar entrada',
      '¿Estás seguro de que quieres eliminar esta entrada?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => isFamily ? deleteFamilyRecord(id) : deleteFeelingsEntry(id),
        },
      ]
    );
  };

  // Family Form
  if (showForm && isFamily) {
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
            <Text style={styles.formTitle}>Nuevo Registro</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="¿Qué ocurrió? *"
            placeholder="Describe la situación que quieres registrar"
            value={familyForm.situation}
            onChangeText={(text) => setFamilyForm({ ...familyForm, situation: text })}
            multiline
          />

          <Input
            label="¿Cómo me sentí? *"
            placeholder="Describe tus emociones durante la situación"
            value={familyForm.own_emotion}
            onChangeText={(text) => setFamilyForm({ ...familyForm, own_emotion: text })}
            multiline
          />

          <Input
            label="¿Qué pensé?"
            placeholder="¿Qué pensamientos tuve en ese momento?"
            value={familyForm.own_thought}
            onChangeText={(text) => setFamilyForm({ ...familyForm, own_thought: text })}
            multiline
          />

          <Input
            label="¿Cómo reaccioné?"
            placeholder="Describe tu comportamiento o reacción"
            value={familyForm.reaction}
            onChangeText={(text) => setFamilyForm({ ...familyForm, reaction: text })}
            multiline
          />

          <Input
            label="¿Qué efecto tuvo en la relación?"
            placeholder="¿Cómo afectó esto a la relación?"
            value={familyForm.effect_on_relationship}
            onChangeText={(text) => setFamilyForm({ ...familyForm, effect_on_relationship: text })}
            multiline
          />

          <Input
            label="¿Qué alternativa sería más útil?"
            placeholder="¿Qué podría hacer diferente la próxima vez?"
            value={familyForm.useful_alternative}
            onChangeText={(text) => setFamilyForm({ ...familyForm, useful_alternative: text })}
            multiline
          />

          <View style={styles.buttonRow}>
            <Button
              title="Cancelar"
              onPress={() => { resetFamilyForm(); setShowForm(false); }}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Guardar"
              onPress={handleSaveFamily}
              loading={saving}
              style={styles.saveButton}
            />
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    );
  }

  // User Form (Libreta de Sentimientos)
  if (showForm && !isFamily) {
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
            <Text style={styles.formTitle}>Nueva Entrada</Text>
            <View style={{ width: 24 }} />
          </View>

          <Text style={styles.sectionTitle}>Bloque 1: La situación</Text>
          <Input
            label="¿Qué ha sucedido? *"
            placeholder="Describe la situación lo más concretamente posible"
            value={userForm.situation}
            onChangeText={(text) => setUserForm({ ...userForm, situation: text })}
            multiline
          />

          <Text style={styles.sectionTitle}>Bloque 2: Experiencia interna</Text>
          
          <Input
            label="¿Qué he pensado?"
            placeholder="Pensamientos que aparecieron durante la situación"
            value={userForm.thoughts}
            onChangeText={(text) => setUserForm({ ...userForm, thoughts: text })}
            multiline
          />

          <EmotionWheel
            label="¿Qué he sentido? * (usa la ruleta si lo necesitas)"
            selected={userForm.emotions}
            onSelect={(emotions) => setUserForm({ ...userForm, emotions })}
          />

          <IntensitySlider
            label="Intensidad emocional"
            value={userForm.emotion_intensity}
            onChange={(value) => setUserForm({ ...userForm, emotion_intensity: value })}
          />

          <Input
            label="¿Cómo me he comportado?"
            placeholder="Describe tu conducta o reacción"
            value={userForm.behavior}
            onChangeText={(text) => setUserForm({ ...userForm, behavior: text })}
            multiline
          />

          <Text style={styles.fieldLabel}>Tipo de conducta</Text>
          <View style={styles.behaviorOptions}>
            {[{ key: 'approach', label: 'Aproximación' }, { key: 'avoidance', label: 'Evitación' }, { key: 'neutral', label: 'Neutral' }].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.behaviorChip,
                  userForm.behavior_type === option.key && styles.behaviorChipSelected,
                ]}
                onPress={() => setUserForm({ ...userForm, behavior_type: option.key })}
              >
                <Text
                  style={[
                    styles.behaviorChipText,
                    userForm.behavior_type === option.key && styles.behaviorChipTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Deseo de consumo</Text>
          
          <View style={styles.checkboxRow}>
            <TouchableOpacity
              style={[
                styles.checkbox,
                userForm.had_consumption && styles.checkboxSelected,
              ]}
              onPress={() => setUserForm({ ...userForm, had_consumption: !userForm.had_consumption })}
            >
              {userForm.had_consumption && <Ionicons name="checkmark" size={16} color={COLORS.textLight} />}
            </TouchableOpacity>
            <Text style={styles.checkboxLabel}>¿Hubo consumo?</Text>
          </View>

          <View style={styles.checkboxRow}>
            <TouchableOpacity
              style={[
                styles.checkbox,
                userForm.craving_appeared && styles.checkboxSelected,
              ]}
              onPress={() => setUserForm({ ...userForm, craving_appeared: !userForm.craving_appeared })}
            >
              {userForm.craving_appeared && <Ionicons name="checkmark" size={16} color={COLORS.textLight} />}
            </TouchableOpacity>
            <Text style={styles.checkboxLabel}>¿Apareció deseo de consumo?</Text>
          </View>

          {userForm.craving_appeared && (
            <>
              <Text style={styles.fieldLabel}>Intensidad del deseo</Text>
              <View style={styles.behaviorOptions}>
                {['Baja', 'Moderada', 'Alta'].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.behaviorChip,
                      userForm.craving_intensity === level.toLowerCase() && styles.behaviorChipSelected,
                    ]}
                    onPress={() => setUserForm({ ...userForm, craving_intensity: level.toLowerCase() })}
                  >
                    <Text
                      style={[
                        styles.behaviorChipText,
                        userForm.craving_intensity === level.toLowerCase() && styles.behaviorChipTextSelected,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <Text style={styles.sectionTitle}>Bloque 3: Integración</Text>

          <Input
            label="¿Qué pienso ahora?"
            placeholder="Reflexiones actuales sobre la situación"
            value={userForm.current_thoughts}
            onChangeText={(text) => setUserForm({ ...userForm, current_thoughts: text })}
            multiline
          />

          <EmotionWheel
            label="¿Qué siento ahora?"
            selected={userForm.current_emotions}
            onSelect={(emotions) => setUserForm({ ...userForm, current_emotions: emotions })}
          />

          <Input
            label="¿Qué he aprendido?"
            placeholder="Aprendizajes de esta situación"
            value={userForm.learning}
            onChangeText={(text) => setUserForm({ ...userForm, learning: text })}
            multiline
          />

          <Input
            label="¿Qué podría hacer diferente la próxima vez?"
            placeholder="Una microacción concreta"
            value={userForm.different_next_time}
            onChangeText={(text) => setUserForm({ ...userForm, different_next_time: text })}
            multiline
          />

          <IntensitySlider
            label="Intensidad emocional actual"
            value={userForm.current_emotional_intensity}
            onChange={(value) => setUserForm({ ...userForm, current_emotional_intensity: value })}
          />

          <View style={styles.buttonRow}>
            <Button
              title="Cancelar"
              onPress={() => { resetUserForm(); setShowForm(false); }}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Guardar"
              onPress={handleSaveUser}
              loading={saving}
              style={styles.saveButton}
            />
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    );
  }

  // List view
  const entries = isFamily ? familyRecords : feelingsEntries;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => isFamily ? fetchFamilyRecords() : fetchFeelingsEntries()}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>{isFamily ? 'Mi Registro' : 'Libreta de Sentimientos'}</Text>
          <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <Text style={styles.infoText}>
              {isFamily ? FAMILY_RECORD_EXPLANATION : FEELINGS_JOURNAL_EXPLANATION}
            </Text>
          </Card>
        )}

        <Button
          title="Nueva entrada"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {entries.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="journal-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Aún no tienes registros</Text>
            <Text style={styles.emptyHint}>
              {isFamily
                ? 'Registra situaciones para reflexionar sobre tus reacciones y emociones'
                : 'Usa esta libreta lo antes posible después de una situación significativa'}
            </Text>
          </Card>
        ) : (
          entries.map((entry: any) => (
            <Card key={entry.id} style={styles.entryCard} variant="elevated">
              <View style={styles.entryHeader}>
                <Text style={styles.entryDate}>
                  {format(new Date(entry.created_at), "d MMM, HH:mm", { locale: es })}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(entry.id)}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>

              <Text style={styles.entrySituation}>{entry.situation}</Text>

              {!isFamily && entry.emotions && (
                <View style={styles.emotionsRow}>
                  {entry.emotions.slice(0, 3).map((emotion: string, index: number) => (
                    <View key={index} style={styles.emotionTag}>
                      <Text style={styles.emotionTagText}>{emotion}</Text>
                    </View>
                  ))}
                  {entry.emotions.length > 3 && (
                    <Text style={styles.moreEmotions}>+{entry.emotions.length - 3}</Text>
                  )}
                </View>
              )}

              {isFamily && entry.own_emotion && (
                <Text style={styles.entryEmotion}>Sentí: {entry.own_emotion}</Text>
              )}

              {!isFamily && entry.had_consumption && (
                <View style={styles.consumptionBadge}>
                  <Ionicons name="alert-circle" size={14} color={COLORS.warning} />
                  <Text style={styles.consumptionText}>Hubo consumo</Text>
                </View>
              )}

              {entry.learning && (
                <View style={styles.learningSection}>
                  <Ionicons name="bulb-outline" size={14} color={COLORS.success} />
                  <Text style={styles.learningText}>{entry.learning}</Text>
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
    marginBottom: SPACING.sm,
    lineHeight: 22,
  },
  entryEmotion: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
  },
  emotionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  emotionTag: {
    backgroundColor: COLORS.primaryLight + '30',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  emotionTagText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '500',
  },
  moreEmotions: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    alignSelf: 'center',
  },
  consumptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.warning + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  consumptionText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.warning,
    fontWeight: '500',
  },
  learningSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: COLORS.success + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  learningText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.success,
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
  behaviorOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  behaviorChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  behaviorChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  behaviorChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  behaviorChipTextSelected: {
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
