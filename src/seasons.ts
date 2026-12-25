// Shared by the seasonal gallery, bottle lettering and landscape controls.
export const seasons = [
  {
    id: 'spring', name: 'Spring', kanji: '春', reading: 'はる',
    style: 'Haruzake', japanese: 'はるざけ',
    note: 'Haruzake is the name for spring releases. For a gathering under the blossoms, we look for a delicate fragrance and a soft first sip.',
  },
  {
    id: 'summer', name: 'Summer', kanji: '夏', reading: 'なつ',
    style: 'Natsuzake', japanese: 'なつざけ',
    note: 'Natsuzake is a summer release, often light and refreshing. Try it chilled and notice how its aroma opens up as the glass warms in your hand.',
  },
  {
    id: 'autumn', name: 'Autumn', kanji: '秋', reading: 'あき',
    style: 'Hiyaoroshi', japanese: 'ひやおろし',
    note: 'Brewers traditionally pasteurize this sake once in spring and let it rest through summer. By its autumn release, the flavors have had time to soften and come together.',
  },
  {
    id: 'winter', name: 'Winter', kanji: '冬', reading: 'ふゆ',
    style: 'Shiboritate', japanese: 'しぼりたて',
    note: 'Shiboritate reaches the table soon after pressing. A winter favorite, it offers a glimpse of the new brewing season while the sake is still young and bright.',
  },
] as const;
