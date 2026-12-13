/**
 * Design System — Funtastic
 * Estilo: Minimalista, limpo e elegante, com fundo branco puro (#FFFFFF),
 * bastante respiro visual e tons pastéis inspirados no logo da Funtastic.
 */

export const colors = {
  // Base pura (sem off-white)
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSubtle: '#FAFAFC',

  // Tipografia
  textPrimary: '#1A1A22',
  textSecondary: '#646473',
  textMuted: '#9B9BA9',

  // Bordas ultrafinas
  border: '#EFEFF4',
  borderStrong: '#E2E2EC',

  // Paleta Pastel Funtastic (substituir pelos HEX oficiais do logo quando enviados)
  pastel: {
    pinkBg: '#FCE8F1',
    pinkText: '#B84B7A',

    mintBg: '#E6F7F0',
    mintText: '#287D5E',

    lavenderBg: '#EFEAFE',
    lavenderText: '#624BB8',

    butterBg: '#FEF6DC',
    butterText: '#9C720E',

    skyBg: '#E6F3FC',
    skyText: '#2A72A8',

    peachBg: '#FDECE4',
    peachText: '#B35D33',
  },

  // Status semânticos suaves
  status: {
    successBg: '#E6F7F0',
    successText: '#287D5E',
    warningBg: '#FEF6DC',
    warningText: '#9C720E',
    dangerBg: '#FCE8EC',
    dangerText: '#B83B54',
    infoBg: '#E6F3FC',
    infoText: '#2A72A8',
    neutralBg: '#F4F4F8',
    neutralText: '#5C5C6B',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const typography = {
  hero: {
    fontSize: 26,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  title: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  section: {
    fontSize: 15,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
    color: colors.textMuted,
  },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1A1A22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
} as const;
