// The club's seasonal selections, not an availability calendar.
export const seasons = [
  {
    id: 'spring', name: 'Spring', kanji: '春',
    style: 'Junmai Ginjo', japanese: '純米吟醸',
    note: 'A cool, slow fermentation brings out delicate aromas in this style, brewed without added alcohol. Look for a hint of blossom or ripe fruit as the glass warms.',
  },
  {
    id: 'summer', name: 'Summer', kanji: '夏',
    style: 'Sparkling Sake', japanese: '発泡清酒',
    note: 'Some brewers let fermentation create the bubbles. Others add carbonation. Watch the fine bubbles climb the glass, then notice the texture as they fade.',
  },
  {
    id: 'autumn', name: 'Autumn', kanji: '秋',
    style: 'Hiyaoroshi', japanese: 'ひやおろし',
    note: 'Brewers traditionally pasteurize this sake once in spring and let it rest through summer. By its autumn release, the flavors have had time to soften and come together.',
  },
  {
    id: 'winter', name: 'Winter', kanji: '冬',
    style: 'Nigori', japanese: 'にごり酒',
    note: 'A coarse mesh lets fine particles of rice through during pressing. They give nigori its cloudy appearance and a texture that can range from silky to rich and creamy.',
  },
] as const;
