const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

class ParticleWord {
  constructor(canvas, text, options = {}) {
    this.canvas = canvas;
    this.text = text;
    this.options = options;
    this.ctx = canvas?.getContext('2d', { alpha: true });
    this.particles = [];
    this.stars = [];
    this.pointer = { x: -1000, y: -1000 };
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.frame = 0;
    this.visible = true;
    this.destroyed = false;

    if (!this.canvas || !this.ctx) return;

    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerLeave = () => { this.pointer.x = -1000; this.pointer.y = -1000; };

    this.canvas.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.canvas.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(this.canvas);
    this.resize();

    this.visibilityObserver = new IntersectionObserver(entries => {
      this.visible = entries[0]?.isIntersecting ?? true;
      if (this.visible && !reducedMotion) this.start();
      else this.stop();
    }, { threshold: 0.01 });
    this.visibilityObserver.observe(this.canvas);

    if (!reducedMotion) this.start();
  }

  onPointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = event.clientX - rect.left;
    this.pointer.y = event.clientY - rect.top;
  }

  resize() {
    if (this.destroyed) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const textCanvas = document.createElement('canvas');
    textCanvas.width = Math.round(this.width);
    textCanvas.height = Math.round(this.height);
    const textCtx = textCanvas.getContext('2d', { willReadFrequently: true });
    const maxFont = this.options.hero ? 116 : 104;
    const minFont = this.options.hero ? 52 : 46;
    let fontSize = clamp(this.width * (this.options.hero ? 0.064 : 0.057), minFont, maxFont);
    textCtx.textAlign = 'center';
    textCtx.textBaseline = 'middle';
    textCtx.font = `600 ${fontSize}px "Space Grotesk", "Arial", sans-serif`;
    const measured = textCtx.measureText(this.text).width;
    const maxWidth = this.width * (this.options.hero ? 0.74 : 0.68);
    if (measured > maxWidth) {
      fontSize *= maxWidth / measured;
      textCtx.font = `600 ${fontSize}px "Space Grotesk", "Arial", sans-serif`;
    }
    textCtx.fillStyle = '#fff';
    textCtx.fillText(this.text, this.width / 2, this.height * (this.options.hero ? 0.47 : 0.445));

    const pixels = textCtx.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
    const stride = this.width < 600 ? 4 : 3;
    const targets = [];
    for (let y = 0; y < textCanvas.height; y += stride) {
      for (let x = 0; x < textCanvas.width; x += stride) {
        if (pixels[(y * textCanvas.width + x) * 4 + 3] > 145) {
          targets.push({ x, y });
        }
      }
    }

    this.particles = targets.map((target, index) => ({
      tx: target.x,
      ty: target.y,
      x: target.x + (Math.random() - 0.5) * this.width * 0.8,
      y: target.y + (Math.random() - 0.5) * this.height * 0.8,
      radius: 0.55 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random(),
      index
    }));

    const starCount = Math.min(180, Math.round((this.width * this.height) / 11500));
    this.stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 0.25 + Math.random() * 0.75,
      a: 0.12 + Math.random() * 0.32,
      phase: Math.random() * 6.28
    }));

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.draw(0);
  }

  draw(time) {
    if (!this.ctx || !this.width || !this.height) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      const alpha = star.a * (0.65 + 0.35 * Math.sin(time * 0.0007 + star.phase));
      ctx.beginPath();
      ctx.fillStyle = `rgba(190, 201, 213, ${alpha})`;
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const intro = !this.options.hero;
    const repelRadius = intro ? 76 : 92;
    for (const p of this.particles) {
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.x += dx * (reducedMotion ? 1 : 0.065);
      p.y += dy * (reducedMotion ? 1 : 0.065);

      const mx = p.x - this.pointer.x;
      const my = p.y - this.pointer.y;
      const distance = Math.hypot(mx, my);
      let pushX = 0;
      let pushY = 0;
      if (distance < repelRadius && distance > 0.01) {
        const force = (1 - distance / repelRadius) * (intro ? 18 : 23);
        pushX = (mx / distance) * force;
        pushY = (my / distance) * force;
      }

      const shimmer = 0.76 + 0.24 * Math.sin(time * 0.0011 + p.phase);
      const x = p.x + pushX;
      const y = p.y + pushY;
      const blue = p.tint > 0.86;
      ctx.beginPath();
      ctx.fillStyle = blue
        ? `rgba(161, 174, 201, ${0.38 * shimmer})`
        : `rgba(225, 229, 231, ${0.7 * shimmer})`;
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  animate(time) {
    if (this.destroyed || !this.visible || document.hidden) return;
    this.draw(time);
    this.frame = requestAnimationFrame(this.animate);
  }

  start() {
    if (!this.frame && !this.destroyed) this.frame = requestAnimationFrame(this.animate);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  destroy() {
    this.destroyed = true;
    this.stop();
    this.observer?.disconnect();
    this.visibilityObserver?.disconnect();
    this.canvas?.removeEventListener('pointermove', this.onPointerMove);
    this.canvas?.removeEventListener('pointerleave', this.onPointerLeave);
  }
}

const introCanvas = document.getElementById('intro-particles');
const heroCanvas = document.getElementById('particle-field');
let introParticles;
let heroParticles;

async function initialiseVisuals() {
  try {
    await document.fonts?.load?.('600 100px "Space Grotesk"');
    introParticles = new ParticleWord(introCanvas, 'Rutvik');
    heroParticles = new ParticleWord(heroCanvas, "I'm Rutvik.", { hero: true });
    if (!introParticles?.ctx || !heroParticles?.ctx) throw new Error('Canvas 2D context unavailable');
    document.body.classList.remove('no-particle-support');
  } catch (error) {
    document.body.classList.add('no-particle-support');
    console.warn('Particle typography could not initialise; showing text fallback.', error);
  }
}
initialiseVisuals();

let destroyPortfolioScene = null;
let portfolioSceneLoading = false;

async function startPortfolioScene() {
  const canvas = document.getElementById('portfolio-scene');
  if (!canvas || destroyPortfolioScene || portfolioSceneLoading) return;
  portfolioSceneLoading = true;

  try {
    const { mountScene } = await import('./scene.js');
    destroyPortfolioScene = mountScene(canvas);
  } catch (error) {
    canvas.dataset.webgl = 'unavailable';
    console.warn('3D portfolio scene unavailable; CSS depth styling remains active.', error);
  } finally {
    portfolioSceneLoading = false;
  }
}

const intro = document.getElementById('intro-screen');
const entryButtons = document.querySelectorAll('[data-entry]');
const backgroundAudio = document.getElementById('portfolio-audio');
const soundButton = document.getElementById('sound-toggle');
const soundLabel = document.getElementById('sound-label');
const soundStopButton = document.getElementById('sound-stop');
const nav = document.querySelector('.primary-nav');
const navLinks = document.querySelectorAll('.primary-nav a');
const menuTrigger = document.querySelector('.menu-trigger');

const MUSIC_START_SECONDS = 3795;
const MUSIC_END_SECONDS = 3915;
const MUSIC_VOLUME = 0.28;
let soundEnabled = false;
let volumeFadeFrame = 0;
let segmentResetInProgress = false;

function fadeBackgroundAudio(target, duration = 1.8, onComplete) {
  if (!backgroundAudio) {
    onComplete?.();
    return;
  }

  cancelAnimationFrame(volumeFadeFrame);
  const initialVolume = backgroundAudio.volume;
  const startTime = performance.now();
  const durationMs = Math.max(1, duration * 1000);

  const frame = now => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const eased = progress * progress * (3 - 2 * progress);
    backgroundAudio.volume = initialVolume + (target - initialVolume) * eased;

    if (progress < 1) {
      volumeFadeFrame = requestAnimationFrame(frame);
    } else {
      volumeFadeFrame = 0;
      backgroundAudio.volume = target;
      onComplete?.();
    }
  };

  volumeFadeFrame = requestAnimationFrame(frame);
}

function updateSoundControls() {
  if (soundButton) {
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.setAttribute(
      'aria-label',
      soundEnabled ? 'Turn background music off' : 'Turn background music on'
    );
    if (soundLabel) soundLabel.textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
  }

  if (soundStopButton) {
    soundStopButton.hidden = !soundEnabled;
    soundStopButton.setAttribute('aria-hidden', String(!soundEnabled));
  }
}

async function startBackgroundAudio() {
  if (!backgroundAudio) return false;
  try {
    cancelAnimationFrame(volumeFadeFrame);
    backgroundAudio.pause();
    backgroundAudio.volume = 0;
    // Setting currentTime before metadata is available creates a pending seek.
    backgroundAudio.currentTime = MUSIC_START_SECONDS;
    await backgroundAudio.play();

    soundEnabled = true;
    segmentResetInProgress = false;
    updateSoundControls();
    fadeBackgroundAudio(MUSIC_VOLUME, 2.4);
    return true;
  } catch (error) {
    soundEnabled = false;
    updateSoundControls();
    console.warn('Background audio could not start:', error);
    return false;
  }
}

function silenceBackgroundAudio() {
  soundEnabled = false;
  segmentResetInProgress = false;
  updateSoundControls();
  if (!backgroundAudio) return;

  fadeBackgroundAudio(0, 0.6, () => {
    backgroundAudio.pause();
  });
}

backgroundAudio?.addEventListener('timeupdate', () => {
  if (!soundEnabled || segmentResetInProgress || backgroundAudio.currentTime < MUSIC_END_SECONDS - 2) return;

  segmentResetInProgress = true;
  fadeBackgroundAudio(0, 1.6, async () => {
    if (!soundEnabled) return;
    try {
      backgroundAudio.currentTime = MUSIC_START_SECONDS;
      await backgroundAudio.play();
      fadeBackgroundAudio(MUSIC_VOLUME, 1.6, () => {
        segmentResetInProgress = false;
      });
    } catch (error) {
      console.warn('Background audio loop could not resume:', error);
      silenceBackgroundAudio();
    }
  });
});

backgroundAudio?.addEventListener('error', () => {
  soundEnabled = false;
  updateSoundControls();
  console.warn('Background audio source could not be loaded.');
});

async function enterPortfolio(withSound = false) {
  if (withSound) {
    const started = await startBackgroundAudio();
    const status = document.querySelector('.intro-status');
    if (!started && status) status.textContent = 'AUDIO UNAVAILABLE · ENTERING IN SILENCE';
  } else {
    silenceBackgroundAudio();
  }

  if (intro) {
    intro.classList.add('is-leaving');
    intro.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('pre-entry');
  document.body.classList.add('entered');
  startPortfolioScene();
  window.setTimeout(() => {
    if (intro) intro.hidden = true;
  }, 1450);
}

entryButtons.forEach(button => {
  button.addEventListener('click', () => {
    enterPortfolio(button.dataset.entry === 'sound');
  });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && intro && !intro.classList.contains('is-leaving')) {
    enterPortfolio(false);
  }
});

soundButton?.addEventListener('click', () => {
  if (soundEnabled) silenceBackgroundAudio();
  else startBackgroundAudio();
});

soundStopButton?.addEventListener('click', silenceBackgroundAudio);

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
  introParticles?.destroy();
  heroParticles?.destroy();
  cancelAnimationFrame(volumeFadeFrame);
  backgroundAudio?.pause();
  destroyPortfolioScene?.();
  destroyPortfolioScene = null;
});
