(function () {
  var $ = function (s) { return document.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);

  // Manifeste : découpe en mots
  var m = $('#manifest');
  if (m) {
    var words = m.textContent.trim().split(/\s+/);
    m.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  }

  // Terminal (accueil)
  var lines = [
    ['cmd', 'tech7 lire --rubrique fintech'],
    ['ok', 'Rubrique chargée : reportages, interviews, analyses'],
    ['cmd', 'tech7 suivre --secteur "startups, ia, énergie"'],
    ['ok', 'Veille activée sur 3 secteurs'],
    ['cmd', 'tech7 newsletter --abonnement'],
    ['ok', 'Prochain numéro dans votre boîte mail']
  ];
  var out = $('#cliOut');
  function renderCli(n, partial) {
    if (!out) return;
    var html = '';
    for (var i = 0; i < lines.length; i++) {
      if (i < n) html += '<span class="' + lines[i][0] + '">' + lines[i][1] + '</span>\n';
      else if (i === n && partial !== undefined) html += '<span class="' + lines[i][0] + '">' + lines[i][1].slice(0, partial) + '</span><span class="caret"></span>\n';
    }
    out.innerHTML = html;
  }
  renderCli(lines.length);

  // Formulaires (maquette)
  var nl = $('#nl');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    $('#nlMsg').textContent = "✓ Merci. Ceci est une maquette : aucune inscription n'est enregistrée.";
  });
  var cf = $('#contactForm');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault();
    $('#cfMsg').textContent = "✓ Message prêt. Ceci est une maquette : rien n'est envoyé.";
  });

  if (!hasGsap || reduce) {
    if (m) m.querySelectorAll('.w').forEach(function (w) { w.style.color = 'var(--obsidian)'; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // Entrée de la page d'accueil
  if ($('.hero')) {
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.nav', { y: -64, opacity: 0, duration: .9 })
      .from('.display .line > span', { yPercent: 115, duration: 1.2, stagger: .12 }, '-=.5')
      .from('[data-hero="fade"]', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.8')
      .from('#glyph', { scale: .6, rotate: -12, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.2)
      .from('[data-hero="ring"]', { scale: .7, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.3);
    gsap.to('#glyph', { yPercent: 28, rotate: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
    gsap.to('.display', { yPercent: -8, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center top', end: 'bottom top', scrub: true } });
    var gx = gsap.quickTo('.glyph-zone', 'x', { duration: .8, ease: 'power3' });
    var gy = gsap.quickTo('.glyph-zone', 'y', { duration: .8, ease: 'power3' });
    window.addEventListener('pointermove', function (e) {
      if (window.innerWidth < 960) return;
      gx((e.clientX / window.innerWidth - .5) * 24);
      gy((e.clientY / window.innerHeight - .5) * 18);
    });
  }

  // Entrée des pages intérieures
  if ($('.page-hero')) {
    var t2 = gsap.timeline({ defaults: { ease: 'power4.out' } });
    t2.from('.nav', { y: -64, opacity: 0, duration: .8 })
      .from('.page-hero .display .line > span', { yPercent: 115, duration: 1.1, stagger: .12 }, '-=.4')
      .from('.page-hero [data-hero="fade"]', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.7')
      .from('.page-hero .mark', { scale: .7, rotate: -10, opacity: 0, duration: 1.3, ease: 'expo.out' }, .2);
    gsap.to('.page-hero .mark', { yPercent: 40, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: .6 } });
  }

  // Bandeau
  if ($('#marquee')) gsap.to('#marquee', { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });

  // Manifeste
  if (m) gsap.to('#manifest .w', { color: '#171717', stagger: .5, ease: 'none',
    scrollTrigger: { trigger: '#manifest', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // Terminal : frappe au scroll
  if ($('#cli')) {
    var started = false;
    ScrollTrigger.create({ trigger: '#cli', start: 'top 75%', once: true, onEnter: function () {
      if (started) return; started = true; renderCli(0, 0);
      var obj = { step: 0 };
      var total = lines.reduce(function (a, l) { return a + l[1].length; }, 0);
      gsap.to(obj, { step: total, duration: 5.2, ease: 'none', onUpdate: function () {
        var s = Math.floor(obj.step), i = 0;
        while (i < lines.length && s >= lines[i][1].length) { s -= lines[i][1].length; i++; }
        renderCli(i, i < lines.length ? s : undefined);
      }, onComplete: function () { renderCli(lines.length); out.innerHTML += '<span class="caret"></span>'; } });
    }});
  }

  // Titres
  gsap.utils.toArray('.h2, .head .eyebrow, .copy .body, .copy .btn').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // Cartes, lignes, étapes
  if ($('[data-reveal]')) ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 48, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out' }); }
  });

  // Parallaxe visuels
  gsap.utils.toArray('[data-parallax]').forEach(function (el) {
    gsap.fromTo(el, { backgroundPositionY: '0px' }, { backgroundPositionY: '60px', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Ligne de progression de la trajectoire
  if ($('.tline')) gsap.from('.tline', { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: '.timeline', start: 'top 85%', once: true } });

  // Chiffres
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10), o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () {
      gsap.fromTo(o, { v: 0 }, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
    }});
  });
  if ($('.stats')) gsap.from('.stat', { y: 30, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 88%', once: true } });

  gsap.from('.foot-grid > div', { y: 30, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: 'footer', start: 'top 90%', once: true } });
})();
