import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import ModalActions from './ModalActions';
import ModalCard from './ModalCard';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  errorMessage: string;
  onClose: () => void;
  /** Executa a exclusão. Se falhar, o modal continua aberto e mostra errorMessage. */
  onConfirm: () => Promise<void>;
}

export default function ConfirmDeleteModal({
  visible,
  title,
  message,
  errorMessage,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (visible) setFailed(false);
  }, [visible]);

  const handleConfirm = async () => {
    setDeleting(true);
    setFailed(false);
    try {
      await onConfirm();
    } catch {
      // O cliente da API já registra o erro no console.
      setFailed(true);
    } finally {
      setDeleting(false);
    }
  };

  const handleClose = () => {
    if (!deleting) onClose();
  };

  return (
    <ModalCard visible={visible} title={title} onClose={handleClose}>
      <Text style={styles.message}>{message}</Text>
      <ModalActions
        confirmLabel={t('common.delete')}
        onConfirm={handleConfirm}
        onCancel={handleClose}
        loading={deleting}
        error={failed ? errorMessage : null}
        destructive
      />
    </ModalCard>
  );
}

const styles = StyleSheet.create({
  message: {
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 14,
    lineHeight: 20,
  },
});
