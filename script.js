(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const header = $('#header'), progress = $('#progress'), heroBg = $('#heroBg');

  /* Scroll: header, barra de progresso e parallax (via rAF) */
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      header.classList.toggle('scrolled', y > 40);
      progress.style.width = (y / h * 100) + '%';
      if (y < innerHeight) heroBg.style.setProperty('--y', y);
      tick = false;
    });
  }, { passive: true });

  /* Menu mobile e busca */
  const burger = $('#burger'), nav = $('#nav');
  burger.onclick = () => { const o = nav.classList.toggle('open'); burger.classList.toggle('on', o); burger.setAttribute('aria-expanded', o); };
  $$('a', nav).forEach(a => a.onclick = () => { nav.classList.remove('open'); burger.classList.remove('on'); });
  $('#searchBtn').onclick = () => { const s = $('#search'); s.classList.toggle('open'); if (s.classList.contains('open')) $('input', s).focus(); };
  $('#search').onsubmit = e => { e.preventDefault(); location.hash = 'journeys'; };

  /* Link ativo por seção */
  const links = $$('a', nav);
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { threshold: .45 });
  $$('main section[id]').forEach(s => so.observe(s));
  const cts = $('#contact'); if (cts) so.observe(cts);

  /* Slider do hero (crossfade, 6s) */
  const slides = $$('.slide'), items = $$('#side li'); let cur = 0, timer;
  const go = i => { cur = i; heroBg.classList.remove('t0', 't1', 't2'); heroBg.classList.add('t' + i); slides.forEach((s, k) => s.classList.toggle('on', k === i)); items.forEach((l, k) => l.classList.toggle('on', k === i)); };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go((cur + 1) % slides.length), 6000); };
  $('#home').addEventListener('pointermove', e => heroBg.style.setProperty('--mx', ((e.clientX / innerWidth - .5) * 2).toFixed(3)));
  items.forEach((l, i) => $('button', l).onclick = () => { go(i); auto(); }); auto();

  /* Rajadas de vento de areia: grãos com inércia + véus de poeira; branca à noite */
  const cv = $('#sand'), cx = cv.getContext('2d');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let W, H, t = 0, night = 0;
    const fit = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; }; fit(); addEventListener('resize', fit);
    // intensidade do vento: ondas que viajam pela tela, formando rajadas
    const wind = (x, k = 1) => .75 + Math.pow(Math.max(0, Math.sin(t * .8 - x * .003 * k)), 2) * 2.8 + Math.sin(t * .31) * .15;
    const low = () => H * (1 - Math.pow(Math.random(), 1.7) * .85);       // mais grãos perto das dunas
    const mk = init => { const z = Math.random(); return { x: init ? Math.random() * W : -30, y: low(), z, r: .6 + z * 1.6, m: .5 + z * .9, vx: 0, vy: 0, f: .05 + Math.random() * .22, s: Math.random() * 9 }; };
    const gr = Array.from({ length: innerWidth < 768 ? 200 : 460 }, () => mk(true));
    const vl = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: H * (.58 + i * .06), w: 260 + Math.random() * 320, m: .6 + Math.random() * .8 }));
    (function draw() {
      t += .016; night += ((cur === 2 ? 1 : 0) - night) * .025;
      const R = 255, G = Math.round(222 + 33 * night), B = Math.round(165 + 90 * night);
      cx.clearRect(0, 0, W, H);
      // véus de poeira que a rajada empurra
      vl.forEach(v => {
        const w = wind(v.x, .7); v.x += w * v.m * 1.7; if (v.x - v.w > W) v.x = -v.w;
        const g = cx.createRadialGradient(0, 0, 0, 0, 0, v.w), al = Math.min(.4, .09 + w * .1) * (1 + night * .5);
        g.addColorStop(0, `rgba(${R},${G},${B},${al})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
        cx.save(); cx.translate(v.x, v.y + Math.sin(t + v.m * 5) * 8); cx.scale(1, .16); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, v.w, 0, 6.3); cx.fill(); cx.restore();
      });
      // grãos
      cx.lineCap = 'round';
      gr.forEach(p => {
        const w = wind(p.x) * p.m;
        p.vx += (w * 3.4 - p.vx) * .05;                                        // inércia
        p.vy += (p.f + Math.sin(p.x * .012 + t * 2.2 + p.s) * .35 * Math.min(w, 2) - p.vy) * .06; // turbulência + queda leve
        p.x += p.vx; p.y += p.vy;
        if (p.x > W + 40) Object.assign(p, mk(false)); else if (p.y > H + 10 || p.y < -30) Object.assign(p, mk(true), { vx: p.vx });
        const al = (.35 + p.z * .65) * (.8 + Math.min(w, 2) * .25 + night * .15);
        cx.strokeStyle = cx.fillStyle = `rgba(${R},${G},${B},${Math.min(.95, al)})`;
        if (p.vx > 3.2) { cx.lineWidth = p.r; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 1.3, p.y - p.vy * 1.3); cx.stroke(); }
        else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill(); }
      });
      requestAnimationFrame(draw);
    })();
  }

  /* Carrossel: setas, drag e indicador */
  const tr = $('#track'), fill = $('#barFill');
  const step = () => tr.firstElementChild.offsetWidth + 19;
  $('#next').onclick = () => tr.scrollBy({ left: step(), behavior: 'smooth' });
  $('#prev').onclick = () => tr.scrollBy({ left: -step(), behavior: 'smooth' });
  tr.addEventListener('scroll', () => { const m = tr.scrollWidth - tr.clientWidth; fill.style.marginLeft = (m ? tr.scrollLeft / m * 70 : 0) + '%'; });
  let down = false, sx = 0, sl = 0;
  tr.onpointerdown = e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; };
  addEventListener('pointerup', () => { if (down) { down = false; tr.style.scrollSnapType = ''; } });
  tr.onpointermove = e => { if (down) tr.scrollLeft = sl - (e.clientX - sx); };

  /* Modal de vídeo */
  const modal = $('#modal'), yt = $('#yt');
  const closeM = () => { modal.classList.remove('open'); yt.src = ''; };
  $('#playBtn').onclick = () => { yt.src = 'https://www.youtube.com/embed/ShEi4dqXR3o?autoplay=1'; modal.classList.add('open'); };
  $('#close').onclick = closeM;
  modal.onclick = e => { if (e.target === modal) closeM(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') closeM(); });

  /* Revelação no scroll */
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .15 });
  $$('.card,.ph,.feat,#contact').forEach(el => { el.classList.add('rv'); io.observe(el); });

  /* Formulário com validação */
  $('#form').onsubmit = e => {
    e.preventDefault(); const f = e.target, m = $('#msg'), ok = /^\S+@\S+\.\S+$/.test(f.email.value);
    if (!f.nome.value.trim() || !ok || f.tel.value.trim().length < 8) { m.style.color = '#ff8a75'; m.textContent = 'Preencha nome, e-mail válido e telefone.'; return; }
    m.style.color = '#7be0a0'; m.textContent = 'Pedido enviado! Entraremos em contato em breve.'; f.reset();
  };
})();
