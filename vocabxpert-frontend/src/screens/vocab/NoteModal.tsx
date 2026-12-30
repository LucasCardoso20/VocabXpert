import React, { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import ModalActions from '../../components/common/ModalActions';
import ModalCard from '../../components/common/ModalCard';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';

// Mesmo limite do backend (NoteBodySchema).
const MAX_LENGTH = 500;

interface Props {
  visible: boolean;
  title: string;
  initialText: string;
  onClose: () => void;
  /** Se falhar, o modal continua aberto com o texto digitado. */
  onSave: (text: string) => Promise<void>;
}

/** Use uma `key` nova a cada abertura, para o editor começar sempre com initialText. */
export default function NoteModal({ visible, title, initialText, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const [text, setText] = useState(initialText);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const changed = text.trim() !== initialText.trim();

  const handleSave = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave(text.trim());
    } catch {
      // O cliente da API já registra o erro no console.
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  // Um toque fora do cartão não descarta o que foi digitado: só "Cancelar" descarta.
  const handleDismiss = () => {
    if (!saving && !changed) onClose();
  };

  return (
    <ModalCard visible={visible} title={title} onClose={handleDismiss} alignTop>
      <TextInput
        style={styles.input}
        placeholder={t('vocabNotes.placeholder')}
        placeholderTextColor={colors.light}
        value={text}
        onChangeText={setText}
        maxLength={MAX_LENGTH}
        editable={!saving}
        multiline
        autoFocus
      />
      <Text style={styles.counter}>
        {text.length}/{MAX_LENGTH}
      </Text>
      <ModalActions
        confirmLabel={t('common.save')}
        onConfirm={handleSave}
        onCancel={onClose}
        loading={saving}
        disabled={!text.trim() || !changed}
        error={failed ? t('vocabNotes.saveFailed') : null}
      />
    </ModalCard>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 112,
    maxHeight: 160,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'DM Sans',
    textAlignVertical: 'top',
  },
  counter: {
    marginTop: spacing.s1,
    alignSelf: 'flex-end',
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 12,
  },
});
