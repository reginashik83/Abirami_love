/* =============================================================
   ABHIRAMI ❤️ FOREVER LOVE — SCRIPT
   Handles: intro sequence, ambient hearts/sparkles, cursor trail,
   scroll reveals, the impossible-to-click NO button, the YES
   celebration + heart burst, countdown, rotating quotes, and the
   optional music toggle.
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     0. SHARED HELPERS
  ============================================================ */
  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ============================================================
     1. INTRO / LANDING SEQUENCE
  ============================================================ */
  const intro = document.getElementById('intro');
  const introConfetti = document.getElementById('introConfetti');
  const introLoaderFill = document.getElementById('introLoaderFill');
  const enterBtn = document.getElementById('enterBtn');
  const site = document.getElementById('site');

  // Prevent background scroll while the intro is showing
  document.body.style.overflow = 'hidden';

  // Build a burst of falling confetti pieces for the intro
  function spawnIntroConfetti(count = 50) {
    const colors = ['#ff6f9c', '#e8b4b8', '#b76e79', '#fff', '#d9b382'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      const size = rand(6, 12);
      piece.className = 'confetti-piece';
      piece.style.left = `${rand(0, 100)}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * rand(0.4, 1)}px`;
      piece.style.background = pick(colors);
      piece.style.animationDuration = `${rand(3.5, 6.5)}s`;
      piece.style.animationDelay = `${rand(0, 1.5)}s`;
      piece.style.opacity = rand(0.6, 1).toFixed(2);
      introConfetti.appendChild(piece);
    }
  }
  spawnIntroConfetti();

  // Animate the loader bar filling up
  requestAnimationFrame(() => {
    setTimeout(() => { introLoaderFill.style.width = '100%'; }, 150);
  });

  // Dismiss the intro and reveal the main site
  let introDismissed = false;
  function dismissIntro() {
    if (introDismissed) return;
    introDismissed = true;
    intro.classList.add('intro--hide');
    document.body.style.overflow = '';
    site.classList.add('site--visible');
    // Kick off scroll-reveal + counter + quotes only once the site is visible
    initScrollReveal();
    startCounter();
    startQuoteRotation();
  }

  enterBtn.addEventListener('click', dismissIntro);
  // Auto-reveal shortly after the grand entrance plays, even if the
  // user doesn't press the button
  setTimeout(dismissIntro, 6200);

  /* ============================================================
     2. AMBIENT BACKGROUND — FLOATING HEARTS & SPARKLES
  ============================================================ */
  const heartsField = document.getElementById('heartsField');
  const sparkleField = document.getElementById('sparkleField');
  const heartGlyphs = ['❤', '💕', '💖', '💗', '♥'];

  function spawnFloatingHeart() {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = pick(heartGlyphs);
    const size = rand(14, 30);
    const duration = rand(9, 18);
    const drift = rand(-60, 60);

    heart.style.left = `${rand(0, 100)}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.setProperty('--drift', `${drift}px`);

    heartsField.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000 + 200);
  }

  function spawnSparkle() {
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    const size = rand(2, 5);
    const duration = rand(2, 4.5);

    sparkle.style.left = `${rand(0, 100)}%`;
    sparkle.style.top = `${rand(0, 100)}%`;
    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    sparkle.style.animationDuration = `${duration}s`;

    sparkleField.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), duration * 1000 + 200);
  }

  // Keep a gentle, continuous stream of hearts and sparkles going
  setInterval(spawnFloatingHeart, 750);
  setInterval(spawnSparkle, 350);
  // Seed a few immediately so the page doesn't feel empty on load
  for (let i = 0; i < 10; i++) setTimeout(spawnFloatingHeart, i * 200);
  for (let i = 0; i < 20; i++) setTimeout(spawnSparkle, i * 80);

  /* ============================================================
     3. CUSTOM CURSOR HEART TRAIL
  ============================================================ */
  const cursorHeart = document.getElementById('cursorHeart');
  let cursorFadeTimeout;
  let usingTouch = false;

  function showCursorHeart(x, y) {
    cursorHeart.style.left = `${x}px`;
    cursorHeart.style.top = `${y}px`;
    cursorHeart.style.opacity = '0.85';
    cursorHeart.style.transform = 'translate(-50%, -50%) scale(1)';
    clearTimeout(cursorFadeTimeout);
    cursorFadeTimeout = setTimeout(() => {
      cursorHeart.style.opacity = '0';
      cursorHeart.style.transform = 'translate(-50%, -50%) scale(0.6)';
    }, 350);
  }

  window.addEventListener('mousemove', (e) => {
    if (usingTouch) return;
    showCursorHeart(e.clientX, e.clientY);
  });
  window.addEventListener('touchstart', () => { usingTouch = true; }, { passive: true });

  /* ============================================================
     4. SCROLL REVEAL ANIMATIONS
  ============================================================ */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ============================================================
     5. THE IMPOSSIBLE-TO-CLICK "NO" BUTTON
  ============================================================ */
  const noBtn = document.getElementById('noBtn');
  const yesBtn = document.getElementById('yesBtn');
  const taunt = document.getElementById('taunt');
  const proposalCard = document.querySelector('.proposal-card');

  const taunts = [
    'Are you sure? 😘',
    'Think again ❤️',
    'No is not an option 😍',
    'Your heart already knows the answer 💕',
    'Nice try! 😄',
    'Catch me if you can 💫',
    'En Ponnu, please say yes 🥺'
  ];

  const DODGE_RADIUS = 130; // px — how close the cursor can get before it flees

  function showTaunt() {
    taunt.textContent = pick(taunts);
    taunt.classList.remove('taunt--show');
    // Force reflow so the animation can restart even with the same text
    void taunt.offsetWidth;
    taunt.classList.add('taunt--show');
  }

  function moveNoButtonRandomly() {
    // Roam inside the proposal card: the card clips anything outside it
    if (noBtn.parentElement !== proposalCard) proposalCard.appendChild(noBtn);
    const margin = 12;
    const maxX = proposalCard.clientWidth - noBtn.offsetWidth - margin;
    const maxY = proposalCard.clientHeight - noBtn.offsetHeight - margin;
    const card = proposalCard.getBoundingClientRect();
    const yes = yesBtn.getBoundingClientRect();
    let x, y, tries = 0, overlaps;
    do {
      x = rand(margin, maxX);
      y = rand(margin, maxY);
      overlaps = card.left + x < yes.right && card.left + x + noBtn.offsetWidth > yes.left &&
                 card.top + y < yes.bottom && card.top + y + noBtn.offsetHeight > yes.top;
    } while (overlaps && ++tries < 20);
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
  }

  function distanceToButton(clientX, clientY) {
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(clientX - cx, clientY - cy);
  }

  // Desktop: flee whenever the cursor gets close
  window.addEventListener('mousemove', (e) => {
    if (distanceToButton(e.clientX, e.clientY) < DODGE_RADIUS) {
      moveNoButtonRandomly();
    }
  });

  // Mobile / touch: there's no hover, so the button hops away on its
  // own every couple of seconds, and instantly flees + taunts if
  // someone manages to tap near it
  setInterval(() => {
    if (usingTouch) moveNoButtonRandomly();
  }, 1800);

  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    showTaunt();
    moveNoButtonRandomly();
  }, { passive: false });

  // Safety net: if it's somehow clicked, it still never "wins" —
  // just dodge again and tease
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showTaunt();
    moveNoButtonRandomly();
  });

  // Keep the button within bounds if the window is resized
  window.addEventListener('resize', () => {
    if (noBtn.parentElement === proposalCard) moveNoButtonRandomly();
  });

  /* ============================================================
     6. YES BUTTON — CELEBRATION + LOVE LETTER
  ============================================================ */
  const celebration = document.getElementById('celebration');
  const celebrationBurst = document.getElementById('celebrationBurst');
  const closeCelebration = document.getElementById('closeCelebration');

  function spawnBurstHearts(count = 70) {
    const glyphs = ['❤️', '💖', '💕', '💗', '💘', '✨'];
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('span');
      heart.className = 'burst-heart';
      heart.textContent = pick(glyphs);

      const angle = rand(0, Math.PI * 2);
      const distance = rand(120, 520);
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      const rot = rand(-360, 360);
      const duration = rand(1.4, 2.6);
      const size = rand(16, 34);

      heart.style.left = '50%';
      heart.style.top = '50%';
      heart.style.fontSize = `${size}px`;
      heart.style.setProperty('--tx', `${tx}px`);
      heart.style.setProperty('--ty', `${ty}px`);
      heart.style.setProperty('--rot', `${rot}deg`);
      heart.style.animationDuration = `${duration}s`;
      heart.style.animationDelay = `${rand(0, 0.3)}s`;

      celebrationBurst.appendChild(heart);
      setTimeout(() => heart.remove(), (duration + 0.3) * 1000 + 200);
    }
  }

  function openCelebration() {
    celebration.classList.add('celebration--show');
    celebration.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    spawnBurstHearts(70);
    // Keep a light shower of hearts going while the letter is open
    burstInterval = setInterval(() => spawnBurstHearts(18), 1000);
  }

  let burstInterval;
  function closeCelebrationOverlay() {
    celebration.classList.remove('celebration--show');
    celebration.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    clearInterval(burstInterval);
  }

  yesBtn.addEventListener('click', openCelebration);
  closeCelebration.addEventListener('click', closeCelebrationOverlay);
  celebration.addEventListener('click', (e) => {
    if (e.target === celebration) closeCelebrationOverlay();
  });

  /* ============================================================
     7. COUNTDOWNS
     Fixed real-world timestamps (IST, +05:30), so refreshing or
     reopening never resets them. Edit these two lines to change.
  ============================================================ */
  const FIRST_TARGET = new Date('2027-01-16T13:18:00+05:30').getTime();
  const FIVE_YEAR_TARGET = new Date('2031-12-08T00:10:00+05:30').getTime();
  const START_DATE = new Date('2026-06-09T00:00:00').getTime(); // first text

  const countdowns = [
    { id: 'c', target: FIRST_TARGET, note: 'cNote', done: 'The wait is over, En Ponnu ❤️' },
    { id: 'f', target: FIVE_YEAR_TARGET, note: 'fNote', done: 'Five years, En Ponnu. Still you, always you ❤️' }
  ];
  const pad = (n) => String(n).padStart(2, '0');
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el.textContent !== String(value)) el.textContent = value;
  };

  let counterInterval;
  function updateCounters() {
    const now = Date.now();
    countdowns.forEach(({ id, target, note, done }) => {
      const left = Math.max(0, Math.ceil((target - now) / 1000)); // never negative
      setText(id + 'Days', pad(Math.floor(left / 86400)));
      setText(id + 'Hours', pad(Math.floor(left / 3600) % 24));
      setText(id + 'Mins', pad(Math.floor(left / 60) % 60));
      setText(id + 'Secs', pad(left % 60));
      if (left === 0) setText(note, done);
    });
    setText('sinceDays', Math.max(0, Math.floor((now - START_DATE) / 86400000)));
    if (now >= FIVE_YEAR_TARGET) clearInterval(counterInterval);
  }
  function startCounter() {
    clearInterval(counterInterval);
    counterInterval = setInterval(updateCounters, 250);
    updateCounters();
  }
  updateCounters(); // correct values before the intro closes

  /* ============================================================
     8. ROTATING LOVE QUOTES
  ============================================================ */
  const quoteText = document.getElementById('quoteText');
  const quoteDots = document.getElementById('quoteDots');

  const loveQuotes = [
    'En Ponnu, you are my today and all of my tomorrows.',
    'Abhirami, my favourite place is right beside you.',
    'In you, I have found the love of my life and my closest friend.',
    'Every love story is beautiful, but ours is my favorite.',
    'You are my sun, my moon, and all of my stars.',
    'I love you more than yesterday, but less than tomorrow.',
    'With you, I found the home I never knew I was searching for.'
  ];

  let quoteIndex = 0;
  let quoteInterval;

  function renderQuoteDots() {
    quoteDots.innerHTML = '';
    loveQuotes.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === quoteIndex ? ' active' : '');
      quoteDots.appendChild(dot);
    });
  }

  function showQuote(index) {
    quoteText.style.opacity = '0';
    quoteText.style.transform = 'translateY(10px)';
    setTimeout(() => {
      quoteText.textContent = loveQuotes[index];
      quoteText.style.opacity = '1';
      quoteText.style.transform = 'translateY(0)';
      quoteIndex = index;
      renderQuoteDots();
    }, 400);
  }

  function startQuoteRotation() {
    showQuote(0);
    clearInterval(quoteInterval);
    quoteInterval = setInterval(() => {
      const next = (quoteIndex + 1) % loveQuotes.length;
      showQuote(next);
    }, 4500);
  }

  /* ============================================================
     9. ORIGINAL AMBIENT LOVE MUSIC — synthesized, not a file
        A gentle music-box style melody over a warm sustained pad,
        generated live with the Web Audio API. Nothing to host,
        nothing to license — it's composed entirely in code.
  ============================================================ */
  const musicToggle = document.getElementById('musicToggle');
  const musicIcon = document.getElementById('musicIcon');

  let audioCtx = null;
  let masterGain = null;
  let padOscillators = [];
  let padGain = null;
  let loopTimeoutId = null;
  let isPlaying = false;

  // Note frequencies (Hz) used by the melody + pad
  const NOTE = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
    B4: 493.88, C5: 523.25
  };

  // A short, gentle 12-step arpeggio in C major — loops softly forever.
  // Each step: [frequency, duration in seconds]
  const MELODY = [
    [NOTE.E4, 0.55], [NOTE.G4, 0.55], [NOTE.C5, 0.7], [NOTE.B4, 0.55],
    [NOTE.A4, 0.55], [NOTE.G4, 0.55], [NOTE.E4, 0.7], [NOTE.D4, 0.55],
    [NOTE.C4, 0.55], [NOTE.D4, 0.55], [NOTE.E4, 0.55], [NOTE.G4, 0.85]
  ];

  function ensureAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0; // fades in on play
      masterGain.connect(audioCtx.destination);
    }
  }

  // Plays a single soft, bell-like note with a quick attack and gentle decay
  function playNote(freq, startTime, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.22, startTime + 0.03);       // quick attack
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration); // soft decay

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // Warm, quiet sustained pad underneath the melody (two soft sine tones)
  function startPad() {
    const padFreqs = [NOTE.C3, NOTE.G3];
    padGain = audioCtx.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(masterGain);

    padOscillators = padFreqs.map((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(padGain);
      osc.start();
      return osc;
    });
  }

  function stopPad() {
    padOscillators.forEach((osc) => {
      try { osc.stop(); } catch (err) { /* already stopped */ }
    });
    padOscillators = [];
  }

  // Schedules the melody loop slightly ahead of time and re-schedules itself
  function scheduleLoop() {
    const startTime = audioCtx.currentTime + 0.05;
    let cursor = startTime;
    MELODY.forEach(([freq, duration]) => {
      playNote(freq, cursor, duration);
      cursor += duration;
    });
    const totalDuration = cursor - startTime;
    loopTimeoutId = setTimeout(() => {
      if (isPlaying) scheduleLoop();
    }, totalDuration * 1000);
  }

  function playMusic() {
    ensureAudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 1.2); // soft fade in

    startPad();
    scheduleLoop();

    isPlaying = true;
    musicIcon.textContent = '🔊';
    musicToggle.classList.add('is-playing');
  }

  function pauseMusic() {
    if (!audioCtx) return;
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6); // soft fade out

    clearTimeout(loopTimeoutId);
    stopPad();

    isPlaying = false;
    musicIcon.textContent = '🎵';
    musicToggle.classList.remove('is-playing');
  }

  musicToggle.addEventListener('click', () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  /* ============================================================
     10. GALLERY LIGHTBOX
  ============================================================ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const openers = [...document.querySelectorAll('.gallery__open')];
  let current = 0, touchX = null;

  function show(i) {
    current = (i + openers.length) % openers.length;
    const img = openers[current].querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxImg.style.animation = 'none';
    void lightboxImg.offsetWidth;
    lightboxImg.style.animation = '';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    openers[current].focus({ preventScroll: true });
  }
  openers.forEach((btn, i) => btn.addEventListener('click', () => {
    show(i);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox__close').focus();
  }));
  lightbox.addEventListener('click', (e) => {
    if (e.target.closest('.lightbox__prev')) show(current - 1);
    else if (e.target.closest('.lightbox__next')) show(current + 1);
    else if (e.target !== lightboxImg) closeLightbox();
  });
  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'Tab') { // keep focus inside the viewer
      e.preventDefault();
      const b = [...lightbox.querySelectorAll('button')];
      const n = b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      b[(n + b.length) % b.length].focus();
    }
  });
  lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });

});
