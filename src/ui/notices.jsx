import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';
import { Toaster } from './sonner.jsx';

let host;

export function notify(message, type) {
  if (!host) {
    host = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'notices', popover: 'manual' }));
    const root = createRoot(host);
    flushSync(() => root.render(<Toaster position="top-center" />));
  }
  // Reopening puts the notices above any drawer that opened since.
  if (host.matches(':popover-open')) host.hidePopover();
  host.showPopover();
  toast[type](message);
}
