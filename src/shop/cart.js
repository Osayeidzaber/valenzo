import { reactive } from 'vue';
import { notify } from './ui.js';

export const cart = reactive({ data: null, open: false, busy: false, error: '' });

const root = window.Shopify?.routes?.root ?? '/';

export async function request(path, options) {
  const response = await fetch(root + path, { headers: { Accept: 'application/json' }, ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.description || body.message);
  return body;
}

export async function refresh() {
  cart.data = await request('cart.js');
}

async function run(action) {
  if (cart.busy) return;
  cart.busy = true;
  cart.error = '';
  try {
    await action();
  } catch (error) {
    cart.error = error instanceof TypeError || error instanceof SyntaxError ? window.theme.strings.error : error.message;
  } finally {
    cart.busy = false;
  }
}

export const add = (form) =>
  run(async () => {
    await request('cart/add.js', { method: 'POST', body: new FormData(form) });
    await refresh();
    cart.open = true;
  });

export const change = (key, quantity) =>
  run(async () => {
    cart.data = await request('cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity }),
    });
  });

export const saveNote = (note) =>
  run(async () => {
    cart.data = await request('cart/update.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ note }),
    });
    notify(window.theme.strings.noteSaved);
  });
