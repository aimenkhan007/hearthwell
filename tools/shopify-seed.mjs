// Seeds the Hearthwell Supply dev store from shopify/seed/catalog.mjs through the Admin GraphQL API,
// using the Shopify CLI (`shopify store execute`), so no app, token or paid plan is needed.
//
//   npm run shopify:seed -- --dry-run                    builds every input and checks it, no store needed
//   npm run shopify:seed -- --store <name>.myshopify.com  draws images, then creates or updates everything
//
// The first real run asks you to sign in once in the browser (`shopify store auth`).
// Safe to run again: products and collections are matched by handle and updated in place.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products, collections, ROOMS, VENDOR, materialType, finishType, priceBand } from '../shopify/seed/catalog.mjs';
import { drawAll, IMAGE_DIR, imageName, variantsOf, hasRoomView } from './shopify-images.mjs';
import { buildAll as buildModels, MODEL_DIR, MODELS } from './shopify-models.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CLI = join(ROOT, 'node_modules', '.bin', 'shopify');
const SCOPES = 'write_products,write_files,write_publications,write_online_store_navigation,write_online_store_pages';
const NS = 'custom';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const storeArg = args.find((a) => a.startsWith('--store='))?.split('=')[1]
  || (args.includes('--store') ? args[args.indexOf('--store') + 1] : null)
  || process.env.SHOPIFY_FLAG_STORE;

if (!dryRun && !storeArg) {
  console.error('Pass --store <name>.myshopify.com (or --dry-run).');
  process.exit(1);
}
const STORE = storeArg && (storeArg.includes('.') ? storeArg : `${storeArg}.myshopify.com`);

/* ---------- metafield definitions ---------- */

const DEFINITIONS = [
  { ownerType: 'PRODUCT', key: 'material', name: 'Material', type: 'single_line_text_field' },
  { ownerType: 'PRODUCT', key: 'finish', name: 'Finish', type: 'list.single_line_text_field' },
  { ownerType: 'PRODUCT', key: 'coverage_per_box', name: 'Coverage per box (sq ft)', type: 'number_decimal' },
  { ownerType: 'PRODUCT', key: 'sample_available', name: 'Free sample available', type: 'boolean' },
  { ownerType: 'PRODUCT', key: 'model_3d', name: '3D model reference', type: 'single_line_text_field' },
  { ownerType: 'PRODUCTVARIANT', key: 'swatch', name: 'Swatch colour', type: 'color' },
  { ownerType: 'PRODUCTVARIANT', key: 'colour_family', name: 'Colour family', type: 'single_line_text_field' },
  { ownerType: 'PRODUCTVARIANT', key: 'room_image', name: 'Room image', type: 'file_reference' },
  // S5 collection filters (turned on in the free Shopify Search & Discovery app).
  { ownerType: 'PRODUCT', key: 'material_type', name: 'Material type', type: 'single_line_text_field' },
  { ownerType: 'PRODUCT', key: 'price_band', name: 'Price band', type: 'single_line_text_field' },
  { ownerType: 'PRODUCTVARIANT', key: 'finish_type', name: 'Finish type', type: 'single_line_text_field' },
];

/* ---------- build inputs from the catalogue ---------- */

const money = (n) => Number(n).toFixed(2);
const optionName = (p) => (p.colours ? 'Colour' : 'Finish');

function altFor(p, value, view) {
  if (view === 'room') return `${p.title} in ${value}, shown in a room`;
  if (hasRoomView(p)) return `${p.title} in ${value}, close-up of the surface`;
  if (p.type === 'Cabinet hardware') return `${p.title} in ${value} on a cabinet door`;
  return `${p.title} in ${value}`;
}

function descriptionHtml(p) {
  let html = `<p>${p.text}</p>`;
  if (p.coverage) html += `<p>Each box covers ${p.coverage} sq ft.</p>`;
  if (p.sample) html += '<p>Not sure yet? Order a free sample first (up to 5 per order).</p>';
  return html;
}

function tagsFor(p) {
  const tags = p.rooms.map((r) => `room:${r}`);
  if (p.bestSeller) tags.push('best-seller');
  if (p.sample) tags.push('sample');
  if (p.model) tags.push('3d-model');
  return tags;
}

