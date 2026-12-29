import * as THREE from 'three';

const COLORS = {
  mint: 0xc6d7e6,
  teal: 0x8daabd,
  cyan: 0xa9c8df,
  blue: 0x7695b4,
  amber: 0xb8c5d1,
  violet: 0x9aaec3,
  coral: 0x8ca6bb,
  white: 0xf0f4f7,
};

function mat(color, opacity = 0.75, options = {}) {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.62,
    roughness: 0.26,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity,
    depthWrite: false,
    ...options,
  });
  material.userData.baseOpacity = opacity;
  return material;
}

function basic(color, opacity = 0.65) {
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  material.userData.baseOpacity = opacity;
  return material;
}

function addLine(group, points, color = COLORS.teal, opacity = 0.5, closed = false) {
  const vectors = points.map((point) => new THREE.Vector3(...point));
  const geometry = new THREE.BufferGeometry().setFromPoints(vectors);
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  material.userData.baseOpacity = opacity;
  const line = new THREE.Line(geometry, material);
  if (closed) line.geometry.setFromPoints([...vectors, vectors[0]]);
  group.add(line);
  return line;
}

function addBox(group, position, size, color, opacity = 0.7, materialOptions = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    mat(color, opacity, materialOptions),
  );
  mesh.position.set(...position);
  group.add(mesh);
  const edgesMaterial = basic(color, Math.min(0.9, opacity + 0.12));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgesMaterial);
  edges.position.copy(mesh.position);
  edges.rotation.copy(mesh.rotation);
  group.add(edges);
  return mesh;
}

function addNode(group, position, color = COLORS.mint, radius = 0.055) {
  const node = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), mat(color, 0.96, { metalness: 0.25, roughness: 0.12, emissive: color, emissiveIntensity: 0.32 }));
  node.position.set(...position);
  group.add(node);
  return node;
}

function addRing(group, radius, tube, color, rotation = [0, 0, 0], opacity = 0.55, arc = Math.PI * 2) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 144, arc), basic(color, opacity));
  mesh.rotation.set(...rotation);
  group.add(mesh);
  return mesh;
}

function addStar(group, position, radius, color) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? radius : radius * 0.42;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.01, bevelThickness: 0.01 }), mat(color, 0.96, { metalness: 0.35, roughness: 0.3 }));
  mesh.position.set(...position);
  group.add(mesh);
  return mesh;
}

