import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuthStore } from '../../src/store/authStore';
import { useDataStore } from '../../src/store/dataStore';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Card } from '../../src/components/Card';
import { EmotionSelector } from '../../src/components/EmotionSelector';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import {
  RISK_PROTECTION_EXPLANATION,
  IRRELEVANT_DECISIONS_EXPLANATION,
  NEGATIVE_CONSEQUENCES_EXPLANATION,
} from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

type ToolType = 'risk' | 'decisions' | 'consequences' | null;

export default function ToolsScreen() {
  const { user } = useAuthStore();
  const isFamily = user?.profile_type === 'family';
  
  const {
    riskProtections, fetchRiskProtections, createRiskProtection, deleteRiskProtection,
    irrelevantDecisions, fetchIrrelevantDecisions, createIrrelevantDecision, deleteIrrelevantDecision,
    negativeConsequences, fetchNegativeConsequences, createNegativeConsequence, deleteNegativeConsequence,
  } = useDataStore();

  const [activeTool, setActiveTool] = useState<ToolType>(null);
  const [showForm, setShowForm] = useState(false);
  const [showInfo, setShowInfo] = useState(true); // Mostrar info por defecto
  const [saving, setSaving] = useState(false);

  // Risk & Protection form
  const [riskForm, setRiskForm] = useState({
    situation_name: '',
    internal_risks: '',
    external_risks: '',
    internal_protections: '',
    external_protections: '',
    personal_reflection: '',
  });

  // Irrelevant Decisions form
  const [decisionForm, setDecisionForm] = useState({
    situation: '',
    decision: '',
    associated_thought: '',
    possible_alternative: '',
    future_learning: '',
  });

  // Negative Consequences form
  const [consequenceForm, setConsequenceForm] = useState({
    memory: '',
    emotions_felt: [] as string[],
    people_involved: '',
    specific_details: '',
    current_impact: '',
  });

  useEffect(() => {
    fetchRiskProtections();
    fetchIrrelevantDecisions();
    fetchNegativeConsequences();
  }, []);

  const tools = isFamily
    ? [
        {
          id: 'risk',
          icon: 'shield-outline',
          title: 'Riesgo y Protección en Casa',
          description: 'Identifica señales de riesgo y protección en el hogar',
          color: COLORS.accent,
          count: riskProtections.length,
        },
      ]
    : [
        {
          id: 'risk',
          icon: 'shield-outline',
          title: 'Factores de Riesgo y Protección',
          description: 'Identifica tus situaciones de riesgo y factores de protección',
          color: COLORS.accent,
          count: riskProtections.length,
        },
      ];

  const handleSave = async () => {
    setSaving(true);
    try {
      if (activeTool === 'risk') {
        if (!riskForm.situation_name) {
          Alert.alert('Error', 'Por favor nombra la situación');
          setSaving(false);
          return;
        }
        await createRiskProtection(riskForm);
        setRiskForm({ situation_name: '', internal_risks: '', external_risks: '', internal_protections: '', external_protections: '', personal_reflection: '' });
      } else if (activeTool === 'decisions') {
        if (!decisionForm.situation || !decisionForm.decision) {
          Alert.alert('Error', 'Por favor describe la situación y la decisión');
          setSaving(false);
          return;
        }
        await createIrrelevantDecision(decisionForm);
        setDecisionForm({ situation: '', decision: '', associated_thought: '', possible_alternative: '', future_learning: '' });
      } else if (activeTool === 'consequences') {
        if (!consequenceForm.memory) {
          Alert.alert('Error', 'Por favor describe el recuerdo');
          setSaving(false);
          return;
        }
        await createNegativeConsequence(consequenceForm);
        setConsequenceForm({ memory: '', emotions_felt: [], people_involved: '', specific_details: '', current_impact: '' });
      }
      setShowForm(false);
      Alert.alert('Éxito', 'Guardado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string, type: ToolType) => {
    Alert.alert('Eliminar', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (type === 'risk') deleteRiskProtection(id);
          else if (type === 'decisions') deleteIrrelevantDecision(id);
          else if (type === 'consequences') deleteNegativeConsequence(id);
        },
      },
    ]);
  };

  const getInfoText = () => {
    if (activeTool === 'risk') return RISK_PROTECTION_EXPLANATION;
    if (activeTool === 'decisions') return IRRELEVANT_DECISIONS_EXPLANATION;
    if (activeTool === 'consequences') return NEGATIVE_CONSEQUENCES_EXPLANATION;
    return '';
  };

  const getEntries = () => {
    if (activeTool === 'risk') return riskProtections;
    if (activeTool === 'decisions') return irrelevantDecisions;
    if (activeTool === 'consequences') return negativeConsequences;
    return [];
  };

  const renderForm = () => {
    if (activeTool === 'risk') {
      return (
        <>
          <Input
            label="Nombre de la situación *"
            placeholder="Ej: Viernes por la noche solo en casa"
            value={riskForm.situation_name}
            onChangeText={(text) => setRiskForm({ ...riskForm, situation_name: text })}
          />
          <Text style={styles.sectionTitle}>Situaciones de Riesgo</Text>
          <Input
            label="Riesgos internos"
            placeholder="Estados emocionales, pensamientos, sensaciones..."
            value={riskForm.internal_risks}
            onChangeText={(text) => setRiskForm({ ...riskForm, internal_risks: text })}
            multiline
          />
          <Input
            label="Riesgos externos"
            placeholder="Lugares, personas, momentos, contextos..."
            value={riskForm.external_risks}
            onChangeText={(text) => setRiskForm({ ...riskForm, external_risks: text })}
            multiline
          />
          <Text style={styles.sectionTitle}>Factores de Protección</Text>
          <Input
            label="Protección interna"
            placeholder="Recursos personales, habilidades, valores..."
            value={riskForm.internal_protections}
            onChangeText={(text) => setRiskForm({ ...riskForm, internal_protections: text })}
            multiline
          />
          <Input
            label="Protección externa"
            placeholder="Apoyos, estructura, personas, contextos seguros..."
            value={riskForm.external_protections}
            onChangeText={(text) => setRiskForm({ ...riskForm, external_protections: text })}
            multiline
          />
          <Input
            label="Reflexión personal"
            placeholder="¿Qué he aprendido de esta situación?"
            value={riskForm.personal_reflection}
            onChangeText={(text) => setRiskForm({ ...riskForm, personal_reflection: text })}
            multiline
          />
        </>
      );
    }

    if (activeTool === 'decisions') {
      return (
        <>
          <Input
            label="Situación concreta *"
            placeholder="Describe el contexto en que tomaste la decisión"
            value={decisionForm.situation}
            onChangeText={(text) => setDecisionForm({ ...decisionForm, situation: text })}
            multiline
          />
          <Input
            label="Decisión aparentemente irrelevante *"
            placeholder="Ej: Pasar por esa calle, quedar con esa persona..."
            value={decisionForm.decision}
            onChangeText={(text) => setDecisionForm({ ...decisionForm, decision: text })}
            multiline
          />
          <Input
            label="Pensamiento asociado"
            placeholder="¿Qué me dije para justificar esa decisión?"
            value={decisionForm.associated_thought}
            onChangeText={(text) => setDecisionForm({ ...decisionForm, associated_thought: text })}
            multiline
          />
          <Input
            label="Alternativa posible"
            placeholder="¿Qué podría haber hecho diferente?"
            value={decisionForm.possible_alternative}
            onChangeText={(text) => setDecisionForm({ ...decisionForm, possible_alternative: text })}
            multiline
          />
          <Input
            label="¿Qué he aprendido para el futuro?"
            placeholder="Aprendizaje para situaciones similares"
            value={decisionForm.future_learning}
            onChangeText={(text) => setDecisionForm({ ...decisionForm, future_learning: text })}
            multiline
          />
        </>
      );
    }

    if (activeTool === 'consequences') {
      return (
        <>
          <Card style={styles.warningCard} variant="outlined">
            <Ionicons name="heart-outline" size={20} color={COLORS.warning} />
            <Text style={styles.warningText}>
              Este ejercicio puede ser emocionalmente intenso. Tómate tu tiempo y cuídate.
            </Text>
          </Card>
          <Input
            label="Recuerdo / Situación *"
            placeholder="Describe una situación que genera dolor al recordarla"
            value={consequenceForm.memory}
            onChangeText={(text) => setConsequenceForm({ ...consequenceForm, memory: text })}
            multiline
          />
          <EmotionSelector
            label="Emociones que siento al recordarlo"
            selected={consequenceForm.emotions_felt}
            onSelect={(emotions) => setConsequenceForm({ ...consequenceForm, emotions_felt: emotions })}
          />
          <Input
            label="Personas implicadas"
            placeholder="Familiares, amigos, personas afectadas..."
            value={consequenceForm.people_involved}
            onChangeText={(text) => setConsequenceForm({ ...consequenceForm, people_involved: text })}
            multiline
          />
          <Input
            label="Detalles específicos"
            placeholder="Días, caras, frases, expresiones concretas..."
            value={consequenceForm.specific_details}
            onChangeText={(text) => setConsequenceForm({ ...consequenceForm, specific_details: text })}
            multiline
          />
          <Input
            label="Impacto actual"
            placeholder="¿Cómo me afecta esto hoy?"
            value={consequenceForm.current_impact}
            onChangeText={(text) => setConsequenceForm({ ...consequenceForm, current_impact: text })}
            multiline
          />
        </>
      );
    }

    return null;
  };

  // Tool detail view
  if (activeTool) {
    const entries = getEntries();
    const currentTool = tools.find((t) => t.id === activeTool);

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
              <Text style={styles.formTitle}>Nuevo registro</Text>
              <View style={{ width: 24 }} />
            </View>

            {renderForm()}

            <View style={styles.buttonRow}>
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
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setActiveTool(null)}>
              <Ionicons name="arrow-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.toolTitle}>{currentTool?.title}</Text>
            <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
              <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {showInfo && (
            <Card style={styles.infoCard} variant="outlined">
              <Text style={styles.infoText}>{getInfoText()}</Text>
            </Card>
          )}

          <Button
            title="Nuevo registro"
            onPress={() => setShowForm(true)}
            icon={<Ionicons name="add" size={20} color={COLORS.textLight} />}
            style={styles.addButton}
          />

          {entries.length === 0 ? (
            <Card style={styles.emptyCard} variant="outlined">
              <Ionicons name={currentTool?.icon as any} size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Aún no hay registros</Text>
            </Card>
          ) : (
            entries.map((entry: any) => (
              <Card key={entry.id} style={styles.entryCard} variant="elevated">
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {entry.situation_name || entry.situation || entry.memory?.substring(0, 40) + '...'}
                  </Text>
                  <TouchableOpacity onPress={() => handleDelete(entry.id, activeTool)}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                </View>

                {activeTool === 'risk' && (
                  <>
                    {entry.internal_risks && (
                      <View style={styles.riskItem}>
                        <Text style={styles.riskLabel}>Riesgos internos:</Text>
                        <Text style={styles.riskValue}>{entry.internal_risks}</Text>
                      </View>
                    )}
                    {entry.internal_protections && (
                      <View style={styles.protectionItem}>
                        <Text style={styles.protectionLabel}>Protección interna:</Text>
                        <Text style={styles.protectionValue}>{entry.internal_protections}</Text>
                      </View>
                    )}
                  </>
                )}

                {activeTool === 'decisions' && (
                  <>
                    <Text style={styles.entryText}>{entry.decision}</Text>
                    {entry.future_learning && (
                      <View style={styles.learningItem}>
                        <Ionicons name="bulb-outline" size={14} color={COLORS.success} />
                        <Text style={styles.learningText}>{entry.future_learning}</Text>
                      </View>
                    )}
                  </>
                )}

                {activeTool === 'consequences' && (
                  <>
                    <Text style={styles.entryText}>{entry.memory}</Text>
                    {entry.emotions_felt?.length > 0 && (
                      <View style={styles.emotionsRow}>
                        {entry.emotions_felt.map((e: string, i: number) => (
                          <View key={i} style={styles.emotionTag}>
                            <Text style={styles.emotionTagText}>{e}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </>
                )}
              </Card>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Main tools list
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Herramientas</Text>
        <Text style={styles.subtitle}>
          {isFamily
            ? 'Recursos para acompañar mejor'
            : 'Recursos terapéuticos para tu proceso'}
        </Text>

        {tools.map((tool) => (
          <TouchableOpacity
            key={tool.id}
            style={styles.toolCard}
            onPress={() => setActiveTool(tool.id as ToolType)}
          >
            <View style={[styles.toolIcon, { backgroundColor: tool.color + '20' }]}>
              <Ionicons name={tool.icon as any} size={28} color={tool.color} />
            </View>
            <View style={styles.toolContent}>
              <Text style={styles.toolCardTitle}>{tool.title}</Text>
              <Text style={styles.toolDescription}>{tool.description}</Text>
              {tool.count > 0 && (
                <Text style={styles.toolCount}>{tool.count} registros</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}

        {!isFamily && (
          <Card style={styles.tipCard} variant="outlined">
            <Ionicons name="information-circle-outline" size={20} color={COLORS.info} />
            <Text style={styles.tipText}>
              Estas herramientas complementan tu Programación Semanal y tu Libreta de Sentimientos.
              Úsalas cuando necesites profundizar en aspectos específicos de tu proceso.
            </Text>
          </Card>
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
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toolIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  toolCardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  toolDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  toolCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  tipCard: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    backgroundColor: COLORS.info + '10',
  },
  tipText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  toolTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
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
  entryCard: {
    marginBottom: SPACING.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  entryTitle: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  entryText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  riskItem: {
    backgroundColor: COLORS.error + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  riskLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.error,
    marginBottom: SPACING.xs,
  },
  riskValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  protectionItem: {
    backgroundColor: COLORS.success + '10',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  protectionLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.success,
    marginBottom: SPACING.xs,
  },
  protectionValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  learningItem: {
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
  emotionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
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
  warningCard: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.warning + '10',
  },
  warningText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
    lineHeight: 20,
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
