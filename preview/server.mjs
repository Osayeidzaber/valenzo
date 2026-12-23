// Local stand-in for a Shopify store: renders the real theme files with sample products. Not uploaded with the theme.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Liquid } from 'liquidjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFile(join(root, path), 'utf8');
const json = async (path) => JSON.parse(await read(path));
let locale = await json('locales/en.default.json');

const swatches = { White: ['white', '#f3f3f2'], Sand: ['sand', '#dccbb0'], Chocolate: ['chocolate', '#583324'], 'Baby pink': ['pink', '#efc0cd'], 'Off white': ['off-white', '#e9e5d9'], Black: ['black', '#1c1c1f'], Grey: ['grey', '#b2b4b8'] };
let ids = 1000;
function product(title, art, type, price, colours, description, sizes = ['M', 'L', 'XL']) {
  const handle = title.toLowerCase().replace(/\W+/g, '-');
  const media = colours.map((name) => {
    const src = `/preview/media/${art}-${swatches[name][0]}.webp`;
    return { id: ++ids, media_type: 'image', src, alt: `${title}, ${name}`, preview_image: { src, alt: `${title}, ${name}` } };
  });
  const simple = !sizes.length;
  const variants = colours.flatMap((name, c) => (simple ? [null] : sizes).map((size, s) => ({
    id: ++ids, title: simple ? 'Default Title' : `${name} / ${size}`, options: simple ? ['Default Title'] : [name, size],
    available: !(c === 1 && s === 2), inventory_management: 'shopify', inventory_policy: 'deny', inventory_quantity: s === 1 ? 3 : 40, quantity_rule: { min: 1, max: null, increment: 1 }, price, compare_at_price: null, featured_media: media[c],
  })));
  return {
    id: ++ids, object_type: 'product', type, title, handle, url: `/products/${handle}`, price, price_min: price, available: true, description, media, variants,
    featured_image: media[0].preview_image, featured_media: media[0], has_only_default_variant: simple, selected_or_first_available_variant: variants[0],
    options_with_values: simple ? [] : [{ name: 'Colour', values: colours.map((name) => ({ name, swatch: { color: swatches[name][1] } })) }, { name: 'Size', values: sizes.map((name) => ({ name })) }],
  };
}
const all = ['Chocolate', 'Baby pink', 'Off white', 'Black', 'Grey'];
const sample = (text) => `<p>${text} Sample price for preview.</p>`;
const products = [
  product('Dragon Legacy Set', 'dragon', 'Set', 265000, ['Black', 'Grey', 'White'], sample('Boxy double zipper hoodie in 400 GSM fleece with baggy dragon print sweatpants.')),
  product('Winter Set', 'set', 'Set', 265000, all, sample('Single zip hoodie in 350 GSM fleece with baggy, comfortable pants.')),
  product('Premium Blank Hoodie', 'blank', 'Hoodie', 145000, ['Black', 'Baby pink', 'Chocolate', 'Sand', 'Grey', 'Off white'], sample('Oversized blank hoodie.')),
  product('Flame Sweatpants', 'flame', 'Pants', 125000, ['White', 'Black'], sample('Baggy sweatpants with a flame print.')),
  product('Boxy Fit Henley', 'henley', 'Top', 95000, ['Chocolate', 'Black', 'White'], sample('Long sleeve henley with a boxy fit.')),
  product('Thorn Sweatpants', 'thorn', 'Pants', 125000, ['Black', 'White'], sample('Baggy sweatpants with a thorn print.')),
  product('Double Zipper Hoodie', 'zip', 'Hoodie', 165000, ['Grey'], sample('Oversized, boxy fit in 400+ GSM fleece with a double metal zipper.')),
  product('Script Sweatpants White', 'script', 'Pants', 125000, ['White'], sample('One-variant product.'), []),
  product('Script Sweatpants Black', 'script', 'Pants', 125000, ['Black'], sample('One-variant product.'), []),
];
const sort_options = [{ value: 'manual', name: 'Featured' }, { value: 'price-ascending', name: 'Price, low to high' }];
const collection = { title: 'Winter collection', url: '/collections/all', products, products_count: products.length, filters: [{ label: 'Availability', type: 'list', active_values: [{ label: 'In stock', url_to_remove: '/collections/all' }], values: [{ label: 'In stock', param_name: 'filter.v.availability', value: '1', active: true, count: 6 }, { label: 'Out of stock', param_name: 'filter.v.availability', value: '0', count: 0 }] }, { label: 'Price', type: 'price_range', range_max: 265000, active_values: [], min_value: { param_name: 'filter.v.price.gte' }, max_value: { param_name: 'filter.v.price.lte' } }], sort_options, default_sort_by: 'manual' };
// EMPTY=1 shows the theme the way a store without products sees it.
const empty = Boolean(process.env.EMPTY);
if (empty) Object.assign(collection, { products: [], products_count: 0 });
const localization = { available_countries: [{ iso_code: 'BD', name: 'Bangladesh', currency: { iso_code: 'BDT' } }, { iso_code: 'IN', name: 'India', currency: { iso_code: 'INR' } }], available_languages: [{ iso_code: 'en', endonym_name: 'English' }], country: { iso_code: 'BD' }, language: { iso_code: 'en' } };
const cart = { items: [], item_count: 0, total_price: 0, note: '' };
function recount() {
  for (const item of cart.items) item.final_line_price = item.price * item.quantity;
  cart.item_count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  cart.total_price = cart.items.reduce((sum, item) => sum + item.final_line_price, 0);
}
const menu = (links) => ({ links: links.map(([title, url, children = []]) => ({ title, url, links: children.map(([name, href]) => ({ title: name, url: href, links: [] })) })) });
const menus = {
  'main-menu': menu([['Home', '/'], ['Shop', '/collections/all', [['Hoodies', '/search?q=hoodie'], ['Pants', '/search?q=pants'], ['Sets', '/search?q=set']]], ['Contact', '/pages/contact']]),
  footer: menu([['Search', '/search'], ['Contact', '/pages/contact']]),
};

