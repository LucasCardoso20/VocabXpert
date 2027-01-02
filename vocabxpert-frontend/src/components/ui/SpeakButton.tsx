import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';

interface Props {
  word: string;
  /** Idioma da voz. Sem ele, o botão não aparece. */
  language?: string;
  size?: number;
  background?: string;
}

/** Lê a palavra em voz alta. */
export default function SpeakButton({
  word,
  language,
  size = 48,
  background = colors.primaryLight,
}: Props) {
  const { t } = useTranslation();
  const [speaking, setSpeaking] = useState(false);

  const speakingRef = useRef(false);
  speakingRef.current = speaking;

  // Sair da tela no meio da fala interrompe o áudio.
  useEffect(
    () => () => {
      if (speakingRef.current) void Speech.stop();
    },
    []
  );

  if (!language) return null;

  const speak = () => {
    const done = () => setSpeaking(false);

    void Speech.stop();
    setSpeaking(true);
    Speech.speak(word, { language, rate: 0.95, onDone: done, onStopped: done, onError: done });
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, backgroundColor: background },
        (pressed || speaking) && styles.active,
      ]}
      onPress={(event) => {
        event.stopPropagation();
        speak();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${t('vocab.detail.listenPronunciation')}: ${word}`}
    >
      {({ pressed }) => (
        <Ionicons
          name="volume-high"
          size={size * 0.46}
          color={pressed || speaking ? '#FFFFFF' : colors.primary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderRadius: radio.full },
  active: { backgroundColor: colors.primary },
});
