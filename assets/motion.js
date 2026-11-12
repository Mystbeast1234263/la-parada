/* La Parada: movimiento de la página.
   Todo es opcional: si no hay movimiento (o falla GSAP), el contenido se ve igual. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  window.__laparadaMov = true;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';

  /* 1. Titulares partidos por palabras (máscara al entrar) */
  function limpia(s) { return s.toLowerCase().replace(/[^a-záéíóúñü]/g, ''); }

  document.querySelectorAll('[data-split]').forEach(function (el) {
    var enf = limpia(el.getAttribute('data-enfasis') || '');
    var palabras = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    el.classList.add('partido');
    el.setAttribute('aria-label', palabras.join(' '));
    palabras.forEach(function (p, i) {
      var pal = document.createElement('span');
      pal.className = 'pal';
      pal.setAttribute('aria-hidden', 'true');
      pal.style.setProperty('--i', i);
      var inner = document.createElement('span');
      inner.textContent = p;
      if (enf && limpia(p) === enf) pal.classList.add('enf');
      pal.appendChild(inner);
      el.appendChild(pal);
      if (i < palabras.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* 2. Aparición al llegar a la vista */
  var objetivos = Array.prototype.filter.call(document.querySelectorAll('.reveal, [data-split]'), function (el) {
    return !el.closest('.gallery');
  });
  // La galería se observa por su contenedor: cada foto entra con un pequeño retraso
  var galeria = document.querySelector('.gallery');
  if (galeria && 'IntersectionObserver' in window) {
    var ioGal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        galeria.querySelectorAll('figure').forEach(function (f, i) {
          setTimeout(function () { f.classList.add('in'); }, i * 140);
        });
        ioGal.disconnect();
      });
    }, { threshold: 0.12 });
    ioGal.observe(galeria);
  } else if (galeria) {
    galeria.querySelectorAll('figure').forEach(function (f) { f.classList.add('in'); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    objetivos.forEach(function (el) { io.observe(el); });
  } else {
    objetivos.forEach(function (el) { el.classList.add('in'); });
  }

  /* 3. Introducción: el letrero se enciende y la cortina sube (una vez por sesión) */
  var intro = document.querySelector('.intro');
  function cerrarIntro() {
    if (!root.classList.contains('intro-on')) return;
    if (intro) intro.classList.add('fuera');
    setTimeout(function () {
      root.classList.remove('intro-on');
      if (intro) intro.remove();
    }, 900);
  }
  if (intro) {
    if (root.classList.contains('intro-on')) {
      intro.addEventListener('click', cerrarIntro);
      setTimeout(cerrarIntro, 2300);
    } else {
      intro.remove();
    }
  }

  if (!hasGsap) return;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);

  /* 3b. Texto que se enciende palabra por palabra al hacer scroll */
  if (ST) {
    document.querySelectorAll('.scrub-words').forEach(function (p) {
      var palabras = p.textContent.trim().split(/\s+/);
      p.textContent = '';
      palabras.forEach(function (w, i) {
        var s = document.createElement('span');
        s.className = 'w';
        s.textContent = w;
        p.appendChild(s);
        if (i < palabras.length - 1) p.appendChild(document.createTextNode(' '));
      });
      gsap.fromTo(p.querySelectorAll('.w'), { opacity: 0.18 }, {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 50%', scrub: true }
      });
    });
  }

  /* 4. Barra de progreso ligada al desplazamiento */
  if (ST) {
    gsap.set('.progreso i', { scaleX: 0 });
    gsap.to('.progreso i', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
    });
  }

  /* 5. Parallax suave en fotos */
  if (ST) {
    document.querySelectorAll('[data-par]').forEach(function (img) {
      var fuerza = parseFloat(img.getAttribute('data-par')) || 4;
      gsap.fromTo(img, { yPercent: -fuerza }, {
        yPercent: fuerza, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* 6. Etiquetas del letrero flotando suave */
  gsap.to('.tag-1', { y: -9, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.tag-2', { y: 9, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* 7. Hero: entrada de las etiquetas cuando termina la introducción */
  if (root.classList.contains('mov')) {
    gsap.from('.hero .tag', { opacity: 0, scale: 0.85, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.12, delay: 0.5 });
  }

  /* 8. Botones magnéticos y luz que sigue al cursor (solo con ratón) */
  if (fine) {
    document.querySelectorAll('.btn-primary').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var y = (e.clientY - (r.top + r.height / 2)) * 0.25;
        gsap.to(b, { x: x, y: y, duration: 0.4, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', function () {
        gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      });
    });

    var luz = document.createElement('div');
    luz.className = 'luz-cursor';
    luz.setAttribute('aria-hidden', 'true');
    document.body.appendChild(luz);
    var setX = gsap.quickTo(luz, 'x', { duration: 0.6, ease: 'power3' });
    var setY = gsap.quickTo(luz, 'y', { duration: 0.6, ease: 'power3' });
    window.addEventListener('pointermove', function (e) {
      setX(e.clientX - 210);
      setY(e.clientY - 210);
    }, { passive: true });
  }

  /* 9. Tarjetas con inclinación 3D y letrero que sigue al cursor (solo con ratón) */
  if (fine) {
    document.querySelectorAll('.cell').forEach(function (c) {
      var rx = gsap.quickTo(c, 'rotateX', { duration: 0.5, ease: 'power3.out' });
      var ry = gsap.quickTo(c, 'rotateY', { duration: 0.5, ease: 'power3.out' });
      gsap.set(c, { transformPerspective: 900, transformOrigin: 'center' });
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (px * 100) + '%');
        c.style.setProperty('--my', (py * 100) + '%');
        ry((px - 0.5) * 8);
        rx((0.5 - py) * 6);
      });
      c.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });

    var sign = document.querySelector('.hero .sign');
    var hero = document.querySelector('.hero-visual');
    if (sign && hero) {
      var sx = gsap.quickTo(sign, 'x', { duration: 0.8, ease: 'power3' });
      var sy = gsap.quickTo(sign, 'y', { duration: 0.8, ease: 'power3' });
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        sx(((e.clientX - r.left) / r.width - 0.5) * -14);
        sy(((e.clientY - r.top) / r.height - 0.5) * -10);
      });
      hero.addEventListener('pointerleave', function () { sx(0); sy(0); });
    }
  }

  // Si la página cambia de tamaño, GSAP recalcula los disparadores
  if (ST) window.addEventListener('load', function () { ST.refresh(); });
})();
