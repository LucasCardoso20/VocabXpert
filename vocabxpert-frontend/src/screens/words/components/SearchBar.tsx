import React from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { radio } from '../../../theme/radio';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

export default function SearchBar({ value, onChangeText }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.wrap}>
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          style={styles.input}
          placeholder={t('home.searchBar.placeholder')}
          placeholderTextColor={colors.light}
          value={value}
          onChangeText={onChangeText}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel={t('home.searchBar.placeholder')}
        />
        {!!value && (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('home.searchBar.clear')}
          >
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.s5,
    paddingBottom: spacing.s4,
  },
  searchBar: {
    height: 54,
    borderRadius: radio.full,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontFamily: 'DM Sans',
  },
});
