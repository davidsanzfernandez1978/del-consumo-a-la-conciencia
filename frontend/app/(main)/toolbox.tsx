import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '../../src/components/Card';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { MEDITATIONS, RELAXATION_TECHNIQUES, MOTIVATIONAL_STORIES } from '../../src/constants/texts';
import { Ionicons } from '@expo/vector-icons';
import { WebAudioPlayer } from '../../src/components/WebAudioPlayer';

type TabType = 'stories' | 'meditations' | 'relaxation';

export default function ToolboxScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('stories');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Simple audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  // Cleanup on modal close
  useEffect(() => {
    if (!modalVisible) {
      stopAudio();
    }
  }, [modalVisible]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playAudio = async (url: string) => {
    // Only works in browser
    if (typeof window === 'undefined') {
      alert('El audio solo funciona en navegador web');
      return;
    }

    try {
      setIsLoading(true);
      
      // Stop any existing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      // Create and play new audio
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.addEventListener('canplaythrough', () => {
        setIsLoading(false);
      });

      audio.addEventListener('playing', () => {
        setIsPlaying(true);
        setIsLoading(false);
      });

      audio.addEventListener('pause', () => {
        setIsPlaying(false);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setAudioProgress(0);
      });

      audio.addEventListener('timeupdate', () => {
        if (audio.duration > 0) {
          setAudioProgress(audio.currentTime / audio.duration);
        }
      });

      audio.addEventListener('error', (e) => {
        console.error('Error de audio:', e);
        setIsLoading(false);
        setIsPlaying(false);
        alert('Error al cargar el audio. Intenta de nuevo.');
      });

      await audio.play();
      
    } catch (error) {
      console.error('Error reproduciendo audio:', error);
      setIsLoading(false);
      setIsPlaying(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current && selectedItem?.audioUrl) {
      playAudio(selectedItem.audioUrl);
      return;
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsPlaying(false);
    setAudioProgress(0);
    setIsLoading(false);
  };

  const openDetail = (item: any) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const renderStories = () => (
    <>
      <Text style={styles.sectionIntro}>
        Los cuentos y relatos pueden ser una fuente poderosa de inspiración y reflexión.
      </Text>
      {MOTIVATIONAL_STORIES.map((story) => (
        <TouchableOpacity key={story.id} onPress={() => openDetail(story)}>
          <Card style={styles.itemCard} variant="elevated">
            <View style={styles.itemHeader}>
              <Ionicons name="book-outline" size={24} color={COLORS.accent} />
              <Text style={styles.itemTitle}>{story.title}</Text>
            </View>
            <Text style={styles.itemPreview} numberOfLines={2}>{story.content}</Text>
            <View style={styles.readMore}>
              <Text style={styles.readMoreText}>Leer cuento</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </>
  );

  const renderMeditations = () => (
    <>
      <Text style={styles.sectionIntro}>
        Meditaciones guiadas para calmar la mente y conectar contigo mismo/a. Úsalas cuando necesites un momento de paz.
      </Text>
      {MEDITATIONS.map((meditation) => (
        <TouchableOpacity key={meditation.id} onPress={() => openDetail(meditation)}>
          <Card style={styles.itemCard} variant="elevated">
            <View style={styles.itemHeader}>
              <View style={styles.meditationIcon}>
                <Ionicons name="leaf-outline" size={20} color={COLORS.success} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{meditation.title}</Text>
                <Text style={styles.itemDuration}>{meditation.duration}</Text>
              </View>
            </View>
            <Text style={styles.itemDescription}>{meditation.description}</Text>
          </Card>
        </TouchableOpacity>
      ))}
    </>
  );

  const renderRelaxation = () => (
    <>
      <Text style={styles.sectionIntro}>
        Técnicas de relajación para reducir la ansiedad y el estrés. Practica regularmente para mejores resultados.
      </Text>
      {RELAXATION_TECHNIQUES.map((technique) => (
        <TouchableOpacity key={technique.id} onPress={() => openDetail(technique)}>
          <Card style={styles.itemCard} variant="elevated">
            <View style={styles.itemHeader}>
              <View style={styles.relaxIcon}>
                <Ionicons name="body-outline" size={20} color={COLORS.secondary} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{technique.title}</Text>
                <Text style={styles.itemDuration}>{technique.duration}</Text>
              </View>
            </View>
            <Text style={styles.itemDescription}>{technique.description}</Text>
          </Card>
        </TouchableOpacity>
      ))}
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Caja de Herramientas</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'stories' && styles.tabActive]}
            onPress={() => setActiveTab('stories')}
          >
            <Ionicons name="book-outline" size={18} color={activeTab === 'stories' ? COLORS.primary : COLORS.textMuted} />
            <Text style={[styles.tabText, activeTab === 'stories' && styles.tabTextActive]}>Cuentos</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'meditations' && styles.tabActive]}
            onPress={() => setActiveTab('meditations')}
          >
            <Ionicons name="leaf-outline" size={18} color={activeTab === 'meditations' ? COLORS.primary : COLORS.textMuted} />
            <Text style={[styles.tabText, activeTab === 'meditations' && styles.tabTextActive]}>Meditaciones</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'relaxation' && styles.tabActive]}
            onPress={() => setActiveTab('relaxation')}
          >
            <Ionicons name="body-outline" size={18} color={activeTab === 'relaxation' ? COLORS.primary : COLORS.textMuted} />
            <Text style={[styles.tabText, activeTab === 'relaxation' && styles.tabTextActive]}>Relajación</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'stories' && renderStories()}
        {activeTab === 'meditations' && renderMeditations()}
        {activeTab === 'relaxation' && renderRelaxation()}
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              onPress={() => setModalVisible(false)}
              testID="modal-close-button"
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            {selectedItem && (
              <>
                <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                {selectedItem.duration && (
                  <View style={styles.durationBadge}>
                    <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.durationText}>{selectedItem.duration}</Text>
                  </View>
                )}
                
                {/* Audio Player for meditations and relaxation techniques */}
                {selectedItem.audioUrl && (
                  <Card style={styles.audioPlayer}>
                    <View style={styles.audioHeader}>
                      <Ionicons name="musical-notes" size={20} color={COLORS.success} />
                      <Text style={styles.audioTitle}>
                        {activeTab === 'meditations' ? 'Meditación guiada' : 'Música de fondo'}
                      </Text>
                    </View>
                    
                    {/* Web Audio Player Component */}
                    <WebAudioPlayer audioUrl={selectedItem.audioUrl} />
                    
                    <Text style={styles.audioHint}>
                      {activeTab === 'meditations' 
                        ? 'Escucha la voz que te guía en la meditación'
                        : 'Pon esta música de fondo mientras realizas el ejercicio'}
                    </Text>
                  </Card>
                )}
                
                {selectedItem.content && (
                  <>
                    <Text style={styles.modalText}>{selectedItem.content}</Text>
                    {selectedItem.reflection && (
                      <Card style={styles.reflectionCard}>
                        <Text style={styles.reflectionLabel}>Reflexión:</Text>
                        <Text style={styles.reflectionText}>{selectedItem.reflection}</Text>
                      </Card>
                    )}
                  </>
                )}
                {selectedItem.instructions && (
                  <>
                    {selectedItem.description && (
                      <Text style={styles.modalDescription}>{selectedItem.description}</Text>
                    )}
                    <Text style={styles.instructionsLabel}>Instrucciones:</Text>
                    <Text style={styles.modalInstructions}>{selectedItem.instructions}</Text>
                  </>
                )}
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  tabActive: {
    backgroundColor: COLORS.primary + '15',
  },
  tabText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  sectionIntro: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  itemCard: {
    marginBottom: SPACING.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  meditationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.success + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  relaxIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemDuration: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  itemPreview: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  itemDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  readMoreText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.lg,
  },
  modalContent: {
    padding: SPACING.lg,
    paddingTop: 0,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: SPACING.lg,
  },
  durationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  modalText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 26,
    marginBottom: SPACING.lg,
  },
  modalDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  instructionsLabel: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  modalInstructions: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 26,
  },
  reflectionCard: {
    backgroundColor: COLORS.primary + '10',
    marginTop: SPACING.md,
  },
  reflectionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  reflectionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
    fontStyle: 'italic',
  },
  // Audio player styles
  audioPlayer: {
    backgroundColor: COLORS.success + '10',
    marginBottom: SPACING.lg,
    padding: SPACING.md,
  },
  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  audioTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.success,
  },
  progressContainer: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 2,
  },
  audioControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.error + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioHint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});
