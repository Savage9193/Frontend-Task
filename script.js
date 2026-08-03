(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dots(container, count, active, onSelect) {
    container.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero__dot' + (i === active ? ' hero__dot--active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', i === active ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Slide ' + (i + 1));
      btn.dataset.index = i;
      btn.addEventListener('click', function () { onSelect(+this.dataset.index); });
      container.appendChild(btn);
    }
  }

  function chooseDots(container, count, active, onSelect, cls) {
    container.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = cls + (i === active ? ' ' + cls + '--active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', i === active ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Benefit ' + (i + 1));
      btn.dataset.index = i;
      btn.addEventListener('click', function () { onSelect(+this.dataset.index); });
      container.appendChild(btn);
    }
  }

  function swipe(el, onLeft, onRight) {
    var startX = 0;
    var startY = 0;
    el.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      dx < 0 ? onLeft() : onRight();
    }, { passive: true });
  }

  var header = document.querySelector('.header');
  var headerLogo = header ? header.querySelector('.header__logo img') : null;

  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('header--compact');
    } else {
      header.classList.remove('header--compact');
    }
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  var heroTrack = document.querySelector('[data-hero-track]');
  var heroSlides = heroTrack ? heroTrack.children : [];
  var heroIdx = 0;
  var heroTimer = null;
  var heroPaused = false;
  var heroDotsEl = document.querySelector('[data-hero-dots]');
  var heroSlider = document.querySelector('.hero__slider');

  function heroGo(n) {
    if (!heroSlides.length) return;
    heroIdx = (n + heroSlides.length) % heroSlides.length;
    heroTrack.style.transform = 'translateX(-' + heroIdx * 100 + '%)';
    for (var i = 0; i < heroSlides.length; i++) {
      var on = i === heroIdx;
      heroSlides[i].classList.toggle('hero__slide--active', on);
      heroSlides[i].setAttribute('aria-hidden', on ? 'false' : 'true');
      heroSlides[i].setAttribute('data-axis-y', on ? (i % 2 ? 'down' : 'up') : '');
    }
    if (heroDotsEl) {
      var btns = heroDotsEl.querySelectorAll('button');
      btns.forEach(function (b, j) {
        b.classList.toggle('hero__dot--active', j === heroIdx);
        b.setAttribute('aria-selected', j === heroIdx ? 'true' : 'false');
      });
    }
  }

  function heroPlay() {
    if (reduced || heroPaused) return;
    heroTimer = setInterval(function () { heroGo(heroIdx + 1); }, 5000);
  }

  function heroStop() {
    clearInterval(heroTimer);
    heroTimer = null;
  }

  if (heroTrack && heroSlides.length) {
    dots(heroDotsEl, heroSlides.length, 0, heroGo);
    heroGo(0);
    heroPlay();

    document.querySelector('[data-hero-prev]').addEventListener('click', function () {
      heroStop(); heroGo(heroIdx - 1); heroPlay();
    });
    document.querySelector('[data-hero-next]').addEventListener('click', function () {
      heroStop(); heroGo(heroIdx + 1); heroPlay();
    });

    heroSlider.addEventListener('mouseenter', function () { heroPaused = true; heroStop(); });
    heroSlider.addEventListener('mouseleave', function () { heroPaused = false; heroPlay(); });
    heroSlider.addEventListener('focusin', function () { heroPaused = true; heroStop(); });
    heroSlider.addEventListener('focusout', function (e) {
      if (!heroSlider.contains(e.relatedTarget)) { heroPaused = false; heroPlay(); }
    });

    swipe(heroSlider, function () {
      heroStop(); heroGo(heroIdx + 1); heroPlay();
    }, function () {
      heroStop(); heroGo(heroIdx - 1); heroPlay();
    });

    heroSlider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); heroStop(); heroGo(heroIdx - 1); heroPlay(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); heroStop(); heroGo(heroIdx + 1); heroPlay(); }
    });
  }

  var chooseTrack = document.querySelector('[data-choose-track]');
  var chooseCards = chooseTrack ? chooseTrack.children : [];
  var chooseIdx = 0;
  var chooseDotsEl = document.querySelector('[data-choose-dots]');
  var chooseMq = window.matchMedia('(max-width: 768px)');

  function chooseGo(n) {
    if (!chooseCards.length) return;
    chooseIdx = Math.max(0, Math.min(n, chooseCards.length - 1));
    if (chooseMq.matches) {
      chooseTrack.style.transform = 'translateX(-' + chooseIdx * 100 + '%)';
      for (var i = 0; i < chooseCards.length; i++) {
        var on = i === chooseIdx;
        chooseCards[i].setAttribute('aria-hidden', on ? 'false' : 'true');
      }
    } else {
      chooseTrack.style.transform = '';
      chooseCards.forEach(function (c) { c.removeAttribute('aria-hidden'); });
    }
    if (chooseDotsEl) {
      var btns = chooseDotsEl.querySelectorAll('button');
      btns.forEach(function (b, j) {
        b.classList.toggle('choose__dot--active', j === chooseIdx);
        b.setAttribute('aria-selected', j === chooseIdx ? 'true' : 'false');
      });
    }
  }

  if (chooseTrack && chooseCards.length) {
    chooseDots(chooseDotsEl, chooseCards.length, 0, chooseGo, 'choose__dot');
    chooseGo(0);

    document.querySelector('[data-choose-prev]').addEventListener('click', function () { chooseGo(chooseIdx - 1); });
    document.querySelector('[data-choose-next]').addEventListener('click', function () { chooseGo(chooseIdx + 1); });

    swipe(chooseTrack, function () { chooseGo(chooseIdx + 1); }, function () { chooseGo(chooseIdx - 1); });

    chooseMq.addEventListener('change', function () { chooseGo(chooseIdx); });
  }

  var exTrack = document.querySelector('[data-exhibition-track]');
  var exCards = exTrack ? exTrack.children : [];
  var exIdx = 0;
  var exTimer = null;
  var exPaused = false;
  var exPauseBtn = document.querySelector('[data-exhibition-pause]');
  var exViewport = document.querySelector('[data-exhibition-viewport]');

  function exVisible() {
    var w = window.innerWidth;
    if (w <= 520) return 1;
    if (w <= 768) return 2;
    if (w <= 900) return 3;
    if (w <= 1024) return 4;
    if (w <= 1200) return 5;
    return 6;
  }

  function exMax() {
    return Math.max(0, exCards.length - exVisible());
  }

  function exGo(n) {
    if (!exCards.length) return;
    exIdx = Math.max(0, Math.min(n, exMax()));
    var gap = 16;
    var card = exCards[0];
    if (!card) return;
    var step = card.offsetWidth + gap;
    exTrack.style.transform = 'translateX(-' + exIdx * step + 'px)';
  }

  function exPlay() {
    if (reduced || exPaused) return;
    exTimer = setInterval(function () {
      exGo(exIdx >= exMax() ? 0 : exIdx + 1);
    }, 4000);
  }

  function exStop() {
    clearInterval(exTimer);
    exTimer = null;
  }

  if (exTrack && exCards.length) {
    exGo(0);
    exPlay();

    document.querySelector('[data-exhibition-prev]').addEventListener('click', function () {
      exStop(); exGo(exIdx - 1); exPlay();
    });
    document.querySelector('[data-exhibition-next]').addEventListener('click', function () {
      exStop(); exGo(exIdx + 1); exPlay();
    });

    if (exPauseBtn) {
      exPauseBtn.addEventListener('click', function () {
        exPaused = !exPaused;
        exPauseBtn.setAttribute('aria-pressed', exPaused ? 'true' : 'false');
        exPauseBtn.setAttribute('aria-label', exPaused ? 'Resume auto-play' : 'Pause auto-play');
        exPaused ? exStop() : exPlay();
      });
    }

    exViewport.addEventListener('mouseenter', function () { exStop(); });
    exViewport.addEventListener('mouseleave', function () { if (!exPaused) exPlay(); });

    exViewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); exStop(); exGo(exIdx - 1); if (!exPaused) exPlay(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); exStop(); exGo(exIdx + 1); if (!exPaused) exPlay(); }
    });

    swipe(exViewport, function () { exStop(); exGo(exIdx + 1); if (!exPaused) exPlay(); }, function () {
      exStop(); exGo(exIdx - 1); if (!exPaused) exPlay();
    });

    window.addEventListener('resize', function () { exGo(exIdx); });
  }

  var toggle = document.querySelector('.header__toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        mobileNav.hidden = true;
      });
    });
  }

  var form = document.querySelector('.register__form');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
})();
