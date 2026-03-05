import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/store/authStore';
import { useDataStore } from '../../src/store/dataStore';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { format, differenceInDays, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedDate?: string;
  color: string;
}

export default function ProgressScreen() {
  const { user } = useAuthStore();
  const {
    userProgress,
    stats,
    trustedPeople,
    weeklyPrograms,
    feelingsEntries,
    riskProtections,
    futureGoals,
    fetchUserProgress,
    fetchStats,
    fetchTrustedPeople,
    fetchWeeklyPrograms,
    fetchFeelingsEntries,
    fetchRiskProtections,
    fetchFutureGoals,
    isLoading,
  } = useDataStore();

  const isFamily = user?.profile_type === 'family';

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    await Promise.all([
      fetchUserProgress(),
      fetchStats(),
      fetchTrustedPeople(),
      fetchWeeklyPrograms(),
      fetchFeelingsEntries(),
      fetchRiskProtections(),
      fetchFutureGoals(),
    ]);
  };

  // Calcular estadísticas
  const calculateStats = () => {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    // Entradas esta semana
    const entriesThisWeek = feelingsEntries.filter((entry: any) => {
      const entryDate = new Date(entry.created_at);
      return isWithinInterval(entryDate, { start: weekStart, end: weekEnd });
    }).length;

    // Días desde el primer registro
    const allDates = [
      ...feelingsEntries.map((e: any) => new Date(e.created_at)),
      ...weeklyPrograms.map((e: any) => new Date(e.created_at)),
      ...riskProtections.map((e: any) => new Date(e.created_at)),
    ];
    const firstDate = allDates.length > 0 ? new Date(Math.min(...allDates.map(d => d.getTime()))) : now;
    const daysInProcess = differenceInDays(now, firstDate);

    // Días sin consumo (basado en entradas de la libreta)
    const entriesWithConsumption = feelingsEntries.filter((e: any) => e.had_consumption);
    const lastConsumptionEntry = entriesWithConsumption.length > 0
      ? new Date(Math.max(...entriesWithConsumption.map((e: any) => new Date(e.created_at).getTime())))
      : null;
    const daysSinceConsumption = lastConsumptionEntry
      ? differenceInDays(now, lastConsumptionEntry)
      : null;

    // Metas logradas
    const achievedGoals = futureGoals.filter((g: any) => g.achieved).length;

    // Promedio de intensidad emocional (últimas 10 entradas)
    const recentEntries = feelingsEntries.slice(0, 10);
    const avgIntensity = recentEntries.length > 0
      ? recentEntries.reduce((acc: number, e: any) => acc + (e.emotion_intensity || 0), 0) / recentEntries.length
      : null;

    return {
      entriesThisWeek,
      daysInProcess,
      daysSinceConsumption,
      achievedGoals,
      avgIntensity,
      totalEntries: feelingsEntries.length,
      totalPrograms: weeklyPrograms.length,
      totalRiskAnalysis: riskProtections.length,
    };
  };

  const calculatedStats = calculateStats();

  // Definir logros
  const getAchievements = (): Achievement[] => {
    const achievements: Achievement[] = [
      {
        id: 'first_steps',
        title: 'Primeros pasos',
        description: 'Completaste el registro y onboarding',
        icon: 'footsteps-outline',
        unlocked: true,
        color: COLORS.primary,
      },
      {
        id: 'trusted_1',
        title: 'Buscando perspectiva',
        description: 'Hablaste con 1 persona de confianza',
        icon: 'person-outline',
        unlocked: trustedPeople.length >= 1,
        color: COLORS.accent,
      },
      {
        id: 'trusted_3',
        title: 'Red de apoyo',
        description: 'Hablaste con 3 personas de confianza',
        icon: 'people-outline',
        unlocked: trustedPeople.length >= 3,
        color: COLORS.accent,
      },
      {
        id: 'first_risk',
        title: 'Conociéndome',
        description: 'Identificaste tus primeros factores de riesgo y protección',
        icon: 'shield-outline',
        unlocked: riskProtections.length >= 1,
        color: COLORS.warning,
      },
      {
        id: 'first_program',
        title: 'Planificador',
        description: 'Creaste tu primera programación semanal',
        icon: 'calendar-outline',
        unlocked: weeklyPrograms.length >= 1,
        color: COLORS.secondary,
      },
      {
        id: 'consistent_planner',
        title: 'Constancia',
        description: 'Llevas 4 o más programaciones semanales',
        icon: 'ribbon-outline',
        unlocked: weeklyPrograms.length >= 4,
        color: COLORS.success,
      },
      {
        id: 'first_feeling',
        title: 'Conectando',
        description: 'Registraste tu primera entrada en la libreta',
        icon: 'journal-outline',
        unlocked: feelingsEntries.length >= 1,
        color: '#E91E63',
      },
      {
        id: 'feeling_habit',
        title: 'Hábito de reflexión',
        description: 'Llevas 10 o más entradas en la libreta',
        icon: 'star-outline',
        unlocked: feelingsEntries.length >= 10,
        color: '#E91E63',
      },
      {
        id: 'first_goal',
        title: 'Soñador',
        description: 'Registraste tu primera ilusión/meta',
        icon: 'rocket-outline',
        unlocked: futureGoals.length >= 1,
        color: COLORS.info,
      },
      {
        id: 'goal_achieved',
        title: 'Logro conseguido',
        description: 'Marcaste una meta como lograda',
        icon: 'trophy-outline',
        unlocked: futureGoals.some((g: any) => g.achieved),
        color: '#FFD700',
      },
      {
        id: 'week_streak',
        title: 'Semana completa',
        description: 'Registraste al menos 3 entradas esta semana',
        icon: 'flame-outline',
        unlocked: calculatedStats.entriesThisWeek >= 3,
        color: '#FF6B6B',
      },
      {
        id: 'month_journey',
        title: 'Un mes de camino',
        description: 'Llevas 30 días en tu proceso',
        icon: 'time-outline',
        unlocked: calculatedStats.daysInProcess >= 30,
        color: COLORS.primary,
      },
    ];

    return achievements;
  };

  const achievements = getAchievements();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  // Fases del proceso
  const phases = [
    { id: 1, title: 'Personas de Confianza', completed: userProgress?.phase_1_completed },
    { id: 2, title: 'Riesgo y Protección', completed: userProgress?.phase_2_completed },
    { id: 3, title: 'Programación Semanal', completed: userProgress?.phase_3_completed },
    { id: 4, title: 'Libreta de Sentimientos', completed: userProgress?.phase_4_completed },
    { id: 5, title: 'Herramientas Avanzadas', completed: userProgress?.phase_5_unlocked },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadAllData} colors={[COLORS.primary]} />
        }
      >
        <Text style={styles.title}>Mi Progreso</Text>
        <Text style={styles.subtitle}>Tu evolución en el proceso</Text>

        {/* Resumen principal */}
        <Card style={styles.summaryCard} variant="elevated">
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{calculatedStats.daysInProcess}</Text>
              <Text style={styles.summaryLabel}>Días en proceso</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{unlockedCount}/{achievements.length}</Text>
              <Text style={styles.summaryLabel}>Logros</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{userProgress?.current_phase || 1}/5</Text>
              <Text style={styles.summaryLabel}>Fase actual</Text>
            </View>
          </View>
        </Card>

        {/* Días sin consumo (solo si hay datos) */}
        {!isFamily && calculatedStats.daysSinceConsumption !== null && (
          <Card style={styles.sobrietyCard} variant="elevated">
            <View style={styles.sobrietyContent}>
              <Ionicons name="leaf" size={40} color={COLORS.success} />
              <View style={styles.sobrietyInfo}>
                <Text style={styles.sobrietyNumber}>{calculatedStats.daysSinceConsumption}</Text>
                <Text style={styles.sobrietyLabel}>días desde el último consumo registrado</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Fases del proceso */}
        <Text style={styles.sectionTitle}>Fases del proceso</Text>
        <Card style={styles.phasesCard} variant="outlined">
          {phases.map((phase, index) => (
            <View key={phase.id} style={styles.phaseRow}>
              <View style={[
                styles.phaseIndicator,
                phase.completed && styles.phaseIndicatorCompleted,
                userProgress?.current_phase === phase.id && styles.phaseIndicatorCurrent,
              ]}>
                {phase.completed ? (
                  <Ionicons name="checkmark" size={16} color={COLORS.textLight} />
                ) : (
                  <Text style={[
                    styles.phaseNumber,
                    userProgress?.current_phase === phase.id && styles.phaseNumberCurrent,
                  ]}>{phase.id}</Text>
                )}
              </View>
              <Text style={[
                styles.phaseTitle,
                phase.completed && styles.phaseTitleCompleted,
                userProgress?.current_phase === phase.id && styles.phaseTitleCurrent,
              ]}>
                {phase.title}
              </Text>
              {phase.completed && (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              )}
            </View>
          ))}
        </Card>

        {/* Estadísticas detalladas */}
        <Text style={styles.sectionTitle}>Estadísticas</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="journal-outline" size={24} color={COLORS.primary} />
            <Text style={styles.statNumber}>{calculatedStats.totalEntries}</Text>
            <Text style={styles.statLabel}>Entradas en libreta</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="calendar-outline" size={24} color={COLORS.secondary} />
            <Text style={styles.statNumber}>{calculatedStats.totalPrograms}</Text>
            <Text style={styles.statLabel}>Programaciones</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="shield-outline" size={24} color={COLORS.accent} />
            <Text style={styles.statNumber}>{calculatedStats.totalRiskAnalysis}</Text>
            <Text style={styles.statLabel}>Análisis de riesgo</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="trophy-outline" size={24} color="#FFD700" />
            <Text style={styles.statNumber}>{calculatedStats.achievedGoals}</Text>
            <Text style={styles.statLabel}>Metas logradas</Text>
          </View>
        </View>

        {/* Esta semana */}
        <Card style={styles.weekCard} variant="outlined">
          <View style={styles.weekHeader}>
            <Ionicons name="today-outline" size={20} color={COLORS.primary} />
            <Text style={styles.weekTitle}>Esta semana</Text>
          </View>
          <Text style={styles.weekStats}>
            Has registrado <Text style={styles.weekHighlight}>{calculatedStats.entriesThisWeek}</Text> entradas en la libreta
          </Text>
          {calculatedStats.avgIntensity !== null && (
            <Text style={styles.weekStats}>
              Intensidad emocional promedio: <Text style={styles.weekHighlight}>{calculatedStats.avgIntensity.toFixed(1)}/10</Text>
            </Text>
          )}
        </Card>

        {/* Logros */}
        <Text style={styles.sectionTitle}>Logros ({unlockedCount}/{achievements.length})</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map((achievement) => (
            <View
              key={achievement.id}
              style={[
                styles.achievementCard,
                !achievement.unlocked && styles.achievementCardLocked,
              ]}
            >
              <View style={[
                styles.achievementIcon,
                { backgroundColor: achievement.unlocked ? achievement.color + '20' : COLORS.surfaceAlt },
              ]}>
                <Ionicons
                  name={achievement.icon as any}
                  size={24}
                  color={achievement.unlocked ? achievement.color : COLORS.textMuted}
                />
              </View>
              <Text style={[
                styles.achievementTitle,
                !achievement.unlocked && styles.achievementTitleLocked,
              ]}>
                {achievement.title}
              </Text>
              <Text style={[
                styles.achievementDesc,
                !achievement.unlocked && styles.achievementDescLocked,
              ]}>
                {achievement.description}
              </Text>
              {achievement.unlocked && (
                <View style={styles.achievementUnlocked}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Mensaje motivador */}
        <Card style={styles.motivationCard} variant="elevated">
          <Ionicons name="heart" size={24} color={COLORS.primary} />
          <Text style={styles.motivationText}>
            {unlockedCount < 5
              ? 'Cada paso cuenta. Sigue adelante a tu ritmo.'
              : unlockedCount < 10
              ? '¡Vas muy bien! Tu constancia está dando frutos.'
              : '¡Increíble progreso! Tu compromiso contigo mismo/a es admirable.'}
          </Text>
        </Card>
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
    marginBottom: SPACING.lg,
  },
  summaryCard: {
    backgroundColor: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.textLight + '30',
  },
  summaryNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight + 'CC',
    marginTop: SPACING.xs,
  },
  sobrietyCard: {
    backgroundColor: COLORS.success + '10',
    marginBottom: SPACING.lg,
  },
  sobrietyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  sobrietyInfo: {
    flex: 1,
  },
  sobrietyNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.success,
  },
  sobrietyLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  phasesCard: {
    marginBottom: SPACING.lg,
  },
  phaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  phaseIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  phaseIndicatorCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  phaseIndicatorCurrent: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  phaseNumber: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  phaseNumberCurrent: {
    color: COLORS.textLight,
  },
  phaseTitle: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  phaseTitleCompleted: {
    color: COLORS.success,
  },
  phaseTitleCurrent: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  weekCard: {
    marginBottom: SPACING.lg,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  weekTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  weekStats: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  weekHighlight: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  achievementCard: {
    width: '31%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    position: 'relative',
  },
  achievementCardLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  achievementTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  achievementTitleLocked: {
    color: COLORS.textMuted,
  },
  achievementDesc: {
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  achievementDescLocked: {
    color: COLORS.textMuted,
  },
  achievementUnlocked: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  motivationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.primary + '10',
  },
  motivationText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
  },
});