function makeShield(group, color) {
  // A custom forensic visor: polished shell, dark optical glass and telemetry traces.
  const shellGeometry = new THREE.SphereGeometry(1.24, 56, 40, 0, Math.PI * 2, 0, Math.PI * 0.88);
  const shell = new THREE.Mesh(
    shellGeometry,
    mat(0x7e93a7, 0.42, { metalness: 0.92, roughness: 0.19, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide }),
  );
  shell.scale.set(1.02, 0.94, 0.82);
  shell.position.y = 0.1;
  group.add(shell);

  const innerShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.13, 48, 34, 0, Math.PI * 2, 0, Math.PI * 0.87),
    mat(0x142333, 0.42, { metalness: 0.78, roughness: 0.28, side: THREE.DoubleSide }),
  );
  innerShell.scale.set(1.02, 0.94, 0.82);
  innerShell.position.y = 0.08;
  group.add(innerShell);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 56, 32),
    mat(0x07121e, 0.94, { metalness: 0.88, roughness: 0.11, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x152b3b, emissiveIntensity: 0.18 }),
  );
  visor.scale.set(1.06, 0.66, 0.36);
  visor.position.set(0, 0.19, 0.82);
  group.add(visor);

  const visorRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.93, 0.055, 14, 96),
    mat(color, 0.76, { metalness: 0.9, roughness: 0.2 }),
  );
  visorRim.scale.set(1.08, 0.69, 1);
  visorRim.position.set(0, 0.19, 0.78);
  group.add(visorRim);

  const visorInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.83, 0.008, 8, 96),
    basic(0xc6d9e8, 0.52),
  );
  visorInner.scale.set(1.08, 0.66, 1);
  visorInner.position.set(0, 0.19, 0.91);
  group.add(visorInner);

  // Narrow telemetry traces on the faceplate.
  addLine(group, [[-0.64, 0.28, 1.13], [-0.35, 0.28, 1.17], [-0.18, 0.4, 1.18], [0.18, 0.4, 1.18], [0.36, 0.28, 1.17], [0.64, 0.28, 1.13]], color, 0.72);
  addLine(group, [[-0.48, 0.06, 1.15], [-0.2, 0.06, 1.18], [0.08, 0.13, 1.18], [0.42, 0.13, 1.16]], 0xa9c8df, 0.42);
  addLine(group, [[-0.3, -0.12, 1.12], [0.02, -0.12, 1.17], [0.34, -0.12, 1.12]], color, 0.35);
  [[-0.52, 0.29, 1.14], [0.52, 0.29, 1.14], [0, -0.12, 1.17]].forEach((point, index) => addNode(group, point, index === 2 ? 0xf0f4f7 : color, 0.035));

  // Paired side telemetry pods and their edge lighting.
  [-1, 1].forEach((side) => {
    const pod = addBox(group, [side * 1.13, 0.02, 0.02], [0.38, 0.62, 0.62], 0x536b80, 0.42, { metalness: 0.9, roughness: 0.22 });
    pod.rotation.y = side * -0.12;
    addBox(group, [side * 1.2, 0.03, 0.36], [0.16, 0.28, 0.04], 0x0c1a27, 0.92);
    addLine(group, [[side * 1.2, 0.13, 0.4], [side * 1.2, -0.02, 0.4], [side * 1.2, -0.12, 0.4]], color, 0.76);
    addNode(group, [side * 1.2, 0.17, 0.42], 0xd6e5f0, 0.04);
  });

  // A machined lower collar gives the visor a physical base and a clear silhouette.
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.105, 14, 100),
    mat(0x657c91, 0.74, { metalness: 0.94, roughness: 0.2 }),
  );
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(1.05, 0.9, 1);
  collar.position.set(0, -0.82, -0.02);
  group.add(collar);

  const collarInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.025, 10, 100),
    basic(color, 0.56),
  );
  collarInner.rotation.x = Math.PI / 2;
  collarInner.scale.set(1.05, 0.9, 1);
  collarInner.position.set(0, -0.84, 0);
  group.add(collarInner);

  // A slim antenna and instrument nodes suggest an engineered, not decorative, object.
  addLine(group, [[0.72, 0.9, -0.05], [0.92, 1.22, -0.05], [1.2, 1.31, -0.05]], color, 0.64);
  addNode(group, [1.2, 1.31, -0.05], 0xdce9f3, 0.055);
  addLine(group, [[-0.76, 0.95, -0.05], [-1.02, 1.2, -0.05], [-1.28, 1.16, -0.05]], 0xa9c8df, 0.38);
  addNode(group, [-1.28, 1.16, -0.05], 0xa9c8df, 0.035);

  addRing(group, 1.64, 0.012, color, [0.78, 0.2, 0.24], 0.42);
  addRing(group, 1.88, 0.008, 0xa9c8df, [1.25, 0.45, -0.4], 0.24);
  addRing(group, 2.12, 0.006, color, [0.25, 1.05, 0.7], 0.16, Math.PI * 1.45);
}
function makeFingerprint(group, color) {
  const arcs = [
    [0.38, 0.03, 0.02, 0.25, 0.06],
    [0.62, 0.014, 0.3, 2.85, 0.04],
    [0.88, 0.014, 0.18, 2.95, 0.03],
    [1.15, 0.012, 0.48, 2.6, 0.025],
    [1.42, 0.01, 0.1, 3.0, 0.02],
  ];
  arcs.forEach(([r, tube, start, arc, opacity], index) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 120, arc), basic(index % 2 ? color : COLORS.teal, 0.85));
    ring.rotation.z = start;
    ring.position.z = index * 0.012;
    group.add(ring);
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), mat(color, 0.95, { emissive: color, emissiveIntensity: 0.5 }));
  center.position.set(0, -0.15, 0.18);
  group.add(center);
  const nodes = [[-1.58, 0.82, 0], [1.42, 0.92, 0], [-1.22, -1.12, 0], [1.25, -0.94, 0], [0.12, 1.55, 0]];
  nodes.forEach((p) => addNode(group, p, color, 0.05));
  nodes.forEach((p, i) => addLine(group, [p, [p[0] * 0.62, p[1] * 0.62, 0]], COLORS.teal, 0.24));
}

