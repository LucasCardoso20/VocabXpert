import i18n from './i18n';

/** Nome que o servidor grava na lista padrão de cada idioma de estudo. */
const DEFAULT_LIST_NAME = 'Lista Geral';

/** Traduz o nome da lista padrão, a menos que a pessoa a tenha renomeado. */
export function getListName(list: { name: string; isDefault: boolean }): string {
  return list.isDefault && list.name === DEFAULT_LIST_NAME
    ? i18n.t('common.defaultListName')
    : list.name;
}
