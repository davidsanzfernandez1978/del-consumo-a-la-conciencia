import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useDataStore } from '../../src/store/dataStore';

const QUESTIONS = [
  { id: 1, text: '¿He consumido más de lo que tenía previsto?' },
  { id: 2, text: '¿He intentado reducir y me ha durado poco?' },
  { id: 3, text: '¿He invertido mucho tiempo en conseguir, consumir o recuperarme del consumo?' },
  { id: 4, text: '¿Tengo deseo intenso o pensamientos repetitivos sobre consumir?' },
  { id: 5, text: '¿He fallado en obligaciones (casa, trabajo, estudios) por el consumo?' },
  { id: 6, text: '¿He seguido consumiendo pese a conflictos con personas importantes para mí?' },
  { id: 7, text: '¿He abandonado actividades valiosas por consumir o por recuperarme del consumo?' },
  { id: 8, text: '¿He consumido en situaciones peligrosas (conducir, mezclas, riesgos físicos)?' },
  { id: 9, text: '¿He notado tolerancia (necesito más para lograr el mismo efecto)?' },
  { id: 10, text: '¿He tenido malestar al parar (insomnio, irritabilidad, ansiedad, inquietud)?' },
];

interface Answer {
  questionId: number;
  answer: boolean | null;
  example: string;
}