function makeEndpoint(group, color) {
  // A floating endpoint workstation backed by two telemetry appliances.
  addBox(group, [0.08, 0.32, 0], [1.75, 1.08, 0.14], color, 0.16);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.78), basic(0x0d2827, 0.96));
  screen.position.set(0.08, 0.34, 0.095);
  group.add(screen);
  const screenBorder = new THREE.Mesh(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.5, 0.8)), basic(color, 0.9));
  screenBorder.position.copy(screen.position);
  group.add(screenBorder);
  for (let row = 0; row < 5; row += 1) {
    const y = 0.63 - row * 0.15;
    const length = row % 2 === 0 ? 0.94 : 0.64;
    addLine(group, [[-0.56, y, 0.12], [-0.56 + length, y, 0.12]], row === 1 ? COLORS.mint : COLORS.teal, 0.62);
  }
  addBox(group, [0.08, -0.28, -0.08], [1.9, 0.12, 0.35], COLORS.white, 0.28, { metalness: 0.82 });
  addBox(group, [0.08, -0.42, -0.02], [0.45, 0.16, 0.3], color, 0.35);
  for (let i = 0; i < 3; i += 1) {
    const x = -1.6 + i * 1.58;
    addBox(group, [x, -1.2, -0.15], [0.92, 0.55, 0.55], i === 1 ? COLORS.teal : color, 0.18);
    addBox(group, [x, -1.2, 0.14], [0.78, 0.38, 0.025], 0x10201f, 0.96);
    for (let j = 0; j < 3; j += 1) addNode(group, [x - 0.24 + j * 0.21, -1.2, 0.19], j === 0 ? COLORS.mint : color, 0.035);
  }
  addLine(group, [[-2.15, -0.84, -0.1], [2.15, -0.84, -0.1]], color, 0.22);
  addRing(group, 2.25, 0.01, COLORS.teal, [1.12, 0.25, 0], 0.26);
}

function makeInvestigation(group, color) {
  const points = [
    [-1.72, 0.82, 0.05],
    [-0.78, 0.24, 0.22],
    [0.15, 0.84, -0.12],
    [0.9, -0.15, 0.24],
    [1.73, -0.88, 0.05],
  ];
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.012, 8, false), basic(color, 0.72));
  group.add(tube);
  points.forEach((p, index) => {
    const node = new THREE.Mesh(new THREE.IcosahedronGeometry(index === 2 ? 0.2 : 0.13, 2), mat(index === 2 ? COLORS.white : color, 0.75, { emissive: color, emissiveIntensity: 0.18 }));
    node.position.set(...p);
    group.add(node);
    addRing(group, index === 2 ? 0.31 : 0.2, 0.009, index === 2 ? COLORS.mint : color, [0.75, 0.3, index * 0.3], 0.58);
  });
  const branches = [
    [points[1], [-1.0, -0.68, 0.15]],
    [points[2], [0.35, 1.52, 0.1]],
    [points[3], [1.36, 0.62, 0.2]],
  ];
  branches.forEach(([a, b]) => {
    addLine(group, [a, b], COLORS.teal, 0.36);
    addNode(group, b, COLORS.teal, 0.045);
  });
}

function makeRadar(group, color) {
  [0.58, 1.02, 1.47, 1.9].forEach((radius, i) => addRing(group, radius, i === 3 ? 0.01 : 0.007, i % 2 ? COLORS.teal : color, [0.34, 0.12, i * 0.22], 0.48 - i * 0.055));
  const center = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 1), mat(color, 0.68, { wireframe: true }));
  group.add(center);
  const solidCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), mat(COLORS.white, 0.62, { emissive: color, emissiveIntensity: 0.2 }));
  group.add(solidCore);
  for (let i = 0; i < 12; i += 1) {
    const a = i * Math.PI / 6;
    const inner = [Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0];
    const outer = [Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0];
    addLine(group, [inner, outer], color, 0.28);
    addNode(group, outer, i % 3 === 0 ? COLORS.mint : COLORS.teal, i % 3 === 0 ? 0.065 : 0.04);
  }
}

