export const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',
  secondary: '#0F172A',
  accent: '#F59E0B',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'Technician Assigned',
  'On the Way',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const STATUS_COLORS = {
  Pending: { bg: '#FEF3C7', text: '#B45309' },
  Confirmed: { bg: '#DBEAFE', text: '#1D4ED8' },
  'Technician Assigned': { bg: '#E0E7FF', text: '#4338CA' },
  'On the Way': { bg: '#FCE7F3', text: '#BE185D' },
  'In Progress': { bg: '#FFEDD5', text: '#C2410C' },
  Completed: { bg: '#D1FAE5', text: '#047857' },
  Cancelled: { bg: '#FEE2E2', text: '#B91C1C' },
};
