# Dream City Studio — logo and website design (colour edition)

A logo system and an animated one-page website design for **Dream City Studio**, a Portland-based AI & 3D company. This is a look-and-feel design, not a finished site: the copy is placeholder and nothing is deployed.

The visual language comes from one source only: the lab's `MotionDesign/` film (*Almost There / Happy Fun*) — cut paper, kinetic type, halftone print, starlight and stained glass. Nothing here is based on the lab's other projects.

Status: design approved by Ken on 2026-11-16, with "STUDIO" added under the big DREAM CITY as the final change.

## How to view it

Everything is plain HTML, CSS and JavaScript. There is no build step and no dependencies to install.

```bash
node serve.cjs
```

Then open `http://127.0.0.1:4410/`. The two pages are:

| Page | What it is |
| --- | --- |
| `index.html` | The website design: five scrolling chapters |
| `logo.html` | The logo sheet: animated mark, variants, lockups, alphabet, colour, type, file list |

The logo sheet is easy to miss — it is only linked from "The logo" in the site footer.

Opening the HTML files directly from disk mostly works, but use the server so the reel videos load properly. The site needs an internet connection for its two Google Fonts.

## The logo

**The idea.** The mark is a capital D cut from two pieces of paper: a tower with lit windows for the stem (City) and a rising sun of nested arcs for the bowl (Dream), plus one four-point star. Lying on its back it is a sunrise over a skyline; standing up it is the initial. The site's preloader and the logo sheet both play that sunrise-to-D animation.

**The wordmark.** DREAM CITY with STUDIO beneath it, set in a custom cut-paper alphabet drawn for this project. It has twelve letters only — D R E A M C I T Y S U O — so it is not a font and cannot set other words without drawing more glyphs.

**Files in `logo/`** (all SVG, all generated — see "Changing the logo" below):

| File | Use |
| --- | --- |
| `mark-on-light.svg`, `mark-on-dark.svg` | Full-colour mark with paper shadows, for light and dark grounds |
| `mark-flat.svg` | Full colour without shadows, for small sizes (under about 72 px) |
| `mark-mono-ink.svg`, `mark-mono-paper.svg` | One-colour mark |
| `lockup-horizontal-on-light.svg`, `-on-dark.svg` | Mark + DREAM CITY + STUDIO + "AI & 3D — PORTLAND" line |
| `lockup-stacked-on-light.svg`, `-on-dark.svg` | Mark above DREAM CITY / STUDIO |
| `wordmark-ink.svg`, `wordmark-paper.svg`, `wordmark-multi.svg` | DREAM CITY lettering on its own |
| `app-icon-night.svg`, `app-icon-paper.svg` | Rounded-square icons; the night one is the favicon |

## Colour and type

| Name | Hex | Role in the film |
| --- | --- | --- |
| ink | `#24143F` | type, trunks, the tower |
| paper | `#F6EEDC` | cut paper |
| pink | `#FF5C9E` | the hills |
| orange | `#FF7733` | sun rays |
| yellow | `#FFC72E` | the sun |
| teal | `#17B2A4` | the sea |
| green | `#2FA35A` | the tree |
| cobalt | `#2A4BE6` | the drop |
| purple | `#6B3BD6` | the whale |
| lilac | `#C9A2F2` | felt sky |
| night | `#1A1160` | night sky |

The site adds four section grounds in `css/site.css`: sky `#27AEA6`, rose `#FF6FAE`, print `#F3E8CC`, glass `#1E0F52`.

Type is two Google Fonts: **Bricolage Grotesque** (800, slightly condensed) for headlines and tracked caps labels, and **Fraunces italic** for the bracketed asides such as "(there, there.)". Fallbacks are Arial Black and Georgia.

## The website design

The page borrows the film's structure: one material per chapter, joined by a running header ("— 01, in which everything is paper … p. 1") that rewrites itself as you scroll.

| # | Chapter | What happens |
| --- | --- | --- |
| 01 | Paper | Cut-paper city on rolling hills, spinning sun, hanging clouds, paper waves; the wordmark drops in letter by letter |
| 02 | Type | Hot pink, pinwheel sun, giant outlined "DREAM", five wavy bands of scrolling type |
| 03 | Print | Halftone paper, registration marks, misprinted headline, pinned horizontal reel of eight taped cards |
| 04 | Light | Night sky on a canvas; the D draws itself as a constellation as you scroll |
| 05 | Glass | Rotating stained-glass rose window with the mark at its centre; contact and footer |

Smaller behaviours that are easy to miss:

- A blue water drop follows the cursor and grows into a labelled button over cards and links.
- Hero and footer letters hop and take their colour on hover.
- Reel cards tilt in 3D, drop their halftone screen and play a short loop on hover.
- The header hides while scrolling down and returns on scroll-up or at each new chapter.
- Hovering the header mark tips it back into a sunrise.
- Below 760 px the reel becomes a normal swipeable row and the wordmark stacks.
- With "reduce motion" switched on, the preloader is skipped and the animations are effectively off.

## Where things live

| File | What it does |
| --- | --- |
| `js/brand.js` | Single source for the palette, the mark, the alphabet and the lockups. Runs in the browser and in Node |
| `logo/build.cjs` | Writes the 14 SVGs in `logo/` from `brand.js` |
| `js/scenes.js` | Draws every scene in code: the paper city, waves, pinwheel, rose window, starfield and constellation |
| `js/site.js` | Page behaviour: preloader, running header, reveals, parallax, pinned reel, cursor drop |
| `css/site.css` | All styles; colour and font tokens are at the top |
| `media/` | Eight stills and eight 5-second silent loops (about 4.8 MB) for the reel |
| `serve.cjs` | Local preview server on port 4410 |
| `.claude/launch.json` | Preview config for Claude Code; safe to ignore otherwise |

**Changing the logo.** Do not edit the SVGs by hand. Edit the geometry or colours in `js/brand.js`, then run:

```bash
node logo/build.cjs
```

The site and logo sheet read `brand.js` directly, so they update on reload.

**The paper city is seeded.** The same buildings and trees appear on every load. To get a different city, change the seed numbers (11, 23, 37) in `buildHero` in `js/scenes.js`.

**The reel media.** The stills and loops were cut with ffmpeg from the eight shots in `MotionDesign/s01`–`s08`, five seconds from 55% of the way through each shot, scaled to 960 px wide. They are copies; the film files are untouched.

## Not real yet

- All copy is invented, including the manifesto, the six capabilities and the captions.
- `hello@dreamcity.studio` is a placeholder address. The Instagram and Vimeo links go nowhere.
- The eight reel cards are shots from one film, labelled by material (ink, ribbon, halftone, felt, type, light, paper, glass). They are not eight client projects.
- Nothing has been tested outside the Chromium preview pane, so Safari and Firefox are unchecked.

## Open items for the next designer

- The header label and the big footer wordmark still read "Dream City" without "Studio".
- The three standalone `wordmark-*.svg` files are DREAM CITY only; there is no standalone wordmark with STUDIO.
- There are no PNG or PDF exports of the logo, and no social or favicon raster sizes.
- The "AI & 3D — PORTLAND" line in the horizontal lockup is live Arial text, not outlines.
- Clear-space and minimum-size rules are not written down; the logo sheet only shows sizes from 128 px to 20 px.
