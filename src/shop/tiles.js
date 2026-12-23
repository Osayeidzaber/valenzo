// The mosaic page transition: tiles grow to cover the page on the way out and shrink towards a random edge, corner or centre on the way in.
const TILE = 170;
const FLAG = 'valenzo:tiles';
const html = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function run(covering) {
  const columns = Math.ceil(innerWidth / TILE);
  const rows = Math.ceil(innerHeight / TILE);
  const layer = document.createElement('div');
  layer.className = 'tiles';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.setProperty('--columns', columns);
  const done = Array.from({ length: columns * rows }, () => {
    const tile = layer.appendChild(document.createElement('i'));
    tile.style.transformOrigin = `${pick([0, 50, 100])}% ${pick([0, 50, 100])}%`;
    const flat = pick(['scale(0, 1)', 'scale(1, 0)', 'scale(0)']);
    const frames = [{ transform: 'scale(1.01)' }, { transform: flat }];
    return () =>
      tile.animate(covering ? frames.reverse() : frames, {
        duration: covering ? 260 : 420,
        delay: Math.random() * (covering ? 160 : 330),
        easing: covering ? 'cubic-bezier(.5,0,.9,.4)' : 'cubic-bezier(.6,0,.2,1)',
        fill: 'both',
      }).finished;
  });
  document.body.append(layer);
  html.classList.remove('is-covered');
  return Promise.all(done.map((start) => start())).then(() => layer);
}

function samePageLink(event) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return;
  if (link.pathname === location.pathname && link.search === location.search) return;
  return link;
}

export function startTiles() {
  sessionStorage.removeItem(FLAG);
  if (still.matches || window.Shopify?.designMode) return html.classList.remove('is-covered');
  const reveal = () => html.classList.contains('is-covered') && run(false).then((layer) => layer.remove());
  reveal();
  // The entrance ends on black and hands over to the same mosaic.
  document.getElementById('gate')?.addEventListener('close', reveal);

  document.addEventListener('click', async (event) => {
    const link = samePageLink(event);
    if (!link) return;
    event.preventDefault();
    sessionStorage.setItem(FLAG, '1');
    await run(true);
    location.assign(link.href);
  });

  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    sessionStorage.removeItem(FLAG);
    document.querySelectorAll('.tiles').forEach((layer) => layer.remove());
  });
}
