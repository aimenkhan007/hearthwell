// Hearthwell Supply demo catalogue: 40 fictional products. Names, descriptions and prices
// are invented for this portfolio project. Images are drawn by tools/shopify-images.mjs.
//
// Each colour or finish is [name, hex, colour family]. Products with `sample: true` get a
// second option "Purchase" with a $0 "Free sample" variant next to the full box.

export const VENDOR = 'Hearthwell Supply';

// Finishes shared by hardware and fixtures.
const BRASS = ['Brushed brass', '#B8913F', 'Gold'];
const BLACK = ['Matte black', '#2A2A2A', 'Black'];
const NICKEL = ['Satin nickel', '#A7A9AA', 'Silver'];
const BRONZE = ['Aged bronze', '#5B4632', 'Bronze'];
const CHROME = ['Polished chrome', '#C9CDD0', 'Silver'];

const flooring = [
  {
    handle: 'hollis-engineered-oak-plank',
    title: 'Hollis Engineered Oak Plank',
    art: { kind: 'planks', width: 7 },
    material: 'Engineered oak, 3 mm wear layer',
    finish: ['Matte lacquer'],
    coverage: 22.6,
    price: 129,
    rooms: ['living', 'kitchen'],
    bestSeller: true,
    colours: [
      ['Honey', '#C89A5B', 'Brown'],
      ['Natural', '#D8B98A', 'Beige'],
      ['Smoked', '#8A6A4C', 'Brown'],
      ['Ash grey', '#A9A39A', 'Grey'],
    ],
    text: 'A 7-inch oak plank with a real oak top layer that can be sanded once in its life. The matte lacquer hides footprints and keeps the grain looking like wood, not plastic.',
  },
  {
    handle: 'larkfield-wide-plank-oak',
    title: 'Larkfield Wide Plank Oak',
    art: { kind: 'planks', width: 10 },
    material: 'Engineered oak, 4 mm wear layer',
    finish: ['Brushed oil'],
    coverage: 24.2,
    price: 159,
    rooms: ['living'],
    colours: [
      ['Raw', '#DCC4A0', 'Beige'],
      ['Walnut', '#6E4E36', 'Brown'],
      ['White wash', '#E6DCCB', 'White'],
    ],
    text: 'Wide 9.5-inch boards brushed to lift the grain, then oiled. Fewer seams make a room feel larger. Re-oil high-traffic areas once a year.',
  },
  {
    handle: 'brookmere-luxury-vinyl-plank',
    title: 'Brookmere Luxury Vinyl Plank',
    art: { kind: 'planks', width: 7 },
    material: 'Rigid core luxury vinyl, 20 mil wear layer',
    finish: ['Low sheen'],
    coverage: 23.8,
    price: 74,
    rooms: ['kitchen', 'bathroom', 'living'],
    bestSeller: true,
    colours: [
      ['Driftwood', '#B8A68E', 'Beige'],
      ['Hazel', '#9B7653', 'Brown'],
      ['Fog', '#C9C4BB', 'Grey'],
      ['Espresso', '#4E3B2E', 'Brown'],
    ],
    text: 'A waterproof click-together plank for kitchens and bathrooms. The rigid core bridges small dips in the subfloor, and the attached pad softens footsteps.',
  },
  {
    handle: 'tidewell-waterproof-vinyl-plank',
    title: 'Tidewell Waterproof Vinyl Plank',
    art: { kind: 'planks', width: 6 },
    material: 'Stone-polymer core vinyl',
    finish: ['Embossed matte'],
    coverage: 21.5,
    price: 68,
    rooms: ['bathroom', 'kitchen'],
    colours: [
      ['Sand', '#D3C2A3', 'Beige'],
      ['Harbour', '#8F8A80', 'Grey'],
      ['Pecan', '#A57852', 'Brown'],
    ],
    text: 'A dense stone-polymer core that stays flat in rooms with big temperature swings. The embossed surface follows the printed grain for a little grip underfoot.',
  },
  {
    handle: 'copse-laminate-plank',
    title: 'Copse Laminate Plank',
    art: { kind: 'planks', width: 7 },
    material: 'AC4 laminate on HDF core',
    finish: ['Textured matte'],
    coverage: 19.9,
    price: 46,
    rooms: ['living'],
    colours: [
      ['Maple', '#D9B88C', 'Beige'],
      ['Chestnut', '#8C5E3C', 'Brown'],
      ['Slate', '#77736C', 'Grey'],
    ],
    text: 'A hard-wearing laminate rated for busy homes. Good for living rooms and bedrooms on a budget; keep it out of bathrooms.',
  },
  {
    handle: 'ellery-herringbone-oak',
    title: 'Ellery Herringbone Oak',
    art: { kind: 'herringbone' },
    material: 'Engineered oak, herringbone blocks',
    finish: ['Matte lacquer'],
    coverage: 16.2,
    price: 149,
    rooms: ['living'],
    colours: [
      ['Natural', '#D2B184', 'Beige'],
      ['Smoked', '#7F6248', 'Brown'],
      ['Blonde', '#E4CFA6', 'Beige'],
    ],
    text: 'Short oak blocks in left and right pieces for a classic herringbone. Plan on extra waste for the border cuts; the calculator adds 10%, and herringbone often needs 15%.',
  },
  {
    handle: 'marrow-cork-floating-floor',
    title: 'Marrow Cork Floating Floor',
    art: { kind: 'cork' },
    material: 'Cork on HDF core',
    finish: ['Matte varnish'],
    coverage: 21.3,
    price: 89,
    rooms: ['kitchen', 'living'],
    colours: [
      ['Natural', '#B98E5E', 'Brown'],
      ['Ember', '#8E5A3A', 'Brown'],
      ['Sandstone', '#CFB58E', 'Beige'],
    ],
    text: 'Warm and quiet underfoot, and kinder to dropped glasses than tile. A favourite for kitchens where people stand for a long time.',
  },
  {
    handle: 'hearthside-hickory-plank',
    title: 'Hearthside Hickory Plank',
    art: { kind: 'planks', width: 6 },
    material: 'Engineered hickory',
    finish: ['Hand-scraped oil'],
    coverage: 20,
    price: 139,
    rooms: ['living'],
    colours: [
      ['Saddle', '#9A6B45', 'Brown'],
      ['Fawn', '#C49C74', 'Beige'],
      ['Charcoal', '#4C4540', 'Black'],
    ],
    text: 'Hickory has strong colour changes from board to board. The hand-scraped surface hides dents from dogs and kids.',
  },
  {
    handle: 'wyncote-bamboo-plank',
    title: 'Wyncote Bamboo Plank',
    art: { kind: 'planks', width: 5 },
    material: 'Strand-woven bamboo',
    finish: ['Satin'],
    coverage: 23.3,
    price: 84,
    rooms: ['kitchen', 'living'],
    colours: [
      ['Caramel', '#B07A45', 'Brown'],
      ['Natural', '#D6B47E', 'Beige'],
      ['Tiger', '#8F6238', 'Brown'],
    ],
    text: 'Bamboo fibres pressed under high pressure into a plank harder than most oak. A satin finish with a fine, even grain.',
  },
  {
    handle: 'penrose-click-vinyl-tile',
    title: 'Penrose Click Vinyl Tile',
    art: { kind: 'stone', w: 24, h: 12 },
    material: 'Rigid core vinyl tile, 12 x 24 in',
    finish: ['Stone texture'],
    coverage: 24,
    price: 79,
    rooms: ['bathroom', 'powder-room'],
    colours: [
      ['Limestone', '#D8D2C6', 'Beige'],
      ['Basalt', '#5E5E5C', 'Grey'],
      ['Travertine', '#CDB89A', 'Beige'],
    ],
    text: 'The look of stone tile without grout lines to scrub. Clicks together over the old floor in most bathrooms.',
  },
];

