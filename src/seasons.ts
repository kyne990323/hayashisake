// Shared by the seasonal gallery, bottle lettering and landscape controls.
export const seasons = [
  {
    id: 'spring', name: 'Spring', kanji: '春',
    style: 'Haruzake', japanese: 'はるざけ',
    note: 'For spring, we look for a delicate fragrance and a soft first sip.',
  },
  {
    id: 'summer', name: 'Summer', kanji: '夏',
    style: 'Natsuzake', japanese: 'なつざけ',
    note: 'A light summer release. Try it chilled, then notice how the aroma changes as the glass warms.',
  },
  {
    id: 'autumn', name: 'Autumn', kanji: '秋',
    style: 'Hiyaoroshi', japanese: 'ひやおろし',
    note: 'Pasteurized in spring and rested through summer, hiyaoroshi has a softer, rounder taste by autumn.',
  },
  {
    id: 'winter', name: 'Winter', kanji: '冬',
    style: 'Shiboritate', japanese: 'しぼりたて',
    note: 'Fresh from the press, this bright winter sake marks the start of a new brewing season.',
  },
] as const;
