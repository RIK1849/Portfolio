let THREE;

const canvas = document.getElementById('particle-field');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer, scene, camera, points, dust, animationId = 0;
let inView = true;
let pointer = new THREE.Vector2(0, 0);
let targetPointer = new THREE.Vector2(0, 0);
let scrollProgress = 0;
let resizeObserver;
let visibilityObserver;

function makeParticleTitle() {
  const source = document.createElement('canvas');
  source.width = 1920;
  source.height = 470;
  const context = source.getContext('2d', { willReadFrequently: true });
  context.clearRect(0, 0, source.width, source.height);
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '700 330px "Space Grotesk", Arial, sans-serif';
  context.fillText('RUTVIK', 960, 245, 1770);

  const pixels = context.getImageData(0, 0, source.width, source.height).data;
  const positions = [];
  const seeds = [];
  const tones = [];
  for (let y = 40; y < source.height - 25; y += 4) {
    for (let x = 35; x < source.width - 35; x += 4) {
      const alpha = pixels[(y * source.width + x) * 4 + 3];
      if (alpha > 150 && Math.random() > 0.055) {
        positions.push(
          ((x / source.width) - 0.5) * 9.4,
          (0.5 - y / source.height) * 2.35,
          (Math.random() - 0.5) * 0.75
        );
        seeds.push(Math.random() * Math.PI * 2);
        tones.push(Math.random());
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  geometry.setAttribute('aTone', new THREE.Float32BufferAttribute(tones, 1));
  geometry.computeBoundingSphere();

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) }
    },
    vertexShader: `
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uScroll;
      uniform float uPixelRatio;
      attribute float aSeed;
      attribute float aTone;
      varying float vAlpha;
      varying float vTone;
      void main() {
        vec3 p = position;
        float t = uTime * 0.42;
        float drift = sin(p.x * 1.55 + t + aSeed) * 0.11
                    + cos(p.y * 2.15 - t * 0.7 + aSeed) * 0.075;
        p.z += drift;
        vec2 delta = p.xy - uPointer * vec2(4.9, 2.6);
        float distanceToPointer = length(delta);
        float disturbance = exp(-distanceToPointer * 1.4) * 0.43;
        p.xy += normalize(delta + vec2(0.0001)) * disturbance;
        p.x += sin(t + p.y * 0.7 + aSeed) * (0.016 + uScroll * 0.025);
        p.y += cos(t * 0.8 + p.x * 0.8) * 0.018;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (1.15 + 1.5 * aTone) * uPixelRatio * (8.8 / max(1.0, -mvPosition.z));
        vAlpha = 0.38 + 0.55 * (0.5 + 0.5 * sin(t * 1.5 + aSeed));
        vTone = aTone;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vTone;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        float soft = 1.0 - smoothstep(0.12, 0.5, d);
        vec3 cool = vec3(0.56, 0.62, 0.54);
        vec3 light = vec3(0.88, 0.88, 0.81);
        vec3 ember = vec3(0.61, 0.38, 0.29);
        vec3 colour = mix(cool, light, smoothstep(0.3, 0.88, vTone));
        colour = mix(colour, ember, smoothstep(0.94, 1.0, vTone) * 0.25);
        gl_FragColor = vec4(colour, soft * vAlpha);
        if (gl_FragColor.a < 0.025) discard;
      }
    `
  });

  points = new THREE.Points(geometry, material);
  points.position.set(1.85, 0.18, 0);
  points.scale.setScalar(1.04);
  scene.add(points);
}

function makeDust() {
  const count = 950;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.8 + Math.random() * 5.7;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5 - 1.5;
    sizes[i] = 0.4 + Math.random() * 0.7;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const material = new THREE.PointsMaterial({
    color: 0x959e8b,
    size: 0.012,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    sizeAttenuation: true
  });
  dust = new THREE.Points(geometry, material);
  scene.add(dust);
}