const tile = [
  {
    handle: 'arden-gloss-subway-tile',
    title: 'Arden Gloss Subway Tile 3 x 6',
    art: { kind: 'subway', wall: true },
    material: 'Ceramic, 3 x 6 in',
    finish: ['Gloss'],
    coverage: 10.8,
    price: 32,
    rooms: ['kitchen', 'bathroom'],
    bestSeller: true,
    colours: [
      ['White', '#F4F1EA', 'White'],
      ['Sage', '#A9B8A0', 'Green'],
      ['Clay', '#C98463', 'Red'],
      ['Ink', '#2F3A45', 'Blue'],
    ],
    text: 'The classic backsplash tile with a soft, slightly cushioned edge. Lay it in running bond, stacked or in a herringbone.',
  },
  {
    handle: 'holloway-zellige-look-tile',
    title: 'Holloway Zellige-Look Tile 4 x 4',
    art: { kind: 'square', size: 4, wall: true, uneven: true },
    material: 'Glazed ceramic, 4 x 4 in',
    finish: ['Uneven gloss'],
    coverage: 5.4,
    price: 46,
    rooms: ['kitchen', 'bathroom', 'powder-room'],
    colours: [
      ['Chalk', '#EEE8DC', 'White'],
      ['Ocean', '#4F7B86', 'Blue'],
      ['Terracotta', '#B8653F', 'Red'],
    ],
    text: 'Each tile has a slightly wavy face and varied glaze, so the wall catches light like handmade tile. Expect small colour changes; that is the point.',
  },
  {
    handle: 'penn-hex-mosaic',
    title: 'Penn Hex Mosaic 2 in',
    art: { kind: 'hex' },
    material: 'Porcelain mosaic on mesh sheets',
    finish: ['Matte'],
    coverage: 9.6,
    price: 38,
    rooms: ['bathroom', 'powder-room'],
    colours: [
      ['White', '#EFEDE8', 'White'],
      ['Black', '#2B2B2B', 'Black'],
      ['Pebble', '#9A9893', 'Grey'],
    ],
    text: 'Small matte hexagons on 12-inch mesh sheets. The many grout lines give good grip on a shower or bathroom floor.',
  },
  {
    handle: 'greystone-porcelain-24',
    title: 'Greystone Porcelain 24 x 24',
    art: { kind: 'square', size: 24 },
    material: 'Rectified porcelain, 24 x 24 in',
    finish: ['Honed'],
    coverage: 15.5,
    price: 62,
    rooms: ['bathroom', 'kitchen', 'living'],
    colours: [
      ['Ash', '#BEBAB2', 'Grey'],
      ['Ivory', '#E5DFD2', 'White'],
      ['Graphite', '#555454', 'Grey'],
    ],
    text: 'Large, straight-edged tiles that can be laid with a thin grout line for a calm, almost seamless floor.',
  },
  {
    handle: 'fenwick-terracotta-square',
    title: 'Fenwick Terracotta Square 8 x 8',
    art: { kind: 'square', size: 8, uneven: true },
    material: 'Unglazed terracotta, 8 x 8 in',
    finish: ['Sealed matte'],
    coverage: 10.7,
    price: 54,
    rooms: ['kitchen', 'living'],
    colours: [
      ['Rust', '#B5603A', 'Red'],
      ['Blush', '#CF9A7E', 'Red'],
      ['Sand', '#D6B48A', 'Beige'],
    ],
    text: 'Warm clay tiles that age well. Seal them before grouting and again every few years.',
  },
  {
    handle: 'morrow-marble-look-porcelain',
    title: 'Morrow Marble-Look Porcelain 12 x 24',
    art: { kind: 'marble', w: 24, h: 12 },
    material: 'Porcelain, 12 x 24 in',
    finish: ['Polished'],
    coverage: 15.5,
    price: 58,
    rooms: ['bathroom'],
    colours: [
      ['Carrara', '#ECEAE5', 'White'],
      ['Calacatta', '#F0E9DC', 'White'],
      ['Nero', '#2E2D2C', 'Black'],
    ],
    text: 'Printed porcelain with marble-style veining and none of the staining. Polished, so use it on walls or with a rug on floors.',
  },
  {
    handle: 'linden-stack-tile',
    title: 'Linden Vertical Stack Tile 2 x 8',
    art: { kind: 'stack', wall: true },
    material: 'Glazed porcelain, 2 x 8 in',
    finish: ['Satin'],
    coverage: 7.8,
    price: 42,
    rooms: ['bathroom', 'kitchen', 'powder-room'],
    colours: [
      ['Moss', '#6F7F5A', 'Green'],
      ['Fog', '#CFCFC8', 'Grey'],
      ['Navy', '#2E3E55', 'Blue'],
    ],
    text: 'Slim tiles stacked in vertical rows make a low ceiling feel taller. Lovely behind a vanity or as a shower niche.',
  },
  {
    handle: 'bellmore-fish-scale-tile',
    title: 'Bellmore Fish-Scale Tile',
    art: { kind: 'scallop', wall: true },
    material: 'Glazed ceramic',
    finish: ['Gloss'],
    coverage: 6,
    price: 49,
    rooms: ['powder-room', 'bathroom'],
    colours: [
      ['Seafoam', '#9EC3B8', 'Green'],
      ['Pearl', '#ECE6DA', 'White'],
      ['Cobalt', '#2D4F8A', 'Blue'],
    ],
    text: 'Scalloped tiles for a feature wall in a small room. A powder room only needs a few boxes.',
  },
];

