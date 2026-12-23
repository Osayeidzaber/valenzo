import { createRoot } from 'react-dom/client';
import { Looks } from './Looks.jsx';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const roots = new Map();

function start(scope) {
  scope.querySelectorAll('[data-stage="looks"]').forEach((node) => {
    const { looks, strings } = JSON.parse(node.parentElement.querySelector('script[type="application/json"]').textContent);
    if (!looks.length) return;
    const root = createRoot(node);
    root.render(<Looks looks={looks} strings={strings} still={still} />);
    roots.set(node, root);
  });
}

start(document);
document.addEventListener('shopify:section:load', (event) => start(event.target));
document.addEventListener('shopify:section:unload', (event) => event.target.querySelectorAll('[data-stage]').forEach((node) => {
  roots.get(node)?.unmount();
  roots.delete(node);
}));
