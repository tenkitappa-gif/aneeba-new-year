/* Shared interactions for Aneeba's New Year site */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Reveal on scroll
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('show');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('show'));
  }

  // Countdown to next New Year
  const countdown = $('#countdown');
  if (countdown) {
    const dEl = $('#cd-days');
    const hEl = $('#cd-hours');
    const mEl = $('#cd-mins');
    const sEl = $('#cd-secs');
    const msg = $('#countdown-msg');

    function getTarget() {
      const now = new Date();
      const year = now.getFullYear();
      const target = new Date(year + 1, 0, 1, 0, 0, 0);
      const isNewYearDay = now.getMonth() === 0 && now.getDate() === 1;
      return { target, isNewYearDay, year: isNewYearDay ? year : year + 1 };
    }

    function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

    function update() {
      const now = new Date();
      const { target, isNewYearDay, year } = getTarget();
      const diff = target - now;

      if (isNewYearDay || diff <= 0) {
        if (dEl) dEl.textContent = '00';
        if (hEl) hEl.textContent = '00';
        if (mEl) mEl.textContent = '00';
        if (sEl) sEl.textContent = '00';
        if (msg) msg.textContent = `Happy New Year, Aneeba. Welcome to ${year} — let's make it ours.`;
        if (!isNewYearDay) launchConfetti(180);
        return;
      }

      const total = Math.floor(diff / 1000);
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const mins = Math.floor((total % 3600) / 60);
      const secs = total % 60;
      if (dEl) dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hours);
      if (mEl) mEl.textContent = pad(mins);
      if (sEl) sEl.textContent = pad(secs);
      if (msg) msg.textContent = days === 0 && hours < 6
        ? "Almost midnight. Ready for another year together?"
        : "Counting down to another year of us.";
    }
    update();
    setInterval(update, 1000);
  }

  // Confetti
  const canvas = $('#confetti');
  let confettiPieces = [];
  let confettiRunning = false;
  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  function launchConfetti(count = 120) {
    if (!canvas) return;
    resizeCanvas();
    const colors = ['#e86a8d', '#f3c86a', '#f7b7cc', '#cdb7f6', '#ffd9a8', '#ff8fab', '#fff'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2,
        life: 1
      });
    }
    if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(drawConfetti); }
  }
  function drawConfetti() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.rot += p.vr;
      if (p.y > canvas.height - 40) p.life -= 0.02;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    confettiPieces = confettiPieces.filter(p => p.life > 0 && p.y < canvas.height + 40);
    if (confettiPieces.length > 0) requestAnimationFrame(drawConfetti);
    else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
  window.addEventListener('resize', resizeCanvas);

  // Celebrate button
  const celebrateBtn = $('#celebrateBtn');
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => {
      launchConfetti(160);
      celebrateBtn.textContent = 'Again? Obviously.';
      setTimeout(() => { celebrateBtn.textContent = 'Celebrate us'; }, 2200);
    });
  }

  // Soft background music using WebAudio
  const musicBtn = $('#musicBtn');
  if (musicBtn) {
    let ctx = null;
    let playing = false;
    let nodes = [];
    let loopTimer = null;

    const notes = [
      523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 1046.5,
      783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 392.0
    ];

    function playMelody() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      const tempo = 0.32;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = now + i * tempo;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.035, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + tempo - 0.02);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + tempo);
        nodes.push(osc);
      });
      loopTimer = setTimeout(() => { if (playing) playMelody(); }, notes.length * tempo * 1000);
    }

    function startMusic() {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      playing = true;
      musicBtn.classList.add('playing');
      musicBtn.textContent = 'II';
      musicBtn.setAttribute('aria-label', 'Pause music');
      playMelody();
    }
    function stopMusic() {
      playing = false;
      clearTimeout(loopTimer);
      nodes.forEach(n => { try { n.stop(); } catch (e) {} });
      nodes = [];
      musicBtn.classList.remove('playing');
      musicBtn.textContent = 'M';
      musicBtn.setAttribute('aria-label', 'Play music');
    }
    musicBtn.addEventListener('click', () => { playing ? stopMusic() : startMusic(); });
  }
})();
