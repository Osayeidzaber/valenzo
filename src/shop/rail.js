// Product rows: arrows that switch off at each end, and drag to scroll with a mouse. Touch already scrolls natively.
const EDGE = 4;

function refresh(track) {
  const end = track.scrollWidth - track.clientWidth - EDGE;
  track.closest('.rail').querySelectorAll('[data-rail]').forEach((arrow) => {
    arrow.disabled = arrow.dataset.rail === '-1' ? track.scrollLeft < EDGE : track.scrollLeft > end;
  });
}

export function startRails() {
  const refreshAll = () => document.querySelectorAll('.rail__track').forEach(refresh);
  refreshAll();
  addEventListener('resize', refreshAll);
  document.addEventListener('shopify:section:load', refreshAll);
  document.addEventListener('scroll', ({ target }) => target.matches?.('.rail__track') && refresh(target), { capture: true, passive: true });

  document.addEventListener('click', ({ target }) => {
    const arrow = target.closest('[data-rail]');
    if (!arrow) return;
    const track = arrow.closest('.rail').querySelector('.rail__track');
    track.scrollBy({ left: arrow.dataset.rail * track.clientWidth * 0.75, behavior: 'smooth' });
  });

  document.addEventListener('dragstart', (event) => event.target.closest?.('.rail__track') && event.preventDefault());
  document.addEventListener('pointerdown', (event) => {
    const track = event.target.closest('.rail__track');
    if (!track || event.pointerType !== 'mouse' || event.button) return;
    const from = event.clientX;
    const left = track.scrollLeft;
    const drag = new AbortController();
    let moved = 0;
    const { signal } = drag;
    addEventListener('pointermove', ({ clientX }) => {
      moved = clientX - from;
      if (Math.abs(moved) < 6) return;
      track.classList.add('is-dragging');
      track.scrollLeft = left - moved;
    }, { signal });
    const stop = () => {
      drag.abort();
      if (!track.classList.contains('is-dragging')) return;
      // The release would otherwise open the product under the pointer.
      const block = (click) => { click.preventDefault(); click.stopPropagation(); };
      addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', block, true));
      const [first, second] = track.children;
      const step = second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
      const nearest = Math[moved < 0 ? 'ceil' : 'floor'](track.scrollLeft / step - Math.sign(-moved) * 0.15) * step;
      const settle = () => track.classList.remove('is-dragging');
      track.addEventListener('scrollend', settle, { once: true });
      setTimeout(settle, 700);
      track.scrollTo({ left: nearest, behavior: 'smooth' });
    };
    addEventListener('pointerup', stop, { signal });
    addEventListener('pointercancel', stop, { signal });
  });
}
