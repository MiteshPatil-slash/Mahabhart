/**
 * MAHABHARATA — THE ETERNAL EPIC
 * script.js
 */

/* ═══════════════════════════════════════════════════════════════════════════
   GSAP PLUGIN REGISTRATION
═══════════════════════════════════════════════════════════════════════════ */
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ═══════════════════════════════════════════════════════════════════════════
   LOADING SCREEN
═══════════════════════════════════════════════════════════════════════════ */
function initLoader() {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 900);
    document.getElementById('scene-nav').classList.add('visible');
  }, 2600);
}

/* ═══════════════════════════════════════════════════════════════════════════
   PARTICLE SYSTEM
═══════════════════════════════════════════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(initial) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : H + 10;
      this.size = Math.random() * 1.4 + 0.3;
      this.speedY = -(Math.random() * 0.4 + 0.15);
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.opacity = 0;
      this.targetOpacity = Math.random() * 0.55 + 0.1;
      this.life    = 0;
      this.maxLife = Math.random() * 400 + 200;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      if (this.life < 60) {
        this.opacity = (this.life / 60) * this.targetOpacity;
      } else if (this.life > this.maxLife - 60) {
        this.opacity = ((this.maxLife - this.life) / 60) * this.targetOpacity;
      } else {
        this.opacity = this.targetOpacity;
      }
      if (this.life >= this.maxLife || this.y < -10) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = `hsl(${40 + Math.random() * 15}, 80%, 65%)`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function createParticles() {
    const count = Math.min(Math.floor(W * H / 10000), 140);
    particles = Array.from({ length: count }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); createParticles(); });
  resize();
  createParticles();
  animate();
}

/* ═══════════════════════════════════════════════════════════════════════════
   SCROLL PROGRESS BAR
═══════════════════════════════════════════════════════════════════════════ */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════════════════════
   GSAP PARALLAX + SCROLL REVEALS
