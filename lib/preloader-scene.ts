import { gsap } from './gsap';

/* Preloader: 36 photos fly in, lock into a tilted grid, open out, fall into one
   column, and the middle tile (frame 1 of the hero) grows to fill the screen. */

const N = 6;
const HERO = 17; // position in the final column that becomes the hero
const TILT = (-42 * Math.PI) / 180;

const VERT = `
attribute vec2 p;
uniform vec2 uC, uS, uV;
uniform float uR, uK;
uniform vec4 uUV;
varying vec2 v;
void main(){
  vec2 q = p * uS;
  float c = cos(uR), s = sin(uR);
  q = vec2(c*q.x - s*q.y, s*q.x + c*q.y) + uC;
  vec2 n = q / (0.5 * max(uV.x, uV.y));
  q *= inversesqrt(1.0 + 2.0 * uK * dot(n, n)); // monotone, so far tiles never fold back in
  gl_Position = vec4(q.x / uV.x * 2.0, -q.y / uV.y * 2.0, 0.0, 1.0);
  v = uUV.xy + (p + 0.5) * uUV.zw;
}`;
const FRAG = `
precision mediump float;
uniform sampler2D t;
varying vec2 v;
void main(){ gl_FragColor = texture2D(t, v); }`;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const o = gl.createShader(type)!;
    gl.shaderSource(o, src);
    gl.compileShader(o);
    return o;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  // Subdivided so the lens curve bends each tile, not just its corners.
  const D = 10;
  const verts: number[] = [];
  for (let y = 0; y < D; y++)
    for (let x = 0; x < D; x++) {
      const [a, b, c, d] = [x / D - 0.5, y / D - 0.5, (x + 1) / D - 0.5, (y + 1) / D - 0.5];
      verts.push(a, b, c, b, a, d, a, d, c, b, c, d);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(prog, name);
  const u = { uC: at('uC'), uS: at('uS'), uV: at('uV'), uR: at('uR'), uK: at('uK'), uUV: at('uUV') };

  const texture = (img: HTMLImageElement) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  return { gl, u, texture, count: verts.length / 2 };
}

type Options = {
  canvas: HTMLCanvasElement;
  /** 6x6 sheet of project photos */
  atlas: HTMLImageElement;
  /** first picture of the hero: the tile that grows to fill the screen */
  hero: HTMLImageElement;
  /** resolves when enough of the hero film has loaded to scroll through it */
  ready: Promise<unknown>;
  signal: AbortSignal;
};

/** Plays the opening once. Resolves when the hero picture fills the screen; abort the signal to clean up. */
export async function playPreloader({ canvas, atlas, hero, ready, signal }: Options) {
  const ctx = setup(canvas);
  if (!ctx) {
    await ready;
    return;
  }
  const { gl, u, texture, count } = ctx;
  const tAtlas = texture(atlas);
  const tHero = texture(hero);
  const heroRatio = hero.naturalWidth / hero.naturalHeight;

  let W = 0;
  let H = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size();
  window.addEventListener('resize', size);

  const s = { enter: 0, spread: 0, col: 0, grow: 0, warp: 0.34, drift: 0 };

  const draw = () => {
    const portrait = H > W;
    const S = Math.min(W * 0.115, H * 0.118);
    const step = S * 1.22;
    const reach = Math.max(W, H);
    const dx = W * (portrait ? 0.15 : 0.113);
    const dy = H * (portrait ? 0.085 : 0.126);
    const Sc = portrait ? W * 0.42 : Math.min(W * 0.22, H * 0.38);
    const theta = TILT + s.drift;
    const c = Math.cos(theta);
    const n = Math.sin(theta);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uV, W, H);
    gl.uniform1f(u.uK, s.warp);

    const tile = (r: number, i: number) => {
      const order = r * N + (N - 1 - i);
      const isHero = order === HERO;
      const row = r - (N - 1) / 2;
      const col = i - (N - 1) / 2;

      // flight in: centre rows first, neighbours follow
      const delay = (Math.abs(row) / 2.5) * 0.4 + (i / N) * 0.07;
      const e = outExpo(clamp((s.enter * 1.47 - delay) / 1));
      const away = 1 - e;
      const side = r % 2 ? 1 : -1;
      const gx = col * step * (1 + away * 3.2) + side * away * reach * 0.95;
      const gy = row * step * (1 + away * 1.7);
      const Gx = c * gx - n * gy;
      const Gy = n * gx + c * gy;

      // open out into diagonal lines, then gather into one column
      const k = order - HERO;
      const Px = col * dx;
      const Py = k * dy;
      const pitch = Sc * 1.12;
      let x = mix(mix(Gx, Px, s.spread), 0, s.col);
      let y = mix(mix(Gy, Py, s.spread), k * pitch, s.col);
      let w = mix(S, Sc, s.col) * clamp(e * 4); // screen starts empty, tiles arrive with their flight
      let h = w;
      const rot = theta * (1 - s.spread);

      if (isHero) {
        w = mix(w, W, s.grow);
        h = mix(h, H, s.grow);
      } else {
        y += Math.sign(k) * s.grow * ((H - Sc) / 2) * 1.06;
      }
      if (y - h > H || y + h < -H) return;

      gl.uniform2f(u.uC, x, y);
      gl.uniform2f(u.uS, w, h);
      gl.uniform1f(u.uR, rot);
      if (isHero) {
        const a = w / h;
        const sx = a < heroRatio ? a / heroRatio : 1;
        const sy = a < heroRatio ? 1 : heroRatio / a;
        gl.uniform4f(u.uUV, (1 - sx) / 2, (1 - sy) / 2, sx, sy);
        gl.bindTexture(gl.TEXTURE_2D, tHero);
      } else {
        const q = 1 / N;
        const pad = 0.0015;
        gl.uniform4f(u.uUV, i * q + pad, r * q + pad, q - pad * 2, q - pad * 2);
        gl.bindTexture(gl.TEXTURE_2D, tAtlas);
      }
      gl.drawArrays(gl.TRIANGLES, 0, count);
    };

    for (let r = 0; r < N; r++) for (let i = 0; i < N; i++) if (r * N + N - 1 - i !== HERO) tile(r, i);
    tile(Math.floor(HERO / N), N - 1 - (HERO % N)); // hero last, on top
  };

  gsap.ticker.add(draw);
  let tl = gsap.timeline();
  const drift = gsap.to(s, { drift: 0.09, duration: 9, ease: 'none' });
  signal.addEventListener('abort', () => {
    tl.kill();
    drift.kill();
    gsap.ticker.remove(draw);
    window.removeEventListener('resize', size);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }, { once: true });

  await tl.to(s, { enter: 1, duration: 2.1, ease: 'power1.inOut' }).to({}, { duration: 0.45 });
  await ready; // the grid holds and drifts until the film can play
  if (signal.aborted) return;
  tl = gsap.timeline();
  await tl
    .to(s, { spread: 1, duration: 0.95, ease: 'expo.inOut' })
    .to(s, { col: 1, warp: 0, duration: 1, ease: 'power3.inOut' }, '-=0.1')
    .to(s, { grow: 1, duration: 1.45, ease: 'expo.inOut' }, '+=0.22');
}
