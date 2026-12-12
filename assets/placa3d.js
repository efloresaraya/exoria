// Placa esquemática en 3D con el chip NoxdrIA. Se carga solo cuando la sección se acerca a la pantalla (ver index.html).
import * as T from './three.module.min.js';

const AQUI = new URL('.', import.meta.url);
const TURQ = '#7cf0d0', AZUL = '#7aa2ff';

// Placa de 3.6 x 2.6; x = derecha, y = arriba, z = hacia afuera de la placa
const AN = 3.6, AL = 2.6, PX = 560;

// Pistas: del componente al chip (entra = datos) o del chip al conector (sale = reporte)
const PISTAS = [];
const pista = (sale, ...p) => PISTAS.push({ sale, p });
for (let i = 0; i < 6; i++) { const y = -.3 + i * .12; pista(false, [-1.62, -.62 + i * .25], [-1.2, -.62 + i * .25], [-1.2 + Math.abs(-.62 + i * .25 - y), y], [-.5, y]); }
for (let i = 0; i < 5; i++) { const y = -.26 + i * .13; pista(true, [.5, y], [.86 - Math.abs(i - 2) * .05, y], [.86 - Math.abs(i - 2) * .05 + Math.abs(i - 2) * .02, y + (i - 2) * .02], [1.45, y + (i - 2) * .02]); }
for (let i = 0; i < 5; i++) { const x = -.28 + i * .14; pista(false, [x - .22, 1.08], [x - .22, .86], [x, .64], [x, .5]); }
for (let i = 0; i < 5; i++) { const x = -.28 + i * .14; pista(i > 2, ...(i > 2 ? [[x, -.5], [x, -.68], [x + .3, -.98], [x + .3, -1.08]] : [[x - .3, -1.08], [x - .3, -.98], [x, -.68], [x, -.5]])); }
for (const t of PISTAS) { t.l = [0]; for (let i = 1; i < t.p.length; i++) t.l.push(t.l[i - 1] + Math.hypot(t.p[i][0] - t.p[i - 1][0], t.p[i][1] - t.p[i - 1][1])); }
const enPista = (t, d) => { let i = 1; while (i < t.l.length - 1 && d > t.l[i]) i++; const k = (d - t.l[i - 1]) / (t.l[i] - t.l[i - 1]), a = t.p[i - 1], b = t.p[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const textura = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

function dibujoPlaca(soloLuz) {
  const [c, g] = lienzo(AN * PX, AL * PX);
  g.fillStyle = soloLuz ? '#000' : '#10243a'; g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2); g.scale(PX, -PX); g.lineJoin = g.lineCap = 'round';
  if (!soloLuz) { // pistas de fondo, muy tenues
    g.strokeStyle = 'rgba(124,180,220,.10)'; g.lineWidth = .012;
    for (let i = 0; i < 12; i++) { const s = i * .055; g.beginPath(); g.moveTo(-1.7, 1.2 - s); g.lineTo(-1.05 - s * .4, 1.2 - s); g.lineTo(-.75 - s * .4, .9 - s); g.stroke(); g.beginPath(); g.moveTo(1.7, -1.2 + s); g.lineTo(1.0 + s * .4, -1.2 + s); g.lineTo(.7 + s * .4, -.9 + s); g.stroke(); }
  }
  for (const t of PISTAS) {
    g.strokeStyle = soloLuz ? (t.sale ? '#24386e' : '#1d5a4c') : (t.sale ? '#5f83d8' : '#4fb59d'); g.lineWidth = .022;
    g.beginPath(); t.p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
    if (!soloLuz) for (const q of [t.p[0], t.p[t.p.length - 1]]) { g.fillStyle = '#d9b36a'; g.beginPath(); g.arc(...q, .03, 0, 7); g.fill(); }
  }
  if (!soloLuz) { // serigrafía
    g.strokeStyle = 'rgba(232,236,245,.45)'; g.lineWidth = .009; g.strokeRect(-.6, -.6, 1.2, 1.2);
    for (const [x, y] of [[-1.62, 1.12], [1.62, 1.12], [-1.62, -1.12], [1.62, -1.12]]) { g.fillStyle = '#d9b36a'; g.beginPath(); g.arc(x, y, .095, 0, 7); g.fill(); g.fillStyle = '#070b14'; g.beginPath(); g.arc(x, y, .055, 0, 7); g.fill(); }
  }
  return textura(c);
}

async function cubiertaChip() {
  const [c, g] = lienzo(1024, 1024);
  g.fillStyle = '#0b101d'; g.fillRect(0, 0, 1024, 1024);
  const img = async (f, w, h) => { // ancho y alto explícitos: Firefox los exige para dibujar un SVG en un lienzo
    const s = (await (await fetch(new URL(f, AQUI))).text()).replace('<svg ', `<svg width="${w}" height="${h}" `), i = new Image();
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); return i;
  };
  try {
    g.drawImage(await img('noxdria-simbolo.svg', 480, 420), 272, 170);
    const k = 2.5, w = await img('noxdria-logo-oscuro.svg', 420 * k, 84 * k);
    g.drawImage(w, 97 * k, 0, 323 * k, 84 * k, (1024 - 323 * k) / 2, 640, 323 * k, 84 * k); // solo las letras
  } catch { /* sin el logo, el chip se dibuja igual */ }
  return textura(c);
}

