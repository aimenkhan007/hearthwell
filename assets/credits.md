# Credits and licences

Every image, font and 3D model in this repo is listed here before it is committed.

## Fonts

| Asset | Source | Licence | Used in |
| --- | --- | --- | --- |
| Bricolage Grotesque (variable, latin) | [@fontsource-variable/bricolage-grotesque](https://fontsource.org/fonts/bricolage-grotesque) from Google Fonts, by Mathieu Triay | SIL Open Font License 1.1 (`OFL-BricolageGrotesque.txt` next to the font) | WordPress theme headings; Shopify theme headings (`shopify/theme/assets/bricolage-grotesque-latin-wght-normal.woff2`) |
| Inter (variable, latin) | [@fontsource-variable/inter](https://fontsource.org/fonts/inter) from Google Fonts, by Rasmus Andersson | SIL Open Font License 1.1 | WordPress theme body text; Shopify theme body text (`shopify/theme/assets/inter-latin-wght-normal.woff2`) |

## Logos and icons

| Asset | Source | Licence |
| --- | --- | --- |
| Hearthwell wordmark and house icon (WordPress, and `shopify/theme/snippets/logo.liquid`) | Drawn for this project as inline SVG | Own work |
| UI icons (phone, menu, close, arrow; Shopify `snippets/icon.liquid` adds cart, search, chevron, plus, minus, truck, return, swatch, filter, trash) | Drawn for this project as inline SVG | Own work |
| Favicon (`assets/icons/favicon.svg`, copied to `shopify/theme/assets/favicon.svg`) and Apple touch icon (`apple-touch-icon.png`, made by `npm run og`) | The logo mark on a coloured square, drawn for this project | Own work |

## Photos

Real photos from [Pixabay](https://pixabay.com), fetched with the Pixabay API by `tools/photos-fetch.mjs` (the key is read from `.env` and never committed) and picked by hand from contact sheets: no clear faces, logos or readable text. Every photo is used under the [Pixabay Content License](https://pixabay.com/service/license-summary/), which allows free use, including commercial use, without attribution; we credit every photographer anyway, on the site's [Photo credits](https://hearthwell-remodeling.pages.dev/photo-credits/) page too. They show rooms and materials in general and are not presented as Hearthwell's own work.

`tools/photos-process.mjs` crops them, writes WebP at most 200 KB each to `assets/images/` (site photos, seeded into WordPress) and `plugins/hearthwell-core/assets/finish-picker/` (10 material textures, some tinted to each swatch colour), and records size and alt text in `assets/images/manifest.json`. The Shopify product and collection images are made from the same photos by `tools/shopify-images.mjs` (colour-tinted to each swatch for variant images). Originals are kept out of git.

<!-- photo-credits:start -->
| Photo (file) | Photographer | Source | Licence | Downloaded |
| --- | --- | --- | --- | --- |
| Bright modern kitchen with a long island and pendant lights (`hero`) | [shadowfirearts](https://pixabay.com/users/shadowfirearts-3107153/) | [Pixabay #1940174](https://pixabay.com/photos/kitchen-interior-design-room-home-1940174/) | Pixabay Content License | 2026-12-19 |
| White shaker kitchen with stone counters (`kitchen-1`) | [StockSnap](https://pixabay.com/users/StockSnap-894430/) | [Pixabay #2565105](https://pixabay.com/photos/kitchen-interior-design-indoors-2565105/) | Pixabay Content License | 2026-12-19 |
| Kitchen island with bar stools under pendant lights (`kitchen-2`) | [Giovanni_cg](https://pixabay.com/users/Giovanni_cg-1760325/) | [Pixabay #1171462](https://pixabay.com/photos/architecture-interior-furniture-1171462/) | Pixabay Content License | 2026-12-19 |
| Kitchen with dark cabinets and brass handles (`kitchen-3`) | [23555986](https://pixabay.com/users/23555986-23555986/) | [Pixabay #8403074](https://pixabay.com/photos/kitchen-cabinets-real-estate-8403074/) | Pixabay Content License | 2026-12-19 |
| Light wood kitchen with open shelves (`kitchen-4`) | [23555986](https://pixabay.com/users/23555986-23555986/) | [Pixabay #8323940](https://pixabay.com/photos/kitchen-dining-area-sink-cabinet-8323940/) | Pixabay Content License | 2026-12-19 |
| Farmhouse kitchen with a deep sink and wood counters (`kitchen-5`) | [shadowfirearts](https://pixabay.com/users/shadowfirearts-3107153/) | [Pixabay #1940177](https://pixabay.com/photos/kitchen-real-estate-interior-design-1940177/) | Pixabay Content License | 2026-12-19 |
| Modern bathroom with a walk-in shower and large tiles (`bathroom-1`) | [jeanvdmeulen](https://pixabay.com/users/jeanvdmeulen-919322/) | [Pixabay #3115450](https://pixabay.com/photos/modern-minimalist-bathroom-bath-3115450/) | Pixabay Content License | 2026-12-19 |
| Bathroom with a freestanding tub by the window (`bathroom-2`) | [manbob86](https://pixabay.com/users/manbob86-2516790/) | [Pixabay #1872193](https://pixabay.com/photos/bathroom-window-space-tub-1872193/) | Pixabay Content License | 2026-12-19 |
| Double vanity with round mirrors (`bathroom-3`) | [5460160](https://pixabay.com/users/5460160-5460160/) | [Pixabay #3563272](https://pixabay.com/photos/bathroom-blue-tile-design-white-3563272/) | Pixabay Content License | 2026-12-19 |
| Compact bathroom with patterned floor tiles (`bathroom-4`) | [EDDIE_LEE_KR](https://pixabay.com/users/EDDIE_LEE_KR-8272482/) | [Pixabay #4786777](https://pixabay.com/photos/restroom-wash-basin-seats-water-4786777/) | Pixabay Content License | 2026-12-19 |
| Hardwood planks being laid across a room (`flooring-1`) | [jactod](https://pixabay.com/users/jactod-255683/) | [Pixabay #346776](https://pixabay.com/photos/maple-flooring-wooden-wood-346776/) | Pixabay Content License | 2026-12-19 |
| Living room with new oak-look plank flooring (`flooring-2`) | [jarmoluk](https://pixabay.com/users/jarmoluk-143740/) | [Pixabay #2094645](https://pixabay.com/photos/apartment-room-house-2094645/) | Pixabay Content License | 2026-12-19 |
| Herringbone parquet floor in an empty room (`flooring-3`) | [RandyJost](https://pixabay.com/users/RandyJost-4341842/) | [Pixabay #5339245](https://pixabay.com/photos/architecture-real-estate-property-5339245/) | Pixabay Content License | 2026-12-19 |
| Wall tiles being set with spacers (`tile-1`) | [stux](https://pixabay.com/users/stux-12364/) | [Pixabay #3307033](https://pixabay.com/photos/bath-renovate-tiles-tiled-wall-3307033/) | Pixabay Content License | 2026-12-19 |
| Kitchen backsplash in glazed tile (`tile-2`) | [ginsburgconstruction](https://pixabay.com/users/ginsburgconstruction-232702/) | [Pixabay #330737](https://pixabay.com/photos/ginsburgconstruction-kitchen-3-330737/) | Pixabay Content License | 2026-12-19 |
| Row of new kitchen cabinets (`cabinets`) | [kathrina5](https://pixabay.com/users/kathrina5-2363075/) | [Pixabay #1317996](https://pixabay.com/photos/kitchen-house-cottage-1317996/) | Pixabay Content License | 2026-12-19 |
| Marble countertop with a built-in sink (`countertops`) | [Annagiang](https://pixabay.com/users/Annagiang-6970466/) | [Pixabay #3534940](https://pixabay.com/photos/marble-background-context-3534940/) | Pixabay Content License | 2026-12-19 |
| Contractor working on a home renovation (`crew-1`) | [MamaShaw](https://pixabay.com/users/MamaShaw-5136746/) | [Pixabay #2247395](https://pixabay.com/photos/painter-paint-house-indoor-2247395/) | Pixabay Content License | 2026-12-19 |
| Carpenter cutting a board on site (`crew-2`) | [toppeyjob](https://pixabay.com/users/toppeyjob-16025918/) | [Pixabay #7986789](https://pixabay.com/photos/hands-saw-carpenter-wood-cutting-7986789/) | Pixabay Content License | 2026-12-19 |
| Tools laid out on a renovation site (`crew-3`) | [Grieslightnin](https://pixabay.com/users/Grieslightnin-3193937/) | [Pixabay #1629587](https://pixabay.com/photos/hammer-nails-wood-board-tool-work-1629587/) | Pixabay Content License | 2026-12-19 |
| Room stripped back during a renovation (`crew-4`) | [jarmoluk](https://pixabay.com/users/jarmoluk-143740/) | [Pixabay #1080599](https://pixabay.com/photos/building-tiler-ceramic-tiles-1080599/) | Pixabay Content License | 2026-12-19 |
| Bright living room with a sofa and wood floor (`living-1`) | [5460160](https://pixabay.com/users/5460160-5460160/) | [Pixabay #4013531](https://pixabay.com/photos/living-room-sofa-furniture-room-4013531/) | Pixabay Content License | 2026-12-19 |
| Dining room with a wood table and pendant light (`living-2`) | [jeanvdmeulen](https://pixabay.com/users/jeanvdmeulen-919322/) | [Pixabay #3108037](https://pixabay.com/photos/dining-room-living-room-modern-3108037/) | Pixabay Content License | 2026-12-19 |
| Open-plan kitchen and living space (`living-3`) | [BM10777](https://pixabay.com/users/BM10777-54683/) | [Pixabay #185779](https://pixabay.com/photos/apartment-window-glass-wall-hallway-185779/) | Pixabay Content License | 2026-12-19 |
| Calm bedroom with wood flooring (`living-4`) | [23555986](https://pixabay.com/users/23555986-23555986/) | [Pixabay #7132435](https://pixabay.com/photos/bedroom-interior-design-7132435/) | Pixabay Content License | 2026-12-19 |
| Finished basement lounge (`living-5`) | [Pexels](https://pixabay.com/users/Pexels-2286921/) | [Pixabay #2181947](https://pixabay.com/photos/chairs-floor-furniture-indoors-2181947/) | Pixabay Content License | 2026-12-19 |
| Home office with a desk by the window (`living-6`) | [ricardorv30](https://pixabay.com/users/ricardorv30-2418232/) | [Pixabay #5517744](https://pixabay.com/photos/workplace-workspace-home-office-5517744/) | Pixabay Content License | 2026-12-19 |
| Dated kitchen before the remodel (`ba-kitchen-before`) | [652234](https://pixabay.com/users/652234-652234/) | [Pixabay #4474824](https://pixabay.com/photos/east-places-kitchen-abandoned-4474824/) | Pixabay Content License | 2026-12-19 |
| Bright kitchen after the remodel (`ba-kitchen-after`) | [23555986](https://pixabay.com/users/23555986-23555986/) | [Pixabay #8323945](https://pixabay.com/photos/kitchen-dining-area-sink-cabinet-8323945/) | Pixabay Content License | 2026-12-19 |
| Dated bathroom before the remodel (`ba-bath-before`) | [depaulus](https://pixabay.com/users/depaulus-59413/) | [Pixabay #426383](https://pixabay.com/photos/bath-bathroom-hdr-monastery-426383/) | Pixabay Content License | 2026-12-19 |
| Fresh bathroom after the remodel (`ba-bath-after`) | [stellalunacypress](https://pixabay.com/users/stellalunacypress-12204978/) | [Pixabay #4130000](https://pixabay.com/photos/bathroom-remodel-modern-remodeling-4130000/) | Pixabay Content License | 2026-12-19 |
| Worn floor before refinishing (`ba-floor-before`) | [FrankyFromGermany](https://pixabay.com/users/FrankyFromGermany-64960/) | [Pixabay #540833](https://pixabay.com/photos/room-empty-abandoned-window-540833/) | Pixabay Content License | 2026-12-19 |
| Room with a new wood floor (`ba-floor-after`) | [boixperales](https://pixabay.com/users/boixperales-15057294/) | [Pixabay #4799243](https://pixabay.com/photos/interior-design-living-room-home-4799243/) | Pixabay Content License | 2026-12-19 |
| Glazed ceramic tiles, close up (`mat-tile-1`) | [StockSnap](https://pixabay.com/users/StockSnap-894430/) | [Pixabay #2617112](https://pixabay.com/photos/tiles-shapes-texture-pattern-art-2617112/) | Pixabay Content License | 2026-12-19 |
| Small mosaic tiles, close up (`mat-tile-2`) | [Pexels](https://pixabay.com/users/Pexels-2286921/) | [Pixabay #1846980](https://pixabay.com/photos/tiles-backdrop-bathroom-ceramic-1846980/) | Pixabay Content License | 2026-12-19 |
| Large porcelain floor tiles (`mat-tile-3`) | [Annagiang](https://pixabay.com/users/Annagiang-6970466/) | [Pixabay #3535011](https://pixabay.com/photos/marble-background-context-3535011/) | Pixabay Content License | 2026-12-19 |
| Terracotta floor tiles (`mat-tile-4`) | [MabelAmber](https://pixabay.com/users/MabelAmber-1377835/) | [Pixabay #3110237](https://pixabay.com/photos/brick-paving-brickwork-street-3110237/) | Pixabay Content License | 2026-12-19 |
| Subway tile wall (`mat-tile-5`) | [Brett_Hondow](https://pixabay.com/users/Brett_Hondow-49958/) | [Pixabay #248638](https://pixabay.com/photos/tiles-tile-gray-square-pattern-248638/) | Pixabay Content License | 2026-12-19 |
| Oak floor planks, close up (`mat-wood-1`) | [Pexels](https://pixabay.com/users/Pexels-2286921/) | [Pixabay #1853417](https://pixabay.com/photos/wooden-floor-backdrop-background-1853417/) | Pixabay Content License | 2026-12-19 |
| Herringbone parquet, close up (`mat-wood-2`) | [anaterate](https://pixabay.com/users/anaterate-2348028/) | [Pixabay #3097484](https://pixabay.com/photos/template-tile-floor-wood-tile-wood-3097484/) | Pixabay Content License | 2026-12-19 |
| Wide wood planks, close up (`mat-wood-3`) | [Daria-Yakovleva](https://pixabay.com/users/Daria-Yakovleva-3938704/) | [Pixabay #2045380](https://pixabay.com/photos/wood-boards-texture-wooden-brown-2045380/) | Pixabay Content License | 2026-12-19 |
| Paint roller on a freshly painted wall (`mat-paint`) | [dokudokunomi](https://pixabay.com/users/dokudokunomi-57741740/) | [Pixabay #10500206](https://pixabay.com/photos/paint-roller-construction-tool-10500206/) | Pixabay Content License | 2026-12-19 |
| Kitchen faucet over a sink (`mat-faucet-1`) | [olkbp](https://pixabay.com/users/olkbp-1013994/) | [Pixabay #791172](https://pixabay.com/photos/tap-black-faucet-kitchen-sink-791172/) | Pixabay Content License | 2026-12-19 |
| Bathroom basin faucet (`mat-faucet-2`) | [mowbraycourthotel](https://pixabay.com/users/mowbraycourthotel-40726739/) | [Pixabay #8688132](https://pixabay.com/photos/bathroom-faucet-sink-tap-water-8688132/) | Pixabay Content License | 2026-12-19 |
| Cabinet pull on a painted door (`mat-hardware-1`) | [Jacky5202008](https://pixabay.com/users/Jacky5202008-4852199/) | [Pixabay #3415717](https://pixabay.com/photos/shake-handshandle-restoring-3415717/) | Pixabay Content License | 2026-12-19 |
| Round metal knob, close up (`mat-hardware-2`) | [congerdesign](https://pixabay.com/users/congerdesign-509903/) | [Pixabay #3293601](https://pixabay.com/photos/wooden-door-door-handle-door-knob-3293601/) | Pixabay Content License | 2026-12-19 |
| Bathroom vanity with a basin (`mat-vanity`) | [qimono](https://pixabay.com/users/qimono-1962238/) | [Pixabay #3245330](https://pixabay.com/photos/bathroom-modern-design-lighting-3245330/) | Pixabay Content License | 2026-12-19 |
| Stone countertop surface, close up (`mat-stone`) | [North_Studio](https://pixabay.com/users/North_Studio-5516381/) | [Pixabay #2362262](https://pixabay.com/photos/marble-texture-white-pattern-art-2362262/) | Pixabay Content License | 2026-12-19 |
| Tile and stone samples laid out on a table (`store-hero`) | [martynaszulist](https://pixabay.com/users/martynaszulist-1055898/) | [Pixabay #1508277](https://pixabay.com/photos/pattern-the-palette-web-1508277/) | Pixabay Content License | 2026-12-19 |
| Shelves of tile and flooring samples (`store-2`) | [martynaszulist](https://pixabay.com/users/martynaszulist-1055898/) | [Pixabay #1508273](https://pixabay.com/photos/the-interior-of-the-arrangement-1508273/) | Pixabay Content License | 2026-12-19 |
| Rain shower head in a tiled shower (`shower`) | [ReinhardThrainer](https://pixabay.com/users/ReinhardThrainer-10943633/) | [Pixabay #5724716](https://pixabay.com/photos/shower-head-shower-bathroom-water-5724716/) | Pixabay Content License | 2026-12-19 |
| concrete wall texture (`texture-concrete`) | [PIRO4D](https://pixabay.com/users/PIRO4D-2707530/) | [Pixabay #1504364](https://pixabay.com/photos/texture-rough-plaster-plaster-wall-1504364/) | Pixabay Content License | 2026-12-19 |
<!-- photo-credits:end -->

## Other images

| Asset | Source | Licence |
| --- | --- | --- |
| `plugins/hearthwell-core/assets/og/*.jpg` (link-preview cards, 1200x630) | Rendered by `tools/og.mjs` from the photos above, with the Bricolage Grotesque and Inter fonts listed here and the own-work logo | Photos: Pixabay Content License; layout: own work |
| `shopify/seed/images/*.jpg` (Shopify product, collection and home images, 1200x1200 or wider) | Made by `tools/shopify-images.mjs` from the photos above: crops, and colour tints for each finish. Not committed: `npm run shopify:images` makes them again | Pixabay Content License |
| `docs/portfolio/shopify/*` and `docs/screenshots/*` (screenshots) | Screenshots of this project's own sites, taken with Playwright and with the Claude Chrome extension | Own work |

## Code libraries

Bundled into `dist/chunks/motion-*.js`, loaded only when the visitor has not asked for reduced motion.

| Library | Version | Licence |
| --- | --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis) smooth scroll | 1.3.30 | MIT |
| [GSAP](https://gsap.com) with ScrollTrigger | 3.15.1 | GSAP Standard License, free for all use including commercial |

Development tools (not shipped to visitors): Shopify CLI with Theme Check (MIT), Lighthouse (Apache 2.0), axe-core via @axe-core/playwright (MPL 2.0), Playwright (Apache 2.0), WordPress Playground CLI (GPL 2.0), esbuild (MIT), sharp (Apache 2.0).

## 3D models

| Asset | Source | Licence |
| --- | --- | --- |
| `shopify/seed/models/*.glb` (7 Shopify product models: faucet-basin 65 KB, faucet-bridge 93 KB, faucet-pulldown 93 KB, faucet-wall 35 KB, faucet-widespread 110 KB, shower-set 70 KB, vanity-24 44 KB; for the 6 faucets and the 24-inch vanity) | Built from simple shapes (lathe, tube and box) by `tools/shopify-models.mjs` for this project, written as glTF binary with no textures. Not committed: `npm run shopify:seed` rebuilds them before upload | Own work |

The 3D viewer itself is Shopify's model-viewer, loaded from Shopify's CDN through `Shopify.loadFeatures` and not stored in this repo.
