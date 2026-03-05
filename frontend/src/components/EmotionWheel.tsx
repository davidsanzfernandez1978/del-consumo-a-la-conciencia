import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

// Estructura de la ruleta de sentimientos
const EMOTION_WHEEL = {
  alegria: {
    color: '#F9E45B',
    name: 'Alegría',
    emotions: ['Feliz', 'Optimista', 'Entusiasmado', 'Orgulloso', 'Esperanzado', 'Satisfecho', 'Divertido', 'Agradecido', 'Emocionado', 'Eufórico']
  },
  tristeza: {
    color: '#6B9AC4',
    name: 'Tristeza',
    emotions: ['Triste', 'Melancólico', 'Decepcionado', 'Desesperanzado', 'Solo', 'Abandonado', 'Vacío', 'Desanimado', 'Abatido', 'Nostálgico']
  },
  miedo: {
    color: '#9B59B6',
    name: 'Miedo',
    emotions: ['Asustado', 'Ansioso', 'Inseguro', 'Preocupado', 'Nervioso', 'Aterrado', 'Vulnerable', 'Amenazado', 'Inquieto', 'Paralizado']
  },
  ira: {
    color: '#E74C3C',
    name: 'Ira',
    emotions: ['Enfadado', 'Frustrado', 'Irritado', 'Resentido', 'Indignado', 'Furioso', 'Molesto', 'Hostil', 'Agresivo', 'Rabioso']
  },
  asco: {
    color: '#27AE60',
    name: 'Asco/Rechazo',
    emotions: ['Disgusto', 'Aversión', 'Desprecio', 'Repugnancia', 'Hastío', 'Rechazo', 'Aburrimiento', 'Cansancio', 'Saturación', 'Desagrado']
  },
  sorpresa: {
    color: '#F39C12',
    name: 'Sorpresa',
    emotions: ['Asombrado', 'Confundido', 'Atónito', 'Desconcertado', 'Perplejo', 'Impactado', 'Maravillado', 'Curioso', 'Intrigado', 'Sobresaltado']
  },
  amor: {
    color: '#E91E63',
    name: 'Amor/Afecto',
    emotions: ['Cariñoso', 'Afectuoso', 'Tierno', 'Compasivo', 'Conectado', 'Amado', 'Querido', 'Protector', 'Romántico', 'Apego']
  },
  verguenza: {
    color: '#795548',
    name: 'Vergüenza/Culpa',
    emotions: ['Avergonzado', 'Culpable', 'Humillado', 'Arrepentido', 'Inadecuado', 'Expuesto', 'Ridículo', 'Inferior', 'Incómodo', 'Remordimiento']
  }
};

interface EmotionWheelProps {
  onSelect: (emotions: string[]) => void;
  selected: string[];
  label?: string;
}

export const EmotionWheel: React.FC<EmotionWheelProps> = ({ onSelect, selected, label }) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const toggleEmotion = (emotion: string) => {
    if (selected.includes(emotion)) {
      onSelect(selected.filter(e => e !== emotion));
    } else {
      onSelect([...selected, emotion]);
    }
  };

  const categories = Object.entries(EMOTION_WHEEL);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TouchableOpacity style={styles.openButton} onPress={() => setShowModal(true)}>
        <Ionicons name="color-palette-outline" size={20} color={COLORS.primary} />
        <Text style={styles.openButtonText}>Abrir ruleta de sentimientos</Text>
      </TouchableOpacity>

      {selected.length > 0 && (
        <View style={styles.selectedContainer}>
          <Text style={styles.selectedLabel}>Seleccionados:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.selectedRow}>
              {selected.map((emotion, index) => {
                // Find the color for this emotion
                let emotionColor = COLORS.primary;
                for (const [key, category] of Object.entries(EMOTION_WHEEL)) {
                  if (category.emotions.includes(emotion)) {
                    emotionColor = category.color;
                    break;
                  }
                }
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.selectedChip, { backgroundColor: emotionColor + '30', borderColor: emotionColor }]}
                    onPress={() => toggleEmotion(emotion)}
                  >
                    <Text style={[styles.selectedChipText, { color: emotionColor }]}>{emotion}</Text>
                    <Ionicons name="close-circle" size={16} color={emotionColor} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ruleta de Sentimientos</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalHint}>
              Toca una emoción básica para ver sus matices. Selecciona las que mejor describan cómo te sientes.
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Main emotion categories */}
              <View style={styles.wheelContainer}>
                {categories.map(([key, category]) => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.categoryButton,
                      { backgroundColor: category.color + '20', borderColor: category.color },
                      selectedCategory === key && styles.categoryButtonSelected
                    ]}
                    onPress={() => setSelectedCategory(selectedCategory === key ? null : key)}
                  >
                    <Text style={[styles.categoryText, { color: category.color }]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Sub-emotions for selected category */}
              {selectedCategory && (
                <View style={styles.subEmotionsContainer}>
                  <Text style={[styles.subEmotionsTitle, { color: EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].color }]}>
                    Matices de {EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].name}
                  </Text>
                  <View style={styles.subEmotionsGrid}>
                    {EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].emotions.map((emotion, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.subEmotionChip,
                          { 
                            backgroundColor: selected.includes(emotion) 
                              ? EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].color 
                              : EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].color + '20',
                            borderColor: EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].color
                          }
                        ]}
                        onPress={() => toggleEmotion(emotion)}
                      >
                        <Text style={[
                          styles.subEmotionText,
                          { color: selected.includes(emotion) ? '#fff' : EMOTION_WHEEL[selectedCategory as keyof typeof EMOTION_WHEEL].color }
                        ]}>
                          {emotion}
                        </Text>
                        {selected.includes(emotion) && (
                          <Ionicons name="checkmark" size={14} color="#fff" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* All emotions list */}
              {!selectedCategory && (
                <View style={styles.allEmotionsHint}>
                  <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
                  <Text style={styles.allEmotionsHintText}>
                    Toca una categoría de arriba para ver sus emociones específicas
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.doneButton} onPress={() => setShowModal(false)}>
              <Text style={styles.doneButtonText}>
                Listo ({selected.length} seleccionadas)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  openButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight + '15',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
    borderStyle: 'dashed',
  },
  openButtonText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '500',
  },
  selectedContainer: {
    marginTop: SPACING.md,
  },
  selectedLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  selectedRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  selectedChipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalHint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  wheelContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  categoryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 2,
    minWidth: '45%',
    alignItems: 'center',
  },
  categoryButtonSelected: {
    transform: [{ scale: 1.05 }],
  },
  categoryText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  subEmotionsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  subEmotionsTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  subEmotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'center',
  },
  subEmotionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  subEmotionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  allEmotionsHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.lg,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.md,
  },
  allEmotionsHintText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  doneButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  doneButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textLight,
  },
});
