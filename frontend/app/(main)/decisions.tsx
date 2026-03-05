import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter } from 'expo-router';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { IRRELEVANT_DECISIONS_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DecisionsScreen() {
  const router = useRouter();
  const { irrelevantDecisions, fetchIrrelevantDecisions, createIrrelevantDecision, deleteIrrelevantDecision, isLoading } = useDataStore();
  
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    situation: '',
    decision: '',
    associated_thought: '',
    possible_alternative: '',
    future_learning: '',
  });

  useEffect(() => {
    fetchIrrelevantDecisions();
  }, []);

  const resetForm = () => {
    setFormData({
      situation: '',
      decision: '',
      associated_thought: '',
      possible_alternative: '',
      future_learning: '',
    });
  };

  const handleSave = async () => {
    if (!formData.situation || !formData.decision) {
      Alert.alert('Campos requeridos', 'Por favor describe la situación y la decisión.');
      return;
    }

    setSaving(true);
    try {
      await createIrrelevantDecision(formData);
      resetForm();
      setShowForm(false);
      Alert.alert('Guardado', 'Registro guardado correctamente');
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
          onPress: () => deleteIrrelevantDecision(id),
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
            <Text style={styles.formTitle}>Nueva Decisión</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="Situación concreta *"
            placeholder="Describe el contexto en que tomaste la decisión"
            value={formData.situation}
            onChangeText={(text) => setFormData({ ...formData, situation: text })}
            multiline
          />
          <Input
            label="Decisión aparentemente irrelevante *"
            placeholder="Ej: Pasar por esa calle, quedar con esa persona..."
            value={formData.decision}
            onChangeText={(text) => setFormData({ ...formData, decision: text })}
            multiline
          />
          <Input
            label="Pensamiento asociado"
            placeholder="¿Qué me dije para justificar esa decisión?"
            value={formData.associated_thought}
            onChangeText={(text) => setFormData({ ...formData, associated_thought: text })}
            multiline
          />
          <Input
            label="Alternativa posible"
            placeholder="¿Qué podría haber hecho diferente?"
            value={formData.possible_alternative}
            onChangeText={(text) => setFormData({ ...formData, possible_alternative: text })}
            multiline
          />
          <Input
            label="¿Qué he aprendido para el futuro?"
            placeholder="Aprendizaje para situaciones similares"
            value={formData.future_learning}
            onChangeText={(text) => setFormData({ ...formData, future_learning: text })}
            multiline
          />

          <View style={styles.formButtons}>
            <Button
              title="Cancelar"
              onPress={() => setShowForm(false)}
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
          <RefreshControl refreshing={isLoading} onRefresh={fetchIrrelevantDecisions} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Decisiones Aparentemente Irrelevantes</Text>
        </View>

        {/* Info Card */}
        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <TouchableOpacity
              style={styles.infoHeader}
              onPress={() => setShowInfo(!showInfo)}
            >
              <View style={styles.infoTitleRow}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
                <Text style={styles.infoTitle}>¿Qué son las DAI?</Text>
              </View>
              <Ionicons name={showInfo ? "chevron-up" : "chevron-down"} size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
            <Text style={styles.infoText}>{IRRELEVANT_DECISIONS_EXPLANATION}</Text>
          </Card>
        )}

        <Button
          title="Registrar nueva decisión"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {/* Lista de registros */}
        {irrelevantDecisions.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="git-branch-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No hay registros aún</Text>
            <Text style={styles.emptyHint}>
              Registra las pequeñas decisiones que pueden acercarte al riesgo
            </Text>
          </Card>
        ) : (
          irrelevantDecisions.map((entry: any) => (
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
              
              <View style={styles.entrySection}>
                <Text style={styles.entryLabel}>Decisión:</Text>
                <Text style={styles.entryValue}>{entry.decision}</Text>
              </View>
              
              {entry.associated_thought && (
                <View style={styles.entrySection}>
                  <Text style={styles.entryLabel}>Pensamiento asociado:</Text>
                  <Text style={styles.entryValue}>{entry.associated_thought}</Text>
                </View>
              )}
              
              {entry.possible_alternative && (
                <View style={styles.entrySection}>
                  <Text style={styles.entryLabel}>Alternativa:</Text>
                  <Text style={styles.entryValue}>{entry.possible_alternative}</Text>
                </View>
              )}
              
              {entry.future_learning && (
                <View style={styles.learningSection}>
                  <Ionicons name="bulb-outline" size={16} color={COLORS.success} />
                  <Text style={styles.learningText}>{entry.future_learning}</Text>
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
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  formTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  infoCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.secondary + '10',
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  infoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  infoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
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
    color: COLORS.secondary,
    marginBottom: 2,
  },
  entryValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  learningSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.success + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.sm,
  },
  learningText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontStyle: 'italic',
  },
  formButtons: {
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
