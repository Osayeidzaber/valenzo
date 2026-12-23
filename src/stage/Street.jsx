import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector2 } from 'three';

const vertexShader = 'void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }';

// A foggy street at night: lit lamps, drifting fog and droplets, drawn on one full-screen quad.
const fragmentShader = /* glsl */ `
uniform vec2 uRes; uniform float uTime; uniform vec2 uLamp;
float hash(vec2 p){ uvec2 q = uvec2(ivec2(floor(p))) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u; return float(n ^ (n >> 16)) / 4294967295.; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<3;i++){ v += a*noise(p); p = p*2.03+7.1; a *= .5; } return v; }
float box(vec2 p, vec2 b){ vec2 d = abs(p)-b; return length(max(d,0.)) + min(max(d.x,d.y),0.); }
float cone(vec2 d, float reach){ float below = smoothstep(.03, -.16, d.y); float spread = abs(d.x) / (.10 + max(-d.y, 0.));
  return below * smoothstep(1.25, 0., spread) * exp(-dot(d, d) / reach); }
vec3 lamp(vec2 p, vec2 at, float s, float fog, vec3 col){
  vec2 d = (p - at) / s;
  float light = cone(d + vec2(.09,0.), .85) + cone(d - vec2(.09,0.), .85);
  col += vec3(.93,.92,.78) * light * (.12 + .62 * fog) * mix(.5, 1., s);
  float post = min(box(d - vec2(0.,-1.5), vec2(.009, 1.5)), box(d - vec2(0., .004), vec2(.075,.004)));
  col = mix(col, vec3(.012), smoothstep(.004, 0., post) * .92);
  float head = min(box(d + vec2(.09,0.), vec2(.05,.008)), box(d - vec2(.09,0.), vec2(.05,.008)));
  col += vec3(1.,.99,.88) * (smoothstep(.004, -.002, head) + .035 / (abs(head)*9. + .1) * .5);
  return col; }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y;
  float fog = fbm(p*2.4 + vec2(uTime*.035, -uTime*.012)); fog = mix(fog * 1.12, noise(p*6. - uTime*.05), .16);
  vec3 col = vec3(.014,.014,.016);
  vec2 far = uLamp + vec2(.17, -.4);
  col = lamp(p, far, .34, fog, col);
  col = lamp(p, uLamp, .72, fog, col);
  float lit = cone(p - uLamp + vec2(.09,0.), .95) + cone(p - uLamp - vec2(.09,0.), .95);
  for(int i=0;i<3;i++){
    float k = float(i), size = 13. + k*8.;
    vec2 q = p*size + vec2(uTime*(.5+k*.22), uTime*(1.25+k*.4)); vec2 cell = floor(q); float r = hash(cell + k*17.);
    vec2 c = fract(q) - .5 - (vec2(r, hash(cell+9.)) - .5) * .7; c = mat2(.9,.43,-.43,.9) * c;
    col += vec3(.95,.95,.88) * step(.62, r) * smoothstep(.075, .0, length(c*vec2(1.5,.62))) * (lit*1.15 + .025);
  }
  col += (hash(gl_FragCoord.xy + floor(uTime * 24.)) - .5) * .018;
  gl_FragColor = vec4(col, 1.);
}`;

export function Street({ lamp, onReady }) {
  const { gl } = useThree();
  const frames = useRef(0);
  const uniforms = useMemo(() => ({ uRes: { value: new Vector2() }, uTime: { value: 12 }, uLamp: { value: new Vector2(...lamp) } }), []);
  useFrame((_, delta) => {
    uniforms.uTime.value += Math.min(delta, 0.05);
    gl.getDrawingBufferSize(uniforms.uRes.value);
    const { x, y } = uniforms.uRes.value;
    uniforms.uLamp.value.x = lamp[0] * Math.min(1, x / y);
    // The second frame starts only once the first has been drawn.
    if (++frames.current === 2) onReady?.();
  });
  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial args={[{ uniforms, vertexShader, fragmentShader }]} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
