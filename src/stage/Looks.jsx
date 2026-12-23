import { useEffect, useMemo, useRef, useState } from 'react';

const modulo = (value, count) => ((value % count) + count) % count;
const wrap = (value, count) => modulo(value + count / 2, count) - count / 2;
const mix = (from, to, amount) => from + (to - from) * amount;

// Places every figure for one moment of the row: the front one large, the rest small, dim and evenly spaced.
function arrange(stage, turn) {
  const height = stage.clientHeight;
  const figures = stage.children;
  const count = figures.length;
  for (let i = 0; i < count; i++) {
    const offset = wrap(i - turn, count);
    const distance = Math.abs(offset);
    const near = Math.min(distance, 1);
    const away = near * near * (3 - 2 * near);
    const x = Math.sign(offset) * (near * 0.69 + (distance - near) * 0.52) * height;
    const edge = Math.min(Math.max(count / 2 - distance, 0), 1);
    const { style } = figures[i];
    style.transform = `translate3d(${x}px, 0, 0) scale(${mix(1, 0.62, away)})`;
    style.opacity = mix(1, 0.45, away) * edge;
    style.zIndex = 100 - Math.round(distance * 10);
  }
}

export function Looks({ looks, strings, still }) {
  const root = useRef();
  const stage = useRef();
  // Where the row is heading. A drag moves it in fractions; letting go settles it on a whole look.
  const goal = useRef(0);
  const turn = useRef(0);
  const frame = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(0);
  const [target, setTarget] = useState(0);
  const [settled, setSettled] = useState(true);
  const active = modulo(target, looks.length);
  const look = looks[active];
  // Short collections repeat so the row always fills the width.
  const slots = useMemo(() => Array.from({ length: looks.length * Math.ceil(7 / looks.length) }, (_, i) => looks[i % looks.length]), [looks]);

  // Runs only while the row is moving.
  const run = () => {
    if (frame.current) return;
    let last = performance.now();
    const step = (now) => {
      const passed = Math.min(now - last, 50) / 1000;
      last = now;
      turn.current = still ? goal.current : mix(goal.current, turn.current, Math.exp(-7 * passed));
      const done = !dragging.current && Math.abs(goal.current - turn.current) < 0.002;
      if (done) turn.current = goal.current;
      arrange(stage.current, turn.current);
      setSettled(Math.abs(goal.current - turn.current) < 0.04);
      frame.current = done ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const resized = new ResizeObserver(() => arrange(stage.current, turn.current));
    resized.observe(stage.current);
    return () => {
      resized.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  useEffect(() => {
    if (!dragging.current) goal.current = target;
    run();
  }, [target]);

  const goTo = (index) => setTarget((now) => now + wrap(index - modulo(now, looks.length), looks.length));

  const press = (event) => {
    if (event.button || still) return;
    const from = event.clientX;
    const start = goal.current;
    const width = Math.max(root.current.clientWidth * 0.14, 130);
    const drag = new AbortController();
    const { signal } = drag;
    dragging.current = true;
    moved.current = 0;
    run();
    addEventListener('pointermove', ({ clientX }) => {
      moved.current = clientX - from;
      goal.current = start - moved.current / width;
      setTarget(Math.round(goal.current));
    }, { signal });
    const settle = () => {
      drag.abort();
      dragging.current = false;
      // A short flick still moves on by one.
      const flick = Math.abs(moved.current) > 30 && Math.round(goal.current) === start;
      goal.current = flick ? start - Math.sign(moved.current) : Math.round(goal.current);
      setTarget(goal.current);
    };
    addEventListener('pointerup', settle, { signal });
    addEventListener('pointercancel', settle, { signal });
  };

  // Sideways scroll on a trackpad moves through the looks, one per gesture step.
  useEffect(() => {
    const node = root.current;
    let travel = 0;
    let last = 0;
    const wheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || event.target.closest('.looks__panel')) return;
      event.preventDefault();
      if (event.timeStamp - last > 250) travel = 0;
      last = event.timeStamp;
      travel += event.deltaX;
      if (Math.abs(travel) < 120) return;
      const way = Math.sign(travel);
      travel = 0;
      setTarget((now) => now + way);
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, []);

  return (
    <div
      className="looks__app"
      ref={root}
      onKeyDown={({ key }) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[key];
        if (way) setTarget((now) => now + way);
      }}
    >
      <div
        className="looks__row"
        ref={stage}
        onPointerDown={press}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (Math.abs(moved.current) < 6) return;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {slots.map((item, i) => {
          const front = i === modulo(target, slots.length);
          return (
            <div className="figure" key={i} onClick={(event) => !event.target.closest('a') && setTarget((now) => now + (Math.round(wrap(i - now, slots.length)) || 1))}>
              <img src={item.image} alt={front ? item.name : ''} width="864" height="1080" decoding="async" />
              {front && settled && item.products.filter(({ spot }) => spot).map((product) => (
                <a className="spot" href={product.url} key={product.url} style={{ left: `${product.spot[0]}%`, top: `${product.spot[1]}%` }} aria-label={`${product.title}, ${product.price}`}>
                  <i />
                  <span>{product.image && <img src={product.image} alt="" width="64" height="80" />}</span>
                </a>
              ))}
            </div>
          );
        })}
      </div>

      <div className="looks__title" aria-live="polite" key={`title-${active}`}>
        <p>{look.name}</p>
        {look.price && <span>{look.price}</span>}
      </div>
      <div className="looks__controls">
        <button type="button" onClick={() => setTarget(target - 1)} aria-label={strings.previous}>
          <svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H4m5-5-5 5 5 5" /></svg>
        </button>
        <div className="looks__dots">
          {looks.map((item, i) => (
            <button type="button" key={i} aria-label={item.name} aria-current={i === active} onClick={() => goTo(i)} />
          ))}
        </div>
        <button type="button" onClick={() => setTarget(target + 1)} aria-label={strings.next}>
          <svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
        </button>
      </div>

      {look.products.length > 0 && (
        <aside className="looks__panel" aria-label={strings.inLook}>
          <header>
            <p>{strings.inLook}</p>
            {look.url && <a className="link" href={look.url}>{strings.shop}</a>}
          </header>
          <ul key={active} data-lenis-prevent tabIndex={look.products.length > 2 ? 0 : undefined}>
            {look.products.map((product) => (
              <li key={product.url}>
                <a href={product.url}>
                  <div className="looks__tile">{product.image && <img src={product.image} alt="" width="160" height="160" />}</div>
                  {product.type && <small className="muted">{product.type}</small>}
                  <span>{product.title}</span>
                  <span className="muted">{product.price}</span>
                </a>
                {product.available && (
                  <button type="button" className="plus" data-quick-add={product.url} aria-label={strings.quickAdd.replace('%title%', product.title)} />
                )}
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
