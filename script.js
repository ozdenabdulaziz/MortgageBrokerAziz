// Shared behaviour for EN + TR pages
(() => {
  const lang = document.documentElement.lang.startsWith('tr') ? 'tr' : 'en';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const t = {
    en: { years: 'years', none: 'Not required' },
    tr: { years: 'yıl', none: 'Gerekmiyor' }
  }[lang];

  // Footer year
  $('yr').textContent = new Date().getFullYear();

  // Header shrink + shadow on scroll
  const header = $('header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Close the mobile menu after a link is chosen
  const menu = $('site-menu');
  menu.addEventListener('click', e => {
    if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
  });

  // Rotating headline words
  const rot = document.querySelector('.rotator span');
  if (rot) {
    const words = JSON.parse(rot.parentElement.dataset.words);
    let i = 0;
    setInterval(() => {
      if (reduceMotion) { i = (i + 1) % words.length; rot.textContent = words[i]; return; }
      rot.className = 'out';
      rot.addEventListener('animationend', function swap() {
        rot.removeEventListener('animationend', swap);
        i = (i + 1) % words.length;
        rot.textContent = words[i];
        rot.className = 'in';
      });
    }, 2800);
  }

  // Pause SVG (SMIL) plane animation for reduced-motion users
  if (reduceMotion) document.querySelectorAll('svg.route').forEach(s => s.pauseAnimations?.());

  // Hero property slideshow (5 photos, 3.8s interval, pauses on hover)
  const slides = document.querySelectorAll('.hero-slides img');
  const dots = document.querySelectorAll('.slide-dots button');
  if (slides.length > 1) {
    let idx = 0, timer;
    const go = n => {
      slides[idx].classList.remove('is-active');
      dots[idx]?.removeAttribute('aria-current');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
      dots[idx]?.setAttribute('aria-current', 'true');
    };
    const start = () => { if (!reduceMotion) { clearInterval(timer); timer = setInterval(() => go(idx + 1), 3800); } };
    const stop = () => clearInterval(timer);
    dots.forEach((btn, i) => btn.addEventListener('click', () => { go(i); start(); }));
    const box = document.querySelector('.slide-dots');
    box?.addEventListener('pointerenter', stop);
    box?.addEventListener('pointerleave', start);
    start();
  }

  // Mortgage calculator — Canadian semi-annual compounding + CMHC estimate
  const money = n => '$' + Math.round(n).toLocaleString('en-CA');
  const payEl = $('payment');
  let shown = 0, raf;
  function animateTo(target) {
    cancelAnimationFrame(raf);
    if (reduceMotion) { shown = target; payEl.textContent = money(target); return; }
    const start = shown, t0 = performance.now(), dur = 450;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      shown = start + (target - start) * e;
      payEl.textContent = money(shown);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function calc() {
    const price = +$('price').value, pct = +$('down').value, rate = +$('rate').value, years = +$('years').value;
    const down = price * pct / 100;
    let ins = 0;
    if (price < 1500000) { if (pct < 10) ins = .04; else if (pct < 15) ins = .031; else if (pct < 20) ins = .028; }
    const base = price - down, insAmt = base * ins, loan = base + insAmt;
    const r = Math.pow(1 + rate / 100 / 2, 1 / 6) - 1, n = years * 12;
    const pay = r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
    $('price-out').textContent = money(price);
    $('down-out').textContent = pct + '% · ' + money(down);
    $('rate-out').textContent = rate.toFixed(2) + '%';
    $('years-out').textContent = years + ' ' + t.years;
    $('down-amt').textContent = money(down);
    $('ins-amt').textContent = insAmt ? money(insAmt) : t.none;
    $('loan-amt').textContent = money(loan);
    animateTo(pay);
  }
  $('calc').addEventListener('input', calc);
  calc();
})();

