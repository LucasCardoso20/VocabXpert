import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Vox from '../../../components/brand/Vox';
import Button from '../../../components/ui/Button';
import { IconButton } from '../../../components/ui/ScreenHeader';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import type { GoalPlan } from '../services/goalService';
import type { GoalChatState } from '../useGoalChat';
import PlanCard from './PlanCard';

interface Props {
  chat: GoalChatState;
  confirmLabel: string;
  confirming?: boolean;
  onConfirm: (plan: GoalPlan) => void;
  /** Sem esta função, não dá para seguir sem conversar. */
  onSkip?: () => void;
}

export default function GoalChat({ chat, confirmLabel, confirming, onConfirm, onSkip }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const [text, setText] = useState('');

  const { messages, suggestions, plan, done, thinking } = chat;
  const hasAnswered = plan !== null;

  const send = (answer: string) => {
    if (thinking || !answer.trim()) return;
    setText('');
    void chat.send(answer);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          if (hasAnswered) scroll.current?.scrollToEnd({ animated: true });
        }}
      >
        <View style={styles.vox}>
          <Vox mood={done ? 'celebrate' : thinking ? 'think' : 'listen'} size={112} animated />
        </View>

        <View style={styles.messages} accessibilityLiveRegion="polite">
          {messages.map((message, index) => (
            <View
              key={index}
              style={[styles.bubble, message.from === 'user' ? styles.fromUser : styles.fromVox]}
            >
              <Text style={[styles.message, message.from === 'user' && styles.messageFromUser]}>
                {message.text}
              </Text>
            </View>
          ))}
          {thinking ? (
            <View
              style={[styles.bubble, styles.fromVox]}
              accessible
              accessibilityLabel={t('goalChat.thinking')}
            >
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : null}
        </View>

        {done && plan ? <PlanCard plan={plan} /> : null}

        {!done && !thinking ? (
          <View style={styles.suggestions}>
            {suggestions.map((suggestion) => (
              <Pressable
                key={suggestion}
                style={({ pressed }) => [styles.suggestion, pressed && styles.suggestionPressed]}
                onPress={() => send(suggestion)}
                accessibilityRole="button"
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>
        {done && plan ? (
          <>
            <Button label={confirmLabel} onPress={() => onConfirm(plan)} loading={confirming} />
            <Button
              variant="ghost"
              label={t('goalChat.restart')}
              onPress={chat.restart}
              disabled={confirming}
            />
          </>
        ) : (
          <>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={text}
                onChangeText={setText}
                placeholder={t('goalChat.placeholder')}
                placeholderTextColor={colors.light}
                maxLength={500}
                returnKeyType="send"
                submitBehavior="submit"
                onSubmitEditing={() => send(text)}
              />
              <IconButton
                icon="arrow-up"
                label={t('goalChat.send')}
                color="#FFFFFF"
                background={text.trim() && !thinking ? colors.primary : colors.light}
                onPress={() => send(text)}
              />
            </View>
            <Text style={styles.privacy}>{t('goalChat.privacy')}</Text>
            {hasAnswered ? (
              <Button variant="ghost" label={t('goalChat.finish')} onPress={chat.finish} />
            ) : onSkip ? (
              <Button variant="ghost" label={t('goalChat.skip')} onPress={onSkip} />
            ) : null}
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.s4, paddingHorizontal: spacing.s5, paddingVertical: spacing.s4 },
  vox: { alignItems: 'center' },

  messages: { gap: spacing.s2 },
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s3,
    borderRadius: radio.md,
  },
  fromVox: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    backgroundColor: colors.surface,
  },
  fromUser: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
    backgroundColor: colors.primary,
  },
  message: { fontFamily: 'DM Sans Medium', fontSize: 16, lineHeight: 23, color: colors.text },
  messageFromUser: { color: '#FFFFFF' },

  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  suggestion: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
    borderRadius: radio.full,
    backgroundColor: colors.primaryMid,
  },
  suggestionPressed: { opacity: 0.7 },
  suggestionText: { fontFamily: 'DM Sans SemiBold', fontSize: 15, color: colors.primaryDark },

  footer: { gap: spacing.s2, paddingHorizontal: spacing.s5, paddingTop: spacing.s3 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  input: {
    flex: 1,
    minWidth: 0,
    height: 52,
    paddingHorizontal: spacing.s4,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radio.full,
    backgroundColor: colors.surface,
    fontFamily: 'DM Sans',
    fontSize: 16,
    color: colors.text,
  },
  privacy: {
    fontFamily: 'DM Sans',
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
  },
});
