import { getDateLocale } from './i18n';

/** "2027-01-04" vira "Seg". */
export function getWeekday(date: string) {
  return new Date(`${date}T12:00:00`)
    .toLocaleDateString(getDateLocale(), { weekday: 'short' })
    .replace('.', '')
    .slice(0, 3)
    .replace(/^./, (letter) => letter.toUpperCase());
}
