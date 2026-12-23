import Lenis from 'lenis';
import { createApp, watch } from 'vue';
import CartDrawer from './CartDrawer.vue';
import ProductForm from './ProductForm.vue';
import SearchDialog from './SearchDialog.vue';
import { add, cart } from './cart.js';
import { startQuickAdd } from './quickAdd.js';
import { startRails } from './rail.js';
import { notify, startUi } from './ui.js';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ lerp: 0.12, autoRaf: true, anchors: true });
  // Any open dialog (gate, cart, photo or filters) owns the scroll.
  const sync = () => (document.querySelector('dialog[open], html[data-locked], .sheet[data-state="open"]') ? lenis.stop() : lenis.start());
  new MutationObserver(sync).observe(document.documentElement, { subtree: true, childList: true, attributeFilter: ['open', 'data-locked', 'data-state'] });
  sync();
}

createApp(CartDrawer).mount('#cart-drawer');
const search = createApp(SearchDialog).mount('#search-dialog');

watch(
  () => cart.data?.item_count,
  (count) => document.querySelectorAll('[data-cart-count]').forEach((node) => {
    node.textContent = count;
    node.hidden = !count;
  }),
);

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-cart-open], [data-search-open]');
  if (!opener || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (opener.matches('[data-cart-open]')) cart.open = true;
  else search.open();
}, true);

document.addEventListener('change', ({ target }) => {
  // Inside the phone sheet, shoppers pick several filters and then press the button.
  if (target.closest('[data-autosubmit]') && !target.closest('.sheet')) target.form.requestSubmit();
});

document.addEventListener('submit', (event) => {
  if (!event.target.action?.includes('/cart/add')) return;
  event.preventDefault();
  add(event.target);
});

// One submit per form; released again in case the page never leaves.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (event.defaultPrevented || form.method !== 'post') return;
  if (form.dataset.sent) return event.preventDefault();
  const button = event.submitter;
  form.dataset.sent = 'true';
  button?.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    delete form.dataset.sent;
    button?.removeAttribute('aria-busy');
  }, 5000);
});

const mountProducts = (scope) =>
  [...scope.querySelectorAll('[data-product-form]')].map((node) => {
    const app = createApp(ProductForm, { product: JSON.parse(node.querySelector('script').textContent) });
    app.mount(node);
    return app;
  });
mountProducts(document);
startQuickAdd(mountProducts);
startRails();
startUi();

// Sample products shown while the store is empty have no page to open.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href*="#demo-"]');
  if (!link) return;
  event.preventDefault();
  notify(window.theme.strings.demo);
});
document.addEventListener('shopify:section:load', (event) => mountProducts(event.target));

const showMedia = (id) => {
  const target = document.querySelector(`[data-media="${id}"]`);
  if (!target || !target.hidden) return;
  document.querySelectorAll('[data-media]').forEach((node) => (node.hidden = node !== target));
  document.querySelectorAll('[data-thumb]').forEach((node) => node.setAttribute('aria-current', node.dataset.thumb === String(id)));
};
document.addEventListener('media:show', ({ detail }) => showMedia(detail));
document.addEventListener('click', ({ target }) => {
  const thumb = target.closest('[data-thumb]');
  if (thumb) showMedia(thumb.dataset.thumb);
});

// The header is white over the dark hero and dark everywhere else.
const hero = document.querySelector('.hero');
if (hero) {
  const header = document.querySelector('.header');
  const update = () => header.classList.toggle('is-over', scrollY < hero.offsetHeight - header.offsetHeight);
  addEventListener('scroll', update, { passive: true });
  update();
}

document.addEventListener('click', ({ target }) => {
  const menu = document.querySelector('.header__menu[open]');
  // The dimmed page behind the menu is drawn by the menu itself, so a click there lands on it.
  if (menu && (target === menu || !menu.contains(target))) menu.open = false;
});
// The panel fills whatever is left under the header, with or without the announcement above it.
document.addEventListener('toggle', ({ target }) => {
  if (target.matches?.('.header__menu[open]')) target.style.setProperty('--menu-top', `${target.closest('.header').getBoundingClientRect().bottom}px`);
}, true);
document.addEventListener('keydown', ({ key }) => {
  const menu = document.querySelector('.header__menu[open]');
  if (key !== 'Escape' || !menu) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
