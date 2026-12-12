export const colors = {
  bg: '#060716',
  bgElevated: '#0A0C24',
  panel: 'rgba(8, 24, 58, 0.88)',
  border: '#2FD0FF',
  borderDim: '#17407A',
  glow: '#22B8FF',
  text: '#E6F0FF',
  textDim: '#7F93B8',
  accent: '#5CE1FF',
  danger: '#FF3B5C',
  success: '#2EE6A6',
  violet: '#8B5CFF',
  gold: '#FFC857',
  rank: { E: '#8A94A6', D: '#4DA3FF', C: '#2EE6A6', B: '#B26BFF', A: '#FF8A3C', S: '#FF3B5C' },
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

/** Loaded in app/_layout via @expo-google-fonts (SIL Open Font License, free for apps). */
export const fonts = {
  display: 'Orbitron_700Bold',
  displayRegular: 'Orbitron_500Medium',
  body: 'Rajdhani_600SemiBold',
} as const;
