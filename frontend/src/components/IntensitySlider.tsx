import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

interface IntensitySliderProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  min?: number;
  max?: number;
}

export const IntensitySlider: React.FC<IntensitySliderProps> = ({
  value,
  onChange,
  label,
  min = 0,
  max = 10,
}) => {
  const values = Array.from({ length: max - min + 1 }, (_, i) => i + min);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.sliderContainer}>
        {values.map((v) => (
          <TouchableOpacity
            key={v}
            style={[
              styles.dot,
              v <= value && styles.dotActive,
              v === value && styles.dotSelected,
            ]}
            onPress={() => onChange(v)}
          >
            <Text
              style={[
                styles.dotText,
                v <= value && styles.dotTextActive,
              ]}
            >
              {v}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.labelsContainer}>
        <Text style={styles.labelText}>Baja</Text>
        <Text style={styles.labelText}>Alta</Text>
      </View>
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
  sliderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.sm,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dotActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  dotSelected: {
    backgroundColor: COLORS.primary,
    transform: [{ scale: 1.2 }],
  },
  dotText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  dotTextActive: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.xs,
  },
  labelText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
});
