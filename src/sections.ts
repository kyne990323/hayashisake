// Keep the header, menu and chapter titles in sync.
export const sections = {
  about: { en: 'About', ja: 'クラブ紹介' },
  sake: { en: 'Sake', ja: '日本酒' },
  gallery: { en: 'Gallery', ja: '四季' },
  gatherings: { en: 'Gatherings', ja: '集い' },
  contact: { en: 'Contact', ja: 'お問い合わせ' },
} as const;

const homePath = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const sakePath = homePath + 'sake/';

export function destination(id: string, onSake: boolean) {
  if (id === 'sake') return sakePath;
  return (onSake ? homePath : '') + '#' + id;
}
