// The React pieces load the first time a shopper reaches for them, so no page pays for them up front.
export const notify = (message, type = 'success') => import('../ui/notices.jsx').then((ui) => ui.notify(message, type));

const loaders = {
  photo: () => import('../ui/photo.jsx'),
  filters: () => import('../ui/filters.jsx'),
  guide: () => import('../ui/guide.jsx'),
};

const open = {
  photo: (ui, button) => ui.openPhoto(button),
  filters: (ui, button) => ui.openFilters(document.getElementById('filters'), button),
  guide: (ui, button) => ui.toggleGuide(document.querySelector('[data-size-guide]'), button),
};

export function startUi() {
  document.documentElement.classList.add('has-ui');
  const find = ({ target }) => target.closest?.('[data-ui]');
  for (const type of ['pointerover', 'focusin']) {
    document.addEventListener(type, (event) => {
      const button = find(event);
      if (button) loaders[button.dataset.ui]().catch(() => {});
    }, { passive: true });
  }
  document.addEventListener('click', async (event) => {
    const button = find(event);
    if (!button || button.hasAttribute('aria-busy')) return;
    button.setAttribute('aria-busy', 'true');
    try {
      open[button.dataset.ui](await loaders[button.dataset.ui](), button);
    } finally {
      button.removeAttribute('aria-busy');
    }
  });
}
