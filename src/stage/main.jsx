import { Component } from 'react';
import { createRoot } from 'react-dom/client';
import { Gate } from './Gate.jsx';
import { Looks } from './Looks.jsx';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const roots = new Map();

// If WebGL fails, the server-rendered markup stays in place.
const webgl = Boolean(document.createElement('canvas').getContext('webgl2'));

class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function mount(node, element) {
  const root = createRoot(node);
  root.render(<Guard>{element}</Guard>);
  roots.set(node, root);
}

function unmount(node) {
  roots.get(node)?.unmount();
  roots.delete(node);
}

function start(scope) {
  const gate = scope.querySelector('[data-stage="gate"]');
  const dialog = gate?.closest('dialog');
  if (dialog?.open) {
    mount(gate, <Gate still={still} onReady={() => dialog.classList.add('is-live')} />);
    dialog.addEventListener('close', () => unmount(gate), { once: true });
  }
  scope.querySelectorAll('[data-stage="looks"]').forEach((node) => {
    const { looks, strings } = JSON.parse(node.parentElement.querySelector('script[type="application/json"]').textContent);
    if (looks.length) mount(node, <Looks looks={looks} strings={strings} still={still} />);
  });
}

if (webgl) {
  start(document);
  document.addEventListener('shopify:section:load', (event) => start(event.target));
  document.addEventListener('shopify:section:unload', (event) => event.target.querySelectorAll('[data-stage]').forEach(unmount));
}
