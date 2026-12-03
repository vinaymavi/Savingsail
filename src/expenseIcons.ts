import type { Tag } from './database';

const appearances = [
  { icon: 'doc.text', color: '#4d3aaa', background: '#e9e7ff' },
  { icon: 'receipt', color: '#1c5f36', background: '#dff4e6' },
  { icon: 'tag', color: '#663e22', background: '#f9ebdc' },
  { icon: 'creditcard', color: '#8b2639', background: '#f9e4e9' },
  { icon: 'wallet.pass', color: '#245283', background: '#dceeff' },
] as const;

export function tagAppearance(tag?: Tag) {
  if (!tag) return appearances[0];

  let hash = 0;
  for (const character of tag.id) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return appearances[hash % appearances.length];
}