const hardware = [
  {
    handle: 'coppice-bar-pull-128',
    title: 'Coppice Bar Pull 128 mm',
    art: { kind: 'bar', length: 0.34 },
    material: 'Solid brass',
    price: 14,
    rooms: ['kitchen'],
    bestSeller: true,
    finishes: [BRASS, BLACK, NICKEL, BRONZE],
    text: 'A slim round bar pull with 128 mm between screw holes. Fits most drawer fronts and doors up to 24 inches wide.',
  },
  {
    handle: 'coppice-bar-pull-256',
    title: 'Coppice Bar Pull 256 mm',
    art: { kind: 'bar', length: 0.56 },
    material: 'Solid brass',
    price: 19,
    rooms: ['kitchen'],
    finishes: [BRASS, BLACK, NICKEL, BRONZE],
    text: 'The longer Coppice pull for wide drawers and tall pantry doors. 256 mm between screw holes.',
  },
  {
    handle: 'arlo-round-knob',
    title: 'Arlo Round Knob 32 mm',
    art: { kind: 'knob' },
    material: 'Zinc alloy',
    price: 7.5,
    rooms: ['kitchen', 'bathroom'],
    finishes: [BRASS, BLACK, NICKEL],
    text: 'A simple domed knob with one screw. Easy to fit on doors that never had hardware.',
  },
  {
    handle: 'wren-cup-pull',
    title: 'Wren Cup Pull',
    art: { kind: 'cup' },
    material: 'Zinc alloy',
    price: 11,
    rooms: ['kitchen'],
    finishes: [BRASS, BLACK, NICKEL, BRONZE],
    text: 'A bin-style cup pull with a farmhouse feel. 76 mm between screw holes.',
  },
  {
    handle: 'thatcher-t-knob',
    title: 'Thatcher T-Knob',
    art: { kind: 'tknob' },
    material: 'Solid brass',
    price: 9,
    rooms: ['kitchen', 'bathroom'],
    finishes: [BRASS, BLACK, NICKEL],
    text: 'A small T-shaped knob that is easy to grip. Pairs with Coppice bar pulls in the same finish.',
  },
  {
    handle: 'merrow-edge-pull',
    title: 'Merrow Edge Pull 100 mm',
    art: { kind: 'edge' },
    material: 'Aluminium',
    price: 12.5,
    rooms: ['kitchen'],
    finishes: [BLACK, NICKEL, BRASS],
    text: 'A low-profile pull that fixes to the top edge of a door or drawer, for a near handle-free look.',
  },
  {
    handle: 'ashby-appliance-pull',
    title: 'Ashby Appliance Pull 300 mm',
    art: { kind: 'bar', length: 0.7, heavy: true },
    material: 'Stainless steel',
    price: 34,
    rooms: ['kitchen'],
    finishes: [NICKEL, BLACK, BRASS],
    text: 'A sturdy, thicker pull for panel-ready fridges and dishwashers. Mounting screws for appliance panels included.',
  },
  {
    handle: 'lark-ring-pull',
    title: 'Lark Ring Pull',
    art: { kind: 'ring' },
    material: 'Solid brass',
    price: 13,
    rooms: ['bathroom', 'powder-room'],
    finishes: [BRASS, BRONZE, BLACK],
    text: 'A drop ring on a round backplate. Small enough for vanity drawers, with a little old-house charm.',
  },
  {
    handle: 'saddle-leather-tab-pull',
    title: 'Saddle Leather Tab Pull',
    art: { kind: 'tab' },
    material: 'Vegetable-tanned leather with brass screws',
    price: 16,
    rooms: ['kitchen'],
    finishes: [
      ['Tan', '#A86B3C', 'Brown'],
      ['Black', '#2A2A2A', 'Black'],
      ['Oxblood', '#6B2A26', 'Red'],
    ],
    text: 'A soft leather loop held by two brass screws. The leather darkens with use.',
  },
  {
    handle: 'pemberton-knurled-knob',
    title: 'Pemberton Knurled Knob',
    art: { kind: 'knurled' },
    material: 'Solid brass',
    price: 12,
    rooms: ['kitchen', 'bathroom'],
    finishes: [BRASS, BLACK, NICKEL],
    text: 'A cylinder knob with a fine knurled grip around the edge. Feels as good as it looks.',
  },
];

