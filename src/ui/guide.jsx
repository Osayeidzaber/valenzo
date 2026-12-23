import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Adopt } from './adopt.jsx';
import { SidePanel } from './side-panel.jsx';

function Guide({ open, onClose, host }) {
  const panel = useRef();
  const { strings } = window.theme;
  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const key = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open, onClose]);
  return (
    <SidePanel
      ref={panel}
      className="guide__panel"
      label={strings.sizeGuide}
      panelOpen={open}
      handlePanelOpen={onClose}
      renderButton={(close) => (
        <header>
          <h2>{strings.sizeGuide}</h2>
          <button type="button" className="link" onClick={close}>{strings.close}</button>
        </header>
      )}
    >
      <Adopt node={host.content} className="guide__content" />
    </SidePanel>
  );
}

const guides = new WeakMap();

export function toggleGuide(node, button) {
  if (!guides.has(node)) {
    const mount = node.appendChild(document.createElement('div'));
    guides.set(node, { root: createRoot(mount), content: node.querySelector('[data-guide-content]'), open: false });
  }
  const host = guides.get(node);
  const show = (open) => {
    host.open = open;
    button.setAttribute('aria-expanded', open);
    host.root.render(<Guide open={open} onClose={close} host={host} />);
  };
  const close = () => {
    show(false);
    button.focus({ preventScroll: true });
  };
  host.open ? close() : show(true);
}