/** One productSet input. `source(name)` maps an image file name to an uploaded URL. */
export function productInput(p, source) {
  const opt = optionName(p);
  const values = variantsOf(p);
  const files = [];
  for (const [value] of values) files.push({ originalSource: source(imageName(p, value)), alt: altFor(p, value), contentType: 'IMAGE' });
  if (hasRoomView(p)) {
    for (const [value] of values) files.push({ originalSource: source(imageName(p, value, 'room')), alt: altFor(p, value, 'room'), contentType: 'IMAGE' });
  }

  if (p.model && MODELS[p.model]) {
    files.push({ originalSource: source(`${p.model}.glb`), alt: MODELS[p.model].alt, contentType: 'MODEL_3D' });
  }

  const productOptions = [{ name: opt, position: 1, values: values.map(([name]) => ({ name })) }];
  if (p.sample) productOptions.push({ name: 'Purchase', position: 2, values: [{ name: 'Box' }, { name: 'Free sample' }] });

  const skuBase = p.handle.split('-').slice(0, 2).join('-').toUpperCase();
  const variants = [];
  for (const [value, hex, family] of values) {
    const purchases = p.sample ? ['Box', 'Free sample'] : [null];
    for (const purchase of purchases) {
      const optionValues = [{ optionName: opt, name: value }];
      if (purchase) optionValues.push({ optionName: 'Purchase', name: purchase });
      const isSample = purchase === 'Free sample';
      variants.push({
        optionValues,
        price: isSample ? '0.00' : money(p.price),
        inventoryPolicy: 'CONTINUE',
        inventoryItem: {
          sku: `HW-${skuBase}-${value.replace(/[^A-Za-z0-9]+/g, '').toUpperCase().slice(0, 8)}${isSample ? '-SAMPLE' : ''}`,
          tracked: false,
        },
        file: { originalSource: source(imageName(p, value)), alt: altFor(p, value), contentType: 'IMAGE' },
        metafields: [
          { namespace: NS, key: 'swatch', type: 'color', value: hex },
          { namespace: NS, key: 'colour_family', type: 'single_line_text_field', value: family },
          { namespace: NS, key: 'finish_type', type: 'single_line_text_field', value: finishType(p, value) },
        ],
      });
    }
  }

  const metafields = [
    { namespace: NS, key: 'material', type: 'single_line_text_field', value: p.material },
    { namespace: NS, key: 'material_type', type: 'single_line_text_field', value: materialType(p) },
    { namespace: NS, key: 'price_band', type: 'single_line_text_field', value: priceBand(p.price) },
    { namespace: NS, key: 'sample_available', type: 'boolean', value: String(Boolean(p.sample)) },
    {
      namespace: NS,
      key: 'finish',
      type: 'list.single_line_text_field',
      value: JSON.stringify(p.finish || values.map(([v]) => v)),
    },
  ];
  if (p.coverage) metafields.push({ namespace: NS, key: 'coverage_per_box', type: 'number_decimal', value: String(p.coverage) });
  if (p.model) metafields.push({ namespace: NS, key: 'model_3d', type: 'single_line_text_field', value: p.model });

  return {
    handle: p.handle,
    title: p.title,
    descriptionHtml: descriptionHtml(p),
    vendor: VENDOR,
    productType: p.type,
    status: 'ACTIVE',
    tags: tagsFor(p),
    productOptions,
    files,
    variants,
    metafields,
    seo: { title: `${p.title} | Hearthwell Supply (demo)`, description: p.text.slice(0, 155) },
  };
}

export function collectionInput(c, image) {
  const rule = c.tag
    ? { column: 'TAG', relation: 'EQUALS', condition: c.tag }
    : { column: 'TYPE', relation: 'EQUALS', condition: c.type };
  const input = {
    title: c.title,
    handle: c.handle,
    descriptionHtml: `<p>${c.text}</p>`,
    ruleSet: { appliedDisjunctively: false, rules: [rule] },
    sortOrder: 'BEST_SELLING',
    seo: { title: `${c.title} | Hearthwell Supply (demo)`, description: c.text },
  };
  if (image) input.image = { src: image, altText: '' };
  return input;
}

/* ---------- checks that run without a store ---------- */

function validate() {
  const problems = [];
  const handles = new Set();
  let variantCount = 0;
  let imageCount = 0;
  for (const p of products) {
    if (handles.has(p.handle)) problems.push(`duplicate handle ${p.handle}`);
    handles.add(p.handle);
    const input = productInput(p, (n) => n);
    variantCount += input.variants.length;
    imageCount += input.files.length;
    if (input.variants.length > 100) problems.push(`${p.handle}: too many variants`);
    for (const f of input.files) {
      const dir = f.contentType === 'MODEL_3D' ? MODEL_DIR : IMAGE_DIR;
      if (!existsSync(dir + f.originalSource)) problems.push(`missing file ${f.originalSource}`);
    }
    const skus = input.variants.map((v) => v.inventoryItem.sku);
    if (new Set(skus).size !== skus.length) problems.push(`${p.handle}: duplicate SKUs`);
    for (const r of p.rooms) if (!ROOMS[r]) problems.push(`${p.handle}: unknown room ${r}`);
  }
  for (const c of collections) {
    const match = products.filter((p) => (c.tag ? tagsFor(p).includes(c.tag) : p.type === c.type));
    if (!match.length) problems.push(`collection ${c.handle} would be empty`);
    console.log(`  ${c.title.padEnd(18)} ${match.length} products`);
  }
  return { problems, variantCount, imageCount };
}

