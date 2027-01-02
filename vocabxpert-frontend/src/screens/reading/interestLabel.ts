import type { TFunction } from 'i18next';

import { APP_INTERESTS } from '../../data/appData';

/** Nome e ícone de um interesse do app ou de um que a pessoa escreveu. */
export function getInterestLabel(interest: string, t: TFunction) {
  const known = APP_INTERESTS.find(({ id }) => id === interest);

  return known
    ? { name: t(known.label), icon: known.icon }
    : { name: interest.charAt(0).toUpperCase() + interest.slice(1), icon: '✨' };
}
