// src/data/onboardingData.ts

export const languages = [
  { id: 'pt', nameKey: 'languagesScreen.languageNames.pt', flag: '🇧🇷' },
  { id: 'en', nameKey: 'languagesScreen.languageNames.en', flag: '🇺🇸' },
  { id: 'es', nameKey: 'languagesScreen.languageNames.es', flag: '🇪🇸' },
  { id: 'it', nameKey: 'languagesScreen.languageNames.it', flag: '🇮🇹' },
  { id: 'fr', nameKey: 'languagesScreen.languageNames.fr', flag: '🇫🇷' },
  { id: 'de', nameKey: 'languagesScreen.languageNames.de', flag: '🇩🇪' },
  { id: 'ja', nameKey: 'languagesScreen.languageNames.ja', flag: '🇯🇵' },
  { id: 'ko', nameKey: 'languagesScreen.languageNames.ko', flag: '🇰🇷' },
  { id: 'zh', nameKey: 'languagesScreen.languageNames.zh', flag: '🇨🇳' },
];

export const levels = [
  {
    id: 'BEGINNER',
    label: 'levels.beginner.label',
    description: 'levels.beginner.description',
  },
  {
    id: 'INTERMEDIATE',
    label: 'levels.intermediate.label',
    description: 'levels.intermediate.description',
  },
  {
    id: 'ADVANCED',
    label: 'levels.advanced.label',
    description: 'levels.advanced.description',
  },
];

import { APP_INTERESTS } from './appData';

export const interests = APP_INTERESTS;