const engine = new Liquid({ root: [join(root, 'snippets')], partials: [join(root, 'snippets')], extname: '.liquid', jsTruthy: false });
const money = (cents) => `Tk ${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
const named = (args) => Object.fromEntries(args.filter(Array.isArray));
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const attributes = (object) => Object.entries(object).filter(([key, value]) => value != null && key !== 'widths').map(([key, value]) => ` ${key}="${esc(value)}"`).join('');
const handleize = (value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const money0 = (cents) => money(cents);
const filters = {
  font_url: () => '/preview/media/inter.woff2',
  font_modify: (font) => font,
  font_face: () => '@font-face { font-family: Inter; src: url(/preview/media/inter.woff2) format("woff2"); font-weight: 100 900; font-display: swap; }',
  payment_button: () => '<div class="shopify-payment-button"><button type="button" class="shopify-payment-button__button button">Buy it now</button></div>',
  payment_terms: () => '',
  payment_type_svg_tag: (type) => `<svg viewBox="0 0 38 24" role="img" aria-label="${type}"><rect width="38" height="24" rx="3" fill="#fff"/><text x="19" y="15" font-size="8" text-anchor="middle" fill="#111">${type}</text></svg>`,
  inline_asset_content: (name) => readFileSync(join(root, 'assets', name), 'utf8'),
  link_to: (text, href) => `<a href="${href}">${text}</a>`,
  shopify_asset_url: (name) => `/${name}`, format_code: (code) => code, unit_price_with_measurement: money0,
  model_viewer_tag: () => '',
  asset_url: (name) => `/assets/${name}`,
  image_url: (image) => image?.src ?? image ?? '',
  image_tag: (src, ...args) => `<img src="${src}"${attributes({ alt: '', width: 800, height: 800, ...named(args) })}>`,
  stylesheet_tag: (href) => `<link rel="stylesheet" href="${href}">`,
  preload_tag: (href, ...args) => `<link rel="preload" href="${href}"${attributes(named(args))}>`,
  media_tag: () => '', placeholder_svg_tag: (_, name) => `<svg class="${name}" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>`,
  money, handle: handleize, handleize, json: (value) => JSON.stringify(value?.valueOf() ?? null).replace(/</g, '\\u003c'),
  structured_data: (item) => JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: item.title }),
  default_errors: () => '', time_tag: (value) => value,
  t(key, ...args) {
    const values = named(args);
    let text = key.split('.').reduce((node, part) => node?.[part], locale);
    if (text && typeof text === 'object') text = values.count === 1 ? text.one : text.other;
    if (!text) throw new Error(`Missing translation: ${key}`);
    return text.replace(/\{\{ (\w+) \}\}/g, (_, name) => values[name]);
  },
};
for (const [name, filter] of Object.entries(filters)) engine.registerFilter(name, filter);

const block = (name, render, rawBody = false) => engine.registerTag(name, {
  parse(token, rest) {
    this.args = token.args;
    this.body = [];
    this.raw = '';
    while (rest.length) {
      const next = rest.shift();
      if (next.name === `end${name}`) return;
      if (rawBody) this.raw += next.getText();
      else this.body.push(this.liquid.parser.parseToken(next, rest));
    }
    throw new Error(`${name} not closed`);
  },
  render,
});
block('schema', () => '', true);
block('doc', () => '', true);
block('form', function* (context, emitter) {
  const type = this.args.match(/'(\w+)'/)[1];
  const css = this.args.match(/class: '([^']+)'/)?.[1] ?? '';
  const action = type === 'product' ? '/cart/add' : '/contact';
  context.push({ form: {} });
  emitter.write(`<form method="post" action="${action}" class="${css}">`);
  yield this.liquid.renderer.renderTemplates(this.body, context, emitter);
  emitter.write('</form>');
  context.pop();
});
block('style', function* (context, emitter) {
  emitter.write('<style>');
  yield this.liquid.renderer.renderTemplates(this.body, context, emitter);
  emitter.write('</style>');
});
block('stylesheet', () => '', true);
block('paginate', function* (context, emitter) {
  context.push({ paginate: { pages: 1, current_page: 1 } });
  yield this.liquid.renderer.renderTemplates(this.body, context, emitter);
  context.pop();
});
engine.registerTag('sections', {
  parse(token) { this.group = token.args.replace(/'/g, ''); },
  async render(context) { return renderTemplate(await json(`sections/${this.group}.json`), context.getSync(['globals']), this.group); },
});

const resolve = (setting, value) => {
  if (setting.type === 'collection') return value ? collection : undefined;
  if (setting.type === 'link_list') return menus[value];
  if (setting.id === 'size_guide') return { content: '<p>Sample numbers for this preview only.</p><table><tr><th>Size</th><th>Chest</th><th>Length</th></tr><tr><td>M</td><td>00</td><td>00</td></tr><tr><td>L</td><td>00</td><td>00</td></tr><tr><td>XL</td><td>00</td><td>00</td></tr></table>' };
  return value;
};
const parseJson = (text) => JSON.parse(text.replace(/\/\*[\s\S]*?\*\//g, ''));
const withDefaults = (schema = [], values = {}) => Object.fromEntries(schema.filter(({ id }) => id).map((setting) => [setting.id, resolve(setting, values[setting.id] ?? setting.default)]));

async function renderSection(id, config, globals, group) {
  const source = await read(`sections/${config.type}.liquid`);
  const schema = JSON.parse(source.match(/\{% schema %\}([\s\S]*?)\{% endschema %\}/)[1]);
  const blocks = (config.block_order ?? []).map((key) => {
    const entry = config.blocks[key];
    return { id: key, type: entry.type, settings: withDefaults(schema.blocks.find(({ type }) => type === entry.type).settings, entry.settings) };
  });
  if (config.type === 'looks' && !empty) blocks.forEach((entry) => {
    const [line, ...colour] = entry.settings.name.toLowerCase().split(' ');
    entry.settings.product = products[line === 'dragon' ? 0 : 1];
    entry.settings.products = [products[2], entry.settings.product].map((item) => ({ ...item, featured_image: (item.media.find(({ alt }) => alt.toLowerCase().endsWith(`, ${colour.join(' ')}`)) ?? item.media[0]).preview_image }));
  });
  if (config.type === 'instagram' && !empty) ['studio-3', 'dragon-black', 'studio-2', 'dragon-white', 'studio-4', 'studio-5'].forEach((name, i) => blocks.push({ id: `photo-${i}`, type: 'photo', settings: { image: { src: `/preview/media/${name}.webp`, alt: '' }, likes: String(120 + i * 37) } }));
  const section = { id, settings: withDefaults(schema.settings, config.settings), blocks };
  const html = await engine.parseAndRender(source, { globals, section }, { globals });
  return `<div id="shopify-section-${id}" class="shopify-section${group ? ` shopify-section-group-${group}` : ''}">${html}</div>`;
}
async function renderTemplate(template, globals, group) {
  const parts = await Promise.all(template.order.map((id) => renderSection(id, template.sections[id], globals, group)));
  return parts.join('');
}

async function page(name, extra = {}, status = 200) {
  const template = await json(`templates/${name}.json`);
  const schema = parseJson(await read('config/settings_schema.json'));
  const settings = withDefaults(schema.flatMap((group) => group.settings ?? []));
  settings.type_primary_font = { family: 'Inter', fallback_families: 'sans-serif', style: 'normal', weight: 400 };
  const globals = {
    shop: { name: 'Valenzo', enabled_payment_types: ['visa', 'master', 'bkash'], policies: [{ title: 'Privacy policy', url: '/policies/privacy-policy' }, { title: 'Refund policy', url: '/policies/refund-policy' }], money_format: 'Tk {{amount}}', customer_accounts_enabled: true }, request: { locale: { iso_code: 'en' } }, cart, collections: [collection],
    routes: { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', all_products_collection_url: '/collections/all', search_url: '/search', predictive_search_url: '/search/suggest', account_url: '/account', product_recommendations_url: '/recommendations/products' },
    settings, localization, canonical_url: '/', powered_by_link: '', page_description: 'Preview', template: { name }, current_page: 1, page_title: 'Valenzo', collections: { all: collection }, recommendations: {}, search: {}, ...extra,
  };
  const layout = typeof template.layout === 'string' ? template.layout : 'theme';
  const content_for_layout = await renderTemplate(template, globals);
  return { status, type: 'text/html', body: await engine.parseAndRender(await read(`layout/${layout}.liquid`), { globals, content_for_layout, content_for_header: '' }, { globals }) };
}

const ok = (data, status = 200) => ({ status, type: 'application/json', body: JSON.stringify(data) });
async function formData(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return new Response(Buffer.concat(chunks), { headers: { 'content-type': request.headers['content-type'] } });
}
const types = { '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

async function handle(request) {
  locale = await json('locales/en.default.json');
  const url = new URL(request.url, 'http://localhost');
  const path = decodeURIComponent(url.pathname);
  if (path.startsWith('/assets/') || path.startsWith('/preview/media/')) return { status: 200, type: types[extname(path)], body: await readFile(join(root, normalize(path))) };
  if (path === '/cart.js') return ok(cart);
  if (path === '/cart/add.js') {
    const data = await (await formData(request)).formData();
    const item = products.find(({ variants }) => variants.some(({ id }) => id === Number(data.get('id'))));
    const variant = item?.variants.find(({ id }) => id === Number(data.get('id')));
    if (!variant?.available) return ok({ message: 'Cart Error', description: `The product '${item?.title}' is already sold out.` }, 422);
    const line = cart.items.find(({ key }) => key === String(variant.id));
    if (line) line.quantity += Number(data.get('quantity') ?? 1);
    else cart.items.push({ key: String(variant.id), quantity: Number(data.get('quantity') ?? 1), price: variant.price, product_title: item.title, variant_title: item.has_only_default_variant ? null : variant.title, url: item.url, image: variant.featured_media.src, product: item, variant });
    recount();
    return ok({});
  }
  if (path === '/cart/update.js') {
    cart.note = (await (await formData(request)).json()).note;
    return ok(cart);
  }
  if (path === '/search/suggest.json') {
    const terms = url.searchParams.get('q').toLowerCase();
    const found = products.filter(({ title }) => title.toLowerCase().includes(terms));
    return ok({ resources: { results: { products: found.map((item) => ({ id: item.id, title: item.title, url: item.url, price: (item.price / 100).toFixed(2), image: item.media[0].src })) } } });
  }
  if (path === '/cart/change.js') {
    const { id, quantity } = await (await formData(request)).json();
    cart.items = cart.items.filter((item) => { if (item.key === id) item.quantity = quantity; return item.quantity > 0; });
    recount();
    return ok(cart);
  }
  if (path === '/') return page('index');
  if (path === '/recommendations/products') {
    const section = (await json('templates/product.json')).sections.related;
    const others = products.filter(({ id }) => id !== Number(url.searchParams.get('product_id'))).slice(0, 4);
    const globals = { routes: { cart_add_url: '/cart/add' }, recommendations: { 'performed?': true, products_count: others.length, products: others } };
    return { status: 200, type: 'text/html', body: await renderSection('related', section, globals) };
  }
  if (path.startsWith('/products/')) {
    const found = products.find(({ handle: name }) => path === `/products/${name}`);
    if (found) {
      const current = found.variants.find(({ id }) => id === Number(url.searchParams.get('variant'))) ?? found.variants[0];
      if (url.searchParams.get('section_id') === 'quick-add') return { status: 200, type: 'text/html', body: await renderSection('quick-add', { type: 'quick-add' }, { product: { ...found, selected_or_first_available_variant: current } }) };
      return page('product', { product: { ...found, selected_or_first_available_variant: current }, page_title: found.title });
    }
  }
  const view = url.searchParams.get('view');
  if (path === '/collections/all' && view) return page(`collection.${view}`, { collection, template: { name: 'collection', suffix: view } });
  if (path === '/collections/all') return page('collection', { collection });
  if (path === '/collections') return page('list-collections');
  if (path === '/cart') return page('cart');
  if (path === '/search') {
    const terms = url.searchParams.get('q') ?? '';
    const results = products.filter(({ title }) => title.toLowerCase().includes(terms.toLowerCase()));
    return page('search', { search: { performed: Boolean(terms), terms, results, results_count: results.length } });
  }
  if (path === '/pages/contact') return page('page.contact', { page: { title: 'Contact', content: '' } });
  if (path === '/password') return page('password');
  return page('404', {}, 404);
}

createServer(async (request, response) => {
  const result = await handle(request).catch((error) => {
    console.error(request.url, error.message);
    return { status: error.code === 'ENOENT' ? 404 : 500, type: 'text/plain', body: error.message };
  });
  response.writeHead(result.status, { 'Content-Type': `${result.type}${result.type?.startsWith('text') ? '; charset=utf-8' : ''}`, 'Cache-Control': 'no-store' });
  response.end(result.body);
}).listen(process.env.PORT ?? 4173, '127.0.0.1', () => console.log(`Preview: http://localhost:${process.env.PORT ?? 4173}`));