/* ---------- Admin API through the Shopify CLI ---------- */

const work = mkdtempSync(join(tmpdir(), 'hw-seed-'));
let callCount = 0;

function gql(query, variables = {}, { mutation = false } = {}) {
  callCount++;
  const qf = join(work, 'q.graphql');
  const vf = join(work, 'v.json');
  const out = join(work, 'out.json');
  writeFileSync(qf, query);
  writeFileSync(vf, JSON.stringify(variables));
  const cliArgs = ['store', 'execute', '--store', STORE, '--query-file', qf, '--variable-file', vf, '--output-file', out, '--no-color'];
  if (mutation) cliArgs.push('--allow-mutations');
  try {
    execFileSync(CLI, cliArgs, { stdio: ['ignore', 'pipe', 'pipe'], cwd: ROOT });
  } catch (error) {
    const msg = `${error.stdout || ''}${error.stderr || ''}`.trim();
    throw new Error(`shopify store execute failed:\n${msg}`);
  }
  const parsed = JSON.parse(readFileSync(out, 'utf8'));
  if (parsed.errors) throw new Error(JSON.stringify(parsed.errors, null, 2));
  return parsed.data ?? parsed;
}

function userErrors(result, label) {
  for (const value of Object.values(result)) {
    const errs = value?.userErrors || [];
    const real = errs.filter((e) => e.code !== 'TAKEN');
    if (real.length) throw new Error(`${label}: ${JSON.stringify(real)}`);
  }
}

