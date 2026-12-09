// Konkan sunset in Three.js: shader ocean with a sun-glitter path, sky dome, palm silhouettes,
// a hodi (fishing boat) riding the waves and a kaularu house on the headland.
import * as THREE from "/vendor/three/three.module.js";

const v3 = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

// The same wave function runs in the shader and in JS (so the boat bobs on the real surface).
const WAVES = [
  // dirX, dirZ, amplitude, frequency, speed
  [1.0, 0.25, 0.22, 0.16, 0.9],
  [0.6, 1.0, 0.12, 0.31, 1.3],
  [-0.4, 1.0, 0.07, 0.55, 1.8],
  [0.9, -0.5, 0.04, 0.95, 2.4],
];
function waveHeight(x, z, t) {
  let h = 0;
  for (const [dx, dz, a, f, s] of WAVES) {
    const len = Math.hypot(dx, dz);
    h += a * Math.sin(((dx / len) * x + (dz / len) * z) * f + t * s);
  }
  return h;
}
const glslWaves = WAVES.map(([dx, dz, a, f, s]) => {
  const len = Math.hypot(dx, dz);
  return `wave(p, vec2(${(dx / len).toFixed(4)}, ${(dz / len).toFixed(4)}), ${a.toFixed(3)}, ${f.toFixed(3)}, ${s.toFixed(3)}, h, dx, dz);`;
}).join("\n");

