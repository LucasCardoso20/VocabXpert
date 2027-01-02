import React from 'react';
import { Tabs } from 'expo-router';

import CustomTabBar from '@/src/components/layout/CustomTabBar';

/**
 * Uma aba por objetivo: o que fazer hoje, as palavras e a leitura.
 * Revisões, treino e progresso abrem a partir delas. Fala e escrita, quando
 * existirem, entram na sessão do dia ou ganham a própria aba aqui.
 */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="words" />
      <Tabs.Screen name="read" />
    </Tabs>
  );
}