const faucets = [
  {
    handle: 'calder-bridge-kitchen-faucet',
    title: 'Calder Bridge Kitchen Faucet',
    art: { kind: 'bridge' },
    material: 'Solid brass body, ceramic disc cartridges',
    price: 289,
    rooms: ['kitchen'],
    bestSeller: true,
    model: 'faucet-bridge',
    finishes: [BRASS, NICKEL, BLACK, CHROME],
    text: 'Two cross handles joined by a bridge, with a tall gooseneck spout. Needs a three-hole sink or counter.',
  },
  {
    handle: 'ridley-pull-down-kitchen-faucet',
    title: 'Ridley Pull-Down Kitchen Faucet',
    art: { kind: 'pulldown' },
    material: 'Solid brass body, braided hose',
    price: 239,
    rooms: ['kitchen'],
    model: 'faucet-pulldown',
    finishes: [NICKEL, BLACK, BRASS, CHROME],
    text: 'A single-lever faucet with a pull-down spray head that docks back with a magnet. One hole.',
  },
  {
    handle: 'ovid-single-hole-basin-faucet',
    title: 'Ovid Single-Hole Basin Faucet',
    art: { kind: 'basin' },
    material: 'Solid brass body',
    price: 149,
    rooms: ['bathroom', 'powder-room'],
    model: 'faucet-basin',
    finishes: [BRASS, BLACK, CHROME],
    text: 'A compact single-lever basin faucet with a low-flow aerator. Pop-up drain included.',
  },
  {
    handle: 'halden-widespread-basin-faucet',
    title: 'Halden Widespread Basin Faucet',
    art: { kind: 'widespread' },
    material: 'Solid brass body, ceramic disc cartridges',
    price: 199,
    rooms: ['bathroom'],
    model: 'faucet-widespread',
    finishes: [NICKEL, BRASS, BLACK],
    text: 'A spout with two separate lever handles, for vanities drilled with three holes 8 inches apart.',
  },
  {
    handle: 'stour-wall-mount-basin-faucet',
    title: 'Stour Wall-Mount Basin Faucet',
    art: { kind: 'wall' },
    material: 'Solid brass body, rough-in valve included',
    price: 179,
    rooms: ['powder-room', 'bathroom'],
    model: 'faucet-wall',
    finishes: [BRASS, BLACK, CHROME],
    text: 'Frees up counter space on a small vanity. Plan it before the wall is closed: the valve goes in the wall.',
  },
  {
    handle: 'merle-thermostatic-shower-set',
    title: 'Merle Thermostatic Shower Set',
    art: { kind: 'shower' },
    material: 'Solid brass, thermostatic valve',
    price: 349,
    rooms: ['bathroom'],
    model: 'shower-set',
    finishes: [CHROME, BLACK, BRASS],
    text: 'A 9-inch rain head, a hand shower on a slide rail and a thermostatic valve that holds the temperature steady.',
  },
];