const redondo = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const bloque = (w, h, e, r = .03, b = .012) => new T.ExtrudeGeometry(redondo(w - 2 * b, h - 2 * b, r), { depth: e - b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });

export async function montar(caja) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true }); // si no hay WebGL, falla aquí y queda la imagen fija
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 40);

  // Paneles de luz que se reflejan en los metales
  const e = new T.Scene(); e.background = new T.Color('#4a5a7d');
  for (const [c, i, x, y, z, w, h] of [['#ffffff', 6, 0, 5, 4, 6, 2], ['#7cf0d0', 3, -6, 1, 3, 2, 5], ['#7aa2ff', 4, 6, 1, 3, 2, 5]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(e, .04).texture; S.environmentIntensity = .85; pm.dispose();
  const sol = new T.DirectionalLight('#fff4e6', 2.4); sol.position.set(-2.2, 3.2, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.normalBias = .015;
  Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 12 }); S.add(sol);

  const P = new T.Group(); S.add(P);
  const mat = (c, m = .1, r = .5, x = {}) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, ...x });
  const NEGRO = mat('#161b29', .25, .42), METAL = mat('#c3ccdb', .85, .32), ORO = mat('#e8bd6a', .8, .36), CREMA = mat('#b89b78', .1, .6), CANTO = mat('#0c1b2c', .1, .6);
  const M = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; P.add(o); return o; };

  // Placa
  M(bloque(AN, AL, .1, .13, .01), CANTO, 0, 0, -.102);
  const cara = new T.ShapeGeometry(redondo(AN - .02, AL - .02, .12), 16), uv = cara.attributes.uv, pos = cara.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / AN + .5, pos.getY(i) / AL + .5);
  const pcb = M(cara, new T.MeshStandardMaterial({ map: dibujoPlaca(false), emissiveMap: dibujoPlaca(true), emissive: '#fff', emissiveIntensity: .9, roughness: .5, metalness: .15 }), 0, 0, .001); pcb.castShadow = false;

  // Chip NoxdrIA con su aro de luz
  const L = .94;
  M(bloque(L, L, .13, .05, .018), NEGRO, 0, 0, .02);
  const tapa = M(new T.PlaneGeometry(L - .07, L - .07), new T.MeshStandardMaterial({ map: await cubiertaChip(), roughness: .55, metalness: .1 }), 0, 0, .154); tapa.castShadow = false;
  tapa.material.emissiveMap = tapa.material.map; tapa.material.emissive = new T.Color('#fff'); tapa.material.emissiveIntensity = .55;
  const pata = new T.BoxGeometry(.045, .1, .03);
  for (let i = 0; i < 9; i++) for (let l = 0; l < 4; l++) { const q = M(pata, METAL), a = l * Math.PI / 2, t = -.38 + i * .095, r = .5; q.position.set(Math.cos(a) * r - Math.sin(a) * t, Math.sin(a) * r + Math.cos(a) * t, .02); q.rotation.z = a - Math.PI / 2; }
  const aroG = redondo(L + .3, L + .3, .1); aroG.holes.push(redondo(L + .275, L + .275, .09));
  const aro = M(new T.ShapeGeometry(aroG, 12), new T.MeshBasicMaterial({ color: TURQ, transparent: true, opacity: .7 }), 0, 0, .004); aro.castShadow = aro.receiveShadow = false;

  // Componentes, sin marcas
  M(bloque(.5, .2, .09), NEGRO, -.22, 1.1, .015); // memoria
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) M(new T.BoxGeometry(.035, .06, .02), METAL, -.42 + i * .08, 1.1 + s * .12, .015);
  M(bloque(.4, .3, .1, .03), METAL, .55, 1.0, .015); // radio
  for (let i = 0; i < 7; i++) { M(new T.BoxGeometry(.1, .1, .1), NEGRO, -1.64, -.72 + i * .22, .05); M(new T.BoxGeometry(.03, .03, .3), ORO, -1.64, -.72 + i * .22, .2); } // entrada de señales
  M(bloque(.52, .66, .3, .03), METAL, 1.56, 0, .01); // conector de red
  M(new T.BoxGeometry(.02, .46, .18), mat('#05080f', 0, .9), 1.822, 0, .16);
  M(bloque(.36, .2, .13, .06), METAL, .25, -1.2, .015); // alimentación
  for (const [x, y, r, h] of [[1.12, -.9, .12, .26], [1.42, -.82, .09, .2], [-1.2, 1.0, .1, .22]]) { const o = M(new T.CylinderGeometry(r, r, h, 40), METAL, x, y, h / 2); o.rotation.x = Math.PI / 2; const p = M(new T.CylinderGeometry(r * 1.02, r * 1.02, .05, 40), NEGRO, x, y, .03); p.rotation.x = Math.PI / 2; }
  M(bloque(.26, .12, .07, .055), METAL, -.98, -.95, .015); // cristal
  for (const [x, y, v] of [[.8, .62, 0], [.93, .62, 0], [1.06, .62, 0], [-.8, .72, 0], [-.93, .72, 0], [.78, -.62, 1], [.78, -.75, 1], [-.66, -.92, 0], [1.3, .85, 1], [1.3, .98, 1]]) { const a = v ? [.11, .06] : [.06, .11]; M(new T.BoxGeometry(...a, .05), CREMA, x, y, .03); for (const s of [-1, 1]) M(new T.BoxGeometry(v ? .03 : .064, v ? .064 : .03, .054), METAL, x + (v ? s * .055 : 0), y + (v ? 0 : s * .055), .03); }
  const luces = [0, 1, 2].map(i => M(new T.BoxGeometry(.07, .045, .04), mat('#0f2b25', 0, .3, { emissive: i ? AZUL : TURQ, emissiveIntensity: 1 }), 1.12 + i * .13, 1.14, .03));

  // Pulsos de luz: turquesa = datos que entran, azul = reporte que sale
  const [hc, hg] = lienzo(64, 64), gr = hg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); hg.fillStyle = gr; hg.fillRect(0, 0, 64, 64);
  const punto = textura(hc), COLA = 9, plano = new T.PlaneGeometry(1, 1);
  const matP = [TURQ, AZUL].map(c => [...Array(COLA)].map((_, i) => new T.MeshBasicMaterial({ map: punto, color: i ? c : '#ffffff', transparent: true, opacity: (1 - i / COLA) ** 1.5, blending: T.AdditiveBlending, depthWrite: false })));
  const pulsos = PISTAS.map((t, i) => ({ t, fase: (i * .618) % 1, vel: .75 + (i * .37 % .3), q: matP[+t.sale].map((m, j) => { const o = new T.Mesh(plano, m); o.scale.setScalar(.15 - j * .009); o.position.z = .012 + j * .0002; P.add(o); return o; }) }));

  const medir = () => { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, 8.3 * Math.max(1, 1.22 / cam.aspect)); cam.updateProjectionMatrix(); };
  let mx = 0, my = 0, gx = 0, gy = 0, visible = true, previo = 0, u = 0, corre = false;
  const dibujar = () => {
    gx += (mx - gx) * .06; gy += (my - gy) * .06;
    P.rotation.set(-.74 + gy * .16 + .03 * Math.sin(u * .7), 0, 0); P.rotation.order = 'XYZ';
    P.rotation.z = .36 + .16 * Math.sin(u * .35) + gx * .22; P.position.y = .2 + .04 * Math.sin(u * .9);
    for (const { t, fase, vel, q } of pulsos) { const largo = t.l[t.l.length - 1], d = ((u * vel * .55 + fase * 3) % 2.6); q.forEach((o, j) => { const s = d - j * .028; o.visible = s > 0 && s < largo; if (o.visible) { const [x, y] = enPista(t, s); o.position.x = x; o.position.y = y; } }); }
    aro.material.opacity = .55 + .3 * Math.sin(u * 1.8); luces.forEach((l, i) => l.material.emissiveIntensity = .35 + 1.5 * Math.max(0, Math.sin(u * (2.1 + i) + i * 2)));
    R.render(S, cam);
  };
  const ciclo = ms => { if (!visible) { corre = false; return; } u += Math.min(.05, (ms - previo) / 1000); previo = ms; dibujar(); requestAnimationFrame(ciclo); };
  const andar = () => { if (!quieto && visible && !corre) { corre = true; previo = performance.now(); requestAnimationFrame(ciclo); } };

  u = 2.2; medir(); dibujar(); caja.append(R.domElement); caja.classList.add('lista');
  new ResizeObserver(() => { medir(); dibujar(); }).observe(caja);
  new IntersectionObserver(([x]) => { visible = x.isIntersecting; andar(); }).observe(caja); // no gasta batería fuera de pantalla
  if (!quieto && matchMedia('(hover: hover)').matches) addEventListener('pointermove', ev => { const b = caja.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (ev.clientX - b.left - b.width / 2) / innerWidth * 2)); my = Math.max(-1, Math.min(1, (ev.clientY - b.top - b.height / 2) / innerHeight * 2)); }, { passive: true });
  andar();
}
