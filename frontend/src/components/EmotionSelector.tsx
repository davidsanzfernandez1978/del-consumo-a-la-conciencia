import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { EMOTIONS_LIST } from '../constants/theme';

interface EmotionSelectorProps {
  selected: string[];
  onSelect: (emotions: string[]) => void;
  label?: string;
  maxSelections?: number;
}

export const EmotionSelector: React.FC<EmotionSelectorProps> = ({
  selected,
  onSelect,
  label,
  maxSelections,
}) => {
  const toggleEmotion = (emotion: string) => {
    if (selected.includes(emotion)) {
      onSelect(selected.filter(e => e !== emotion));
    } else {
      if (maxSelections && selected.length >= maxSelections) return;
      onSelect([...selected, emotion]);
    }
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.emotionsContainer}>
          {EMOTIONS_LIST.map((emotion) => (
            <TouchableOpacity
              key={emotion}
              style={[
                styles.emotionChip,
                selected.includes(emotion) && styles.emotionChipSelected,
              ]}
              onPress={() => toggleEmotion(emotion)}
            >
              <Text
                style={[
                  styles.emotionText,
                  selected.includes(emotion) && styles.emotionTextSelected,
                ]}
              >
                {emotion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emotionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  emotionChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emotionChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  emotionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  emotionTextSelected: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
});
