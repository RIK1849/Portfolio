import * as THREE from 'three';

export function mountScene(canvas) {
  if (!canvas) return () => {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    canvas.dataset.webgl = 'unavailable';
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const root = new THREE.Group();
  scene.add(root);
  const core = new THREE.Group();
  root.add(core);

  const body = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 2),
    new THREE.MeshPhysicalMaterial({ color: 0x153b36, metalness: 0.7, roughness: 0.2, transmission: 0.14, thickness: 0.8, clearcoat: 1, emissive: 0x063a30, emissiveIntensity: 0.55, flatShading: true }),
  );
  core.add(body);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 2),
    new THREE.MeshBasicMaterial({ color: 0xb9ff6a, wireframe: true, transparent: true, opacity: 0.36 }),
  );
  core.add(wire);

  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshBasicMaterial({ color: 0x61d5cb, wireframe: true, transparent: true, opacity: 0.28 }),
  );
  inner.rotation.set(0.4, 0.2, 0.6);
  core.add(inner);

  const ringConfigs = [
    [1.7, 0.009, [0.85, 0.12, 0.2], 0xb9ff6a, 0.7],
    [2.05, 0.006, [1.35, 0.65, -0.35], 0x61d5cb, 0.42],
    [2.38, 0.004, [0.15, 1.1, 0.8], 0x83a7ff, 0.3],
  ];
  const rings = ringConfigs.map(([radius, tube, rotation, color, opacity]) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 8, 180),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity }),
    );
    mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    root.add(mesh);
    return mesh;
  });

  const nodeCount = 150;
  const positions = new Float32Array(nodeCount * 3);
  const random = (min, max) => min + Math.random() * (max - min);
  for (let i = 0; i < nodeCount; i += 1) {
    const u = random(-1, 1);
    const a = random(0, Math.PI * 2);
    const r = random(2.45, 3.15);
    const k = Math.sqrt(1 - u * u);
    positions[i * 3] = r * k * Math.cos(a);
    positions[i * 3 + 1] = r * u;
    positions[i * 3 + 2] = r * k * Math.sin(a);
  }
  const nodesGeometry = new THREE.BufferGeometry();
  nodesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const nodes = new THREE.Points(
    nodesGeometry,
    new THREE.PointsMaterial({ color: 0xb9ff6a, size: 0.025, transparent: true, opacity: 0.78, sizeAttenuation: true }),
  );
  root.add(nodes);

  const linePositions = [];
  for (let i = 0; i < nodeCount; i += 1) {
    const nearest = (i + 17 + Math.floor(i / 9)) % nodeCount;
    linePositions.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    linePositions.push(positions[nearest * 3], positions[nearest * 3 + 1], positions[nearest * 3 + 2]);
  }
  const linesGeometry = new THREE.BufferGeometry();
  linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lines = new THREE.LineSegments(
    linesGeometry,
    new THREE.LineBasicMaterial({ color: 0x61d5cb, transparent: true, opacity: 0.12 }),
  );
  root.add(lines);

  const ambient = new THREE.AmbientLight(0x89d9cb, 1.15);
  scene.add(ambient);
  const key = new THREE.PointLight(0xb9ff6a, 22, 12);
  key.position.set(3, 2.5, 4);
  scene.add(key);
  const fill = new THREE.PointLight(0x3c9fbc, 14, 10);
  fill.position.set(-3, -2, 2);
  scene.add(fill);

  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let visible = true;
  let frame = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const onPointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.7;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.5;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = Boolean(entries[0] && entries[0].isIntersecting);
    if (visible) render();
  }, { threshold: 0.05 });
  visibilityObserver.observe(canvas);

  function render() {
    if (!visible || document.hidden) return;
    frame = requestAnimationFrame(render);
    const t = performance.now() * 0.00025;
    if (!reduceMotion) {
      root.rotation.y += (pointerX * 0.12 + Math.sin(t) * 0.12 - root.rotation.y) * 0.025;
      root.rotation.x += (pointerY * 0.1 + Math.cos(t * 0.8) * 0.055 - root.rotation.x) * 0.025;
      core.rotation.y += 0.0015;
      core.rotation.x += 0.0008;
      rings[0].rotation.z += 0.0009;
      rings[1].rotation.y -= 0.0007;
      rings[2].rotation.x += 0.0005;
      nodes.rotation.y -= 0.00035;
    }
    renderer.render(scene, camera);
  }
  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else render();
  };
  document.addEventListener('visibilitychange', onVisibility);
  resize();
  render();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    canvas.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
  };
}