async function startScene() {
  if (!canvas || !window.WebGLRenderingContext) return;
  try {
    THREE = await import('three');
    try { await document.fonts?.load?.('700 330px "Space Grotesk"'); } catch {}
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
      stencil: false,
      depth: true
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(39, 1, 0.1, 80);
    camera.position.set(0, 0, 10.8);

    makeParticleTitle();
    makeDust();

    const haloMaterial = new THREE.MeshBasicMaterial({
      color: 0x9caa91,
      wireframe: true,
      transparent: true,
      opacity: 0.045,
      depthWrite: false
    });
    const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(2.72, 2), haloMaterial);
    halo.position.set(1.85, 0.18, -1.1);
    halo.rotation.set(0.3, 0.2, 0.1);
    scene.add(halo);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 700 ? 13.2 : 10.8;
      camera.updateProjectionMatrix();
      points.scale.setScalar(width < 700 ? 0.82 : 1.04);
      points.position.x = width < 700 ? 0.9 : 1.85;
      points.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.render(scene, camera);
    }
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    canvas.addEventListener('pointermove', event => {
      const rect = canvas.getBoundingClientRect();
      targetPointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      );
    }, { passive: true });
    canvas.addEventListener('pointerleave', () => targetPointer.set(0, 0), { passive: true });

    visibilityObserver = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView && !reducedMotion) animate();
      else cancelAnimationFrame(animationId);
    }, { threshold: 0.01 });
    visibilityObserver.observe(canvas);

    function animate(time = 0) {
      cancelAnimationFrame(animationId);
      if (!inView || document.hidden || reducedMotion) return;
      points.material.uniforms.uTime.value = time * 0.001;
      points.material.uniforms.uPointer.value.lerp(targetPointer, 0.045);
      points.material.uniforms.uScroll.value = scrollProgress;
      points.rotation.z = Math.sin(time * 0.00011) * 0.012;
      halo.rotation.y = time * 0.000035;
      halo.rotation.x = 0.3 + Math.sin(time * 0.00012) * 0.045;
      dust.rotation.y = time * 0.000018;
      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    }
    window.addEventListener('scroll', () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, window.scrollY / max);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(animationId);
      else if (inView && !reducedMotion) animate();
    });
    if (!reducedMotion) animate();
  } catch (error) {
    canvas.classList.add('scene-fallback');
    console.warn('Particle scene unavailable; semantic content remains available.', error);
  }
}
startScene();

const nav = document.querySelector('.primary-nav');
const navLinks = document.querySelectorAll('.primary-nav a');
const soundButton = document.getElementById('sound-toggle');
const soundLabel = document.getElementById('sound-label');
let audioContext;
let masterGain;
let activeOscillators = [];
let soundEnabled = false;

function stopAmbient() {
  if (!audioContext || !masterGain) return;
  masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.18);
  window.setTimeout(() => {
    activeOscillators.forEach(oscillator => {
      try { oscillator.stop(); } catch {}
    });
    activeOscillators = [];
    audioContext?.suspend();
  }, 900);
}
async function toggleAmbient() {
  if (soundEnabled) {
    soundEnabled = false;
    stopAmbient();
    soundButton.setAttribute('aria-pressed', 'false');
    soundButton.setAttribute('aria-label', 'Enable ambient sound');
    soundLabel.textContent = 'SOUND OFF';
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    soundLabel.textContent = 'SOUND UNAVAILABLE';
    return;
  }
  audioContext ||= new AudioContextClass();
  if (audioContext.state === 'suspended') await audioContext.resume();
  masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0, audioContext.currentTime);
  masterGain.gain.setTargetAtTime(0.018, audioContext.currentTime, 0.65);
  masterGain.connect(audioContext.destination);
  [55, 82.41, 110.2].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    oscillator.type = index === 1 ? 'triangle' : 'sine';
    oscillator.frequency.value = frequency;
    filter.type = 'lowpass';
    filter.frequency.value = 170 + index * 45;
    gain.gain.value = index === 0 ? 0.55 : 0.18;
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    oscillator.start();
    activeOscillators.push(oscillator);
  });
  soundEnabled = true;
  soundButton.setAttribute('aria-pressed', 'true');
  soundButton.setAttribute('aria-label', 'Disable ambient sound');
  soundLabel.textContent = 'SOUND ON';
}
soundButton?.addEventListener('click', toggleAmbient);

const menuTrigger = document.querySelector('.menu-trigger');
if (menuTrigger && nav) {
  menuTrigger.addEventListener('click', () => {
    const open = menuTrigger.getAttribute('aria-expanded') !== 'true';
    menuTrigger.setAttribute('aria-expanded', String(open));
    menuTrigger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
  });
}
navLinks.forEach(link => link.addEventListener('click', () => {
  nav?.classList.remove('open');
  menuTrigger?.setAttribute('aria-expanded', 'false');
  menuTrigger?.setAttribute('aria-label', 'Open navigation');
}));

const observedSections = document.querySelectorAll('main section[id]');
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === '#' + entry.target.id) link.classList.add('active');
          else link.classList.remove('active');
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  observedSections.forEach(section => sectionObserver.observe(section));

  const revealTargets = document.querySelectorAll('.section-intro,.archive-entry,.timeline-row,.profile-copy,.profile-card,.capability-grid article,.recognition-main,.recognition-rows>div,.credentials,.education-line,.contact-body');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
  revealTargets.forEach((target, index) => {
    target.classList.add('reveal');
    target.style.transitionDelay = (index % 3) * 75 + 'ms';
    revealObserver.observe(target);
  });
}
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

window.addEventListener('pagehide', () => {
  cancelAnimationFrame(animationId);
  visibilityObserver?.disconnect();
  resizeObserver?.disconnect();
  activeOscillators.forEach(oscillator => { try { oscillator.stop(); } catch {} });
  audioContext?.close();
});
