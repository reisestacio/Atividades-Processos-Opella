// Preset member colors (HSL values matching design system)
export const MEMBER_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#f59e0b', // amber
  '#ef4444', // red
  '#6366f1', // indigo
  '#14b8a6', // teal
];

export function getNextColor(usedColors: string[]): string {
  const available = MEMBER_COLORS.filter((c) => !usedColors.includes(c));
  return available.length > 0 ? available[0] : MEMBER_COLORS[usedColors.length % MEMBER_COLORS.length];
}

export interface MemberWithColor {
  name: string;
  color: string;
}
