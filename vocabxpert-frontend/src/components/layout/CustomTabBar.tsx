import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { getShadow } from '../../theme/shadows';
import { spacing } from '../../theme/spacing';

/** Espaço que o fim da rolagem das abas precisa deixar livre para o menu. */
export const TAB_BAR_SPACE = 124;

type TabConfig = {
  labelKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
};

const routeConfig: Record<string, TabConfig> = {
  index: { labelKey: 'tabs.today', icon: 'sunny-outline', activeIcon: 'sunny' },
  words: { labelKey: 'tabs.words', icon: 'albums-outline', activeIcon: 'albums' },
  read: { labelKey: 'tabs.read', icon: 'book-outline', activeIcon: 'book' },
};

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom + 12 }]}>
      <View style={[styles.bar, getShadow('sh3')]} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const config = routeConfig[route.name];

          // Uma rota registrada por acidente no navigator não aparece no menu.
          if (!config) return null;

          const isFocused = state.index === index;
          const color = isFocused ? colors.ink : '#C5D0EC';

          const handlePress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              style={[styles.tab, isFocused && styles.tabActive]}
              onPress={handlePress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={t(config.labelKey)}
            >
              <Ionicons
                name={isFocused ? config.activeIcon : config.icon}
                size={21}
                color={color}
              />
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {t(config.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.s5,
    pointerEvents: 'box-none',
  },
  bar: {
    width: '100%',
    maxWidth: 440,
    flexDirection: 'row',
    gap: spacing.s1,
    padding: spacing.s2,
    borderRadius: radio.full,
    backgroundColor: colors.ink,
  },
  // A largura acompanha o texto: em alguns idiomas um nome é bem maior que os outros.
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.s2,
    borderRadius: radio.full,
  },
  tabActive: { backgroundColor: colors.sun },
  label: { flexShrink: 1, fontFamily: 'DM Sans Bold', fontSize: 14 },
});
