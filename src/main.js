const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("particle-scene");

if (canvas && !reducedMotion) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d", { willReadFrequently: true });
  const particles = [];
  const ambient = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let width = 0, height = 0, dpr = 1, frame = 0, running = true;
  const maskWidth = 620, maskHeight = 430;

  mask.width = maskWidth;
  mask.height = maskHeight;
  mctx.clearRect(0, 0, maskWidth, maskHeight);
  mctx.fillStyle = "#fff";
  mctx.textAlign = "center";
  mctx.textBaseline = "middle";
  mctx.font = "600 270px 'Space Grotesk', sans-serif";
  mctx.fillText("RC", maskWidth / 2, maskHeight / 2 + 7);
  const pixels = mctx.getImageData(0, 0, maskWidth, maskHeight).data;

  for (let y = 0; y < maskHeight; y += 7) {
    for (let x = 0; x < maskWidth; x += 7) {
      const alpha = pixels[(y * maskWidth + x) * 4 + 3];
      if (alpha > 80) {
        particles.push({
          x: (x - maskWidth / 2) / maskHeight * 3.8,
          y: (maskHeight / 2 - y) / maskHeight * 3.8,
          z: (Math.random() - .5) * .8,
          phase: Math.random() * Math.PI * 2,
          size: .45 + Math.random() * .65,
        });
      }
    }
  }
  for (let i = 0; i < 165; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.75 + Math.random() * 1.3;
    ambient.push({ x: Math.cos(a) * r, y: (Math.random() - .5) * 2.8, z: Math.sin(a) * r, size: .45 + Math.random() * .7, phase: Math.random() * 7 });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(p, angleY, angleX, scale, focal, time) {
    const wobble = Math.sin(time * .00045 + p.phase) * .018;
    const x = p.x, y = p.y, z = p.z + wobble;
    const x1 = x * Math.cos(angleY) - z * Math.sin(angleY);
    const z1 = x * Math.sin(angleY) + z * Math.cos(angleY);
    const y1 = y * Math.cos(angleX) - z1 * Math.sin(angleX);
    const z2 = y * Math.sin(angleX) + z1 * Math.cos(angleX);
    const perspective = focal / (focal + z2 * .16);
    return { x: width * .52 + x1 * scale * perspective, y: height * .51 - y1 * scale * perspective, z: z2, s: perspective };
  }

  function draw(time) {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    pointer.x += (pointer.tx - pointer.x) * .035;
    pointer.y += (pointer.ty - pointer.y) * .035;
    const auto = time * .00011;
    const ay = auto + pointer.x * .22;
    const ax = -.09 + pointer.y * .12;
    const scale = Math.min(width * .215, height * .46);
    const focal = 5.4;
    const points = particles.map(p => ({ p, q: project(p, ay, ax, scale, focal, time) }));
    const far = points.filter(v => v.q.z > -.05);
    for (let i = 0; i < far.length; i += 22) {
      const a = far[i].q, b = far[Math.min(i + 5, far.length - 1)].q;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 18) {
        ctx.strokeStyle = "rgba(191,211,185,.11)";
        ctx.lineWidth = .55;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    const ordered = points.sort((a, b) => a.q.z - b.q.z);
    for (const item of ordered) {
      const q = item.q;
      const alpha = Math.max(.12, Math.min(.86, .47 + (q.z + .8) * .17));
      const radius = item.p.size * Math.max(.55, q.s);
      ctx.fillStyle = q.z > .3 ? "rgba(197,217,189," + alpha + ")" : "rgba(220,226,215," + alpha + ")";
      ctx.beginPath(); ctx.arc(q.x, q.y, radius, 0, Math.PI * 2); ctx.fill();
    }
    for (const p of ambient) {
      const q = project(p, ay * .62, ax * .8, scale, focal, time);
      ctx.fillStyle = "rgba(184,202,177," + (.12 + (Math.sin(time * .001 + p.phase) + 1) * .08) + ")";
      ctx.beginPath(); ctx.arc(q.x, q.y, p.size * .75, 0, Math.PI * 2); ctx.fill();
    }
    frame = requestAnimationFrame(draw);
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = (event.clientX - rect.left) / rect.width - .5;
    pointer.ty = (event.clientY - rect.top) / rect.height - .5;
  }, { passive: true });
  canvas.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; }, { passive: true });
  const visibility = new IntersectionObserver(entries => {
    const visible = entries[0].isIntersecting;
    if (visible && !running) { running = true; frame = requestAnimationFrame(draw); }
    if (!visible && running) { running = false; cancelAnimationFrame(frame); }
  });
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(frame); running = false; }
    else if (!running && canvas.getBoundingClientRect().bottom > 0) { running = true; frame = requestAnimationFrame(draw); }
  });
  frame = requestAnimationFrame(draw);
} else if (canvas) {
  canvas.style.opacity = ".25";
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navigation.classList.toggle("is-open", open);
  });
  navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }));
}

const revealTargets = document.querySelectorAll(".section-heading,.body-copy,.profile-aside,.experience-item,.focus-item,.skill-group,.recognition-feature,.recognition-list>div,.credential-grid>div,.writing-content,.contact-main,.contact-bottom");
if (!reducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .08, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.transitionDelay = Math.min(index % 4, 3) * 65 + "ms";
    revealObserver.observe(element);
  });
}

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
