export const regions = [
  {id: 'tohoku', en: 'Tōhoku', ja: '東北'},
  {id: 'chubu', en: 'Chūbu', ja: '中部'},
  {id: 'chugoku', en: 'Chūgoku', ja: '中国'},
  {id: 'kyushu', en: 'Kyūshū', ja: '九州'},
] as const;

export const brands = {
  mansaku: { name: 'Mansaku no Hana', ja: 'まんさくの花', brewery: 'Hinomaru Jozo', region: 'tohoku', prefecture: 'Akita', place: '秋田県' },
  denyu: { name: 'Denyu', ja: '田友', brewery: 'Takanoi Shuzo', region: 'chubu', prefecture: 'Niigata', place: '新潟県' },
  suwa: { name: 'Suwaizumi', ja: '諏訪泉', brewery: 'Suwa Shuzo', region: 'chugoku', prefecture: 'Tottori', place: '鳥取県' },
  mitsu: { name: 'Mitsutake', ja: '光武', brewery: 'Mitsutake Shuzojo', region: 'kyushu', prefecture: 'Saga', place: '佐賀県' },
  asa: { name: 'Asabiraki', ja: 'あさ開', brewery: 'Asabiraki', region: 'tohoku', prefecture: 'Iwate', place: '岩手県' },
} as const;

// Presentation order on the shelf. IDs also name the WebP files and shareable links.
export const bottles = [
  {
    id: 'yamada-45', brand: 'mansaku', name: 'Yamada Nishiki 45', ja: '山田錦45', type: 'Junmai Daiginjo',
    taste: 'Ripe apple on the nose. A gentle sweetness from the rice lingers after a drier first sip.',
    detail: 'The brewery polishes Yamada Nishiki rice to 45% and matures the sake in the bottle at low temperature. The contrast between the rich aroma and the restrained first sip is the part to look for.',
    pairing: 'Scallop sashimi', dish: 'ほたてのお刺身',
  },
  {
    id: 'denyu-ginjo', brand: 'denyu', name: 'Junmai Ginjo', ja: '純米吟醸', type: 'Junmai Ginjo',
    taste: 'Light on the palate, with a little dryness that leaves the next bite clear.',
    detail: 'Takanoi uses Koshitanrei grown in Ojiya, Niigata. Try a cool first sip beside the hot, crisp edge of tempura. A pinch of salt brings the rice into focus.',
    pairing: 'Shrimp tempura', dish: '海老の天ぷら',
  },
  {
    id: 'usagi', brand: 'suwa', name: 'Usagi', ja: 'うさぎラベル', type: 'Junmai',
    taste: 'A clean, light opening gives way to a quiet savory note in the middle.',
    detail: 'Look for the rabbit on the label. This is a gentle table sake with just enough umami to accompany a whole meal. Try it at room temperature and again slightly warm.',
    pairing: 'Simmered daikon', dish: '大根の煮物',
  },
  {
    id: 'mitsutake', brand: 'mitsu', name: 'Tezukuri Junmai', ja: '手造り純米酒', type: 'Junmai',
    taste: 'Fresh fruit on the nose and a rich, rounded taste of rice underneath.',
    detail: 'The brewery tends the kōji in small boxes using a traditional method called hako-kōji. Follow the shift from the first fruity aroma to the fuller, savory texture.',
    pairing: 'Grilled miso eggplant', dish: 'なすの田楽',
  },
  {
    id: 'red-label', brand: 'asa', name: 'Red Label', ja: '赤ラベル', type: 'Junmai Daiginjo',
    taste: 'Generous fragrance, a smooth texture and a clear finish.',
    detail: 'Made with rice grown in Iwate, this daiginjo has a light touch despite its expressive aroma. A cool glass and a simple white fish make the contrast especially clear.',
    pairing: 'Sea bream with citrus', dish: '鯛のゆず風味',
  },
  {
    id: 'momonga', brand: 'suwa', name: 'Momonga', ja: 'ももんが 山田錦', type: 'Junmai',
    taste: 'A firm first sip, a deep grain flavor and a long trail of umami.',
    detail: 'This is the Yamada Nishiki expression of Momonga. Let it warm a little as you eat. The grain takes on a rounder quality alongside a sweet soy glaze.',
    pairing: 'Yakitori with tare', dish: '焼き鳥のたれ焼き',
  },
  {
    id: 'awa-no-shizuku', brand: 'denyu', name: 'Awa no Shizuku', ja: '淡の雫', type: 'Junmai Ginjo',
    taste: 'Softly cloudy, with a fruity aroma, a full middle and a crisp finish.',
    detail: 'A faint veil of rice gives this unpasteurized sake its haze. Serve it chilled and notice how the freshness returns after the richness of the first sip.',
    pairing: 'Chilled tofu with ginger', dish: 'しょうがの冷ややっこ',
  },
  {
    id: 'umakara', brand: 'mansaku', name: 'Umakara', ja: 'うまからまんさく', type: 'Tokubetsu Junmai',
    taste: 'Decidedly dry, softened by a broad, savory rice flavor.',
    detail: 'Aki no Sei, a rice native to Akita, is part of the blend. The umami stands up to a richly seasoned dish. Try it cool and then gently warmed.',
    pairing: 'Miso-marinated pork', dish: '豚の味噌漬け',
  },
  {
    id: 'ootori-gold', brand: 'suwa', name: 'Ootori Gold', ja: '鵬 ゴールド', type: 'Junmai Daiginjo',
    taste: 'Full and fragrant, with a richness that builds slowly across the palate.',
    detail: 'The brewery suggests strong companions for this daiginjo. Try a little aged cheese, then return to the glass and see how the salt brings out the richness of the rice.',
    pairing: 'Aged Parmesan', dish: '熟成パルミジャーノ',
  },
  {
    id: 'white-label', brand: 'asa', name: 'White Label', ja: '白ラベル', type: 'Junmai Ginjo',
    taste: 'A soft first sip with gentle sweetness balanced by a little acidity.',
    detail: 'This Iwate sake changes with temperature. Served cold, the acidity is easy to pick out. A little warmth makes the texture seem softer and rounder.',
    pairing: 'Clams steamed in sake', dish: 'あさりの酒蒸し',
  },
  {
    id: 'mansaku-ginjo', brand: 'mansaku', name: 'Junmai Ginjo', ja: '純米吟醸', type: 'Junmai Ginjo',
    taste: 'Delicate aromatics and bright acidity frame the flavor of freshly cooked rice.',
    detail: 'A balanced ginjo with no single flavor taking over. Start with a cool glass and notice how the quiet rice aroma comes forward as the sake approaches room temperature.',
    pairing: 'Salt-grilled trout', dish: 'ますの塩焼き',
  },
  {
    id: 'denyu-junmai', brand: 'denyu', name: 'Tokubetsu Junmai', ja: '特別純米', type: 'Tokubetsu Junmai',
    taste: 'A generous, full-bodied sip with a clear thread of rice umami.',
    detail: 'This expression of Niigata’s Koshitanrei rice has enough weight to carry through a meal. Try it with the clean, earthy flavor of buckwheat noodles.',
    pairing: 'Hegi soba', dish: 'へぎそば',
  },
] as const;