async function uploadAll(names) {
  const urls = {};
  for (let i = 0; i < names.length; i += 50) {
    const batch = names.slice(i, i + 50);
    const data = gql(
      `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) {
        stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
      { input: batch.map((name) => (name.endsWith('.glb')
        ? { filename: name, mimeType: 'model/gltf-binary', resource: 'MODEL_3D', httpMethod: 'POST', fileSize: String(statSync(MODEL_DIR + name).size) }
        : { filename: name, mimeType: 'image/jpeg', resource: 'IMAGE', httpMethod: 'POST' })) },
      { mutation: true }
    );
    userErrors(data, 'stagedUploadsCreate');
    const targets = data.stagedUploadsCreate.stagedTargets;
    await Promise.all(targets.map(async (t, j) => {
      const form = new FormData();
      for (const { name, value } of t.parameters) form.append(name, value);
      const isModel = batch[j].endsWith('.glb');
      form.append('file', new Blob([readFileSync((isModel ? MODEL_DIR : IMAGE_DIR) + batch[j])], { type: isModel ? 'model/gltf-binary' : 'image/jpeg' }), batch[j]);
      const res = await fetch(t.url, { method: 'POST', body: form });
      if (!res.ok) throw new Error(`upload ${batch[j]} failed: ${res.status}`);
      urls[batch[j]] = t.resourceUrl;
    }));
    process.stdout.write(`  uploaded ${Math.min(i + 50, names.length)}/${names.length}\r`);
  }
  console.log('');
  return urls;
}

/* ---------- run ---------- */

console.log('Drawing images and building 3D models...');
const drawn = await drawAll();
const modelSizes = buildModels();
console.log(`  ${drawn.count} images in shopify/seed/images/, ${Object.keys(modelSizes).length} models in shopify/seed/models/ (largest ${(Math.max(...Object.values(modelSizes)) / 1024).toFixed(0)} KB)`);
if (Math.max(...Object.values(modelSizes)) > 3 * 1024 * 1024) {
  console.error('A 3D model is over 3 MB.');
  process.exit(1);
}

console.log('Checking the catalogue...');
const { problems, variantCount, imageCount } = validate();
console.log(`  ${products.length} products, ${variantCount} variants, ${imageCount} product files (images and 3D models), ${collections.length} collections`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
if (dryRun) {
  console.log('Dry run: nothing sent to a store.');
  process.exit(0);
}

console.log(`Signing in to ${STORE} (a browser window opens the first time)...`);
execFileSync(CLI, ['store', 'auth', '--store', STORE, '--scopes', SCOPES], { stdio: 'inherit', cwd: ROOT });

console.log('Metafield definitions...');
for (const d of DEFINITIONS) {
  const data = gql(
    `mutation($definition: MetafieldDefinitionInput!) { metafieldDefinitionCreate(definition: $definition) {
      createdDefinition { id } userErrors { field message code } } }`,
    { definition: { ...d, namespace: NS, pin: true, access: { storefront: 'PUBLIC_READ' } } },
    { mutation: true }
  );
  userErrors(data, `definition ${d.key}`);
}

console.log('Uploading images...');
const productImages = [...new Set(products.flatMap((p) => productInput(p, (n) => n).files.map((f) => f.originalSource)))];
const extraImages = [...new Set(Object.values(drawn.extra))];
const modelFiles = products.filter((p) => p.model).map((p) => `${p.model}.glb`);
const urls = await uploadAll([...new Set([...productImages, ...extraImages, ...modelFiles])]);
const source = (name) => urls[name];

console.log('Products...');
const productIds = {};
for (const [i, p] of products.entries()) {
  const data = gql(
    `mutation($input: ProductSetInput!, $identifier: ProductSetIdentifiers) {
      productSet(synchronous: true, input: $input, identifier: $identifier) {
        product { id handle } userErrors { field message code } } }`,
    { input: productInput(p, source), identifier: { handle: p.handle } },
    { mutation: true }
  );
  userErrors(data, `productSet ${p.handle}`);
  productIds[p.handle] = data.productSet.product.id;
  process.stdout.write(`  ${i + 1}/${products.length} ${p.handle.padEnd(40)}\r`);
}
console.log('');

console.log('Room images on variants...');
const media = gql(
  `query { products(first: 100, query: "vendor:'${VENDOR}'") { nodes { handle
    variants(first: 100) { nodes { id selectedOptions { name value } } }
    media(first: 50) { nodes { ... on MediaImage { id alt } } } } } }`
);
const roomMetafields = [];
for (const node of media.products.nodes) {
  const p = products.find((x) => x.handle === node.handle);
  if (!p || !hasRoomView(p)) continue;
  for (const v of node.variants.nodes) {
    const value = v.selectedOptions.find((o) => o.name === optionName(p))?.value;
    const img = node.media.nodes.find((m) => m.alt === altFor(p, value, 'room'));
    if (img) roomMetafields.push({ ownerId: v.id, namespace: NS, key: 'room_image', type: 'file_reference', value: img.id });
  }
}
for (let i = 0; i < roomMetafields.length; i += 25) {
  const data = gql(
    `mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { metafields { id } userErrors { field message code } } }`,
    { m: roomMetafields.slice(i, i + 25) },
    { mutation: true }
  );
  userErrors(data, 'metafieldsSet room_image');
}
console.log(`  ${roomMetafields.length} variants linked to a room image`);

console.log('Collections...');
const collectionImage = (c) => source(drawn.extra[c.handle]);
const collectionIds = {};
for (const c of collections) {
  const found = gql(`query($q: String!) { collections(first: 1, query: $q) { nodes { id handle image { id url } } } }`, { q: `handle:${c.handle}` });
  const existing = found.collections.nodes.find((n) => n.handle === c.handle);
  const input = collectionInput(c, collectionImage(c));
  let data;
  if (existing) {
    delete input.ruleSet; // rules cannot change type after creation; ours never do
    // Replace the image only when it changes: photo-*.jpg files are the photo redesign.
    if (existing.image?.url?.includes('photo-')) delete input.image;
    data = gql(
      `mutation($input: CollectionInput!) { collectionUpdate(input: $input) { collection { id } userErrors { field message } } }`,
      { input: { ...input, id: existing.id } },
      { mutation: true }
    );
    userErrors(data, `collectionUpdate ${c.handle}`);
    collectionIds[c.handle] = existing.id;
  } else {
    data = gql(
      `mutation($input: CollectionInput!) { collectionCreate(input: $input) { collection { id } userErrors { field message } } }`,
      { input },
      { mutation: true }
    );
    userErrors(data, `collectionCreate ${c.handle}`);
    collectionIds[c.handle] = data.collectionCreate.collection.id;
  }
}
console.log(`  ${collections.length} collections`);

console.log('Publishing to the Online Store...');
const pubs = gql(`query { publications(first: 20) { nodes { id name } } }`);
const online = pubs.publications.nodes.find((n) => n.name === 'Online Store');
if (!online) throw new Error('No Online Store sales channel found on this store.');
const toPublish = [...Object.values(productIds), ...Object.values(collectionIds)];
for (let i = 0; i < toPublish.length; i += 20) {
  const batch = toPublish.slice(i, i + 20);
  const body = batch.map((id, j) => `p${j}: publishablePublish(id: "${id}", input: [{ publicationId: "${online.id}" }]) { userErrors { field message } }`).join('\n');
  const data = gql(`mutation { ${body} }`, {}, { mutation: true });
  userErrors(data, 'publishablePublish');
}
console.log(`  ${toPublish.length} items published`);

console.log('Home page images...');
const homeFiles = [
  ['hearthwell-photo-home-hero.jpg', 'home-hero', 'Bright white kitchen with a wood floor and an island with stools'],
  ['hearthwell-photo-home-kits.jpg', 'home-kits', 'Bathroom with a double vanity and two round mirrors'],
];
const existingFiles = gql(`query { files(first: 10, query: "filename:hearthwell-photo-home*") { nodes { ... on MediaImage { image { url } } } } }`);
if (existingFiles.files.nodes.length < homeFiles.length) {
  const data = gql(
    `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id } userErrors { field message } } }`,
    { files: homeFiles.map(([filename, key, alt]) => ({ originalSource: source(drawn.extra[key]), filename, alt, contentType: 'IMAGE' })) },
    { mutation: true }
  );
  userErrors(data, 'fileCreate');
}

console.log('Room kits page...');
const ROOM_KITS = { title: 'Build a room kit', handle: 'room-kits', templateSuffix: 'bundle', body: '<p>Choose a powder room or kitchen refresh kit, one item per category, and add the lot in one go.</p>', isPublished: true };
const foundPage = gql(`query { pages(first: 1, query: "handle:room-kits") { nodes { id handle } } }`);
let roomKitsId = foundPage.pages.nodes.find((n) => n.handle === 'room-kits')?.id;
if (roomKitsId) {
  const data = gql(`mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id } userErrors { field message } } }`,
    { id: roomKitsId, page: ROOM_KITS }, { mutation: true });
  userErrors(data, 'pageUpdate');
} else {
  const data = gql(`mutation($page: PageCreateInput!) { pageCreate(page: $page) { page { id } userErrors { field message } } }`,
    { page: ROOM_KITS }, { mutation: true });
  userErrors(data, 'pageCreate');
  roomKitsId = data.pageCreate.page.id;
}

console.log('Menus...');
const menus = gql(`query { menus(first: 20) { nodes { id handle title } } }`);
const byHandle = (h) => menus.menus.nodes.find((m) => m.handle === h);
const col = (handle, title) => ({ title, type: 'COLLECTION', resourceId: collectionIds[handle] });
const mainItems = [
  { ...col('living-spaces', 'Shop by room'), items: [col('kitchen', 'Kitchen'), col('bathroom', 'Bathroom'), col('powder-room', 'Powder room'), col('living-spaces', 'Living spaces')] },
  col('flooring', 'Flooring'),
  col('tile', 'Tile'),
  col('cabinet-hardware', 'Hardware'),
  { ...col('faucets', 'Bath and kitchen'), items: [col('faucets', 'Faucets'), col('vanities', 'Vanities')] },
  col('free-samples', 'Free samples'),
  { title: 'Room kits', type: 'PAGE', resourceId: roomKitsId },
];
const footerItems = [
  { title: 'All products', type: 'CATALOG' },
  col('free-samples', 'Free samples'),
  col('best-sellers', 'Best sellers'),
  { title: 'Room kits', type: 'PAGE', resourceId: roomKitsId },
  { title: 'Search', type: 'SEARCH' },
];
for (const [handle, title, items] of [['main-menu', 'Main menu', mainItems], ['footer', 'Footer menu', footerItems]]) {
  const menu = byHandle(handle);
  const data = menu
    ? gql(`mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) {
        menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id } userErrors { field message } } }`,
      { id: menu.id, title, handle, items }, { mutation: true })
    : gql(`mutation($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
        menuCreate(title: $title, handle: $handle, items: $items) { menu { id } userErrors { field message } } }`,
      { title, handle, items }, { mutation: true });
  userErrors(data, `menu ${handle}`);
}

console.log(`\nDone: ${products.length} products, ${variantCount} variants, ${collections.length} collections, ${callCount} API calls.`);
console.log(`Images: ${basename(IMAGE_DIR)}/ (${drawn.count} files).`);