export default function SelfCheckScreen() {
  const router = useRouter();
  const { createSelfCheck } = useDataStore();
  const [answers, setAnswers] = useState<Answer[]>(
    QUESTIONS.map(q => ({ questionId: q.id, answer: null, example: '' }))
  );
  const [showResult, setShowResult] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const setAnswer = (questionId: number, value: boolean) => {
    setAnswers(prev => prev.map(a => 
      a.questionId === questionId ? { ...a, answer: value } : a
    ));
  };

  const setExample = (questionId: number, example: string) => {
    setAnswers(prev => prev.map(a => 
      a.questionId === questionId ? { ...a, example } : a
    ));
  };

  const yesCount = answers.filter(a => a.answer === true).length;
  const allAnswered = answers.every(a => a.answer !== null);

  const getInterpretation = () => {
    if (yesCount <= 1) {
      return {
        level: 'low',
        title: 'Sin señales significativas',
        message: 'Por ahora no hay señales claras de un patrón problemático. Aun así, la prevención y la autoobservación siempre son valiosas.',
        color: COLORS.success,
        icon: 'checkmark-circle' as const,
      };
    } else if (yesCount <= 3) {
      return {
        level: 'moderate',
        title: 'Señales de ruido',
        message: 'Hay algunas señales que vale la pena observar. No significa que tengas un problema grave, pero es un buen momento para reflexionar y trabajar en prevención.',
        color: COLORS.warning,
        icon: 'alert-circle' as const,
      };
    } else {
      return {
        level: 'high',
        title: 'Valoración recomendada',
        message: 'Con 4 o más respuestas afirmativas, es razonable plantearse una valoración profesional y un plan. Sin dramatizar, pero sin autoengañarse. Esta app puede ayudarte en el proceso.',
        color: COLORS.error,
        icon: 'warning' as const,
      };
    }
  };

  const handleSubmit = async () => {
    if (!allAnswered) {
      Alert.alert('Incompleto', 'Por favor, responde todas las preguntas antes de continuar.');
      return;
    }

    setIsSaving(true);
    try {
      await createSelfCheck({
        answers: answers.map(a => ({
          question_id: a.questionId,
          answer: a.answer,
          example: a.example || null,
        })),
        yes_count: yesCount,
        interpretation_level: getInterpretation().level,
      });
      setShowResult(true);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el cuestionario. Inténtalo de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  if (showResult) {
    const interpretation = getInterpretation();
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.resultHeader}>
            <View style={[styles.resultIconContainer, { backgroundColor: interpretation.color + '20' }]}>
              <Ionicons name={interpretation.icon} size={48} color={interpretation.color} />
            </View>
            <Text style={styles.resultTitle}>{interpretation.title}</Text>
            <Text style={styles.resultCount}>{yesCount} de 10 respuestas afirmativas</Text>
          </View>

          <Card style={[styles.interpretationCard, { borderLeftColor: interpretation.color }]}>
            <Text style={styles.interpretationText}>{interpretation.message}</Text>
          </Card>

          <Card style={styles.disclaimerCard}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.textSecondary} />
            <Text style={styles.disclaimerText}>
              Este cuestionario no es un diagnóstico. Es una herramienta de autoobservación. 
              Para una valoración profesional, consulta con un especialista.
            </Text>
          </Card>

          <Text style={styles.nextStepsTitle}>Siguientes pasos recomendados</Text>
          
          <TouchableOpacity 
            style={styles.nextStepCard}
            onPress={() => router.push('/(main)/trusted-people')}
          >
            <View style={styles.nextStepIcon}>
              <Ionicons name="people-outline" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.nextStepContent}>
              <Text style={styles.nextStepCardTitle}>Habla con 3 personas de confianza</Text>
              <Text style={styles.nextStepCardDesc}>Obtén perspectiva externa de personas que te quieren</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.continueButton}
            onPress={() => router.push('/(main)/')}
          >
            <Text style={styles.continueButtonText}>Continuar al inicio</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Mini-chequeo honesto</Text>
        </View>

        <Card style={styles.introCard}>
          <Ionicons name="mirror-outline" size={24} color={COLORS.primary} />
          <Text style={styles.introText}>
            Esto no es un diagnóstico. Es un espejo.{'\n\n'}
            Respóndelo pensando en los últimos 12 meses (o en los últimos 3 si el patrón es reciente).
          </Text>
        </Card>

        <Text style={styles.instructionText}>
          Marca Sí o No y añade un ejemplo concreto cuando la respuesta sea Sí.
        </Text>

        {QUESTIONS.map((question, index) => {
          const answer = answers.find(a => a.questionId === question.id);
          return (
            <Card key={question.id} style={styles.questionCard}>
              <Text style={styles.questionNumber}>{index + 1} de {QUESTIONS.length}</Text>
              <Text style={styles.questionText}>{question.text}</Text>
              
              <View style={styles.answerButtons}>
                <TouchableOpacity
                  style={[
                    styles.answerButton,
                    answer?.answer === true && styles.answerButtonYesActive,
                  ]}
                  onPress={() => setAnswer(question.id, true)}
                >
                  <Text style={[
                    styles.answerButtonText,
                    answer?.answer === true && styles.answerButtonTextActive,
                  ]}>Sí</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.answerButton,
                    answer?.answer === false && styles.answerButtonNoActive,
                  ]}
                  onPress={() => setAnswer(question.id, false)}
                >
                  <Text style={[
                    styles.answerButtonText,
                    answer?.answer === false && styles.answerButtonTextActive,
                  ]}>No</Text>
                </TouchableOpacity>
              </View>

              {answer?.answer === true && (
                <TextInput
                  style={styles.exampleInput}
                  placeholder="Escribe un ejemplo concreto (opcional)"
                  placeholderTextColor={COLORS.textMuted}
                  value={answer.example}
                  onChangeText={(text) => setExample(question.id, text)}
                  multiline
                />
              )}
            </Card>
          );
        })}

        <View style={styles.progressSummary}>
          <Text style={styles.progressText}>
            Respondidas: {answers.filter(a => a.answer !== null).length} de {QUESTIONS.length}
          </Text>
          {yesCount > 0 && (
            <Text style={styles.yesCountText}>
              Respuestas "Sí": {yesCount}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, !allAnswered && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!allAnswered || isSaving}
        >
          {isSaving ? (
            <Text style={styles.submitButtonText}>Guardando...</Text>
          ) : (
            <>
              <Text style={styles.submitButtonText}>Ver resultado</Text>
              <Ionicons name="arrow-forward" size={20} color={COLORS.textLight} />
            </>
          )}
        </TouchableOpacity>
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
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.primary + '10',
    marginBottom: SPACING.lg,
  },
  introText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 22,
  },
  instructionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
    fontStyle: 'italic',
  },
  questionCard: {
    marginBottom: SPACING.md,
  },
  questionNumber: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  questionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  answerButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  answerButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  answerButtonYesActive: {
    backgroundColor: COLORS.error + '15',
    borderColor: COLORS.error,
  },
  answerButtonNoActive: {
    backgroundColor: COLORS.success + '15',
    borderColor: COLORS.success,
  },
  answerButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  answerButtonTextActive: {
    color: COLORS.text,
  },
  exampleInput: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  progressSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  yesCountText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.warning,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  // Result styles
  resultHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  resultIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  resultTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  resultCount: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  interpretationCard: {
    borderLeftWidth: 4,
    marginBottom: SPACING.lg,
  },
  interpretationText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
  },
  disclaimerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceAlt,
    marginBottom: SPACING.xl,
  },
  disclaimerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  nextStepsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  nextStepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  nextStepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  nextStepContent: {
    flex: 1,
  },
  nextStepCardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  nextStepCardDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  continueButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
});
