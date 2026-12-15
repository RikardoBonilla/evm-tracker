/** Every color in the app. Status colors carry the meaning: green good, red bad, grey unknown. */
export const colors = {
  background: '#F4F6F8',
  surface: '#FFFFFF',
  border: '#DDE2E7',
  text: '#1B2430',
  textMuted: '#5D6B7A',
  textOnColor: '#FFFFFF',
  primary: '#1F5FAD',
  danger: '#C62828',
  overlay: 'rgba(15, 23, 32, 0.45)',

  good: '#2E7D32',
  goodSoft: '#E6F4E7',
  bad: '#C62828',
  badSoft: '#FDECEC',
  neutral: '#1F5FAD',
  neutralSoft: '#E7F0FB',
  unavailable: '#6B7680',
  unavailableSoft: '#EEF0F2',

  plannedValue: '#8FA3B8',
  earnedValue: '#1F5FAD',
  actualCost: '#E08A1E',
} as const;