const VANITY = {
  forest: ['Forest green', '#2F4A3F', 'Green'],
  oak: ['Natural oak', '#C29A68', 'Brown'],
  white: ['Soft white', '#EDEBE4', 'White'],
  navy: ['Navy', '#2E3B4E', 'Blue'],
};

const vanities = [
  {
    handle: 'hearth-24-single-vanity',
    title: 'Hearth 24 in Single Vanity',
    art: { kind: 'vanity', width: 0.42, doors: 2 },
    material: 'Solid oak frame, quartz top, ceramic basin',
    price: 649,
    rooms: ['powder-room', 'bathroom'],
    bestSeller: true,
    model: 'vanity-24',
    colours: [VANITY.forest, VANITY.oak, VANITY.white],
    text: 'A small vanity with two soft-close doors and a quartz top with an undermount basin. Faucet sold separately.',
  },
  {
    handle: 'hearth-36-single-vanity',
    title: 'Hearth 36 in Single Vanity',
    art: { kind: 'vanity', width: 0.6, doors: 2, drawers: 1 },
    material: 'Solid oak frame, quartz top, ceramic basin',
    price: 849,
    rooms: ['bathroom'],
    colours: [VANITY.forest, VANITY.oak, VANITY.white, VANITY.navy],
    text: 'Two doors and a side bank of drawers for the things that never fit in a cabinet.',
  },
  {
    handle: 'hearth-60-double-vanity',
    title: 'Hearth 60 in Double Vanity',
    art: { kind: 'vanity', width: 0.86, doors: 4, basins: 2 },
    material: 'Solid oak frame, quartz top, two ceramic basins',
    price: 1390,
    rooms: ['bathroom'],
    colours: [VANITY.forest, VANITY.oak, VANITY.white, VANITY.navy],
    text: 'Two basins and four doors for a shared main bathroom. Faucets sold separately.',
  },
  {
    handle: 'pell-wall-hung-vanity-30',
    title: 'Pell Wall-Hung Vanity 30 in',
    art: { kind: 'vanity', width: 0.52, drawers: 2, floating: true },
    material: 'Moisture-resistant plywood, ceramic integrated top',
    price: 579,
    rooms: ['powder-room', 'bathroom'],
    colours: [VANITY.oak, VANITY.white, VANITY.forest],
    text: 'Mounted on the wall so the floor runs underneath, which makes a small room look bigger. Two deep drawers.',
  },
  {
    handle: 'nook-corner-vanity-18',
    title: 'Nook Corner Vanity 18 in',
    art: { kind: 'vanity', width: 0.32, doors: 1 },
    material: 'Moisture-resistant plywood, ceramic top',
    price: 389,
    rooms: ['powder-room'],
    colours: [VANITY.white, VANITY.forest],
    text: 'A narrow vanity for the smallest powder rooms. One door and a compact basin.',
  },
  {
    handle: 'ashgrove-console-vanity-30',
    title: 'Ashgrove Console Vanity 30 in',
    art: { kind: 'console', width: 0.52 },
    material: 'Powder-coated steel frame, marble-look top',
    price: 699,
    rooms: ['powder-room', 'bathroom'],
    colours: [
      ['Brushed brass', '#B8913F', 'Gold'],
      ['Matte black', '#2A2A2A', 'Black'],
    ],
    text: 'An open console on slim legs with a towel bar and a marble-look top. Light and airy in a guest bath.',
  },
];

