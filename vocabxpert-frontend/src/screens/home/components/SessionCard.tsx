import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import Scenery from '../../../components/brand/Scenery';
import Vox, { type VoxMood } from '../../../components/brand/Vox';
import Button from '../../../components/ui/Button';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import type { Today } from '../services/todayService';

interface Props {
  today: Today;
  starting: boolean;
  onStart: () => void;
  onAddWord: () => void;
  onPractice: () => void;
}

/** O que fazer agora, com um botão só. */
export default function SessionCard({ today, starting, onStart, onAddWord, onPractice }: Props) {
  const { t } = useTranslation();
  const { session, hasWords, studiedToday } = today;

  let mood: VoxMood = 'wave';
  let title: string;
  let text: string;
  let action: { label: string; onPress: () => void };

  if (session) {
    mood = studiedToday ? 'celebrate' : 'wave';
    title = t(studiedToday ? 'home.session.againTitle' : 'home.session.title');
    text = `${t('home.session.words', { count: session.words })} · ${t('home.session.minutes', {
      count: session.minutes,
    })}`;
    action = {
      label: t(studiedToday ? 'home.session.again' : 'home.session.start'),
      onPress: onStart,
    };
  } else if (hasWords) {
    mood = 'rest';
    title = t('home.session.doneTitle');
    text = t('home.session.doneText');
    action = { label: t('home.session.practice'), onPress: onPractice };
  } else {
    title = t('home.session.emptyTitle');
    text = t('home.session.emptyText');
    action = { label: t('home.session.addFirst'), onPress: onAddWord };
  }

  return (
    <View style={styles.card}>
      <View style={styles.scene}>
        <Scenery tone="blue" />
        <View style={styles.vox}>
          <Vox mood={mood} size={156} animated />
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{text}</Text>
        <Button
          variant="sun"
          label={action.label}
          onPress={action.onPress}
          loading={starting}
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radio.xl, backgroundColor: colors.primary, overflow: 'hidden' },
  scene: { height: 196, alignItems: 'center', justifyContent: 'flex-end' },
  vox: { marginBottom: -4 },
  // A cor continua o morro da frente da paisagem.
  body: { padding: spacing.s5, paddingTop: spacing.s3, backgroundColor: '#173FAE' },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: '#FFFFFF' },
  text: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans Medium',
    fontSize: 15,
    lineHeight: 21,
    color: '#DCE7FF',
  },
  button: { marginTop: spacing.s4 },
});
