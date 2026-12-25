// The opening note lives at /sake/. Other notes have permanent, shareable paths.
// Flavor descriptions are adapted from the breweries. Pairings and questions are editorial.
export const notes = [
  {
    slug: '', short: 'Ohmine', kanji: '大嶺',
    title: 'Ohmine 3 Grain', subtitle: 'Yamadanishiki', japanese: '大嶺 3粒 山田錦',
    brewery: 'Ohmine Shuzou', region: 'Yamaguchi', prefecture: '山口県',
    rice: 'Yamadanishiki', dish: 'Sea bream sashimi', dishJa: '鯛のお刺身',
    summary: 'Muscat grape and pineapple give way to the gentle bitterness of matcha.',
    first: 'Ohmine suggests a wine glass. Before you swirl, take in the green scent. Does it remind you of a grape skin or a freshly cut stem?',
    pairing: 'Try a thin slice of sea bream on its own, then follow it with a sip. Notice whether the sweetness of the fish brings out more of the pineapple.',
    finish: 'Give it a moment. Where does the fruit fade, and when does the dry, tea-like edge appear?',
    palette: 'amber',
  },
  {
    slug: 'hakkaisan', short: 'Hakkaisan', kanji: '八海山',
    title: 'Hakkaisan', subtitle: 'Tokubetsu Honjozo', japanese: '八海山 特別本醸造',
    brewery: 'Hakkaisan Brewery', region: 'Niigata', prefecture: '新潟県',
    rice: 'Gohyakumangoku, Todorokiwase and others', dish: 'Salt-grilled fish', dishJa: '魚の塩焼き',
    summary: 'A light, mellow sip from Niigata. A little warmth draws out a delicate scent of kōji.',
    first: 'Hakkaisan recommends this sake both chilled and gently warmed. Start cool and notice the texture as it moves across your tongue.',
    pairing: 'Try a flake of salt-grilled fish with a little crisp skin. Does the next sip feel softer or sharper?',
    finish: 'Warm a second small pour and compare the aromas. See if you can pick out the sweetness of steamed rice in the warmer cup.',
    palette: 'mist',
  },
  {
    slug: 'nanbu-bijin', short: 'Nanbu Bijin', kanji: '南部美人',
    title: 'Nanbu Bijin', subtitle: 'Tokubetsu Junmai', japanese: '南部美人 特別純米酒',
    brewery: 'Nanbu Bijin', region: 'Iwate', prefecture: '岩手県',
    rice: 'Mainly Gin Otome', dish: 'Grilled shiitake', dishJa: '焼きしいたけ',
    summary: 'A gentle fruit aroma leads into the savory depth of rice. The finish is light and clean.',
    first: 'Nanbu Bijin describes the fruit here as a hint of fresh apple. Take a sip and see how long that impression lasts before you notice the rice.',
    pairing: 'Try a warm shiitake cap with a drop of soy sauce. Take another sip. Which comes forward now, the fruit or the umami?',
    finish: 'Pause before another bite. Does the mushroom linger after the sake has cleared, or do the two fade together?',
    palette: 'plum',
  },
] as const;