const withType = (list, type, extra = {}) => list.map((p) => ({ ...p, type, ...extra }));

export const products = [
  ...withType(flooring, 'Flooring', { sample: true, unit: 'box' }),
  ...withType(tile, 'Tile', { sample: true, unit: 'box' }),
  ...withType(hardware, 'Cabinet hardware', { unit: 'each' }),
  ...withType(faucets, 'Faucets', { unit: 'each' }),
  ...withType(vanities, 'Vanities', { unit: 'each' }),
];

export const ROOMS = {
  kitchen: 'Kitchen',
  bathroom: 'Bathroom',
  'powder-room': 'Powder room',
  living: 'Living spaces',
};

// Smart collections: rooms (by tag) and categories (by product type), plus two curated tags.
export const collections = [
  { handle: 'kitchen', title: 'Kitchen', tag: 'room:kitchen', text: 'Floors, backsplash tile, cabinet hardware and faucets for a kitchen refresh.' },
  { handle: 'bathroom', title: 'Bathroom', tag: 'room:bathroom', text: 'Waterproof floors, wall tile, vanities and fixtures for a main bathroom.' },
  { handle: 'powder-room', title: 'Powder room', tag: 'room:powder-room', text: 'Small-room vanities, feature tile and basin faucets for a guest bath.' },
  { handle: 'living-spaces', title: 'Living spaces', tag: 'room:living', text: 'Wood, cork and laminate floors for living rooms, bedrooms and halls.' },
  { handle: 'flooring', title: 'Flooring', type: 'Flooring', text: 'Engineered wood, vinyl, laminate, cork and bamboo. Every floor has a free sample.' },
  { handle: 'tile', title: 'Tile', type: 'Tile', text: 'Wall and floor tile in ceramic, porcelain and terracotta. Every tile has a free sample.' },
  { handle: 'cabinet-hardware', title: 'Cabinet hardware', type: 'Cabinet hardware', text: 'Pulls and knobs in brass, black, nickel and bronze.' },
  { handle: 'faucets', title: 'Faucets', type: 'Faucets', text: 'Kitchen and basin faucets and a shower set, each in several finishes.' },
  { handle: 'vanities', title: 'Vanities', type: 'Vanities', text: 'Freestanding, wall-hung and console vanities from 18 to 60 inches.' },
  { handle: 'free-samples', title: 'Free samples', tag: 'sample', text: 'Order up to 5 free samples of any floor or tile.' },
  { handle: 'best-sellers', title: 'Best sellers', tag: 'best-seller', text: 'The materials Hearthwell Remodeling uses most often (demo data).' },
];

