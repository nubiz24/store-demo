// Design tokens dùng chung cho toàn app
export const colors = {
  bg: '#F5F5F1',
  surface: '#FFFFFF',
  surfaceAlt: '#EEEFEB',
  border: '#DFE2DA',
  text: '#171C18',
  textMuted: '#525A50',
  textFaint: '#677064',
  primary: '#2F4F37',
  primaryDark: '#213B28',
  primarySoft: '#E8EEE4',
  primaryTint: '#C9D9BF',
  accent: '#D7F75B',
  dark: '#17201A',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  star: '#F59E0B',
  white: '#FFFFFF',
  overlay: 'rgba(17, 25, 19, 0.55)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 26, fontWeight: '800', color: colors.text },
  h2: { fontSize: 20, fontWeight: '700', color: colors.text },
  h3: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 14, fontWeight: '400', color: colors.text },
  bodyBold: { fontSize: 14, fontWeight: '600', color: colors.text },
  small: { fontSize: 12, fontWeight: '500', color: colors.textMuted },
  tiny: { fontSize: 11, fontWeight: '600', color: colors.textFaint },
};

export const shadow = {
  card: {
    shadowColor: colors.dark,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};
