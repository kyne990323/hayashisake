import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readCatalog } from './catalog';

// Images are optional local files under public/gatherings/. Leave the filename
// out of a slot to show a typographic placeholder without an image request.
export type GatheringImage = { file?: string; caption: string };
type Common = {
  id: string;
  title: string;
  ja: string;
  description: string;
  palette: 'persimmon' | 'indigo' | 'cedar' | 'saffron';
  sakeIds: string[];
  preview: boolean;
  date?: string;
  venue?: string;
};
type Upcoming = Common & { poster: GatheringImage };
type Collection = Common & { photos: [GatheringImage, ...GatheringImage[]] };

const upcoming: Upcoming[] = [
  {
    id: 'nara', title: 'Sake of Nara', ja: '奈良の酒', palette: 'persimmon', preview: true,
    description: 'Two breweries, one prefecture. Compare the red plum notes of Kaze no Mori with the green apple and savory finish of Hyakurakumon.',
    sakeIds: ['kaze-no-mori-7251', 'hyakurakumon-6458'],
    poster: { caption: 'Sake of Nara' },
  },
  {
    id: 'first-press', title: 'Fresh from the press', ja: 'しぼりたて', palette: 'indigo', preview: true,
    description: 'Taste two freshly pressed sakes from Ibaraki and Shizuoka. Notice how the first prickle on the tongue changes as each glass rests.',
    sakeIds: ['wataribune-1176', 'nakaya-2247'],
    poster: { caption: 'Fresh from the press' },
  },
];

const collections: Collection[] = [
  {
    id: 'ishikawa', title: 'Winter in Ishikawa', ja: '石川の冬', palette: 'indigo', preview: true,
    description: 'A dry, crisp Tedorigawa and a full-bodied Kikuhime offer two different expressions of winter junmai.',
    sakeIds: ['tedorigawa-1081', 'kikuhime-1045'],
    photos: [{ caption: 'The winter lineup' }, { caption: 'At the table' }, { caption: 'The labels' }],
  },
  {
    id: 'tohoku', title: 'Across Tohoku', ja: '東北の酒', palette: 'saffron', preview: true,
    description: 'Follow the aromas of Ippakusuisei from Akita, the umami of Suminoe from Miyagi and the delicate sweetness of Kudoki Jozu from Yamagata.',
    sakeIds: ['ippakusuisei-1037', 'suminoe-2220', 'kudoki-jozu-4017'],
    photos: [{ caption: 'Three northern breweries' }, { caption: 'A closer look at the labels' }],
  },
  {
    id: 'cloudy', title: 'Cloudy sake', ja: 'にごり酒', palette: 'cedar', preview: true,
    description: 'From the soft haze of Born Hatsuyuki to the brisk bubbles of Yamma, this selection puts texture first.',
    sakeIds: ['born-1678', 'houou-biden-6833', 'yamma-2204'],
    photos: [{ caption: 'The cloudy sake lineup' }, { caption: 'In the glass' }, { caption: 'Around the table' }],
  },
];

export function readGatherings() {
  const { bottles } = readCatalog();
  const ids = new Set<string>();
  function resolve<T extends Upcoming | Collection>(event: T) {
    if (ids.has(event.id)) throw new Error('Duplicate gathering ID ' + event.id);
    ids.add(event.id);
    const images = 'poster' in event ? [event.poster] : event.photos;
    for (const { file } of images) {
      if (file && (!/^[a-z0-9_-]+\.(avif|webp|png|jpe?g)$/i.test(file) ||
          !existsSync(join('public', 'gatherings', file)))) {
        throw new Error('Check the gathering image for ' + event.id + ' — ' + file);
      }
    }
    const lineup = event.sakeIds.map(id => {
      const bottle = bottles.find(b => b.id === id);
      if (!bottle) throw new Error('Unknown bottle ' + id + ' for ' + event.id);
      return bottle;
    });
    return { ...event, images, lineup };
  }
  return { upcoming: upcoming.map(resolve), collections: collections.map(resolve) };
}
