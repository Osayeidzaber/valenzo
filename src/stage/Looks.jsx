import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, DoubleSide, MathUtils, PlaneGeometry, SRGBColorSpace, TextureLoader, Vector3 } from 'three';

function useGarment(src) {
  const [texture, setTexture] = useState(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    let cancelled = false;
    const loading = new TextureLoader().load(src, (loaded) => {
      if (cancelled) return;
      loaded.colorSpace = SRGBColorSpace;
      loaded.anisotropy = 4;
      setTexture(loaded);
      invalidate();
    });
    return () => {
      cancelled = true;
      loading.dispose();
    };
  }, [src, invalidate]);
  return texture;
}

function floorShadow() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 64 });
  const context = canvas.getContext('2d');
  context.scale(1, 0.25);
  const shade = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  shade.addColorStop(0, 'rgb(0 0 0 / .42)');
  shade.addColorStop(0.5, 'rgb(0 0 0 / .13)');
  shade.addColorStop(1, 'rgb(0 0 0 / 0)');
  context.fillStyle = shade;
  context.fillRect(0, 0, 256, 256);
  return new CanvasTexture(canvas);
}

// A plane bowed around the body, so turning it shows volume instead of a flat card.
function bowed(aspect) {
  const geometry = new PlaneGeometry(aspect * 3.3, 3.3, 24, 1);
  const { position } = geometry.attributes;
  const half = (aspect * 3.3) / 2;
  for (let i = 0; i < position.count; i++) position.setZ(i, Math.cos((position.getX(i) / half) * 1.35) * half * 0.34);
  geometry.computeVertexNormals();
  return geometry;
}

const wrap = (value, count) => MathUtils.euclideanModulo(value + count / 2, count) - count / 2;

const point = new Vector3();

// Keeps each hotspot pinned to its place on the garment while the figure turns.
function placeSpots(layer, group, aspect, camera, size, settled) {
  if (!layer) return;
  layer.classList.toggle('is-settled', settled);
  group.updateMatrixWorld();
  for (const node of layer.children) {
    const x = (node.dataset.x / 100 - 0.5) * aspect * 3.3;
    const half = (aspect * 3.3) / 2;
    point.set(x, (0.5 - node.dataset.y / 100) * 3.3, Math.cos((x / half) * 1.35) * half * 0.34);
    point.applyMatrix4(group.matrixWorld).project(camera);
    node.style.transform = `translate(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px)`;
  }
}

function Figure({ src, slot, count, turn, still, shadow, onPick, spots }) {
  const group = useRef();
  const body = useRef();
  const floor = useRef();
  const texture = useGarment(src);
  const aspect = texture ? texture.image.width / texture.image.height : 0.7;
  const geometry = useMemo(() => bowed(aspect), [aspect]);
  const narrow = useThree((state) => state.size.width < 750);

  useFrame(({ pointer, camera, size }) => {
    if (!group.current) return;
    const offset = wrap(slot - turn.current, count);
    const away = Math.min(Math.abs(offset), 1);
    const eased = MathUtils.smoothstep(away, 0, 1);
    group.current.position.set(offset * (narrow ? 1.75 : 2.3), 0, -eased * 7);
    group.current.rotation.y = Math.sin(offset * Math.PI) * (away < 1 ? 0.22 : 0) + (still ? 0 : (1 - eased) * pointer.x * 0.18);
    group.current.renderOrder = 10 - Math.abs(offset);
    const edge = 1 - MathUtils.smoothstep(Math.abs(offset), count / 2 - 1, count / 2);
    body.current.opacity = MathUtils.lerp(1, 0.3, eased) * edge;
    floor.current.opacity = body.current.opacity;
    if (away < 0.5) placeSpots(spots.current, group.current, aspect, camera, size, away < 0.03);
  });

  if (!texture) return null;
  return (
    <group ref={group}>
      <mesh position={[0, -1.6, -0.1]}>
        <planeGeometry args={[aspect * 3.6, 0.42]} />
        <meshBasicMaterial ref={floor} map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={geometry} onClick={({ delta }) => delta < 6 && onPick(Math.round(wrap(slot - turn.current, count)))}>
        <meshBasicMaterial ref={body} map={texture} transparent depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Lineup({ looks, goal, still, onPick, spots }) {
  const shadow = useMemo(floorShadow, []);
  const turn = useRef(goal.current);
  // Short collections repeat so the row always fills the street.
  const slots = useMemo(() => Array.from({ length: looks.length * Math.ceil(7 / looks.length) }, (_, i) => looks[i % looks.length]), [looks]);
  useFrame((_, delta) => {
    turn.current = still ? goal.current : MathUtils.damp(turn.current, goal.current, 7.5, Math.min(delta, 0.05));
  }, -1);
  return slots.map((look, i) => <Figure key={i} src={look.image} slot={i} count={slots.length} turn={turn} still={still} shadow={shadow} onPick={onPick} spots={spots} />);
}

export function Looks({ looks, strings, still }) {
  const root = useRef();
  // Where the row is heading. A drag moves it in fractions; letting go settles it on a whole look.
  const goal = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(0);
  const spots = useRef();
  const [target, setTarget] = useState(0);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  const active = MathUtils.euclideanModulo(target, looks.length);
  const look = looks[active];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const goTo = (index) => setTarget((now) => now + wrap(index - MathUtils.euclideanModulo(now, looks.length), looks.length));
  useEffect(() => {
    if (!dragging.current) goal.current = target;
  }, [target]);

  const press = (event) => {
    if (event.button || still) return;
    const from = event.clientX;
    const start = goal.current;
    const step = Math.max(root.current.clientWidth * 0.14, 130);
    const drag = new AbortController();
    const { signal } = drag;
    dragging.current = true;
    moved.current = 0;
    addEventListener('pointermove', ({ clientX }) => {
      moved.current = clientX - from;
      goal.current = start - moved.current / step;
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
        className="looks__canvas"
        aria-hidden="true"
        onPointerDown={press}
      >
        {seen && (
          <Canvas dpr={[1, 2]} frameloop={still ? 'demand' : visible ? 'always' : 'never'} camera={{ position: [0, 0, 5.9], fov: 38 }}>
            <Lineup looks={looks} goal={goal} still={still} spots={spots} onPick={(step) => setTarget((now) => now + (step || 1))} />
          </Canvas>
        )}
      </div>

      <div className="looks__title" aria-live="polite" key={`title-${active}`}>
        <p>{look.name}</p>
        {look.price && <span>{look.price}</span>}
      </div>
      <div className="looks__spots" ref={spots} onPointerDown={press} onDragStart={(event) => event.preventDefault()} onClickCapture={(event) => Math.abs(moved.current) > 6 && event.preventDefault()} key={`spots-${active}`}>
        {look.products.filter(({ spot }) => spot).map((product) => (
          <a className="spot" href={product.url} key={product.url} data-x={product.spot[0]} data-y={product.spot[1]} aria-label={`${product.title}, ${product.price}`}>
            <i />
            <span>{product.image && <img src={product.image} alt="" width="64" height="80" />}</span>
          </a>
        ))}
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
