# Hayashi Sake Club

[View the club preview](https://kyne990323.github.io/hayashisake/) and select a color in the header to compare themes. Each choice can be bookmarked or shared.

- [Washi](https://kyne990323.github.io/hayashisake/?theme=washi) pairs warm ivory with vermilion.
- [Cedar](https://kyne990323.github.io/hayashisake/?theme=cedar) uses forest green, gold and a lighter serif.
- [Indigo](https://kyne990323.github.io/hayashisake/?theme=indigo) uses blue, porcelain and sans-serif headings.

## Website plan

Cedar is the default theme. Each section covers the previous one as you scroll. The navigation tracks the current section. With reduced motion enabled, the site uses a normal scrolling layout without pinning or parallax.

The homepage brings together five sections. The gallery, event calendar and host email are placeholders for now.

| Section | Content |
| --- | --- |
| About | The host, the club and what to expect at a tasting |
| Sake | English and Japanese bottle names, breweries, tasting notes and food pairings |
| Gallery | Original photographs of bottles, dishes and past gatherings |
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

Open the development URL ending in `/hayashisake/`. Edit the content and controls in `src/pages/index.astro` and the theme variables in `src/styles/site.css`. Panel styles live in `src/styles/scroll.css` and scroll behavior in `src/scripts/scroll.ts`. The sample sake note draws on [Ohmine’s description and pairing suggestions](https://store.ohmine.jp/products/137165036).

## Publishing

Run `npm run build` and `npm run preview` to check the static output locally. Pushes to `main` trigger the GitHub Pages workflow. Only the built site in `dist/` is deployed. The preview asks search engines not to index it until the club information is ready.

This repository is public. Keep drafts, guest details, private venue addresses and unpublished photos outside version control. Only commit photographs approved for publication.
