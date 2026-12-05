import type { Tag } from './database';
import { defaultTags } from './defaultTags';
import type { SFSymbol } from 'expo-symbols';
import symbolNames from './sfSymbols.json';

const appearances = [
  { icon: 'doc.text', color: '#4d3aaa', background: '#e9e7ff' },
  { icon: 'receipt', color: '#1c5f36', background: '#dff4e6' },
  { icon: 'tag', color: '#663e22', background: '#f9ebdc' },
  { icon: 'creditcard', color: '#8b2639', background: '#f9e4e9' },
  { icon: 'wallet.pass', color: '#245283', background: '#dceeff' },
] as const;

const additionalIcons = [
  'briefcase', 'star', 'heart', 'gift', 'cup.and.saucer',
  'tram', 'airplane', 'bicycle', 'fuelpump', 'sailboat',
] as const;

const paletteForeground: Record<string, string> = {
  '#E9E5FF': '#5140A8',
  '#DDF4E9': '#16724D',
  '#DDEFFC': '#205F9B',
  '#FFE8DA': '#A34E18',
  '#FBE1ED': '#A42D66',
  '#F4EDCD': '#806100',
  '#D5CEFA': '#5140A8',
  '#BCE8D2': '#16724D',
  '#BFE0F7': '#205F9B',
  '#FFD2BA': '#A34E18',
  '#F4C6DB': '#A42D66',
  '#E9DEA9': '#806100',
  '#BDE7E7': '#126B6E',
  '#D6DDE8': '#465B76',
  '#F2C7BE': '#984437',
};

export function tagPaletteForeground(color: string): string {
  return paletteForeground[color.toUpperCase()] ?? '#6654e8';
}

export function tagAppearance(tag?: Tag) {
  if (!tag) return appearances[0];

  const matchingDefault = defaultTags.find((item) => item.icon === tag.icon && item.color.toLowerCase() === tag.color?.toLowerCase());
  if (matchingDefault) {
    return { icon: matchingDefault.icon, color: matchingDefault.color, background: `${matchingDefault.color}20` };
  }

  const supportedIcon = [...appearances, ...defaultTags].find((item) => item.icon === tag.icon)?.icon
    ?? additionalIcons.find((icon) => icon === tag.icon)
    ?? (tag.icon && symbolNames.includes(tag.icon) ? tag.icon as SFSymbol : undefined);
  if (supportedIcon && tag.color && /^#[0-9a-f]{6}$/i.test(tag.color)) {
    const foreground = paletteForeground[tag.color.toUpperCase()];
    if (foreground) {
      return { icon: supportedIcon, color: foreground, background: tag.color };
    }
    return { icon: supportedIcon, color: tag.color, background: `${tag.color}20` };
  }

  let hash = 0;
  for (const character of tag.id) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return appearances[hash % appearances.length];
}