function makeCredentials(group, color) {
  const badges = [-1.2, 0, 1.2];
  badges.forEach((x, index) => {
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.15, 6, 1, false), mat(index === 1 ? COLORS.mint : color, 0.42, { metalness: 0.84, roughness: 0.2 }));
    hex.rotation.x = Math.PI / 2.2;
    hex.rotation.z = index * 0.22;
    hex.position.set(x, index === 1 ? 0.1 : -0.18, index === 1 ? 0.18 : 0);
    group.add(hex);
    const edge = new THREE.Mesh(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.75, 0.75, 0.17, 6)), basic(color, 0.88));
    edge.rotation.copy(hex.rotation);
    edge.position.copy(hex.position);
    group.add(edge);
    addStar(group, [x - 0.18, 0.1, 0.32], 0.22, index === 1 ? COLORS.mint : COLORS.white);
  });
  addRing(group, 2.14, 0.012, COLORS.teal, [0.6, 0.2, 0.5], 0.34);
  addRing(group, 2.42, 0.008, color, [1.35, 0.35, -0.2], 0.22);
  addLine(group, [[-2, -1.18, 0], [2, -1.18, 0]], COLORS.teal, 0.28);
}

function makeTrophy(group, color) {
  const profile = [
    new THREE.Vector2(0.2, -0.7),
    new THREE.Vector2(0.42, -0.58),
    new THREE.Vector2(0.46, -0.16),
    new THREE.Vector2(0.76, 0.22),
    new THREE.Vector2(0.85, 0.72),
    new THREE.Vector2(0.62, 0.94),
    new THREE.Vector2(0.2, 0.94),
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), mat(color, 0.48, { metalness: 0.86, roughness: 0.18 }));
  cup.position.z = 0.05;
  group.add(cup);
  const cupWire = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), basic(COLORS.white, 0.28));
  cupWire.position.copy(cup.position);
  cupWire.scale.set(1.012, 1.012, 1.012);
  group.add(cupWire);
  const leftHandle = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.065, 10, 60, Math.PI), basic(color, 0.74));
  leftHandle.position.set(-0.67, 0.35, 0.02);
  leftHandle.rotation.z = Math.PI / 2;
  group.add(leftHandle);
  const rightHandle = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.065, 10, 60, Math.PI), basic(color, 0.74));
  rightHandle.position.set(0.67, 0.35, 0.02);
  rightHandle.rotation.z = -Math.PI / 2;
  group.add(rightHandle);
  addStar(group, [-0.16, 0.42, 0.55], 0.22, COLORS.white);
  addBox(group, [0, -0.86, 0], [0.4, 0.2, 0.4], color, 0.55);
  addBox(group, [0, -1.06, 0], [1.28, 0.16, 0.58], COLORS.white, 0.3);
  addRing(group, 1.8, 0.01, color, [1.05, 0.3, 0], 0.32);
}

function makeKnowledge(group, color) {
  addBox(group, [0, 0, 0], [2.75, 1.9, 0.13], color, 0.13);
  addBox(group, [0, 0, 0.08], [2.52, 1.66, 0.035], 0x0c1a1b, 0.96);
  for (let i = 0; i < 7; i += 1) {
    const y = 0.61 - i * 0.19;
    const left = -1.05;
    const length = 0.35 + ((i * 7) % 5) * 0.17;
    addLine(group, [[left, y, 0.13], [left + length, y, 0.13]], i % 3 === 0 ? COLORS.mint : COLORS.teal, 0.78);
    addLine(group, [[left + length + 0.09, y, 0.13], [1.04, y, 0.13]], COLORS.blue, 0.24);
  }
  const tilePositions = [[-1.85, 1.1, -0.25], [1.8, 0.9, 0.28], [-1.65, -1.2, 0.1], [1.7, -1.12, -0.2]];
  tilePositions.forEach((p, i) => {
    const cube = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + (i % 2) * 0.08, 0), mat(i % 2 ? color : COLORS.blue, 0.52, { wireframe: true }));
    cube.position.set(...p);
    group.add(cube);
  });
  addRing(group, 2.2, 0.009, COLORS.teal, [1.2, 0.2, 0.4], 0.28);
}

