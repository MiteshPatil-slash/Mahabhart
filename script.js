/**
 * MAHABHARATA — THE ETERNAL EPIC
 * script.js
 *
 * Handles:
 *  - Loading screen
 *  - Particle system (floating golden dust)
 *  - GSAP + ScrollTrigger: parallax, reveal animations
 *  - Scene navigation dots
 *  - Scroll progress bar
 *  - Music player logic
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
  // Dismiss loader after animation (~2.5s) + a small buffer
  setTimeout(() => {
    loader.classList.add('done');
    // After fade-out remove from DOM so it doesn't block interaction
    setTimeout(() => loader.remove(), 900);
    // Show nav dots after load
    document.getElementById('scene-nav').classList.add('visible');
  }, 2600);
}

/* ═══════════════════════════════════════════════════════════════════════════
   PARTICLE SYSTEM — golden dust floating upward
═══════════════════════════════════════════════════════════════════════════ */
function initParticles() {
  const canvas  = document.getElementById('particles-canvas');
  const ctx     = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial) {
      this.x     = Math.random() * W;
      this.y     = initial ? Math.random() * H : H + 10;
      this.size  = Math.random() * 1.4 + 0.3;
      this.speedY = -(Math.random() * 0.4 + 0.15);
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.opacity = 0;
      this.targetOpacity = Math.random() * 0.55 + 0.1;
      this.life  = 0;
      this.maxLife = Math.random() * 400 + 200;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      // Fade in first 60 frames, fade out last 60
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
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════════════════════
   GSAP PARALLAX + SCROLL REVEALS
═══════════════════════════════════════════════════════════════════════════ */
function initGSAP() {
  /* ── Parallax backgrounds ───────────────────────────────────────────── */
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

  /* ── Scene number watermarks — slow drift ───────────────────────────── */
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

  /* ── Reveal elements (intersection-observer based) ──────────────────── */
  // We use IntersectionObserver for the .reveal-* classes for lightweight
  // stagger animation without creating hundreds of ScrollTriggers.
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  /* ── Character cards entrance ───────────────────────────────────────── */
  document.querySelectorAll('.char-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, scale: 0.88, y: 30 },
      {
        opacity: 1, scale: 1, y: 0,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Wisdom cards ───────────────────────────────────────────────────── */
  document.querySelectorAll('.wisdom-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 0.8,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Stat items pop-in ──────────────────────────────────────────────── */
  document.querySelectorAll('.stat-item, .war-stat').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, scale: 0.8 },
      {
        opacity: 1, scale: 1,
        duration: 0.6,
        delay: i * 0.12,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Spiral rings in chakravyuha scene ─────────────────────────────── */
  const spiralEl = document.querySelector('.chakravyuha-visual');
  if (spiralEl) {
    gsap.fromTo(spiralEl,
      { opacity: 0, scale: 0.6, rotate: -90 },
      {
        opacity: 1, scale: 1, rotate: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: spiralEl,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
  }

  /* ── Ending mandala ─────────────────────────────────────────────────── */
  const mandalaEl = document.querySelector('.ending-mandala');
  if (mandalaEl) {
    gsap.fromTo(mandalaEl,
      { opacity: 0, scale: 0.5, rotate: -120 },
      {
        opacity: 1, scale: 1, rotate: 0,
        duration: 1.5,
        ease: 'elastic.out(1, 0.5)',
        scrollTrigger: {
          trigger: mandalaEl,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
  }

  /* ── Exile year counter tick-up animation ───────────────────────────── */
  const exileYear = document.querySelector('.exile-year');
  if (exileYear) {
    ScrollTrigger.create({
      trigger: exileYear,
      start: 'top 85%',
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: 13,
          duration: 1.5,
          ease: 'power2.out',
          onUpdate: () => { exileYear.textContent = Math.round(obj.val); },
        });
      },
      once: true,
    });
  }

  /* ── Dynasty tree nodes cascade ────────────────────────────────────── */
  document.querySelectorAll('.tree-node').forEach((node, i) => {
    gsap.fromTo(node,
      { opacity: 0, y: -20 },
      {
        opacity: 1, y: 0,
        duration: 0.5,
        delay: i * 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: node,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Loss items slide in ────────────────────────────────────────────── */
  document.querySelectorAll('.loss-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, x: -30 },
      {
        opacity: 1, x: 0,
        duration: 0.55,
        delay: i * 0.18,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Gita verses ────────────────────────────────────────────────────── */
  document.querySelectorAll('.gita-verse').forEach((v, i) => {
    gsap.fromTo(v,
      { opacity: 0, x: i % 2 === 0 ? -30 : 30 },
      {
        opacity: 1, x: 0,
        duration: 0.9,
        delay: i * 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: v,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Dueler cards ───────────────────────────────────────────────────── */
  document.querySelectorAll('.dueler').forEach((d, i) => {
    gsap.fromTo(d,
      { opacity: 0, x: i === 0 ? -60 : 60 },
      {
        opacity: 1, x: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: d,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
  });

  /* ── Gold number stat counters ──────────────────────────────────────── */
  document.querySelectorAll('.ws-num, .stat-number').forEach(el => {
    const raw = el.textContent.trim();
    const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
    const suffix = raw.replace(/[0-9.]/g, '');
    if (!isNaN(num) && num > 1) {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        onEnter: () => {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: num,
            duration: 1.2,
            ease: 'power2.out',
            onUpdate: () => {
              const display = Number.isInteger(num)
                ? Math.round(obj.val)
                : obj.val.toFixed(1);
              el.textContent = display + suffix;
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

  /* Click: smooth scroll to scene */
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

  /* IntersectionObserver: highlight active dot */
  const sceneObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id  = parseInt(entry.target.dataset.sceneId, 10);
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
  const audio       = document.getElementById('bg-audio');
  const toggle      = document.getElementById('music-toggle');
  const panel       = document.getElementById('music-panel');
  const iconPlay    = toggle.querySelector('.icon-play');
  const iconPause   = toggle.querySelector('.icon-pause');
  const btnPlayPause= document.getElementById('btn-play-pause');
  const btnMute     = document.getElementById('btn-mute');
  const volSlider   = document.getElementById('volume-slider');
  const statusDot   = document.querySelector('.music-status-dot');
  const statusText  = document.getElementById('music-status-text');

  let isPlaying = false;
  let isMuted   = false;

  /* Set initial volume */
  audio.volume = parseFloat(volSlider.value);

  /* ── Toggle panel open/close ──────────────────────────────────────── */
  toggle.addEventListener('click', () => {
    panel.classList.toggle('open');
  });
  toggle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
  });

  /* Close panel when clicking outside */
  document.addEventListener('click', e => {
    if (!e.target.closest('.music-player')) {
      panel.classList.remove('open');
    }
  });

  /* ── Play / Pause ─────────────────────────────────────────────────── */
  function play() {
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        isPlaying = true;
        updateUI();
      }).catch(() => {
        // Autoplay blocked — user must click again
      });
    }
  }

  function pause() {
    audio.pause();
    isPlaying = false;
    updateUI();
  }

  function togglePlay() {
    isPlaying ? pause() : play();
  }

  btnPlayPause.addEventListener('click', togglePlay);

  /* ── Mute / Unmute ────────────────────────────────────────────────── */
  function toggleMute() {
    isMuted = !isMuted;
    audio.muted = isMuted;
    updateUI();
  }
  btnMute.addEventListener('click', toggleMute);

  /* ── Volume slider ────────────────────────────────────────────────── */
  volSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volSlider.value);
    if (audio.volume === 0) {
      isMuted = true; audio.muted = true;
    } else if (isMuted) {
      isMuted = false; audio.muted = false;
    }
    updateUI();
  });

  /* ── Update UI state ──────────────────────────────────────────────── */
  function updateUI() {
    // Icon toggle
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);

    // Floating button glow when playing
    toggle.classList.toggle('playing', isPlaying && !isMuted);
    toggle.setAttribute('aria-pressed', isPlaying.toString());

    // Status dot & text
    const active = isPlaying && !isMuted;
    statusDot.classList.toggle('active', active);
    statusText.textContent = active ? 'Music Playing' : (isPlaying ? 'Muted' : 'Music Paused');

    // Play/Pause button label
    btnPlayPause.textContent = isPlaying ? '⏸ Pause' : '▶ Play';

    // Mute button label
    btnMute.textContent = isMuted ? '🔇 Unmute' : '🔊 Mute';
  }

  /* ── Handle audio element events ─────────────────────────────────── */
  audio.addEventListener('play',  () => { isPlaying = true;  updateUI(); });
  audio.addEventListener('pause', () => { isPlaying = false; updateUI(); });
  audio.addEventListener('ended', () => { isPlaying = false; updateUI(); });

  /* Initial UI */
  updateUI();
}

/* ═══════════════════════════════════════════════════════════════════════════
   CURSOR GLOW (optional subtle golden glow following mouse on desktop)
═══════════════════════════════════════════════════════════════════════════ */
function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip touch

  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  Object.assign(glow.style, {
    position: 'fixed',
    width: '280px',
    height: '280px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(232,184,75,0.07) 0%, transparent 70%)',
    pointerEvents: 'none',
    zIndex: '2',
    transform: 'translate(-50%, -50%)',
    left: '-300px',
    top: '-300px',
    transition: 'left 0.1s, top 0.1s',
    willChange: 'left, top',
  });
  document.body.appendChild(glow);

  let cx = -300, cy = -300;
  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
  }, { passive: true });

  function trackGlow() {
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    requestAnimationFrame(trackGlow);
  }
  trackGlow();
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECTION ENTRANCE ANIMATIONS — hero text dramatic entrance
═══════════════════════════════════════════════════════════════════════════ */
function initHeroEntrance() {
  // Runs after loader completes (2.6s)
  const delay = 2.7;

  const devanagari = document.querySelector('.devanagari');
  const titleRoman = document.querySelector('.title-roman');
  const heroBody   = document.querySelector('.hero-intro .scene-body');
  const heroCta    = document.querySelector('.hero-cta');
  const eyebrow    = document.querySelector('.hero-intro .eyebrow');

  if (!devanagari) return;

  const tl = gsap.timeline({ delay });

  tl.fromTo(eyebrow,
    { opacity: 0, letterSpacing: '0.8em' },
    { opacity: 1, letterSpacing: '0.45em', duration: 1.2, ease: 'power3.out' }
  )
  .fromTo(devanagari,
    { opacity: 0, y: 30, filter: 'blur(10px)' },
    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out' },
    '-=0.6'
  )
  .fromTo(titleRoman,
    { opacity: 0, letterSpacing: '0.5em' },
    { opacity: 1, letterSpacing: '0.18em', duration: 1.4, ease: 'power3.out' },
    '-=0.7'
  )
  .fromTo(heroBody,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },
    '-=0.5'
  )
  .fromTo(heroCta,
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
    '-=0.4'
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SCENE BACKGROUND ZOOM ON ENTER
═══════════════════════════════════════════════════════════════════════════ */
function initSceneZoom() {
  document.querySelectorAll('.scene').forEach(scene => {
    const bg = scene.querySelector('.scene-bg');
    if (!bg) return;

    ScrollTrigger.create({
      trigger: scene,
      start: 'top 80%',
      onEnter: () => {
        gsap.fromTo(bg,
          { scale: 1.08 },
          { scale: 1, duration: 1.6, ease: 'power2.out' }
        );
      },
      once: true,
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   INIT — DOMContentLoaded
═══════════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initParticles();
  initScrollProgress();
  initSceneNav();
  initMusicPlayer();
  initCursorGlow();
  initHeroEntrance();

  /* GSAP: wait for loader to be done before heavy animations */
  setTimeout(() => {
    initGSAP();
    initSceneZoom();
  }, 500);
});

/* ═══════════════════════════════════════════════════════════════════════════
   RESIZE: refresh ScrollTrigger
═══════════════════════════════════════════════════════════════════════════ */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    ScrollTrigger.refresh();
  }, 250);
});