═══════════════════════════════════════════════════════════════════════════ */
function initGSAP() {
  document.querySelectorAll('.parallax-bg').forEach(bg => {
    gsap.to(bg, {
      yPercent: 15,
      ease: 'none',
      scrollTrigger: {
        trigger: bg.closest('.scene'),
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  document.querySelectorAll('.scene-number').forEach(el => {
    gsap.fromTo(el,
      { y: 0, opacity: 0.04 },
      {
        y: -40, opacity: 0.09,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('.scene'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  document.querySelectorAll('.char-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, scale: 0.88, y: 30 },
      {
        opacity: 1, scale: 1, y: 0,
        duration: 0.7, delay: i * 0.1, ease: 'back.out(1.4)',
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.wisdom-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 0.8, delay: i * 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.stat-item, .war-stat').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, scale: 0.8 },
      {
        opacity: 1, scale: 1,
        duration: 0.6, delay: i * 0.12, ease: 'back.out(1.6)',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  const spiralEl = document.querySelector('.chakravyuha-visual');
  if (spiralEl) {
    gsap.fromTo(spiralEl,
      { opacity: 0, scale: 0.6, rotate: -90 },
      {
        opacity: 1, scale: 1, rotate: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: spiralEl, start: 'top 85%', toggleActions: 'play none none none' },
      });
  }

  const mandalaEl = document.querySelector('.ending-mandala');
  if (mandalaEl) {
    gsap.fromTo(mandalaEl,
      { opacity: 0, scale: 0.5, rotate: -120 },
      {
        opacity: 1, scale: 1, rotate: 0, duration: 1.5, ease: 'elastic.out(1, 0.5)',
        scrollTrigger: { trigger: mandalaEl, start: 'top 85%', toggleActions: 'play none none none' },
      });
  }

  const exileYear = document.querySelector('.exile-year');
  if (exileYear) {
    ScrollTrigger.create({
      trigger: exileYear, start: 'top 85%',
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: 13, duration: 1.5, ease: 'power2.out',
          onUpdate: () => { exileYear.textContent = Math.round(obj.val); },
        });
      },
      once: true,
    });
  }

  document.querySelectorAll('.tree-node').forEach((node, i) => {
    gsap.fromTo(node,
      { opacity: 0, y: -20 },
      {
        opacity: 1, y: 0, duration: 0.5, delay: i * 0.15, ease: 'power2.out',
        scrollTrigger: { trigger: node, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.loss-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, x: -30 },
      {
        opacity: 1, x: 0, duration: 0.55, delay: i * 0.18, ease: 'power2.out',
        scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.gita-verse').forEach((v, i) => {
    gsap.fromTo(v,
      { opacity: 0, x: i % 2 === 0 ? -30 : 30 },
      {
        opacity: 1, x: 0, duration: 0.9, delay: i * 0.2, ease: 'power3.out',
        scrollTrigger: { trigger: v, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.dueler').forEach((d, i) => {
    gsap.fromTo(d,
      { opacity: 0, x: i === 0 ? -60 : 60 },
      {
        opacity: 1, x: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: d, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });

  document.querySelectorAll('.ws-num, .stat-number').forEach(el => {
    const raw    = el.textContent.trim();
    const num    = parseFloat(raw.replace(/[^0-9.]/g, ''));
    const suffix = raw.replace(/[0-9.]/g, '');
    if (!isNaN(num) && num > 1) {
      ScrollTrigger.create({
        trigger: el, start: 'top 88%',
        onEnter: () => {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: num, duration: 1.2, ease: 'power2.out',
            onUpdate: () => {
              el.textContent = (Number.isInteger(num) ? Math.round(obj.val) : obj.val.toFixed(1)) + suffix;
            },
          });
        },
        once: true,
      });
    }
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   SCENE NAVIGATION DOTS
═══════════════════════════════════════════════════════════════════════════ */
function initSceneNav() {
  const nav     = document.getElementById('scene-nav');
  const buttons = nav.querySelectorAll('button');
  const scenes  = document.querySelectorAll('.scene');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx    = parseInt(btn.dataset.scene, 10);
      const target = scenes[idx];
      if (target) {
        gsap.to(window, {
          duration: 1.2,
          scrollTo: { y: target, offsetY: 0 },
          ease: 'power3.inOut',
        });
      }
    });
    btn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
  });

  const sceneObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = parseInt(entry.target.dataset.sceneId, 10);
        buttons.forEach((b, i) => b.classList.toggle('active', i === id));
      }
    });
  }, { threshold: 0.5 });

  scenes.forEach(s => sceneObserver.observe(s));
}

/* ═══════════════════════════════════════════════════════════════════════════
   MUSIC PLAYER
═══════════════════════════════════════════════════════════════════════════ */
function initMusicPlayer() {
  const audio        = document.getElementById('bg-audio');
  const toggle       = document.getElementById('music-toggle');
  const panel        = document.getElementById('music-panel');
  const iconPlay     = toggle.querySelector('.icon-play');
  const iconPause    = toggle.querySelector('.icon-pause');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnMute      = document.getElementById('btn-mute');
  const volSlider    = document.getElementById('volume-slider');
  const statusDot    = document.querySelector('.music-status-dot');
  const statusText   = document.getElementById('music-status-text');

  let isPlaying = false;
  let isMuted   = false;

  audio.volume = parseFloat(volSlider.value);

  toggle.addEventListener('click', () => { panel.classList.toggle('open'); });
  toggle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.music-player')) panel.classList.remove('open');
  });

  function play() {
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => { isPlaying = true; updateUI(); }).catch(() => {});
    }
  }
  function pause() { audio.pause(); isPlaying = false; updateUI(); }
  function togglePlay() { isPlaying ? pause() : play(); }

  btnPlayPause.addEventListener('click', togglePlay);

  btnMute.addEventListener('click', () => {
    isMuted = !isMuted; audio.muted = isMuted; updateUI();
  });

  volSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volSlider.value);
    if (audio.volume === 0) { isMuted = true; audio.muted = true; }
    else if (isMuted)       { isMuted = false; audio.muted = false; }
    updateUI();
  });

  function updateUI() {
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);
    toggle.classList.toggle('playing', isPlaying && !isMuted);
    toggle.setAttribute('aria-pressed', isPlaying.toString());
    const active = isPlaying && !isMuted;
    statusDot.classList.toggle('active', active);
    statusText.textContent   = active ? 'Music Playing' : (isPlaying ? 'Muted' : 'Music Paused');
    btnPlayPause.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
    btnMute.textContent      = isMuted   ? '🔇 Unmute' : '🔊 Mute';
  }

  audio.addEventListener('play',  () => { isPlaying = true;  updateUI(); });
  audio.addEventListener('pause', () => { isPlaying = false; updateUI(); });
  audio.addEventListener('ended', () => { isPlaying = false; updateUI(); });

  updateUI();
}

/* ═══════════════════════════════════════════════════════════════════════════
   CURSOR GLOW
═══════════════════════════════════════════════════════════════════════════ */
function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  Object.assign(glow.style, {
    position: 'fixed', width: '280px', height: '280px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(232,184,75,0.07) 0%, transparent 70%)',
    pointerEvents: 'none', zIndex: '2', transform: 'translate(-50%, -50%)',
    left: '-300px', top: '-300px', transition: 'left 0.1s, top 0.1s', willChange: 'left, top',
  });
  document.body.appendChild(glow);
  let cx = -300, cy = -300;
  document.addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY; }, { passive: true });
  (function trackGlow() { glow.style.left = cx + 'px'; glow.style.top = cy + 'px'; requestAnimationFrame(trackGlow); })();
}

