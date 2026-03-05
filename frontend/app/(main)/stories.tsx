import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDataStore } from '../../src/store/dataStore';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { STORIES_EXPLANATION } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';

export default function StoriesScreen() {
  const { motivationalStories, fetchMotivationalStories } = useDataStore();
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(true); // Mostrar info por defecto

  useEffect(() => {
    fetchMotivationalStories();
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'superacion': return 'trending-up-outline';
      case 'equilibrio': return 'scale-outline';
      case 'creencias': return 'bulb-outline';
      case 'aceptacion': return 'heart-outline';
      case 'soltar': return 'leaf-outline';
      default: return 'book-outline';
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'superacion': return 'Superación';
      case 'equilibrio': return 'Equilibrio';
      case 'creencias': return 'Creencias';
      case 'aceptacion': return 'Aceptación';
      case 'soltar': return 'Soltar';
      default: return 'Reflexión';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'superacion': return COLORS.primary;
      case 'equilibrio': return COLORS.accent;
      case 'creencias': return COLORS.warning;
      case 'aceptacion': return '#E91E63';
      case 'soltar': return COLORS.success;
      default: return COLORS.secondary;
    }
  };

  if (selectedStory) {
    const color = getCategoryColor(selectedStory.category);
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => setSelectedStory(null)}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
            <Text style={styles.backText}>Volver a relatos</Text>
          </TouchableOpacity>

          <View style={styles.storyHeader}>
            <View style={[styles.storyIconLarge, { backgroundColor: color + '20' }]}>
              <Ionicons name={getCategoryIcon(selectedStory.category) as any} size={32} color={color} />
            </View>
            <Text style={styles.storyTitle}>{selectedStory.title}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: color + '15' }]}>
              <Text style={[styles.categoryBadgeText, { color }]}>
                {getCategoryName(selectedStory.category)}
              </Text>
            </View>
          </View>

          <Card style={styles.contentCard} variant="elevated">
            <Text style={styles.storyContent}>{selectedStory.content}</Text>
          </Card>

          {selectedStory.reflection && (
            <Card style={[styles.reflectionCard, { borderColor: color + '40' }]} variant="outlined">
              <View style={styles.reflectionHeader}>
                <Ionicons name="help-circle-outline" size={24} color={color} />
                <Text style={[styles.reflectionTitle, { color }]}>Para reflexionar</Text>
              </View>
              <Text style={styles.reflectionText}>{selectedStory.reflection}</Text>
            </Card>
          )}
        </ScrollView>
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
          <Text style={styles.title}>Relatos Motivadores</Text>
          <TouchableOpacity onPress={() => setShowInfo(!showInfo)}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {showInfo && (
          <Card style={styles.infoCard} variant="outlined">
            <Text style={styles.infoText}>{STORIES_EXPLANATION}</Text>
          </Card>
        )}

        {motivationalStories.length === 0 ? (
          <Card style={styles.emptyCard} variant="outlined">
            <Ionicons name="book-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Cargando relatos...</Text>
          </Card>
        ) : (
          motivationalStories.map((story: any) => {
            const color = getCategoryColor(story.category);
            return (
              <TouchableOpacity
                key={story.id}
                style={styles.storyCard}
                onPress={() => setSelectedStory(story)}
              >
                <View style={[styles.storyIcon, { backgroundColor: color + '20' }]}>
                  <Ionicons name={getCategoryIcon(story.category) as any} size={24} color={color} />
                </View>
                <View style={styles.storyInfo}>
                  <Text style={styles.storyCardTitle}>{story.title}</Text>
                  <Text style={styles.storyCategory}>{getCategoryName(story.category)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            );
          })
        )}

        <Card style={styles.quoteCard} variant="outlined">
          <Ionicons name="chatbubble-outline" size={24} color={COLORS.primary} />
          <Text style={styles.quoteText}>
            "El mayor descubrimiento de mi generación es que los seres humanos pueden alterar sus vidas
            alterando sus actitudes mentales."
          </Text>
          <Text style={styles.quoteAuthor}>— William James</Text>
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
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textMuted,
    marginTop: SPACING.md,
  },
  storyCard: {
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
  storyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  storyCardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  storyCategory: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  quoteCard: {
    alignItems: 'center',
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary + '08',
    borderColor: COLORS.primary + '30',
  },
  quoteText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: SPACING.md,
  },
  quoteAuthor: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  // Detail view styles
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  backText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  storyHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  storyIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  storyTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  categoryBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  categoryBadgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  contentCard: {
    marginBottom: SPACING.lg,
  },
  storyContent: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 28,
  },
  reflectionCard: {
    borderWidth: 2,
  },
  reflectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  reflectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
  reflectionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontStyle: 'italic',
    lineHeight: 24,
  },
});
