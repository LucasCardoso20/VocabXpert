// src/theme/typography.ts

import { useFonts } from 'expo-font';

/** Bricolage Grotesque dá voz aos títulos e às palavras em destaque; o texto corrido é DM Sans. */
export const fonts = {
  display: 'Bricolage ExtraBold',
  title: 'Bricolage Bold',
} as const;

export const useAppFonts = () => {
  const [fontsLoaded, fontsError] = useFonts({
    'DM Sans': require('../../assets/fonts/DMSans-Regular.ttf'),
    'DM Sans Medium': require('../../assets/fonts/DMSans-Medium.ttf'),
    'DM Sans SemiBold': require('../../assets/fonts/DMSans-SemiBold.ttf'),
    'DM Sans Bold': require('../../assets/fonts/DMSans-Bold.ttf'),
    [fonts.title]: require('../../assets/fonts/BricolageGrotesque-Bold.ttf'),
    [fonts.display]: require('../../assets/fonts/BricolageGrotesque-ExtraBold.ttf'),
  });
  // Se uma fonte falhar, o app abre com a fonte do sistema em vez de travar.
  return fontsLoaded || fontsError !== null;
};