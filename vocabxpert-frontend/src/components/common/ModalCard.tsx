import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

interface Props {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Prende o cartão no alto, para o teclado não cobrir os botões de um cartão alto. */
  alignTop?: boolean;
  children: React.ReactNode;
}

/** Cartão centralizado sobre fundo escurecido. Tocar fora chama onClose. */
export default function ModalCard({ visible, title, onClose, alignTop = false, children }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, alignTop && styles.containerTop]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} accessible={false} />
        <Pressable style={styles.card} accessible={false}>
          <Text style={styles.title}>{title}</Text>
          {children}
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s5,
  },
  containerTop: { justifyContent: 'flex-start', paddingTop: 72 },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    backgroundColor: colors.surface,
    padding: spacing.s4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
    marginBottom: spacing.s3,
  },
});
