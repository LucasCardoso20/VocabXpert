import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import NoteModal from './NoteModal';
import { createNote, deleteNote, updateNote, type VocabNote } from './services/vocabDetailService';

interface Props {
  vocabId: string;
  notes: VocabNote[];
  onChange: (update: (notes: VocabNote[]) => VocabNote[]) => void;
}

export default function VocabNotesPanel({ vocabId, notes, onChange }: Props) {
  const { t } = useTranslation();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  // null: o editor cria uma nota nova.
  const [editing, setEditing] = useState<VocabNote | null>(null);
  const [deleting, setDeleting] = useState<VocabNote | null>(null);

  const openEditor = (note: VocabNote | null) => {
    setEditing(note);
    setEditorKey((key) => key + 1);
    setEditorOpen(true);
  };

  const handleSave = async (text: string) => {
    if (editing) {
      const saved = await updateNote(vocabId, editing.id, text);
      onChange((prev) => prev.map((note) => (note.id === saved.id ? saved : note)));
    } else {
      const saved = await createNote(vocabId, text);
      onChange((prev) => [saved, ...prev]);
    }
    setEditorOpen(false);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteNote(vocabId, deleting.id);
    onChange((prev) => prev.filter((note) => note.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <View style={styles.panel}>
      <Pressable style={styles.addBtn} onPress={() => openEditor(null)} accessibilityRole="button">
        <Ionicons name="add" size={18} color={colors.primary} />
        <Text style={styles.addText}>{t('vocabNotes.add')}</Text>
      </Pressable>

      {notes.length === 0 ? (
        <Text style={styles.emptyText}>{t('vocab.detail.noNotes')}</Text>
      ) : (
        notes.map((note) => (
          <View key={note.id} style={styles.card}>
            <Text style={styles.noteText}>{note.text}</Text>
            <View style={styles.actions}>
              <Pressable
                style={styles.iconBtn}
                onPress={() => openEditor(note)}
                accessibilityRole="button"
                accessibilityLabel={t('vocabNotes.edit')}
              >
                <Ionicons name="create-outline" size={20} color={colors.muted} />
              </Pressable>
              <Pressable
                style={styles.iconBtn}
                onPress={() => setDeleting(note)}
                accessibilityRole="button"
                accessibilityLabel={t('vocabNotes.delete')}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </Pressable>
            </View>
          </View>
        ))
      )}

      <NoteModal
        key={editorKey}
        visible={editorOpen}
        title={editing ? t('vocabNotes.edit') : t('vocabNotes.add')}
        initialText={editing?.text ?? ''}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDeleteModal
        visible={deleting !== null}
        title={t('vocabNotes.deleteTitle')}
        message={t('vocabNotes.deleteMessage')}
        errorMessage={t('vocabNotes.deleteFailed')}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: spacing.s3 },
  addBtn: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    borderRadius: radio.full,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  addText: { color: colors.primary, fontFamily: 'DM Sans SemiBold', fontSize: 14 },
  emptyText: { color: colors.muted, fontFamily: 'DM Sans', fontSize: 13 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s2,
    paddingVertical: spacing.s2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteText: {
    flex: 1,
    paddingVertical: spacing.s2,
    color: colors.text,
    fontFamily: 'DM Sans',
    fontSize: 13.5,
    lineHeight: 19,
  },
  actions: { flexDirection: 'row' },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
