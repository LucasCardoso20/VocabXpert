import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import ModalActions from '../../components/common/ModalActions';
import ModalCard from '../../components/common/ModalCard';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';

interface Props {
  visible: boolean;
  currentName: string;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}

export default function RenameListModal({ visible, currentName, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(currentName);
      setFailed(false);
    }
  }, [visible, currentName]);

  const handleSave = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave(name.trim());
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) onClose();
  };

  return (
    <ModalCard visible={visible} title={t('manageList.rename')} onClose={handleClose}>
      <TextInput
        style={styles.input}
        placeholder={t('addVocab.modals.listNamePlaceholder')}
        placeholderTextColor={colors.light}
        value={name}
        onChangeText={setName}
        maxLength={60}
        autoFocus
      />
      <ModalActions
        confirmLabel={t('common.save')}
        onConfirm={handleSave}
        onCancel={handleClose}
        loading={saving}
        disabled={!name.trim()}
        error={failed ? t('manageList.renameFailed') : null}
      />
    </ModalCard>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 50,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    color: colors.text,
    fontSize: 14,
    fontFamily: 'DM Sans',
  },
});