/* ═══════════════════════════════════════════════════════════════════════════
   HERO ENTRANCE
═══════════════════════════════════════════════════════════════════════════ */
function initHeroEntrance() {
  const devanagari = document.querySelector('.devanagari');
  const titleRoman = document.querySelector('.title-roman');
  const heroBody   = document.querySelector('.hero-intro .scene-body');
  const heroCta    = document.querySelector('.hero-cta');
  const eyebrow    = document.querySelector('.hero-intro .eyebrow');
  if (!devanagari) return;

  const tl = gsap.timeline({ delay: 2.7 });
  tl.fromTo(eyebrow,    { opacity: 0, letterSpacing: '0.8em' },  { opacity: 1, letterSpacing: '0.45em', duration: 1.2, ease: 'power3.out' })
    .fromTo(devanagari, { opacity: 0, y: 30, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out' }, '-=0.6')
    .fromTo(titleRoman, { opacity: 0, letterSpacing: '0.5em' },  { opacity: 1, letterSpacing: '0.18em', duration: 1.4, ease: 'power3.out' }, '-=0.7')
    .fromTo(heroBody,   { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, '-=0.5')
    .fromTo(heroCta,    { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '-=0.4');
}

/* ═══════════════════════════════════════════════════════════════════════════
   SCENE BACKGROUND ZOOM
═══════════════════════════════════════════════════════════════════════════ */
function initSceneZoom() {
  document.querySelectorAll('.scene').forEach(scene => {
    const bg = scene.querySelector('.scene-bg');
    if (!bg) return;
    ScrollTrigger.create({
      trigger: scene, start: 'top 80%',
      onEnter: () => { gsap.fromTo(bg, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power2.out' }); },
      once: true,
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   AUTO-SCROLL — cinematic, every 5 seconds
   Pauses on manual wheel/touch/key input, resumes after 4s idle
═══════════════════════════════════════════════════════════════════════════ */
function initAutoScroll() {
  const scenes      = Array.from(document.querySelectorAll('.scene'));
  const INTERVAL    = 5000;   // ms between advances
  const GLIDE_DUR   = 2.0;    // seconds for GSAP cinematic glide
  const RESUME_WAIT = 4000;   // ms idle before resuming

  let enabled       = true;   // master toggle (user can flip with button)
  let paused        = false;  // temporarily paused by user interaction
  let animating     = false;  // true while GSAP is mid-scroll
  let intervalId    = null;
  let resumeTimeout = null;

  /* ── Find current scene by scroll position ──────────────────────────── */
  function currentSceneIndex() {
    const midY = window.scrollY + window.innerHeight / 2;
    let best = 0, bestDist = Infinity;
    scenes.forEach((s, i) => {
      const dist = Math.abs(s.offsetTop + s.offsetHeight / 2 - midY);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return best;
  }

  /* ── Smoothly glide to scene by index ──────────────────────────────── */
  function goToScene(idx) {
    if (idx >= scenes.length) { disable(); return; }
    animating = true;
    gsap.to(window, {
      duration: GLIDE_DUR,
      scrollTo: { y: scenes[idx].offsetTop, autoKill: false },
      ease: 'power2.inOut',
      onComplete: () => { animating = false; }
    });
  }

  /* ── Advance one scene forward ──────────────────────────────────────── */
  function advance() {
    if (!enabled || paused || animating) return;
    const next = currentSceneIndex() + 1;
    if (next >= scenes.length) { disable(); return; }
    goToScene(next);
    animateProgressBar();
  }

  /* ── Start the interval ─────────────────────────────────────────────── */
  function start() {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(advance, INTERVAL);
    animateProgressBar();
    updateBtn();
  }

  /* ── Disable permanently (end reached or user turned off) ───────────── */
  function disable() {
    enabled = false;
    clearInterval(intervalId);
    intervalId = null;
    gsap.killTweensOf(progressBar);
    gsap.set(progressBar, { scaleX: 0 });
    updateBtn();
  }

  /* ── Temporarily pause on user interaction ──────────────────────────── */
  function pauseScroll() {
    if (!enabled) return;
    paused = true;
    gsap.killTweensOf(progressBar); // freeze the bar
  }

  /* ── Schedule resume after idle ─────────────────────────────────────── */
  function scheduleResume() {
    clearTimeout(resumeTimeout);
    resumeTimeout = setTimeout(() => {
      if (!enabled) return;
      paused = false;
      start(); // restart interval fresh + reset bar
    }, RESUME_WAIT);
  }

  /* ─────────────────────────────────────────────────────────────────────
     PROGRESS BAR — thin gold line at bottom of pill, depletes over 5s
  ───────────────────────────────────────────────────────────────────── */
  // Inject pill + styles
  const style = document.createElement('style');
  style.textContent = `
    #as-pill {
      position: fixed;
      bottom: 1.8rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 800;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    #as-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      background: rgba(10,7,4,0.72);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(232,184,75,0.45);
      border-radius: 999px;
      color: #e8b84b;
      font-family: 'Cinzel', serif;
      font-size: 0.58rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.3s, border-color 0.3s, box-shadow 0.3s;
    }
    #as-btn:hover {
      background: rgba(232,184,75,0.15);
      border-color: #e8b84b;
      box-shadow: 0 0 14px rgba(232,184,75,0.3);
    }
    #as-btn.off { opacity: 0.5; border-color: rgba(232,184,75,0.2); }
    #as-bar-wrap {
      width: 80px; height: 2px;
      background: rgba(232,184,75,0.15);
      border-radius: 2px; overflow: hidden;
    }
    #as-bar {
      height: 100%; width: 100%;
      background: linear-gradient(90deg, #8a6514, #e8b84b);
      transform-origin: left;
      transform: scaleX(1);
      box-shadow: 0 0 4px #e8b84b;
    }
  `;
  document.head.appendChild(style);

  const pill = document.createElement('div');
  pill.id = 'as-pill';
  pill.innerHTML = `
    <button id="as-btn">
      <span id="as-icon">⏸</span>
      <span id="as-label">Auto Scroll ON</span>
    </button>
    <div id="as-bar-wrap"><div id="as-bar"></div></div>
  `;
  document.body.appendChild(pill);

  const btn         = document.getElementById('as-btn');
  const progressBar = document.getElementById('as-bar');

  function animateProgressBar() {
    gsap.killTweensOf(progressBar);
    gsap.fromTo(progressBar,
      { scaleX: 1 },
      { scaleX: 0, duration: INTERVAL / 1000, ease: 'none' }
    );
  }

  function updateBtn() {
    const icon  = document.getElementById('as-icon');
    const label = document.getElementById('as-label');
    if (enabled) {
      icon.textContent  = '⏸';
      label.textContent = 'Auto Scroll ON';
      btn.classList.remove('off');
    } else {
      icon.textContent  = '▶';
      label.textContent = 'Auto Scroll OFF';
      btn.classList.add('off');
    }
  }

  /* ── Button click: toggle enabled ──────────────────────────────────── */
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (enabled) {
      disable();
    } else {
      enabled = true;
      paused  = false;
      start();
    }
  });

  /* ── User interaction listeners ─────────────────────────────────────── */
  // Wheel scroll
  window.addEventListener('wheel', () => {
    pauseScroll();
    scheduleResume();
  }, { passive: true });

  // Touch
  window.addEventListener('touchstart', () => { pauseScroll(); }, { passive: true });
  window.addEventListener('touchend',   () => { scheduleResume(); }, { passive: true });

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) {
      pauseScroll();
      scheduleResume();
    }
  });

  // Tab visibility
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseScroll();
    } else if (enabled) {
      scheduleResume();
    }
  });

  /* ── Kick off after loader finishes (3.2s) ──────────────────────────── */
  setTimeout(() => {
    if (enabled) start();
  }, 3200);
}

/* ═══════════════════════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initParticles();
  initScrollProgress();
  initSceneNav();
  initMusicPlayer();
  initCursorGlow();
  initHeroEntrance();
  initAutoScroll();

  setTimeout(() => {
    initGSAP();
    initSceneZoom();
  }, 500);
});

/* ═══════════════════════════════════════════════════════════════════════════
   RESIZE
═══════════════════════════════════════════════════════════════════════════ */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { ScrollTrigger.refresh(); }, 250);
});