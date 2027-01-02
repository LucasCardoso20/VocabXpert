// src/theme/colors.ts

export const colors = {
  // Azul da marca: ações principais e cartão da sessão do dia.
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#E8EFFF',
  primaryMid: '#CFDFFF',

  // Amarelo de apoio: o Vox, o item ativo do menu e o botão sobre o azul.
  sun: '#FFC93C',
  sunLight: '#FFF1C9',
  sunText: '#7A4E00',

  // Tons dos cartões. Só decoram: nunca são a única pista de um estado.
  mint: '#D9F5E7',
  mintText: '#11623F',
  coral: '#FFE2D6',
  coralText: '#9A3412',
  lilac: '#E9E3FF',
  lilacText: '#4C3A9E',

  // Neutros
  ink: '#101C3D', // menu e avisos escuros
  background: '#EFF4FF',
  surface: '#FFFFFF',
  surface2: '#F6F9FF',
  text: '#14213D',
  muted: '#56658A',
  light: '#8794B3',
  border: '#DAE4F7',

  // Retorno de certo, errado e atenção
  success: '#16A34A',
  successText: '#166534',
  successBg: '#E7F9EF',
  successBorder: '#8FE0B1',
  danger: '#DC2626',
  dangerText: '#B91C1C',
  dangerBg: '#FEECEC',
  dangerBorder: '#FBB4B4',
  warning: '#F59E0B',

  overlay: 'rgba(16,28,61,0.5)',
};

/** Cores que se alternam em listas, para cada cartão ter a sua. */
export const tints = [
  { background: colors.primaryMid, text: colors.primaryDark },
  { background: colors.sunLight, text: colors.sunText },
  { background: colors.mint, text: colors.mintText },
  { background: colors.coral, text: colors.coralText },
  { background: colors.lilac, text: colors.lilacText },
] as const;

export function getTint(index: number) {
  return tints[index % tints.length];
}
