(function () {
  'use strict';
  var d = document;

  /* 모바일 메뉴 */
  var btn = d.getElementById('menuBtn'), nav = d.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* 선택 언어 기억 */
  Array.prototype.forEach.call(d.querySelectorAll('[data-lang]'), function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (e) {}
    });
  });

  /* fade-in (prefers-reduced-motion은 CSS에서 처리) */
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  }

  /* 문의: 이메일 주소 복사 */
  var copy = d.getElementById('copyMail');
  if (copy) {
    copy.addEventListener('click', function () {
      var done = function () { d.getElementById('copyStatus').textContent = copy.getAttribute('data-done'); };
      var text = copy.getAttribute('data-mail');
      var old = function () { var t = d.createElement('textarea'); t.value = text; d.body.appendChild(t); t.select(); try { if (d.execCommand('copy')) done(); } catch (e) {} t.remove(); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, old); else old();
    });
  }
})();
