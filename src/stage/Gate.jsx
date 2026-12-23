import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CanvasTexture, ExtrudeGeometry, SRGBColorSpace } from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Street } from './Street.jsx';
import { glyphs, viewBox } from './wordmark.js';

function wordmarkGeometry() {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${glyphs.map((d) => `<path d="${d}"/>`).join('')}</svg>`);
  const shapes = paths.flatMap((path) => path.toShapes());
  const geometry = mergeGeometries(
    shapes.map((shape) => new ExtrudeGeometry(shape, { depth: 9, bevelThickness: 2, bevelSize: 0.9, bevelSegments: 3, curveSegments: 10 })),
  );
  return geometry.center().rotateX(Math.PI);
}

// Chrome as a painted reflection: far cheaper than real environment lighting on phones and laptops.
function chrome() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  const context = canvas.getContext('2d');
  const sky = context.createLinearGradient(40, 0, 90, 256);
  [[0, '#fffdf2'], [0.3, '#f4f1e4'], [0.46, '#9d9b92'], [0.53, '#1b1b1c'], [0.6, '#5d5c57'], [0.78, '#e9e6d8'], [1, '#77756e']].forEach(([at, colour]) => sky.addColorStop(at, colour));
  context.fillStyle = sky;
  context.fillRect(0, 0, 256, 256);
  const front = context.createRadialGradient(128, 128, 0, 128, 128, 60);
  front.addColorStop(0, '#fbf8ea');
  front.addColorStop(0.55, '#e6e3d5');
  front.addColorStop(1, 'rgb(230 227 213 / 0)');
  context.fillStyle = front;
  context.fillRect(0, 0, 256, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Wordmark({ still }) {
  const mesh = useRef();
  const viewport = useThree((state) => state.viewport);
  const geometry = useMemo(wordmarkGeometry, []);
  const matcap = useMemo(chrome, []);
  useFrame((_, delta) => {
    if (!still) mesh.current.rotation.y += Math.min(delta, 0.05) * 1.5;
  });
  const scale = Math.min(viewport.width * 0.62, 2.7) / viewBox[2];
  return (
    <mesh ref={mesh} geometry={geometry} scale={scale} position={[0, viewport.height * 0.14, 0]}>
      <meshMatcapMaterial matcap={matcap} toneMapped={false} />
    </mesh>
  );
}

export function Gate({ still, onReady }) {
  return (
    <Canvas dpr={[1, 1.25]} frameloop={still ? 'demand' : 'always'} camera={{ position: [0, 0, 6], fov: 40 }}>
      <Street lamp={[0.22, 0.41]} onReady={onReady} />
      <Wordmark still={still} />
    </Canvas>
  );
}
