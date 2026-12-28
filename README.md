# Hayashi Sake Club

Use the sun or moon in the [club header](https://kyne990323.github.io/hayashisake/) to switch themes. The menu also shows a preview of each choice. Theme and motion preferences are saved on the device. A shared theme link takes precedence for that visit.

- [Dark](https://kyne990323.github.io/hayashisake/?theme=dark) pairs the Cedar palette with the black Ink studio in the [catalog](https://kyne990323.github.io/hayashisake/sake/?theme=dark).
- [Bright](https://kyne990323.github.io/hayashisake/?theme=bright) pairs ivory paper, cedar green and seasonal colors with Shoji lighting in the [catalog](https://kyne990323.github.io/hayashisake/sake/?theme=bright).

## Interactive preview

Open the [Sake collection](https://kyne990323.github.io/hayashisake/sake/) to explore 20 Japanese sake listings from [Kagataya](https://www.kagataya.net/shopbrand/sake/). Choose a prefecture or brand using the two scrollable rows. Search English or Japanese names, breweries, rice or tasting notes, then switch between grid and list views. The quick view follows the filtered order with left and right arrow keys. Its shareable URL keeps the selected filters and bottle.

The homepage links directly to the featured bottle. Bookmarks for the old tasting guides open the corresponding bottle in the collection.

## Sake database

[The SQLite database](data/sake.sqlite) is the single source for the catalog and the homepage feature. Astro reads it during the build. Visitors browse static HTML. The repository and the database are public, so keep private information elsewhere.

Use Node.js 24 from the project root. Run `npm run catalog` for the list of IDs. To inspect one sake and change its tasting note, use the following commands with your own text.

```sh
npm run catalog -- show houou-biden-7006
npm run catalog -- set houou-biden-7006 tasting_note "Muscat and green apple give way to a delicate finish."
npm test
npm run build
```

The command can edit `name`, `name_ja`, `style`, `tasting_note`, `description`, `pairing` and `pairing_ja`. For adding bottles or changing relationships, open `data/sake.sqlite` with a SQLite editor and enable foreign keys.

- Each `sakes` row is one label, edition and format. Keep the ID stable for shared links. Set `catalog_position` to a positive number to list the bottle. Use `NULL` to hide it. The brand and its prefecture determine the filter labels. Each brand needs its own logo URL in `brands.label_photo` and a reference page in `brands.label_source`.
- `sources` holds the exact Kagataya product number, original Japanese listing title, canonical URL, full photograph URL and verification metadata. `specifications` records technical values in the source language with ranges, blends and disclosure status preserved. Missing measurements are null. The `products` view joins the records for review.
- The first listed bottle by position in `tasting_guides` supplies the homepage feature and its two short tasting phrases. Keep at least one of these bottles in the catalog.

## Prefecture names and lettering

The `prefectures` table follows the 47 Japanese and English names in the [National Diet Library directory](https://ndlsearch.ndl.go.jp/en/rnavi/politics/440739). A prefecture appears when its first bottle is listed. For a new brand use the directory spelling in `brands.prefecture` and the full Japanese name in `brands.prefecture_ja`, for example Toyama and 富山県. The catalog link for [Niigata](https://kyne990323.github.io/hayashisake/sake/?prefecture=niigata) shows how the filter is shared.

For the vertical lettering the browser uses Kōzan Aoyagi’s original [青柳衡山フォントT](https://opentype.jp/aoyagikouzanfontt), version 2.02. The file in `src/fonts/` is the unmodified OpenType asset from [Musashi System’s distribution](https://opentype.jp/bin/AoyagiKouzanTOTF.zip). It contains the brushwork for all 47 names. Each name remains Japanese text on the page.

## Catalog photography and verification

The catalog loads Kagataya's original photographs from its image host. Each detail view links to both the listing and the full, unmodified source photograph. English notes summarize the listing and do not imply firsthand club tastings or stock.

`src/bottle-outlines.json` holds the hand-traced outlines in the original 533 × 800 image coordinates. Each outline is tied to its photo filename. When the source shows several sizes, the visible outline follows the 720 ml bottle. The browser clips the surroundings and positions the photograph in the selected lighting. The glass, labels and packaging remain photographic. When a photo changes, compare the new file against the source and check the outline again.

Brand marks come from [Sakenomy](https://www.sakenomy.jp/), [Inui Saketen](https://inuisaketen.online/), [Kikuhime](https://www.kikuhime.co.jp/), [Kagamiyama](https://www.kagamiyama.jp/), [Omakase](https://omakase-global.com/) and the [National Research Institute of Brewing's Nara label collection](https://www.nrib.go.jp/sake/collection/osaka/nara.html). Hyakurakumon uses its calligraphy from an archived label. External image availability depends on the host sites.

Run `python scripts/research/verify_kagataya.py` with Python 3.12 and lxml to check current listings and photo bytes against the database. The verifier stores a successful comparison in `.cache/kagataya/verified/`. Use `--offline` to repeat it from that cache. Recheck any changed text or photograph before accepting new values. The verifier never changes the database.

Close the database editor and run the tests and build before committing. Pushing to `main` rebuilds the public site.

## Homepage

- Drag across the sky or select Spring, Summer, Autumn or Winter. The Four Seasons section follows the same selection. Swipe or use the arrows to browse Haruzake (はるざけ), Natsuzake (なつざけ), Hiyaoroshi (ひやおろし) and Shiboritate (しぼりたて). [Try the winter sake](https://kyne990323.github.io/hayashisake/?season=winter#gallery).
- Tap the water in About to create ripples. Choose Explore gatherings to see the tasting program.
- Use the header menu to turn off parallax, drifting scenery and overlapping sections. The device’s reduced motion setting takes priority.

The season controls show 春, 夏, 秋 and 冬 with English names. The seasonal bottles retain the sake styles in vertical hiragana. The landscape, seasonal bottles and tasting slip use inline SVG and CSS.

Style descriptions draw on the Japan Sake and Shochu Makers Association’s [label guide](https://japansake.or.jp/sake/en/basic/how-to-read-sake-bottle-labels/), [glossary](https://japansake.or.jp/sake/en/basic/glossary/) and [seasonal sake guide](https://japansake.or.jp/sake/en/topic/quick-guides/hiyaoroshi-enjoy-the-aroma-and-taste-of-autumn/).

## Gatherings

The [Gatherings page](https://kyne990323.github.io/hayashisake/gatherings/) shows sample tastings with typographic placeholders. Edit `upcoming` and `collections` in [src/gatherings.ts](src/gatherings.ts) to replace the examples. Each tasting has a unique ID and a list of `sakeIds` linking to the catalog. Add the public date, time and venue in `date` and `venue`, and set `preview` to false when the listing is confirmed.

Put approved images in `public/gatherings/`. For a poster, set `poster: { file: 'nara.webp', caption: 'Sake of Nara tasting poster' }`. Use the same fields for each item in a collection’s `photos` array. The first photo is its cover. Omit `file` to keep a placeholder. The build checks image filenames and catalog IDs.

## Contact

The [Contact page](https://kyne990323.github.io/hayashisake/contact/) includes a direct email link and a form. Publish only public details in [src/contact.ts](src/contact.ts). Set `wechatId` to replace the WeChat placeholder. Each entry in `otherContacts` has a label, a value and an optional link. Sake and tasting inquiries prefill an editable subject.

The form posts to [FormSubmit](https://formsubmit.co/). Confirm the first activation email in the club inbox before relying on forwarding. Repeat activation if the destination changes. The visitor's email becomes the reply address. [FormSubmit stores submissions for 30 days](https://formsubmit.co/documentation). The site does not keep its own copy. Do not commit inbox credentials, verification links or messages.

## Website plan

Dark is the default theme. Each section covers the previous one as you scroll. The navigation tracks the current section. With reduced motion enabled, the site uses a normal scrolling layout without pinning or parallax.

The homepage brings together five sections. Original event photos and dates are still to come.

| Section | Content |
| --- | --- |
| About | The host, the club and what to expect at a tasting |
| Sake | English and Japanese bottle names, brewing details, tasting notes and sources |
| Four Seasons | Seasonal sake styles and bottle artwork on the homepage |
| Gatherings | Upcoming tasting posters, event details and past tasting albums |
| Contact | Direct email, an inquiry form and a space for WeChat |

The design takes cues from fine-dining restaurant websites, with generous spacing, understated typography and original bottle photography.

## Local preview

Use Node.js 24 and npm. In an existing checkout, skip the first two commands.

```sh
git clone https://github.com/kyne990323/hayashisake.git
cd hayashisake
npm ci
npm run dev
```

Open the development URL ending in `/hayashisake/`. Edit the page in `src/pages/index.astro`, the seasonal sake styles in `src/seasons.ts` and the theme variables in `src/styles/site.css`. The landscape, Four Seasons section and menu live in `src/components/`. Interaction logic lives in `src/scripts/` and styles in `src/styles/`.

## Publishing

Run `npm run build` and `npm run preview` to check the static output locally. Pushes to `main` trigger the GitHub Pages workflow. Only the built site in `dist/` is deployed. The preview asks search engines not to index it until the club information is ready.

This repository is public. Keep drafts, guest details, private venue addresses and unpublished photos outside version control. Only commit photographs approved for publication.
