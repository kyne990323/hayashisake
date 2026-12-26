# Hayashi Sake Club

[View the club preview](https://kyne990323.github.io/hayashisake/) and open the menu in the upper right to compare themes. Each choice can be bookmarked or shared.

- [Washi](https://kyne990323.github.io/hayashisake/?theme=washi) pairs warm ivory with vermilion.
- [Cedar](https://kyne990323.github.io/hayashisake/?theme=cedar) uses forest green, gold and a lighter serif.
- [Indigo](https://kyne990323.github.io/hayashisake/?theme=indigo) uses blue, porcelain and sans-serif headings.

## Interactive preview

Open the [Sake collection](https://kyne990323.github.io/hayashisake/sake/) to browse the preview by region or brand. Search Japanese names, flavors and dishes, compare in list view, or open a bottle for the full note. The quick view follows the filtered order and supports the left and right arrow keys. The URL keeps the selected filters and bottle. Search text stays on the page.

The three illustrated guides draw on the breweries’ descriptions of [Ohmine 3 Grain](https://store.ohmine.jp/products/137165036), [Hakkaisan Tokubetsu Honjozo](https://www.hakkaisan.com/our-products/hakkaisan-tokubetsu-honjozo/) and [Nanbu Bijin Tokubetsu Junmai](https://www.nanbubijin.co.jp/sake/type/tokubetsu_junmaishu/). The tasting questions and meal suggestions are editorial examples.

## Sake database

[The SQLite database](data/sake.sqlite) is the single source for the catalog, the three tasting guides and the homepage tasting note. Astro reads it during the build. Visitors browse static HTML. The repository and the database are public, so keep private information elsewhere.

Use Node.js 24 from the project root. Run `npm run catalog` for the list of IDs. To inspect one sake and change its tasting note, use the following commands with your own text.

```sh
npm run catalog -- show yamada-45
npm run catalog -- set yamada-45 tasting_note "Ripe apple with a dry opening and a gently sweet finish."
npm test
npm run build
```

The command can edit `name`, `name_ja`, `style`, `tasting_note`, `description`, `pairing` and `pairing_ja`. For adding bottles or changing relationships, open `data/sake.sqlite` with a SQLite editor and enable foreign keys.

- Each row in `sakes` has a permanent ID used in bottle links and guide URLs. Set `brand_id` to an existing brand. The `brands` and `regions` tables provide the filter labels. Put a brand image in `public/sake/` and set `brands.label_photo` to its filename. Without a label the selector uses the brand’s first listed bottle.
- To list a sake, supply its style, description, tasting note, pairing, English and Japanese names, photo filename and a unique positive `catalog_position`. Put the approved photo in `public/sake/`. Set the position to `NULL` to remove it from the shelf without deleting its record.
- A row in `tasting_guides` links a longer guide to a sake via `sake_id`. The first guide by position also supplies the homepage note.

Refresh the dev page after editing. Restart the dev server for new guide URLs. Close the database editor, then commit the database and any new photos together. Pushing to `main` rebuilds the public site.

## Catalog photography and references

The club preview uses small WebP copies of product photographs from the breweries’ promotional libraries. Credit and rights remain with the respective breweries. Original downloads are excluded from the repository. Check the usage terms at the source before using photos elsewhere. The pairings are serving ideas, and the selection is illustrative.

| Brand and photograph source | Reference pages for the tasting descriptions |
| --- | --- |
| [Mansaku no Hana · Hinomaru Jozo](https://hinomaru-sake.com/photo001) | [Yamada Nishiki 45](https://hinomaru-sake.com/item/junmaidaiginjo-mansaku-yamada45), [Umakara](https://hinomaru-sake.com/item/tokubetsujunmai-umakaramansaku), [Junmai Ginjo](https://hinomaru-sake.com/item/junmaiginjo-mansaku) |
| [Denyu · Takanoi Shuzo](https://hatsuume.co.jp/download/) | [Junmai Ginjo](https://hatsuume.co.jp/products/denyu-junmai-ginjo/), [Tokubetsu Junmai](https://hatsuume.co.jp/products/denyu-tokubetsu-junmai/), [Awa no Shizuku](https://hatsuume.co.jp/products/denyu_awanoshizuku/) |
| [Suwaizumi · Suwa Shuzo](https://suwaizumi.info/ja/document/) | [Usagi](https://suwaizumi.info/ja/document/img/pdf_jyunmaishu_720.pdf), [Momonga](https://suwaizumi.info/ja/document/img/pdf_momonga_yamada.pdf), [Ootori Gold](https://suwaizumi.info/ja/document/img/pdf_ootori_gold.pdf) |
| [Mitsutake Shuzojo](https://www.kinpa.jp/media.php) | [Tezukuri Junmai](https://www.kinpa.jp/products/sake/tezukurijummaishu.php) |
| [Asabiraki](https://www.asabiraki-net.jp/download/) | [Red Label](https://www.asabiraki-net.jp/item/188/), [White Label](https://www.asabiraki-net.jp/item/200/) |

The brand row uses the [Mansaku no Hana label](https://hinomaru-sake.com/photo001), the [Suwaizumi mark](https://suwaizumi.info/common/img/logo_header01.svg) and the [Mitsutake mark](https://www.kinpa.jp/media.php). Denyu and Asabiraki show the lettering on the Junmai Ginjo and White Label bottle photographs above. All marks belong to their respective owners.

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
| Sake | English and Japanese bottle names, breweries, tasting notes and food pairings |
| Gallery | Seasonal sake styles, with space for future photographs of bottles and gatherings |
| Gatherings | Upcoming dates, themes and recaps of past events |
| Contact | A direct email link for questions about a sake or a gathering |

The design takes cues from fine-dining restaurant websites, with generous spacing, understated typography and photographs from the breweries.

## Local preview

Use Node.js 24 and npm. In an existing checkout, skip the first two commands.

```sh
git clone https://github.com/kyne990323/hayashisake.git
cd hayashisake
npm ci
npm run dev
```

Open the development URL ending in `/hayashisake/`. Edit the page in `src/pages/index.astro`, the seasonal sake styles in `src/seasons.ts` and the theme variables in `src/styles/site.css`. The landscape, sake gallery and menu live in `src/components/`. Interaction logic lives in `src/scripts/` and styles in `src/styles/`. The sample sake note draws on [Ohmine’s description and pairing suggestions](https://store.ohmine.jp/products/137165036).

## Publishing

Run `npm run build` and `npm run preview` to check the static output locally. Pushes to `main` trigger the GitHub Pages workflow. Only the built site in `dist/` is deployed. The preview asks search engines not to index it until the club information is ready.

This repository is public. Keep drafts, guest details, private venue addresses and unpublished photos outside version control. Only commit photographs approved for publication.