/* ---------- Filter values (S5) ----------
   Short, shared values for the collection filters, derived from the catalogue above. */

const MATERIAL_TYPES = [
  [/oak|hickory/i, 'Wood'],
  [/bamboo/i, 'Bamboo'],
  [/cork/i, 'Cork'],
  [/laminate/i, 'Laminate'],
  [/vinyl/i, 'Vinyl'],
  [/plywood/i, 'Plywood'],
  [/leather/i, 'Leather'],
  [/terracotta/i, 'Terracotta'],
  [/porcelain/i, 'Porcelain'],
  [/ceramic/i, 'Ceramic'],
  [/brass/i, 'Brass'],
  [/zinc/i, 'Zinc'],
  [/aluminium/i, 'Aluminium'],
  [/stainless/i, 'Stainless steel'],
  [/steel/i, 'Steel'],
];

/** Main material, for the Material filter: "Engineered oak, 3 mm wear layer" -> "Wood". */
export function materialType(p) {
  const hit = MATERIAL_TYPES.find(([re]) => re.test(p.material));
  if (!hit) throw new Error(`No material type for ${p.handle}: ${p.material}`);
  return hit[1];
}

const SURFACE = [
  [/oil/i, 'Oiled'],
  [/texture/i, 'Textured'],
  [/matte|honed/i, 'Matte'],
  [/satin|low sheen/i, 'Satin'],
  [/polished|chrome/i, 'Polished'],
  [/gloss/i, 'Gloss'],
  [/brushed/i, 'Brushed'],
  [/aged/i, 'Aged'],
];

/** Finish type of one variant, for the Finish filter. Floors and tile take the product's
    surface finish; hardware, faucets and vanities take it from the variant's own name. */
export function finishType(p, variantName) {
  if (p.finish) {
    const hit = SURFACE.find(([re]) => re.test(p.finish));
    if (hit) return hit[1];
  }
  if (/leather/i.test(p.material)) return 'Natural';
  if (p.type === 'Vanities' && p.colours && !/brass|black/i.test(variantName)) {
    return /oak/i.test(variantName) ? 'Oiled' : 'Painted';
  }
  const hit = SURFACE.find(([re]) => re.test(variantName));
  if (!hit) throw new Error(`No finish type for ${p.handle} / ${variantName}`);
  return hit[1];
}

/** Price band of the full product (never the $0 sample), for the Price filter. */
export const PRICE_BANDS = [
  [25, 'Under $25'],
  [100, '$25 to $99'],
  [250, '$100 to $249'],
  [500, '$250 to $499'],
  [Infinity, '$500 and up'],
];
export const priceBand = (price) => PRICE_BANDS.find(([max]) => price < max)[1];