function makeLock(group, color) {
  addRing(group, 2.05, 0.013, color, [0.6, 0.1, 0.2], 0.4);
  addRing(group, 1.7, 0.008, COLORS.teal, [1.4, 0.4, -0.2], 0.32);
  const body = addBox(group, [0, -0.32, 0.1], [1.35, 1.15, 0.5], color, 0.38, { metalness: 0.84, roughness: 0.2 });
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.09, 12, 80, Math.PI), mat(COLORS.white, 0.74, { metalness: 0.9 }));
  shackle.position.set(0, 0.4, 0.12);
  group.add(shackle);
  addRing(group, 0.2, 0.045, COLORS.mint, [0, 0, 0], 0.98);
  const keyway = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.32, 18), basic(COLORS.mint, 0.9));
  keyway.position.set(0, -0.42, 0.38);
  group.add(keyway);
  addNode(group, [-1.25, 1.15, 0], COLORS.mint, 0.055);
  addNode(group, [1.25, 1.15, 0], COLORS.teal, 0.055);
  addNode(group, [-1.3, -1.1, 0], COLORS.blue, 0.05);
  addNode(group, [1.3, -1.1, 0], COLORS.mint, 0.05);
}

function setGroupOpacity(group, weight) {
  group.traverse((object) => {
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      const base = material.userData.baseOpacity ?? material.opacity ?? 1;
      material.opacity = base * weight;
    });
  });
}

