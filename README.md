# Hayashi Sake Club

[View the club preview](https://kyne990323.github.io/hayashisake/) and open the menu in the upper right to compare themes. Each choice can be bookmarked or shared.

- [Washi](https://kyne990323.github.io/hayashisake/?theme=washi) pairs warm ivory with vermilion.
- [Cedar](https://kyne990323.github.io/hayashisake/?theme=cedar) uses forest green, gold and a lighter serif.
- [Indigo](https://kyne990323.github.io/hayashisake/?theme=indigo) uses blue, porcelain and sans-serif headings.

## Interactive preview

Open [Sake notes](https://kyne990323.github.io/hayashisake/sake/) for three sample profiles. Select a name below the cup to switch profiles. **Read the note** opens the tasting guide. **Record a tasting** starts a private journal entry with the current sake name filled in.

The notes draw on the breweries’ descriptions of [Ohmine 3 Grain](https://store.ohmine.jp/products/137165036), [Hakkaisan Tokubetsu Honjozo](https://www.hakkaisan.com/our-products/hakkaisan-tokubetsu-honjozo/) and [Nanbu Bijin Tokubetsu Junmai](https://www.nanbubijin.co.jp/sake/type/tokubetsu_junmaishu/). The tasting questions and meal suggestions are editorial examples.

Edit `src/notes.ts` to revise the selection. The empty slug maps to `/sake/` and each other slug creates a separate static page under `/sake/`. The shared layout and navigation live in `src/layouts/Club.astro` and `src/sections.ts`.

- Drag across the sky or select Spring, Summer, Autumn or Winter. The gallery follows the same season. Swipe or use the gallery arrows to browse Haruzake (はるざけ), Natsuzake (なつざけ), Hiyaoroshi (ひやおろし) and Shiboritate (しぼりたて). [Try the winter sake](https://kyne990323.github.io/hayashisake/?season=winter#gallery).
- Tap the water in About to create ripples. Open Gatherings for a three-step introduction.
- Choose **Create a tasting print** or **Record your tasting**. Five sliders shape a flower. Change the sake name to record another bottle. The initial scores illustrate how the controls work.
- Open **Journal** to review, edit, copy or delete your notes. Entries and the motion preference use local storage in this browser profile. Clearing site data removes them. Copy a note to keep a separate record. Sake style links contain only the season, optional theme and gallery anchor.
- Use the header menu to turn off parallax, drifting scenery and overlapping sections. The device’s reduced motion setting takes priority.

The seasonal gallery uses vertical hiragana labels. The landscape, bottle illustrations, tasting slip and tasting prints use inline SVG and CSS. No photo library, remote fonts or extra runtime packages are required.

Style descriptions draw on the Japan Sake and Shochu Makers Association’s [label guide](https://japansake.or.jp/sake/en/basic/how-to-read-sake-bottle-labels/), [glossary](https://japansake.or.jp/sake/en/basic/glossary/) and [seasonal sake guide](https://japansake.or.jp/sake/en/topic/quick-guides/hiyaoroshi-enjoy-the-aroma-and-taste-of-autumn/).

## Website plan

Cedar is the default theme. Each section covers the previous one as you scroll. The navigation tracks the current section. With reduced motion enabled, the site uses a normal scrolling layout without pinning or parallax.

The homepage brings together five sections. Original photos, event dates and the host email are still to come.

| Section | Content |
| --- | --- |
| About | The host, the club and what to expect at a tasting |
| Sake | English and Japanese bottle names, breweries, tasting notes and food pairings |
| Gallery | Seasonal sake styles, with space for future photographs of bottles and gatherings |
| Gatherings | Upcoming dates, themes and recaps of past events |
| Contact | A direct email link for questions about a sake or a gathering |

The design takes cues from fine-dining restaurant websites, with generous spacing, understated typography and photography supplied by the host.

## Local preview

Use Node.js 24 and npm. In an existing checkout, skip the first two commands.

```sh
git clone https://github.com/kyne990323/hayashisake.git
cd hayashisake
npm ci
npm run dev
```

Open the development URL ending in `/hayashisake/`. Edit the page in `src/pages/index.astro`, the seasonal sake styles in `src/seasons.ts` and the theme variables in `src/styles/site.css`. The landscape, sake gallery, notebook and menu live in `src/components/`. Interaction logic lives in `src/scripts/` and styles in `src/styles/`. The sample sake note draws on [Ohmine’s description and pairing suggestions](https://store.ohmine.jp/products/137165036).

## Publishing

Run `npm run build` and `npm run preview` to check the static output locally. Pushes to `main` trigger the GitHub Pages workflow. Only the built site in `dist/` is deployed. The preview asks search engines not to index it until the club information is ready.

This repository is public. Keep drafts, guest details, private venue addresses and unpublished photos outside version control. Only commit photographs approved for publication.
