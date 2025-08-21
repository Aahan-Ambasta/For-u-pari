/* Midnight Peaks — time-aware themes, emoji shower, scenes, constellation */
(() => {
  const body = document.body;

  // Time-based theme
  function getThemeByHour(h = new Date().getHours()) {
    if (h >= 7 && h <= 16) return 'day';
    if (h >= 17 && h <= 19) return 'dusk';
    return 'night';
  }
  function applyTheme(theme) {
    body.setAttribute('data-theme', theme);
    // Adjust emoji speed subtly per theme via CSS var already
  }
  function initTheme() {
    applyTheme(getThemeByHour());
    // Re-evaluate every 15 mins to catch transitions softly
    setInterval(() => applyTheme(getThemeByHour()), 15 * 60 * 1000);
  }

  // Scene management
  const scenes = [...document.querySelectorAll('.scene')];
  let sceneIndex = 0;
  function showScene(i) {
    scenes.forEach((s, idx) => s.classList.toggle('active', idx === i));
    sceneIndex = i;
    if (i === 2) {
      startConstellation();
    } else {
      stopConstellation();
    }
  }

  // Compliments stream
  const compliments = [
    { tag: '🐆', text: 'You move with black panther grace — quiet, certain, unforgettable.' },
    { tag: '❄️', text: 'Snow-leopard calm — you turn silence into a soft kind of music.' },
    { tag: '☕️', text: 'Cold coffee energy — cool on the surface, warm all the way through.' },
    { tag: '🏔️', text: 'Mountains suit you — steady, breathtaking, impossible to ignore.' },
    { tag: '🌙', text: 'You don’t chase the spotlight; the moonlight finds you.' },
    { tag: '💫', text: 'Even your pauses sparkle — like stars taking a breath.' },
    { tag: '🐾', text: 'Every step leaves a mark — small prints, big pull.' },
    { tag: '🫶', text: 'I like you. Quietly, stubbornly, constantly — like the night showing up on time.' },
  ];

  let complimentIdx = 0;
  function addCompliment() {
    const stream = document.getElementById('complimentStream');
    if (!stream) return;
    const item = compliments[complimentIdx % compliments.length];
    const pill = document.createElement('div');
    pill.className = 'pill';
    pill.innerHTML = `
      <span class="tag">${item.tag}</span>
      <span>${item.text}</span>
    `;
    stream.appendChild(pill);
    // Keep to last 6 for cleanliness
    const pills = stream.querySelectorAll('.pill');
    if (pills.length > 6) {
      stream.removeChild(pills[0]);
    }
    complimentIdx++;
  }

  // Emoji shower
  let emojiTimer = null;
  function getEmojiSet() {
    const theme = body.getAttribute('data-theme');
    if (theme === 'day') return ['☕️','🐾','🐆','🏔️','✨','💙'];
    if (theme === 'dusk') return ['🌙','❄️','🐆','🐾','💫','🏔️'];
    return ['🌙','❄️','🐆','🐾','💫','✨'];
  }
  function spawnEmoji() {
    const container = document.getElementById('emoji-shower');
    const e = document.createElement('div');
    e.className = 'emoji';
    const set = getEmojiSet();
    e.textContent = set[Math.floor(Math.random() * set.length)];
    const startX = Math.random() * 100; // vw
    const drift = (Math.random() * 40 - 20) + 'vw';
    const spin = (Math.random() * 120 - 60) + 'deg';
    e.style.left = `calc(${startX}vw - 10px)`;
    e.style.setProperty('--drift', drift);
    e.style.setProperty('--spin', spin);
    // Stagger sizes a bit
    e.style.fontSize = `clamp(18px, ${3.6 + Math.random() * 3.6}vw, 34px)`;
    container.appendChild(e);
    e.addEventListener('animationend', () => e.remove());
  }
  function startEmojiShower() {
    if (emojiTimer) clearInterval(emojiTimer);
    // Bursty start
    for (let i = 0; i < 6; i++) setTimeout(spawnEmoji, i * 200);
    emojiTimer = setInterval(spawnEmoji, 700);
  }

  // Constellation canvas
  let ctx, canvas, rafId = null, stars = [], held = false;
  function startConstellation() {
    canvas = document.getElementById('constellation');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    createStars();
    if (rafId) cancelAnimationFrame(rafId);
    loop();
    // Events
    canvas.addEventListener('pointerdown', onHold);
    canvas.addEventListener('pointerup', onRelease);
    canvas.addEventListener('pointercancel', onRelease);
    window.addEventListener('resize', onResize, { passive: true });
  }
  function stopConstellation() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    stars = [];
    if (!canvas) return;
    canvas.replaceWith(canvas.cloneNode(true)); // clean listeners quickly
  }
  function onResize() {
    resizeCanvas();
    createStars();
  }
  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function createStars() {
    const { width, height } = canvas.getBoundingClientRect();
    const count = Math.floor((width * height) / 9000);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        p: Math.random() * Math.PI * 2,
        tw: 0.35 + Math.random() * 0.65
      });
    }
    // A subtle "P" cluster for Pari
    seedLetterP(width, height);
  }
  function seedLetterP(w, h) {
    const cx = w * 0.55, cy = h * 0.35;
    const r = Math.min(w, h) * 0.12;
    // Vertical stem
    for (let i = 0; i < 10; i++) {
      stars.push({ x: cx - r, y: cy + i * (r * 0.22), r: 1.4, vx: 0, vy: 0, p: 0, tw: 0.9 });
    }
    // Loop
    for (let a = -Math.PI * 0.5; a <= Math.PI * 0.5; a += Math.PI / 10) {
      const x = cx - r + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      stars.push({ x, y, r: 1.4, vx: 0, vy: 0, p: 0, tw: 0.9 });
    }
  }
  function loop() {
    const { width, height } = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, width, height);

    // Background glow
    const grad = ctx.createRadialGradient(width * 0.5, height * 0.35, 10, width * 0.5, height * 0.35, Math.max(width, height) * 0.7);
    grad.addColorStop(0, 'rgba(154, 209, 255, 0.06)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Animate and draw stars
    for (const s of stars) {
      s.p += 0.02;
      if (!Number.isNaN(s.vx)) {
        s.x += s.vx * (held ? 2.2 : 1);
        s.y += s.vy * (held ? 2.2 : 1);
      }
      // wrap
      if (s.x < -5) s.x = width + 5;
      if (s.x > width + 5) s.x = -5;
      if (s.y < -5) s.y = height + 5;
      if (s.y > height + 5) s.y = -5;

      const twinkle = 0.7 + Math.sin(s.p) * 0.3;
      const size = s.r * (held ? 1.6 : 1.0) * twinkle;

      ctx.beginPath();
      ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();

      // glow
      ctx.beginPath();
      ctx.arc(s.x, s.y, size * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(154, 209, 255, 0.08)';
      ctx.fill();
    }

    // Connect near neighbors
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const a = stars[i], b = stars[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        const threshold = held ? 120 : 80;
        if (dist < threshold) {
          const alpha = (1 - dist / threshold) * (held ? 0.5 : 0.28);
          ctx.strokeStyle = `rgba(154, 209, 255, ${alpha})`;
          ctx.lineWidth = held ? 1.1 : 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    rafId = requestAnimationFrame(loop);
  }
  function onHold(e) {
    held = true;
  }
  function onRelease(e) {
    held = false;
  }

  // Controls
  function wireUI() {
    const beginBtn = document.getElementById('beginBtn');
    const moreBtn = document.getElementById('moreBtn');
    const toFinaleBtn = document.getElementById('toFinaleBtn');
    const replayBtn = document.getElementById('replayBtn');

    beginBtn?.addEventListener('click', () => {
      showScene(1);
      // Seed a few compliments instantly
      for (let i = 0; i < 3; i++) setTimeout(addCompliment, i * 180);
    });

    moreBtn?.addEventListener('click', addCompliment);

    toFinaleBtn?.addEventListener('click', () => {
      showScene(2);
      // nice burst of emojis on transition
      for (let i = 0; i < 10; i++) setTimeout(spawnEmoji, i * 120);
    });

    replayBtn?.addEventListener('click', () => {
      // Reset compliments and go again
      const stream = document.getElementById('complimentStream');
      stream.innerHTML = '';
      complimentIdx = 0;
      showScene(0);
    });

    // Also allow whole card taps as progression on mobile for Scene 1
    document.getElementById('scene-1')?.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      beginBtn?.click();
    });
  }

  // Init
  function init() {
    initTheme();
    wireUI();
    startEmojiShower();
    // Wake lock-like behavior: prevent screen from sleeping by periodic no-op (optional)
    // setInterval(() => {}, 30000);
  }

  // Kickoff
  window.addEventListener('DOMContentLoaded', init);
})();
