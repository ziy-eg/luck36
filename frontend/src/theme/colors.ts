export const colors = {
  // Primary brand colors
  primary: {
    navy: '#1a1a2e', // Midnight-navy background
    dark: '#16213e',  // Darker navy for accents
    light: '#0f3460'  // Lighter navy for elements
  },

  // Accent colors
  accent: {
    gold: '#d4af37',      // Brushed gold
    darkGold: '#b8941f',  // Darker gold for hover
    emerald: '#2ecc71',   // Emerald green
    lightEmerald: '#27ae60' // Darker emerald for hover
  },

  // Neutral colors
  neutral: {
    white: '#ffffff',
    offWhite: '#f8f9fa',
    lightGray: '#e9ecef',
    gray: '#6c757d',
    darkGray: '#495057',
    charcoal: '#212529'
  },

  // Status colors
  status: {
    success: '#2ecc71',
    error: '#e74c3c',
    warning: '#f39c12',
    info: '#3498db'
  },

  // Semantic colors
  text: {
    primary: '#ffffff',
    secondary: '#b0b0b0',
    tertiary: '#808080',
    inverse: '#1a1a2e',
    muted: '#6c757d'
  },

  background: {
    primary: '#1a1a2e',
    secondary: '#16213e',
    tertiary: '#0f3460',
    surface: '#1f1f35'
  },

  // Interactive states
  interactive: {
    enabled: '#d4af37',
    hover: '#b8941f',
    pressed: '#a67c1f',
    disabled: '#6c757d',
    focus: '#2ecc71'
  },

  // Game-specific colors
  game: {
    win: '#2ecc71',
    loss: '#e74c3c',
    draw: '#3498db',
    selected: '#d4af37',
    unselected: '#495057',
    highlight: '#2ecc71'
  }
};

export const getColor = (colorPath: string): string => {
  const keys = colorPath.split('.');
  let value: any = colors;

  for (const key of keys) {
    value = value[key];
    if (!value) return '#ffffff'; // Fallback
  }

  return value;
};
