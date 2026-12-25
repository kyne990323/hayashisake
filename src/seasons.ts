// Editorial pairing ideas for the preview, shared by the opening and gallery.
export const seasons = [
  {
    id: 'spring', name: 'Spring', kanji: '春',
    dish: 'Peas &', finish: 'young mint',
    note: 'Crush a few sweet peas onto warm rice. Try a sip before and after a mint leaf. Does the sake seem more fragrant?',
  },
  {
    id: 'summer', name: 'Summer', kanji: '夏',
    dish: 'Sea bream', finish: '& lime',
    note: 'Taste a slice of sea bream on its own, then add a drop of fresh lime. Take a sip and see how long the citrus stays with you.',
  },
  {
    id: 'autumn', name: 'Autumn', kanji: '秋',
    dish: 'Shiitake', finish: '& chestnut',
    note: 'Try a roasted shiitake with a sliver of sweet chestnut. Return to your glass. Which do you notice first, the fruit or the rice?',
  },
  {
    id: 'winter', name: 'Winter', kanji: '冬',
    dish: 'Daikon', finish: '& yuzu',
    note: 'Spoon a little warm broth over tender daikon and finish with a curl of yuzu peel. How does the next sip feel after the warmth of the broth?',
  },
] as const;