export function mountScene(canvas) {
  if (!canvas) return () => {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 680px)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile,
      powerPreference: 'low-power',
      stencil: false,
      depth: true,
    });
  } catch {
    canvas.dataset.webgl = 'unavailable';
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 9.2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.1 : 1.55));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const ambient = new THREE.AmbientLight(0x9fb4c7, 1.05);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(COLORS.mint, 20, 18);
  keyLight.position.set(3, 2.5, 4);
  scene.add(keyLight);
  const coolLight = new THREE.PointLight(COLORS.cyan, 13, 16);
  coolLight.position.set(-3, -2.2, 3);
  scene.add(coolLight);
  const rimLight = new THREE.PointLight(COLORS.violet, 8, 12);
  rimLight.position.set(0, 4, -2);
  scene.add(rimLight);

  const world = new THREE.Group();
  scene.add(world);
  const stages = [
    makeShield,
    makeFingerprint,
    makeEndpoint,
    makeInvestigation,
    makeRadar,
    makeCredentials,
    makeTrophy,
    makeKnowledge,
    makeLock,
  ].map((builder, index) => {
    const group = new THREE.Group();
    builder(group, [COLORS.mint, COLORS.teal, COLORS.cyan, COLORS.blue, COLORS.violet, COLORS.amber, COLORS.mint, COLORS.teal, COLORS.cyan][index]);
    world.add(group);
    setGroupOpacity(group, index === 0 ? 1 : 0);
    group.scale.setScalar(0.92);
    return group;
  });

  // A low-contrast coordinate grid anchors the floating objects in a shared 3D workspace.
  const grid = new THREE.GridHelper(34, 34, 0x4c8d7b, 0x28433c);
  grid.position.set(0, -2.55, -2.8);
  grid.material.transparent = true;
  grid.material.opacity = 0.12;
  grid.material.depthWrite = false;
  world.add(grid);

  // Sparse environment particles provide depth without competing with the page copy.
  const particleCount = mobile ? 78 : 145;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSizes = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.2 + Math.random() * 3.7;
    particlePositions[i * 3] = Math.cos(angle) * radius;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.2;
    particlePositions[i * 3 + 2] = -1.2 - Math.random() * 4.2;
    particleSizes[i] = 0.02 + Math.random() * 0.03;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
  const particleMaterial = new THREE.PointsMaterial({ color: 0xc4d8e8, size: 0.024, transparent: true, opacity: 0.36, sizeAttenuation: true, depthWrite: false });
  particleMaterial.userData.baseOpacity = 0.36;
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  world.add(particles);

  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let targetStage = 0;
  let currentStage = 0;
  let visible = true;
  let frame = 0;
  let lastFrame = 0;
  let stageObserver;
  const clock = new THREE.Clock();

  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 680 ? 10.8 : 9.2;
    camera.updateProjectionMatrix();
    world.position.x = width < 680 ? 0.05 : width < 1050 ? 1.55 : 2.72;
    world.position.y = width < 680 ? -0.12 : 0;
  };

  const onPointer = (event) => {
    if (event.pointerType === 'touch') return;
    pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.7;
    pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.5;
  };

  const onSceneIntersect = (entries) => {
    const visibleEntries = entries.filter((entry) => entry.isIntersecting);
    if (!visibleEntries.length) return;
    visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    const next = Number(visibleEntries[0].target.dataset.sceneIndex);
    if (Number.isFinite(next)) {
      targetStage = Math.max(0, Math.min(stages.length - 1, next));
      if (reduceMotion) {
        currentStage = targetStage;
        stages.forEach((group, index) => {
          const weight = index === currentStage ? 1 : 0;
          group.visible = weight > 0;
          group.scale.setScalar(0.92 + weight * 0.08);
          setGroupOpacity(group, weight);
        });
        renderer.render(scene, camera);
      }
    }
  };

  stageObserver = new IntersectionObserver(onSceneIntersect, {
    root: null,
    rootMargin: '-38% 0px -38% 0px',
    threshold: [0, 0.15, 0.35, 0.6, 0.85],
  });
  document.querySelectorAll('[data-scene-index]').forEach((section) => stageObserver.observe(section));

  const onScrollFallback = () => {
    const element = document.elementFromPoint(window.innerWidth * 0.48, window.innerHeight * 0.52);
    const section = element?.closest('[data-scene-index]');
    if (!section) return;
    const next = Number(section.dataset.sceneIndex);
    if (Number.isFinite(next)) targetStage = Math.max(0, Math.min(stages.length - 1, next));
  };

  const render = () => {
    if (!visible || document.hidden) return;
    if (reduceMotion) {
      stages.forEach((group, index) => {
        const weight = index === currentStage ? 1 : 0;
        group.visible = weight > 0;
        group.scale.setScalar(0.92 + weight * 0.08);
        setGroupOpacity(group, weight);
      });
      renderer.render(scene, camera);
      return;
    }
    frame = requestAnimationFrame(render);
    const now = performance.now();
    if (now - lastFrame < 32) return;
    lastFrame = now;
    currentStage += (targetStage - currentStage) * 0.055;
    if (Math.abs(targetStage - currentStage) < 0.001) currentStage = targetStage;
    stages.forEach((group, index) => {
      const weight = reduceMotion ? (index === currentStage ? 1 : 0) : Math.pow(Math.max(0, 1 - Math.abs(index - currentStage)), 1.7);
      group.visible = weight > 0.006;
      group.scale.setScalar(0.86 + weight * 0.14);
      setGroupOpacity(group, weight);
      if (!reduceMotion && weight > 0.02) {
        group.rotation.y += 0.0012 * (index % 2 ? -1 : 1) * weight;
        group.rotation.x += 0.00055 * weight;
        group.rotation.z = Math.sin(now * 0.00018 + index) * 0.035 * weight;
      }
    });
    if (!reduceMotion) {
      world.rotation.y += (pointerX * 0.12 - world.rotation.y) * 0.018;
      world.rotation.x += (pointerY * 0.09 - world.rotation.x) * 0.018;
      particles.rotation.y += 0.00012;
      keyLight.position.x = 3 + pointerX * 2;
      keyLight.position.y = 2.5 - pointerY * 2;
    }
    renderer.render(scene, camera);
  };

  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else render();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(document.documentElement);
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('scroll', onScrollFallback, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  resize();
  render();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    stageObserver?.disconnect();
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('scroll', onScrollFallback);
    document.removeEventListener('visibilitychange', onVisibility);
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
    clock.stop();
  };
}
