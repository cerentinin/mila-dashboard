// Visual tokens per status, taken from the Figma design.
// Every status has its own icon shape so it never depends on color alone (WCAG 1.4.1).
export const TIERS = {
  critical: {
    label: 'Critical', icon: 'critical',
    ink: '#d2412b', strong: '#b3261e', card: '#fff0ec', divider: '#f9e1db', btnBorder: '#f5a59c', tape: '#fce3dde6', fold: '#f6cfc5',
    pillBg: '#fff0ed', pillBorder: '#f9cfc7',
  },
  warning: {
    label: 'Warning', icon: 'warning',
    ink: '#b95000', strong: '#b95000', card: '#fff6e2', divider: '#f6ead0', btnBorder: '#f2c27a', tape: '#faeccbe6', fold: '#f2dcae',
    pillBg: '#fff1e6', pillBorder: '#fbd3b5',
  },
  trending: {
    label: 'Trending down', icon: 'trending',
    ink: '#2f6fd8', strong: '#1f4f8f', card: '#eef5ff', divider: '#dce6f7', btnBorder: '#9ec2f2', tape: '#dde8fbe6', fold: '#c8daf6',
    pillBg: '#eff5ff', pillBorder: '#caddf8',
  },
  ok: {
    label: 'On track', icon: 'ok',
    ink: '#23753f', strong: '#1f7a3a', card: '#edfaf0', divider: '#d6f0de', btnBorder: '#bfe8cb', tape: '#d6f0dee6', fold: '#cdebd7',
    pillBg: '#edfaf0', pillBorder: '#bfe8cb',
  },
};

export const TIER_ORDER = ['critical', 'warning', 'trending', 'ok'];

export const TA_STYLE = {
  G1: { bg: '#f5f1ff', border: '#e3dafb', ink: '#6b52c2' },
  G2: { bg: '#fdf1f7', border: '#f4d6e6', ink: '#a3457a' },
};

export const initials = (name) => {
  const parts = name.split(' ');
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
