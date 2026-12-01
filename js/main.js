/* Dion Greenwood | portfolio behaviour (single page) */
(function () {
  const IG = 'https://www.instagram.com/_deflatedsoda?jplx=OTloMW1hZjh5NTZn&utm_source=qr';
  const LI = 'https://www.linkedin.com/in/dion-greenwood-50106a320?utm_source=share_via&utm_content=profile&utm_medium=member_ios';
  const NAV = [
    ['showcase', 'Showcase'],
    ['odyssea', 'Odyssea'],
    ['formats', 'Formats'],
    ['photography', 'Photography'],
    ['press', 'Press'],
    ['results', 'Results'],
    ['about', 'About'],
  ];

  /* ---------- header ---------- */
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML =
    '<div class="bar"><a class="brand" href="#top">dion greenwood<i>//</i></a>' +
    '<button class="burger" aria-label="Menu" aria-expanded="false"><span></span></button>' +
    '<nav class="nav">' +
    '<a href="#index">Index</a>' +
    NAV.map(([id, l]) => `<a href="#${id}" data-spy="${id}">${l}</a>`).join('') +
    '<a class="cta" href="#contact">Contact</a></nav></div>';
  document.body.prepend(header);
  const nav = header.querySelector('.nav');
  const burger = header.querySelector('.burger');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('.site-header')) setMenu(false); });

  /* scroll-spy */
  const spyLinks = [...nav.querySelectorAll('[data-spy]')];
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) spyLinks.forEach((a) => a.classList.toggle('on', a.dataset.spy === e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------- footer ---------- */
  const footer = document.createElement('footer');
  footer.className = 'site-footer simple';
  footer.innerHTML =
    '<div class="wrap"><div class="foot-row" style="border:0;padding:0"><span>© 2026 Dion Greenwood</span>' +
    '<nav><a href="#top">Back to top ↑</a><a href="assets/Dion_Greenwood_CV.pdf" target="_blank" rel="noopener">CV</a>' +
    `<a class="foot-ico" href="${LI}" target="_blank" rel="noopener" aria-label="LinkedIn"><svg class="ico"><use href="#i-in"/></svg></a>` +
    `<a class="foot-ico" href="${IG}" target="_blank" rel="noopener" aria-label="Instagram"><svg class="ico"><use href="#i-ig"/></svg></a>` +
    '</nav></div></div>';
  document.body.append(footer);

  /* ---------- slash rows ---------- */
  document.querySelectorAll('.slashes').forEach((el) => (el.textContent = '/'.repeat(90)));

  /* ---------- marquee tickers (always scrolling sideways) ---------- */
  document.querySelectorAll('.ticker[data-items]').forEach((t) => {
    const items = t.dataset.items.split('|');
    const one = items.map((x, i) => `<span>${i % 2 ? '<b>' + x + '</b>' : x}</span><span class="dot">•</span>`).join('');
    t.innerHTML = `<div class="track">${one}${one}${one}${one}</div>`;
  });

  /* ---------- reveal ---------- */
  const rev = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((el) => rev.observe(el));

  /* ---------- video loading ----------
     Every autoplay clip shows its poster first. The file is only attached when the
     clip is near the viewport, played when mostly visible, paused when it leaves,
     and released again when far away. A small cap on attached clips keeps phones
     fast. Anything that needs a tap (lightbox, YouTube) is never preloaded. */
  const conn = navigator.connection || {};
  const SAVE = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  const SMALL = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  const MAX_ATTACHED = SMALL ? 3 : 6;
  const NEAR = SMALL ? '220px' : '420px';
  const FAR = SMALL ? '900px' : '1600px';
  const attached = new Set();
  let lbOpen = false;

  const dist = (v) => {
    const r = v.getBoundingClientRect();
    return Math.abs(r.top + r.height / 2 - innerHeight / 2);
  };
  function attach(v) {
    if (v.getAttribute('src')) return;
    if (attached.size >= MAX_ATTACHED) {
      let far = null, fd = -1;
      attached.forEach((a) => { const d = dist(a); if (d > fd) { fd = d; far = a; } });
      if (far && fd > dist(v)) detach(far); else return;
    }
    v.preload = 'auto';
    v.src = v.dataset.src;
    attached.add(v);
  }
  function detach(v) {
    v.pause();
    if (v.getAttribute('src')) { v.removeAttribute('src'); v.load(); }
    attached.delete(v);
  }
  const nearIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !SAVE) attach(e.target);
  }), { rootMargin: `${NEAR} 0px ${NEAR} 0px` });
  const farIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) detach(e.target);
  }), { rootMargin: `${FAR} 0px ${FAR} 0px` });
  const playIO = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !SAVE && !lbOpen) {
      attach(v);
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    } else v.pause();
  }), { threshold: SMALL ? 0.6 : 0.5 });

  function watchVideos(root) {
    (root || document).querySelectorAll('video[data-src]').forEach((v) => {
      if (v.dataset.watched) return;
      v.dataset.watched = '1';
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.preload = 'none';
      nearIO.observe(v); farIO.observe(v); playIO.observe(v);
    });
  }
  watchVideos();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) attached.forEach((v) => v.pause());
  });

  /* ---------- lightbox (video/image loaded only on tap) ---------- */
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<button class="x" aria-label="Close">✕</button><div class="inner"></div>';
  document.body.append(lb);
  const inner = lb.querySelector('.inner');
  const closeLb = () => {
    lb.classList.remove('open'); inner.innerHTML = ''; document.body.style.overflow = ''; lbOpen = false;
  };
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('x')) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.feed') || e.target.closest('.soc')) return;
    const vEl = e.target.closest('[data-video]');
    const iEl = e.target.closest('[data-img]');
    if (vEl) {
      const src = vEl.dataset.video;
      const poster = src.replace('/video/', '/poster/').replace(/\.mp4$/, '.jpg');
      inner.innerHTML = `<video src="${src}" poster="${poster}" controls autoplay playsinline loop></video>`;
      attached.forEach((v) => v.pause());
    } else if (iEl) {
      if (iEl.matches('a')) e.preventDefault();
      inner.innerHTML = `<img src="${iEl.dataset.img}" alt="">`;
    } else return;
    lbOpen = true;
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
  });

  /* ---------- YouTube facade -> iframe on click ---------- */
  document.querySelectorAll('[data-yt]').forEach((box) => {
    const warm = () => {
      ['https://www.youtube.com', 'https://i.ytimg.com'].forEach((h) => {
        const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; document.head.append(l);
      });
    };
    box.addEventListener('pointerenter', warm, { once: true });
    box.addEventListener('touchstart', warm, { once: true, passive: true });
    box.querySelector('.facade').addEventListener('click', () => {
      const id = box.dataset.yt;
      box.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" title="${box.dataset.title || 'YouTube video player'}" ` +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
        'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    });
  });

  /* ---------- phone feed with tabs ---------- */
  const feedBox = document.querySelector('[data-feed]');
  if (feedBox) {
    const SETS = {
      memes: [
        ['meme-badboy', 'Bad boy', 'trend audio · meme format'],
        ['meme-batman', 'Batman pit', 'reaction meme'],
        ['meme-drumstuck', 'Drum stuck', 'relatable band humour'],
        ['meme-scott', 'Scott × Samir', 'trend remix'],
        ['meme-stressed', 'Stressed', 'mood edit'],
      ],
      skits: [
        ['skit-intro', 'Alt intro', 'scripted · hook-first'],
        ['skit-glasses', 'Glasses meme', 'scripted · POV'],
        ['skit-fitcheck', 'Fit check', 'scripted · lifestyle'],
        ['skit-metaleast', 'Skit #2', 'scripted · comedy'],
        ['skit-riff', 'Off-course riff', 'scripted · music'],
        ['skit-soundcheck', 'Soundcheck', 'scripted · behind the scenes'],
      ],
    };
    const feed = feedBox.querySelector('.feed');
    const render = (key) => {
      feed.querySelectorAll('video').forEach((v) => { nearIO.unobserve(v); farIO.unobserve(v); playIO.unobserve(v); detach(v); });
      feed.innerHTML = SETS[key].map(([f, t, s]) =>
        `<div class="slide"><video data-src="assets/video/${f}.mp4" poster="assets/poster/${f}.jpg" muted loop playsinline preload="none"></video>` +
        '<div style="position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:flex-end;padding:18px 14px 56px;background:linear-gradient(to top,rgba(0,0,0,.7),transparent 35%)">' +
        `<div style="font-size:14px;font-weight:700;max-width:70%">${t}<br><span style="font-weight:500;font-size:13px;opacity:.8">${s}</span></div></div></div>`).join('');
      feed.scrollTop = 0;
      watchVideos(feed);
    };
    render('memes');
    document.querySelectorAll('[data-feed-tab]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('[data-feed-tab]').forEach((x) => x.classList.remove('on'));
      b.classList.add('on'); render(b.dataset.feedTab);
    }));
  }
})();
