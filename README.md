# Hayashi Sake Club

[View the club preview](https://kyne990323.github.io/hayashisake/) and open the menu in the upper right to compare themes. Each choice can be bookmarked or shared.

- [Washi](https://kyne990323.github.io/hayashisake/?theme=washi) pairs warm ivory with vermilion.
- [Cedar](https://kyne990323.github.io/hayashisake/?theme=cedar) uses forest green, gold and a lighter serif.
- [Indigo](https://kyne990323.github.io/hayashisake/?theme=indigo) uses blue, porcelain and sans-serif headings.

## Interactive preview

Open the [Sake collection](https://kyne990323.github.io/hayashisake/sake/) to explore 20 Japanese sake listings from [Kagataya](https://www.kagataya.net/shopbrand/sake/). Search English or Japanese names, breweries, rice or tasting notes, then switch between grid and list views. The quick view follows the filtered order with left and right arrow keys. Its shareable URL keeps the selected filters and bottle.

[Compare bottle backgrounds](https://kyne990323.github.io/hayashisake/sake/?backdrop=ink#collection) using the swatches above the bottles. The `backdrop` parameter accepts `cedar`, `ink`, `shoji`, `mist` or `urushi`. Without a preview link, the catalog uses the club theme and hides the swatches.

The homepage and three standalone tasting guides use the same database records as the shelf. They feature Houou Biden Kanbashi, Hyakurakumon Bizen Omachi 45 and Wataribune Shiboritate Namagin.

## Sake database

[The SQLite database](data/sake.sqlite) is the single source for the catalog, the three tasting guides and the homepage tasting note. Astro reads it during the build. Visitors browse static HTML. The repository and the database are public, so keep private information elsewhere.

Use Node.js 24 from the project root. Run `npm run catalog` for the list of IDs. To inspect one sake and change its tasting note, use the following commands with your own text.

```sh
npm run catalog -- show houou-biden-7006
npm run catalog -- set houou-biden-7006 tasting_note "Muscat and green apple give way to a delicate finish."
npm test
npm run build
```

The command can edit `name`, `name_ja`, `style`, `tasting_note`, `description`, `pairing` and `pairing_ja`. For adding bottles or changing relationships, open `data/sake.sqlite` with a SQLite editor and enable foreign keys.

- Each `sakes` row is one label, edition and format. Keep the ID stable for shared links. Set `catalog_position` to a positive number to list the bottle. Use `NULL` to hide it. The brand and region determine the filter labels. Each brand needs its own logo URL in `brands.label_photo` and a reference page in `brands.label_source`.
- `sources` holds the exact Kagataya product number, original Japanese listing title, canonical URL, full photograph URL and verification metadata. `specifications` records technical values in the source language with ranges, blends and disclosure status preserved. Missing measurements are null. The `products` view joins the records for review.
- A row in `tasting_guides` links a longer guide to a sake via `sake_id`. The first guide by position supplies the homepage note. Include pairings only when supported by the source.

## Catalog photography and verification

The catalog loads Kagataya's original photographs from its image host. Each detail view links to both the listing and the full, unmodified source photograph. English notes summarize the listing and do not imply firsthand club tastings or stock.

`src/bottle-outlines.json` holds the hand-traced outlines in the original 533 × 800 image coordinates. Each outline is tied to its photo filename. When the source shows several sizes, the visible outline follows the 720 ml bottle. The browser clips the surroundings and positions the photograph over a theme-colored landscape. The glass, labels and packaging remain photographic. When a photo changes, compare the new file against the source and check the outline again.

Brand marks come from [Sakenomy](https://www.sakenomy.jp/), [Inui Saketen](https://inuisaketen.online/), [Kikuhime](https://www.kikuhime.co.jp/), [Kagamiyama](https://www.kagamiyama.jp/), [Omakase](https://omakase-global.com/) and the [National Research Institute of Brewing's Nara label collection](https://www.nrib.go.jp/sake/collection/osaka/nara.html). Hyakurakumon uses its calligraphy from an archived label. External image availability depends on the host sites.

Run `python scripts/research/verify_kagataya.py` with Python 3.12 and lxml to check current listings and photo bytes against the database. The verifier stores a successful comparison in `.cache/kagataya/verified/`. Use `--offline` to repeat it from that cache. Recheck any changed text or photograph before accepting new values. The verifier never changes the database.

Restart the dev server for new guide URLs. Close the database editor and run the tests and build before committing. Pushing to `main` rebuilds the public site.

## Homepage

- Drag across the sky or select Spring, Summer, Autumn or Winter. The gallery follows the same season. Swipe or use the gallery arrows to browse Haruzake (はるざけ), Natsuzake (なつざけ), Hiyaoroshi (ひやおろし) and Shiboritate (しぼりたて). [Try the winter sake](https://kyne990323.github.io/hayashisake/?season=winter#gallery).
- Tap the water in About to create ripples. Open Gatherings for a three-step introduction.
- Use the header menu to turn off parallax, drifting scenery and overlapping sections. The device’s reduced motion setting takes priority.

The season controls show 春, 夏, 秋 and 冬 with English names. The seasonal bottles retain the sake styles in vertical hiragana. The landscape, seasonal bottles and tasting slip use inline SVG and CSS. The site stores the motion preference locally.

Style descriptions draw on the Japan Sake and Shochu Makers Association’s [label guide](https://japansake.or.jp/sake/en/basic/how-to-read-sake-bottle-labels/), [glossary](https://japansake.or.jp/sake/en/basic/glossary/) and [seasonal sake guide](https://japansake.or.jp/sake/en/topic/quick-guides/hiyaoroshi-enjoy-the-aroma-and-taste-of-autumn/).

## Website plan

Cedar is the default theme. Each section covers the previous one as you scroll. The navigation tracks the current section. With reduced motion enabled, the site uses a normal scrolling layout without pinning or parallax.

The homepage brings together five sections. Original photos, event dates and the host email are still to come.

| Section | Content |
| --- | --- |
| About | The host, the club and what to expect at a tasting |
| Sake | English and Japanese bottle names, brewing details, tasting notes and sources |
| Gallery | Seasonal sake styles, with space for future photographs of bottles and gatherings |
| Gatherings | Upcoming dates, themes and recaps of past events |
| Contact | A direct email link for questions about a sake or a gathering |

The design takes cues from fine-dining restaurant websites, with generous spacing, understated typography and original bottle photography.

## Local preview

Use Node.js 24 and npm. In an existing checkout, skip the first two commands.

```sh
git clone https://github.com/kyne990323/hayashisake.git
cd hayashisake
npm ci
npm run dev
```

Open the development URL ending in `/hayashisake/`. Edit the page in `src/pages/index.astro`, the seasonal sake styles in `src/seasons.ts` and the theme variables in `src/styles/site.css`. The landscape, sake gallery and menu live in `src/components/`. Interaction logic lives in `src/scripts/` and styles in `src/styles/`.

## Publishing

Run `npm run build` and `npm run preview` to check the static output locally. Pushes to `main` trigger the GitHub Pages workflow. Only the built site in `dist/` is deployed. The preview asks search engines not to index it until the club information is ready.

This repository is public. Keep drafts, guest details, private venue addresses and unpublished photos outside version control. Only commit photographs approved for publication.
