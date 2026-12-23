import { watch } from 'vue';
import { cart } from './cart.js';

// Loads the product's options into a drawer, so shoppers can pick a size without leaving the page.
export function startQuickAdd(mountProducts) {
  const dialog = document.getElementById('quick-add');
  let apps = [];

  const open = async (button) => {
    const url = new URL(button.dataset.quickAdd, location.origin);
    url.searchParams.set('section_id', 'quick-add');
    button.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(response.status);
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      apps.forEach((app) => app.unmount());
      dialog.replaceChildren(page.querySelector('.drawer__panel'));
      cart.error = '';
      apps = mountProducts(dialog);
      if (!dialog.open) dialog.showModal();
    } catch {
      location.assign(button.dataset.quickAdd);
    } finally {
      button.removeAttribute('aria-busy');
    }
  };

  document.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-quick-add]');
    if (button && !button.hasAttribute('aria-busy')) open(button);
    if (target === dialog || (dialog.contains(target) && target.closest('[data-close]'))) dialog.close();
  });
  watch(() => cart.open, (isOpen) => isOpen && dialog.close());
}
