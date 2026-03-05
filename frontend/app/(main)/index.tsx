import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useDataStore } from '../../src/store/dataStore';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { getDailyQuote } from '../../src/constants/texts';

const PHASES = [
  { id: 1, title: 'Mini-chequeo honesto', icon: 'clipboard-outline', route: '/(main)/self-check' },
  { id: 2, title: 'Personas de Confianza', icon: 'people-outline', route: '/(main)/trusted-people' },
  { id: 3, title: 'Riesgo y Protección', icon: 'shield-outline', route: '/(main)/tools' },
  { id: 4, title: 'Decisiones Aparentemente Irrelevantes', icon: 'git-branch-outline', route: '/(main)/decisions' },
  { id: 5, title: 'Programación Semanal', icon: 'calendar-outline', route: '/(main)/programming' },
  { id: 6, title: 'Reconstrucción del Pensamiento', icon: 'bulb-outline', route: '/(main)/thought-reconstruction' },
  { id: 7, title: 'Libreta de Sentimientos', icon: 'journal-outline', route: '/(main)/feelings' },
  { id: 8, title: 'Consecuencias Negativas del Consumo', icon: 'heart-dislike-outline', route: '/(main)/consequences' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { stats, userProgress, fetchStats, fetchUserProgress, isLoading } = useDataStore();
  const isFamily = user?.profile_type === 'family';
  const isEntity = user?.user_mode === 'entity';
  const dailyQuote = getDailyQuote();

  useEffect(() => {
    fetchStats();
    fetchUserProgress();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const getCurrentPhase = () => {
    return userProgress?.current_phase || 1;
  };

  const isPhaseAccessible = (phaseId: number) => {
    // All phases are accessible from home, but we show progress
    return true;
  };

  const getPhaseStatus = (phaseId: number) => {
    if (!userProgress) return 'pending';
    const currentPhase = userProgress.current_phase || 1;
    
    if (phaseId < currentPhase) return 'completed';
    if (phaseId === currentPhase) return 'current';
    return 'pending';
  };

  // Quick actions based on profile
  const quickActions = isFamily
    ? [
        { icon: 'journal-outline', title: 'Mi registro', route: '/(main)/feelings', color: COLORS.primary },
        { icon: 'trending-up-outline', title: 'Mi Progreso', route: '/(main)/progress', color: COLORS.success },
        { icon: 'book-outline', title: 'Relatos', route: '/(main)/stories', color: COLORS.secondary },
      ]
    : [
        { icon: 'flame-outline', title: 'Registro de Deseos', route: '/(main)/cravings', color: COLORS.error },
        { icon: 'construct-outline', title: 'Herramientas', route: '/(main)/toolbox', color: COLORS.secondary },
        { icon: 'rocket-outline', title: 'Mis Ilusiones', route: '/(main)/goals', color: COLORS.accent },
      ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={() => { fetchStats(); fetchUserProgress(); }} 
            colors={[COLORS.primary]} 
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.name}>{user?.name || 'Bienvenido/a'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileBadge}
            onPress={() => router.push('/(main)/profile')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isFamily ? 'people-outline' : 'person-outline'}
              size={24}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Motivational Card - Daily Quote */}
        <Card style={styles.motivationalCard} variant="elevated">
          <View style={styles.motivationalContent}>
            <Ionicons name="sunny-outline" size={28} color={COLORS.warning} />
            <View style={styles.quoteContainer}>
              <Text style={styles.motivationalText}>
                "{dailyQuote.quote}"
              </Text>
              <Text style={styles.quoteAuthor}>— {dailyQuote.author}</Text>
            </View>
          </View>
        </Card>

        {/* Progress Section - Only for users, not family */}
        {!isFamily && (
          <>
            <Text style={styles.sectionTitle}>Tu proceso terapéutico</Text>
            <Card style={styles.progressCard} variant="outlined">
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Fase actual: {getCurrentPhase()} de 8</Text>
                <Text style={styles.progressSubtitle}>{PHASES[getCurrentPhase() - 1]?.title}</Text>
              </View>
              <View style={styles.phasesListContainer}>
                {PHASES.map((phase) => {
                  const status = getPhaseStatus(phase.id);
                  return (
                    <TouchableOpacity
                      key={phase.id}
                      style={[
                        styles.phaseListItem,
                        status === 'current' && styles.phaseListItemCurrent,
                        status === 'completed' && styles.phaseListItemCompleted,
                      ]}
                      onPress={() => router.push(phase.route as any)}
                    >
                      <View style={[
                        styles.phaseListIcon,
                        status === 'current' && styles.phaseListIconCurrent,
                        status === 'completed' && styles.phaseListIconCompleted,
                      ]}>
                        {status === 'completed' ? (
                          <Ionicons name="checkmark" size={14} color={COLORS.textLight} />
                        ) : (
                          <Text style={[
                            styles.phaseListNumber,
                            status === 'current' && styles.phaseListNumberCurrent,
                          ]}>{phase.id}</Text>
                        )}
                      </View>
                      <Text style={[
                        styles.phaseListTitle,
                        status === 'current' && styles.phaseListTitleCurrent,
                        status === 'completed' && styles.phaseListTitleCompleted,
                      ]} numberOfLines={1}>
                        {phase.title}
                      </Text>
                      <Ionicons 
                        name="chevron-forward" 
                        size={16} 
                        color={status === 'current' ? COLORS.primary : COLORS.textMuted} 
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Card>
          </>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Accesos rápidos</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.quickActionCard}
              onPress={() => router.push(action.route as any)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                <Ionicons name={action.icon as any} size={24} color={action.color} />
              </View>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        {stats && !isFamily && (
          <>
            <Text style={styles.sectionTitle}>Tu actividad</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.feelings_entries || 0}</Text>
                <Text style={styles.statLabel}>Entradas en libreta</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.weekly_programs || 0}</Text>
                <Text style={styles.statLabel}>Programaciones</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.risk_protections || 0}</Text>
                <Text style={styles.statLabel}>Análisis de riesgo</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.irrelevant_decisions || 0}</Text>
                <Text style={styles.statLabel}>Decisiones analizadas</Text>
              </View>
            </View>
          </>
        )}

        {/* Tips Section */}
        <Text style={styles.sectionTitle}>Sugerencia para hoy</Text>
        <Card style={styles.tipCard} variant="outlined">
          <View style={styles.tipContent}>
            <Ionicons name="bulb-outline" size={24} color={COLORS.warning} />
            <View style={styles.tipTextContainer}>
              <Text style={styles.tipTitle}>
                {isFamily ? 'Comunicación efectiva' : getPhasesTip(getCurrentPhase())}
              </Text>
              <Text style={styles.tipText}>
                {isFamily
                  ? 'Usar "yo-mensajes" en lugar de acusaciones ayuda a mantener diálogos más constructivos.'
                  : getPhasesTipText(getCurrentPhase())}
              </Text>
            </View>
          </View>
        </Card>

        {/* Sessions CTA - Only for individual users, not entities */}
        {!isEntity && (
          <TouchableOpacity 
            style={styles.sessionsCta}
            onPress={() => router.push('/(main)/sessions')}
            activeOpacity={0.8}
          >
            <View style={styles.sessionsCtaContent}>
              <View style={styles.sessionsCtaIcon}>
                <Ionicons name="videocam" size={24} color={COLORS.textLight} />
              </View>
              <View style={styles.sessionsCtaText}>
                <Text style={styles.sessionsCtaTitle}>¿Necesitas orientación personalizada?</Text>
                <Text style={styles.sessionsCtaSubtitle}>Reserva una sesión individual · 45€ / 45min</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const getPhasesTip = (phase: number) => {
  const tips = {
    1: 'Empieza por las personas de confianza',
    2: 'Protégete identificando riesgos',
    3: 'Estructura tu semana',
    4: 'Conecta con tus emociones',
    5: 'Profundiza en tu proceso',
  };
  return tips[phase as keyof typeof tips] || tips[1];
};

const getPhasesTipText = (phase: number) => {
  const tips = {
    1: 'Hablar con 3 personas de confianza te dará una perspectiva externa valiosa sobre tu situación.',
    2: 'Identificar tus factores de riesgo y protección es fundamental para protegerte.',
    3: 'La programación semanal te ayuda a anticiparte y equilibrar todas las áreas de tu vida.',
    4: 'La libreta de sentimientos te permite conectar pensamientos, emociones y conductas.',
    5: 'Las herramientas avanzadas te ayudan a profundizar en aspectos específicos de tu proceso.',
  };
  return tips[phase as keyof typeof tips] || tips[1];
};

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
  greeting: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  name: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  profileBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  motivationalCard: {
    backgroundColor: COLORS.warning + '10',
    marginBottom: SPACING.xl,
  },
  motivationalContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  quoteContainer: {
    flex: 1,
  },
  motivationalText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  progressCard: {
    marginBottom: SPACING.xl,
  },
  progressHeader: {
    marginBottom: SPACING.md,
  },
  progressTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  phasesListContainer: {
    gap: SPACING.xs,
  },
  phaseListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.sm,
  },
  phaseListItemCurrent: {
    backgroundColor: COLORS.primary + '15',
  },
  phaseListItemCompleted: {
    backgroundColor: COLORS.success + '10',
  },
  phaseListIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  phaseListIconCurrent: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  phaseListIconCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  phaseListNumber: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  phaseListNumberCurrent: {
    color: COLORS.textLight,
  },
  phaseListTitle: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  phaseListTitleCurrent: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  phaseListTitleCompleted: {
    color: COLORS.success,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  quickActionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.text,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  tipCard: {
    marginBottom: SPACING.md,
  },
  tipContent: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  tipTextContainer: {
    flex: 1,
  },
  tipTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  sessionsCta: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sessionsCtaContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionsCtaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  sessionsCtaText: {
    flex: 1,
  },
  sessionsCtaTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  sessionsCtaSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
});
