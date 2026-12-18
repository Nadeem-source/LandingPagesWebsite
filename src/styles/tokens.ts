import type { FontPairingId, PageTheme } from '../types/index.ts';

export const FONT_PAIRINGS: Record<
  FontPairingId,
  {
    id: FontPairingId;
    label: string;
    display: string;
    body: string;
    googleImport: string;
    displayClass: string;
    bodyClass: string;
  }
> = {
  'jakarta-dm': {
    id: 'jakarta-dm',
    label: 'Plus Jakarta + DM Sans',
    display: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    body: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleImport: 'family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800',
    displayClass: 'font-display',
    bodyClass: 'font-sans',
  },
  'editorial-serif': {
    id: 'editorial-serif',
    label: 'Fraunces Serif + DM Sans',
    display: '"Fraunces", Georgia, "Times New Roman", serif',
    body: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleImport: 'family=DM+Sans:wght@400;500;600&family=Fraunces:wght@600;700',
    displayClass: 'font-[Fraunces,Georgia,serif]',
    bodyClass: 'font-sans',
  },
  'compact-sans': {
    id: 'compact-sans',
    label: 'Tight Geometric Sans',
    display: '"Plus Jakarta Sans", "DM Sans", ui-sans-serif, sans-serif',
    body: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleImport: 'family=DM+Sans:wght@400;500;600&family=Plus+Jakarta+Sans:wght@700;800',
    displayClass: 'font-display tracking-tight',
    bodyClass: 'font-sans',
  },
  'modern-grotesk': {
    id: 'modern-grotesk',
    label: 'DM Sans Monochrome',
    display: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    body: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleImport: 'family=DM+Sans:wght@400;500;600;700',
    displayClass: 'font-sans tracking-tight',
    bodyClass: 'font-sans',
  },
};

export const THEME_PRESETS: Array<{
  name: string;
  swatch: [string, string, string];
  swatchClasses: [string, string, string];
  theme: PageTheme;
}> = [
  {
    name: 'Navy & Cobalt',
    swatch: ['#0B1220', '#2563EB', '#FFFFFF'],
    swatchClasses: ['bg-[#0B1220]', 'bg-[#2563EB]', 'bg-[#FFFFFF]'],
    theme: {
      primaryColor: '#0B1220',
      accentColor: '#2563EB',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F8FAFC',
      textColor: '#0F172A',
      mutedColor: '#475569',
      darkHero: false,
      fontPairing: 'jakarta-dm',
      borderRadius: 'medium',
    },
  },
  {
    name: 'Midnight Violet',
    swatch: ['#0B1220', '#5B21B6', '#10192B'],
    swatchClasses: ['bg-[#0B1220]', 'bg-[#5B21B6]', 'bg-[#10192B]'],
    theme: {
      primaryColor: '#0B1220',
      accentColor: '#5B21B6',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F8FAFC',
      textColor: '#0F172A',
      mutedColor: '#475569',
      darkHero: true,
      fontPairing: 'jakarta-dm',
      borderRadius: 'medium',
    },
  },
  {
    name: 'Slate & Emerald',
    swatch: ['#0F172A', '#047857', '#FFFFFF'],
    swatchClasses: ['bg-[#0F172A]', 'bg-[#047857]', 'bg-[#FFFFFF]'],
    theme: {
      primaryColor: '#0F172A',
      accentColor: '#047857',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F8FAFC',
      textColor: '#0F172A',
      mutedColor: '#475569',
      darkHero: false,
      fontPairing: 'jakarta-dm',
      borderRadius: 'sharp',
    },
  },
  {
    name: 'Editorial Charcoal',
    swatch: ['#111827', '#1D4ED8', '#FAFAFA'],
    swatchClasses: ['bg-[#111827]', 'bg-[#1D4ED8]', 'bg-[#FAFAFA]'],
    theme: {
      primaryColor: '#111827',
      accentColor: '#1D4ED8',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F4F4F5',
      textColor: '#111827',
      mutedColor: '#52525B',
      darkHero: false,
      fontPairing: 'editorial-serif',
      borderRadius: 'sharp',
    },
  },
  {
    name: 'Espresso & Amber',
    swatch: ['#1C1917', '#B45309', '#FAFAF9'],
    swatchClasses: ['bg-[#1C1917]', 'bg-[#B45309]', 'bg-[#FAFAF9]'],
    theme: {
      primaryColor: '#1C1917',
      accentColor: '#B45309',
      backgroundColor: '#FAFAF9',
      surfaceColor: '#F5F5F4',
      textColor: '#1C1917',
      mutedColor: '#57534E',
      darkHero: true,
      fontPairing: 'editorial-serif',
      borderRadius: 'sharp',
    },
  },
  {
    name: 'Obsidian & Steel',
    swatch: ['#090D16', '#0284C7', '#FFFFFF'],
    swatchClasses: ['bg-[#090D16]', 'bg-[#0284C7]', 'bg-[#FFFFFF]'],
    theme: {
      primaryColor: '#090D16',
      accentColor: '#0284C7',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F1F5F9',
      textColor: '#0F172A',
      mutedColor: '#475569',
      darkHero: true,
      fontPairing: 'compact-sans',
      borderRadius: 'soft',
    },
  },
];

export function radiusPx(radius: PageTheme['borderRadius']): string {
  if (radius === 'sharp') return '4px';
  if (radius === 'soft') return '14px';
  return '8px';
}
