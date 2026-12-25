// Keep the header, menu and chapter titles in sync.
export const sections = {
  about: { en: 'About', ja: 'クラブについて' },
  sake: { en: 'Sake', ja: 'お酒の紹介' },
  gallery: { en: 'Gallery', ja: '四季のお酒' },
  gatherings: { en: 'Gatherings', ja: '集いのご案内' },
  contact: { en: 'Contact', ja: 'お問い合わせ' },
} as const;

const homePath = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const sakePath = homePath + 'sake/';

export function destination(id: string, onSake: boolean) {
  if (id === 'sake') return sakePath;
  return (onSake ? homePath : '') + '#' + id;
}
