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
    introParticles = new ParticleWord(introCanvas, 'rutvik');
    heroParticles = new ParticleWord(heroCanvas, "I'm Rutvik.", { hero: true });
  } catch (error) {
    console.warn('Particle typography could not initialise; accessible headings remain available.', error);
  }
}
initialiseVisuals();

const intro = document.getElementById('intro-screen');
const entryButtons = document.querySelectorAll('[data-entry]');
const soundButton = document.getElementById('sound-toggle');
const soundLabel = document.getElementById('sound-label');
const nav = document.querySelector('.primary-nav');
const navLinks = document.querySelectorAll('.primary-nav a');
const menuTrigger = document.querySelector('.menu-trigger');

let audioContext;
let masterGain;
let oscillators = [];
let soundEnabled = false;

async function enableAmbientSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  try {
    audioContext ||= new AudioContextClass();
    if (audioContext.state === 'suspended') await audioContext.resume();
    masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0, audioContext.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.025, audioContext.currentTime + 1.8);
    masterGain.connect(audioContext.destination);

    [55, 82.41, 110].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      oscillator.type = index === 1 ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency;
      filter.type = 'lowpass';
      filter.frequency.value = 160 + index * 42;
      gain.gain.value = index === 0 ? 0.42 : 0.13;
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      oscillator.start();
      oscillators.push(oscillator);
    });
    soundEnabled = true;
    return true;
  } catch (error) {
    console.warn('Ambient audio is unavailable in this browser.', error);
    return false;
  }
}

function disableAmbientSound() {
  if (masterGain && audioContext) {
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.2);
  }
  window.setTimeout(() => {
    oscillators.forEach(oscillator => { try { oscillator.stop(); } catch {} });
    oscillators = [];
    audioContext?.suspend();
  }, 950);
  soundEnabled = false;
}

function updateSoundControl() {
  if (!soundButton) return;
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  soundButton.setAttribute('aria-label', soundEnabled ? 'Disable ambient sound' : 'Enable ambient sound');
  if (soundLabel) soundLabel.textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
}

async function enterPortfolio(withSound) {
  if (withSound) await enableAmbientSound();
  if (intro) {
    intro.classList.add('is-leaving');
    intro.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('pre-entry');
  document.body.classList.add('entered');
  updateSoundControl();
  window.setTimeout(() => {
    if (intro) intro.hidden = true;
  }, 1450);
}

entryButtons.forEach(button => {
  button.addEventListener('click', () => enterPortfolio(button.dataset.entry === 'sound'));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && intro && !intro.classList.contains('is-leaving')) {
    enterPortfolio(false);
  }
});

soundButton?.addEventListener('click', async () => {
  if (soundEnabled) disableAmbientSound();
  else await enableAmbientSound();
  updateSoundControl();
});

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
  oscillators.forEach(oscillator => { try { oscillator.stop(); } catch {} });
  audioContext?.close();
});
