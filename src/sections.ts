// Keep the header, menu and chapter titles in sync.
export const sections = {
  about: { en: 'About', ja: 'クラブ紹介' },
  sake: { en: 'Sake', ja: '日本酒' },
  gatherings: { en: 'Gatherings', ja: '集い' },
  contact: { en: 'Contact', ja: 'お問い合わせ' },
} as const;

const homePath = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const sakePath = homePath + 'sake/';
export const gatheringsPath = homePath + 'gatherings/';
export type Page = 'home' | 'sake' | 'gatherings';

export function destination(id: string, page: Page) {
  if (id === 'sake') return sakePath;
  if (id === 'gatherings') return gatheringsPath;
  return (page === 'home' ? '' : homePath) + '#' + id;
}
