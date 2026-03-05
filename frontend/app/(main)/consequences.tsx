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
import { NEGATIVE_CONSEQUENCES_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ConsequencesScreen() {
  const router = useRouter();
  const { negativeConsequences, fetchNegativeConsequences, createNegativeConsequence, deleteNegativeConsequence, isLoading } = useDataStore();
  
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    memory: '',
    emotions_felt: [] as string[],
    people_involved: '',
    specific_details: '',
    current_impact: '',
  });

  useEffect(() => {
    fetchNegativeConsequences();
  }, []);

  const resetForm = () => {
    setFormData({
      memory: '',
      emotions_felt: [],
      people_involved: '',
      specific_details: '',
      current_impact: '',
    });
  };

  const handleSave = async () => {
    if (!formData.memory) {
      Alert.alert('Campo requerido', 'Por favor describe el recuerdo o situación.');
      return;
    }

    setSaving(true);
    try {
      await createNegativeConsequence(formData);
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
          onPress: () => deleteNegativeConsequence(id),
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
            <Text style={styles.formTitle}>Nuevo Registro</Text>
            <View style={{ width: 24 }} />
          </View>

          <Card style={styles.warningCard} variant="outlined">
            <Ionicons name="heart-outline" size={20} color={COLORS.warning} />
            <Text style={styles.warningText}>
              Este ejercicio puede ser emocionalmente intenso. Tómate tu tiempo y cuídate.
            </Text>
          </Card>

          <Input
            label="Recuerdo / Situación *"
            placeholder="Describe una situación que genera dolor al recordarla"
            value={formData.memory}
            onChangeText={(text) => setFormData({ ...formData, memory: text })}
            multiline
          />
          
          <EmotionSelector
            label="Emociones que siento al recordarlo"
            selected={formData.emotions_felt}
            onSelect={(emotions) => setFormData({ ...formData, emotions_felt: emotions })}
          />
          
          <Input
            label="Personas involucradas o afectadas"
            placeholder="¿Quiénes estaban? ¿A quién afectó?"
            value={formData.people_involved}
            onChangeText={(text) => setFormData({ ...formData, people_involved: text })}
            multiline
          />
          
          <Input
            label="Detalles específicos"
            placeholder="Imágenes, olores, sonidos... lo que más recuerdas"
            value={formData.specific_details}
            onChangeText={(text) => setFormData({ ...formData, specific_details: text })}
            multiline
          />
          
          <Input
            label="¿Cómo me afecta hoy?"
            placeholder="El impacto actual de este recuerdo en mi vida"
            value={formData.current_impact}
            onChangeText={(text) => setFormData({ ...formData, current_impact: text })}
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
          <RefreshControl refreshing={isLoading} onRefresh={fetchNegativeConsequences} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Consecuencias Negativas del Consumo</Text>
        </View>

        {/* Info Card */}
        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <TouchableOpacity
              style={styles.infoHeader}
              onPress={() => setShowInfo(!showInfo)}
            >
              <View style={styles.infoTitleRow}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.error} />
                <Text style={styles.infoTitle}>¿Para qué sirve este ejercicio?</Text>
              </View>
              <Ionicons name={showInfo ? "chevron-up" : "chevron-down"} size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
            <Text style={styles.infoText}>{NEGATIVE_CONSEQUENCES_EXPLANATION}</Text>
          </Card>
        )}

        <Button
          title="Registrar nueva consecuencia"
          onPress={() => setShowForm(true)}
          icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
          style={styles.addButton}
        />

        {/* Lista de registros */}
        {negativeConsequences.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="heart-dislike-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No hay registros aún</Text>
            <Text style={styles.emptyHint}>
              Registra recuerdos dolorosos para anclar tu motivación de cambio
            </Text>
          </Card>
        ) : (
          negativeConsequences.map((entry: any) => (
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
                <Text style={styles.entryLabel}>Recuerdo:</Text>
                <Text style={styles.entryValue}>{entry.memory}</Text>
              </View>
              
              {entry.emotions_felt && entry.emotions_felt.length > 0 && (
                <View style={styles.emotionsContainer}>
                  {entry.emotions_felt.map((emotion: string, idx: number) => (
                    <View key={idx} style={styles.emotionTag}>
                      <Text style={styles.emotionText}>{emotion}</Text>
                    </View>
                  ))}
                </View>
              )}
              
              {entry.people_involved && (
                <View style={styles.entrySection}>
                  <Text style={styles.entryLabel}>Personas afectadas:</Text>
                  <Text style={styles.entryValue}>{entry.people_involved}</Text>
                </View>
              )}
              
              {entry.specific_details && (
                <View style={styles.entrySection}>
                  <Text style={styles.entryLabel}>Detalles:</Text>
                  <Text style={styles.entryValue}>{entry.specific_details}</Text>
                </View>
              )}
              
              {entry.current_impact && (
                <View style={styles.impactSection}>
                  <Ionicons name="alert-circle-outline" size={16} color={COLORS.error} />
                  <Text style={styles.impactText}>{entry.current_impact}</Text>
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
    marginBottom: SPACING.lg,
  },
  formTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.warning + '15',
    marginBottom: SPACING.md,
  },
  warningText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
  },
  infoCard: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.error + '08',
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
    backgroundColor: COLORS.error,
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
    color: COLORS.error,
    marginBottom: 2,
  },
  entryValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  emotionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  emotionTag: {
    backgroundColor: COLORS.error + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  emotionText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.error,
  },
  impactSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.error + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.sm,
  },
  impactText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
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