export function startHero(canvas, { onReady } = {}) {
  const lowEnd = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 760px)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the SVG scene behind the canvas stays visible
  }
  if (lowEnd && mobile) { renderer.dispose(); return null; }

  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);
  camera.position.set(0, 3.2, 14);

  const SUN = new THREE.Vector3(0.28, 0.055, -1).normalize();
  const HORIZON = "#ffc58a";

  /* ---------- sky dome ---------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSun: { value: SUN },
        cH: { value: v3(HORIZON) }, c1: { value: v3("#f08a4b") }, c2: { value: v3("#c2506a") }, c3: { value: v3("#6d3b6b") }, c4: { value: v3("#241640") },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uSun, cH, c1, c2, c3, c4; varying vec3 vDir;
        void main(){
          float y = max(vDir.y, 0.0);
          vec3 col = mix(cH, c1, smoothstep(0.0, 0.07, y));
          col = mix(col, c2, smoothstep(0.06, 0.2, y));
          col = mix(col, c3, smoothstep(0.18, 0.4, y));
          col = mix(col, c4, smoothstep(0.38, 0.8, y));
          float d = max(dot(normalize(vDir), uSun), 0.0);
          col += vec3(1.0, 0.75, 0.45) * (pow(d, 12.0) * 0.35 + pow(d, 90.0) * 0.6);
          col = mix(col, vec3(1.0, 0.95, 0.82), smoothstep(0.99935, 0.99965, d));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  scene.add(sky);

  /* ---------- ocean ---------- */
  const seg = mobile ? 90 : 170;
  const waterGeo = new THREE.PlaneGeometry(700, 520, seg, seg);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uSun: { value: SUN },
        uDeep: { value: v3("#1a2347") }, uShallow: { value: v3("#4a3a66") }, uSky: { value: v3("#e08a6a") },
        uHorizon: { value: v3(HORIZON) }, uSunCol: { value: v3("#ffe2a8") },
      },
      vertexShader: `
        uniform float uTime; varying vec3 vWorld; varying vec3 vNormal;
        void wave(vec2 p, vec2 d, float a, float f, float s, inout float h, inout float dx, inout float dz){
          float ph = dot(d, p) * f + uTime * s;
          h += a * sin(ph); float c = a * f * cos(ph); dx += c * d.x; dz += c * d.y;
        }
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec2 p = wp.xz; float h = 0.0, dx = 0.0, dz = 0.0;
          ${glslWaves}
          wp.y += h;
          vNormal = normalize(vec3(-dx, 1.0, -dz));
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uSun, uDeep, uShallow, uSky, uHorizon, uSunCol; uniform float uTime;
        varying vec3 vWorld; varying vec3 vNormal;
        void main(){
          vec3 n = normalize(vNormal);
          vec3 v = normalize(cameraPosition - vWorld);
          float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
          vec3 col = mix(uDeep, uShallow, smoothstep(-0.2, 0.25, vWorld.y));
          col = mix(col, uSky, fres * 0.85);
          vec3 r = reflect(-v, n);
          float s = max(dot(r, uSun), 0.0);
          // sharp glitter + broad sun path
          float glitter = pow(s, 260.0) * 6.0 + pow(s, 40.0) * 0.6 + pow(s, 6.0) * 0.12;
          col += uSunCol * glitter;
          col += vec3(1.0, 0.9, 0.8) * smoothstep(0.22, 0.34, vWorld.y) * 0.12; // crest highlights
          float dist = length(vWorld.xz - cameraPosition.xz);
          col = mix(col, uHorizon, smoothstep(60.0, 250.0, dist));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  water.position.z = -230;
  scene.add(water);

  /* ---------- silhouettes ---------- */
  const ink = new THREE.MeshBasicMaterial({ color: 0x1c0f22, side: THREE.DoubleSide });
  const ink2 = new THREE.MeshBasicMaterial({ color: 0x2c1630, side: THREE.DoubleSide });

  function makePalm(height, lean, fronds = 9) {
    const g = new THREE.Group();
    const top = new THREE.Vector3(lean, height, lean * 0.15);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.2, height * 0.55, 0), top);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, height * 0.022, 6), ink));
    for (let i = 0; i < fronds; i++) {
      const L = height * (0.42 + Math.random() * 0.12), w = L * 0.13;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(L * 0.5, w, L, 0);
      shape.quadraticCurveTo(L * 0.5, -w, 0, 0);
      const geo = new THREE.ShapeGeometry(shape, 10);
      const pos = geo.attributes.position;
      const droop = L * (0.45 + Math.random() * 0.25);
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k), y = pos.getY(k);
        pos.setXYZ(k, x, droop * 0.25 - droop * (x / L) ** 2, y); // arch up then hang down
      }
      geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, ink);
      m.position.copy(top);
      m.rotation.y = (i / fronds) * Math.PI * 2 + Math.random() * 0.3;
      g.add(m);
    }
    for (let i = 0; i < 3; i++) {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(height * 0.03, 6, 5), ink);
      nut.position.copy(top).add(new THREE.Vector3(Math.cos(i * 2.1) * 0.18, -0.25, Math.sin(i * 2.1) * 0.18));
      g.add(nut);
    }
    return g;
  }

  // foreground beach dune and palms on the left
  const dune = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), ink);
  dune.scale.set(16, 3.2, 7);
  dune.position.set(-12, -2.3, 5);
  scene.add(dune);
  const leftPalms = new THREE.Group();
  const pA = makePalm(9, 2.2); pA.position.set(-9.5, 0.2, 3); leftPalms.add(pA);
  const pB = makePalm(6.5, 1.4, 8); pB.position.set(-6.4, 0.2, 5); pB.rotation.y = 1.2; leftPalms.add(pB);
  scene.add(leftPalms);

  // headland on the right with palms and a kaularu (Mangalore-tile) house
  const right = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), ink2);
  head.scale.set(26, 6.5, 12);
  head.position.set(0, -2.2, 0);
  right.add(head);
  const house = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 2.4), new THREE.MeshBasicMaterial({ color: 0x3a1f2c }));
  walls.position.y = 0.9;
  house.add(walls);
  const roofGeo = new THREE.CylinderGeometry(0.01, 2.6, 1.5, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshBasicMaterial({ color: 0x8a3216 }));
  roof.scale.set(1.05, 1, 0.75);
  roof.position.y = 2.5;
  house.add(roof);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffb54a });
  for (const x of [-0.9, 0.9]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), lamp);
    w.position.set(x, 1.05, 1.21);
    house.add(w);
  }
  house.position.set(-4, 3.95, 2);
  house.rotation.y = -0.35;
  right.add(house);
  const pC = makePalm(7, -1.2); pC.position.set(-9, 3.4, 3); right.add(pC);
  const pD = makePalm(5.5, 0.8, 8); pD.position.set(3.5, 3.7, 1.5); right.add(pD);
  right.position.set(30, 0, -48);
  scene.add(right);

  // far Sahyadri-blue hills on the left horizon
  const hills = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10), new THREE.MeshBasicMaterial({ color: 0x6d3b6b, transparent: true, opacity: 0.55, fog: false }));
  hills.scale.set(80, 9, 10);
  hills.position.set(-140, -3, -260);
  scene.add(hills);

  /* ---------- hodi boat ---------- */
  const boat = new THREE.Group();
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.2, 0.35); hullShape.lineTo(2.4, 0.35); hullShape.quadraticCurveTo(2.1, -0.3, 1.4, -0.45); hullShape.lineTo(-1.5, -0.45); hullShape.quadraticCurveTo(-2.0, -0.2, -2.2, 0.35);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 0.7, bevelEnabled: false }), ink);
  hull.position.z = -0.35;
  boat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.4, 5), ink);
  mast.position.set(0.1, 2.0, 0);
  boat.add(mast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0); sailShape.lineTo(0, 3.0); sailShape.lineTo(1.9, 0.15); sailShape.lineTo(0, 0);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), new THREE.MeshBasicMaterial({ color: 0xb8492a, side: THREE.DoubleSide }));
  sail.position.set(0.15, 0.55, 0);
  boat.add(sail);
  boat.position.set(3, 0, -26);
  boat.rotation.y = 0.25;
  scene.add(boat);

  /* ---------- birds ---------- */
  const birdGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0.15, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.15, 0], 3));
  const birds = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.LineSegments(birdGeo, new THREE.LineBasicMaterial({ color: 0x241640 }));
    b.position.set(-12 + i * 2.2, 11 + Math.random() * 3, -40 - i * 4);
    b.userData.speed = 0.9 + Math.random() * 0.4;
    b.userData.phase = Math.random() * 6;
    scene.add(b);
    birds.push(b);
  }

  /* ---------- layout & loop ---------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 70 : 55;
    camera.updateProjectionMatrix();
    // keep palms framed on narrow screens
    const a = Math.min(camera.aspect, 2.2);
    leftPalms.position.x = (1.8 - a) * 4;
    right.position.x = 12 + a * 9;
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  let scrollP = 0;
  addEventListener("scroll", () => { scrollP = Math.min(scrollY / innerHeight, 1); }, { passive: true });

  const clock = new THREE.Clock();
  let visible = true, running = false, first = true, slowFrames = 0;

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    water.material.uniforms.uTime.value = t;

    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    camera.position.x = mouse.x * 1.6;
    camera.position.y = 3.2 - mouse.y * 0.6 + scrollP * 1.5;
    camera.lookAt(mouse.x * 0.8, 2.6 - scrollP * 1.2, -60);

    const bx = 3 + Math.sin(t * 0.05) * 9;
    boat.position.x = bx;
    boat.position.y = waveHeight(bx, boat.position.z, t) - 0.05;
    boat.rotation.z = (waveHeight(bx + 1, boat.position.z, t) - waveHeight(bx - 1, boat.position.z, t)) * 0.35;
    boat.rotation.x = (waveHeight(bx, boat.position.z - 1, t) - waveHeight(bx, boat.position.z + 1, t)) * 0.25;

    leftPalms.children.forEach((p, i) => (p.rotation.z = Math.sin(t * 0.8 + i) * 0.015));
    pC.rotation.z = Math.sin(t * 0.7 + 2) * 0.02;

    for (const b of birds) {
      b.position.x += dt * b.userData.speed * 1.4;
      b.position.y += Math.sin(t + b.userData.phase) * dt * 0.2;
      b.scale.y = 0.6 + Math.abs(Math.sin(t * 5 + b.userData.phase)) * 0.8;
      if (b.position.x > 40) b.position.x = -40;
    }

    const start = performance.now();
    renderer.render(scene, camera);
    if (first) { first = false; onReady?.(); }
    // adaptive quality: if frames stay slow, lower the resolution
    if (performance.now() - start > 20 || dt > 0.04) {
      if (++slowFrames > 45 && renderer.getPixelRatio() > 0.75) { renderer.setPixelRatio(renderer.getPixelRatio() * 0.8); resize(); slowFrames = 0; }
    } else slowFrames = Math.max(0, slowFrames - 1);

    if (reduced) { running = false; return; }
    requestAnimationFrame(frame);
  }

  function setRunning(on) {
    if (on === running) return;
    running = on;
    if (on) { clock.getDelta(); requestAnimationFrame(frame); }
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRunning(visible && !document.hidden); }).observe(canvas);
  document.addEventListener("visibilitychange", () => setRunning(visible && !document.hidden));
  setRunning(true);
  return { renderer };
}
