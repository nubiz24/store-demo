// Design tokens dùng chung cho toàn app
export const colors = {
  bg: '#F4F5FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF0FA',
  border: '#E2E5F1',
  text: '#111827',
  textMuted: '#6B7280',
  textFaint: '#9CA3AF',
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  primarySoft: '#EEF2FF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  star: '#F59E0B',
  white: '#FFFFFF',
  overlay: 'rgba(17, 24, 39, 0.45)',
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
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};
