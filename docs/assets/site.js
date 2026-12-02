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

  /* 홈 첫 화면: 천천히 도는 입자 구 (피보나치 나선 점 + 가까운 점끼리 선).
     패널에 올리면 출렁이고, 구를 누르면 물결이 퍼지며 옆으로 끌면 돎. 움직임 줄이기 설정이면 멈춘 한 장면만 그림. */
  var cv = d.getElementById('orb'), spot = d.getElementById('orbSpot');
  if (cv && spot && cv.getContext) {
    var g = cv.getContext('2d'), still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var NP = 260, PTS = [], PAIRS = [], DUST = [], i, j;
    for (i = 0; i < NP; i++) {
      var py = 1 - (i + .5) / NP * 2, pr = Math.sqrt(1 - py * py), pa = i * Math.PI * (3 - Math.sqrt(5));
      PTS.push({ x: Math.cos(pa) * pr, y: py, z: Math.sin(pa) * pr, s: Math.random() * 6.28, k: .6 + Math.random() * .8 });
    }
    for (i = 0; i < NP; i++) for (j = i + 1; j < NP; j++) {
      var dd = Math.hypot(PTS[i].x - PTS[j].x, PTS[i].y - PTS[j].y, PTS[i].z - PTS[j].z);
      if (dd < .28) PAIRS.push([i, j, dd]);
    }
    for (i = 0; i < 160; i++) DUST.push({ a: Math.random() * 6.28, b: Math.random() * 6.28, r: 1.05 + Math.random() * .6, v: .05 + Math.random() * .15, s: Math.random() });
    var amp = 0, hover = 0, last = performance.now(), rot = 0, spin = 0, poke = 0, touch = null, hit = { x: 0, y: 0 }, O = { cx: 0, cy: 0, R: 1 }, ripples = [];
    Array.prototype.forEach.call(d.querySelectorAll('.hero .panel, .hero .btn'), function (p) {
      p.addEventListener('mouseenter', function () { hover = 1; }); p.addEventListener('mouseleave', function () { hover = 0; });
    });
    var local = function (e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    cv.parentNode.addEventListener('pointerdown', function (e) {
      var q = local(e);
      if (e.target.closest('a, button') || Math.hypot(q.x - O.cx, q.y - O.cy) > O.R * 1.2) return;
      touch = hit = { x: q.x, y: q.y, lx: q.x }; ripples.push({ x: q.x, y: q.y, t0: performance.now() });
    });
    addEventListener('pointermove', function (e) { if (!touch) return; var q = local(e); spin += (q.x - touch.lx) * .0025; touch.lx = q.x; });
    addEventListener('pointerup', function () { touch = null; }); addEventListener('pointercancel', function () { touch = null; });
    var frame = function (now) {
      if (!still) requestAnimationFrame(frame);
      var dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now;
      var cb = cv.getBoundingClientRect(), sb = spot.getBoundingClientRect();
      var cx = sb.left + sb.width / 2 - cb.left, cy = sb.top + sb.height / 2 - cb.top, R = Math.min(sb.width, sb.height) * .42;
      O.cx = cx; O.cy = cy; O.R = R;
      amp += (hover - amp) * .05;
      poke = touch ? Math.min(1, poke + dt * 6) : poke * Math.pow(.15, dt);
      spin *= Math.pow(.2, dt);
      rot += dt * (.12 + amp * .3) + spin;
      var bg = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.7);
      bg.addColorStop(0, 'rgba(40,130,230,' + (.12 + amp * .12) + ')'); bg.addColorStop(1, 'rgba(40,130,230,0)');
      g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, R * 1.7, 0, Math.PI * 2); g.fill();
      var cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(.35), st = Math.sin(.35);
      var P = PTS.map(function (p) {
        var wob = 1 + Math.sin(t * 1.3 + p.s) * .025 + amp * (Math.sin(t * 6 * p.k + p.s * 3) * .5 + .5) * .16 * p.k;
        var x = p.x * wob, y = p.y * wob, z = p.z * wob;
        var X = x * cr + z * sr, Z = -x * sr + z * cr, Y = y * ct - Z * st, Z2 = y * st + Z * ct;
        var sx = cx + X * R, sy = cy + Y * R;
        if (poke > .01) { var dx = sx - hit.x, dy = sy - hit.y, dl = Math.hypot(dx, dy) || 1, f = poke * R * .32 * Math.exp(-Math.pow(dl / (R * .5), 2)); sx += dx / dl * f; sy += dy / dl * f; }
        return [sx, sy, Z2];
      });
      for (var k = ripples.length - 1; k >= 0; k--) {
        var rp = ripples[k], age = Math.max(0, (now - rp.t0) / 1000);
        if (age > 1.2) { ripples.splice(k, 1); continue; }
        g.beginPath(); g.arc(rp.x, rp.y, age * R * 1.5, 0, Math.PI * 2); g.strokeStyle = 'rgba(120,190,255,' + (1 - age / 1.2) * .5 + ')'; g.lineWidth = 1.2; g.stroke();
      }
      g.lineWidth = .7;
      PAIRS.forEach(function (pp) {
        var z = (P[pp[0]][2] + P[pp[1]][2]) / 2, a = (.08 + .32 * (z + 1) / 2) * (1 - pp[2] / .28) * (1 + amp * .8 + poke * .6);
        g.strokeStyle = 'rgba(90,170,255,' + a + ')'; g.beginPath(); g.moveTo(P[pp[0]][0], P[pp[0]][1]); g.lineTo(P[pp[1]][0], P[pp[1]][1]); g.stroke();
      });
      P.forEach(function (p) { var sz = 1 + (p[2] + 1) * .8; g.fillStyle = 'rgba(190,225,255,' + (.25 + .65 * (p[2] + 1) / 2) + ')'; g.fillRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz); });
      DUST.forEach(function (q) {
        q.a += q.v * dt * .4; var rr = R * (q.r + amp * .3 * (.5 + .5 * Math.sin(t * 5 + q.s * 9)));
        g.fillStyle = 'rgba(100,180,255,' + (.12 + .35 * q.s) + ')'; g.fillRect(cx + Math.cos(q.a) * rr * Math.cos(q.b), cy + Math.sin(q.a) * rr, 1.3, 1.3);
      });
    };
    requestAnimationFrame(frame);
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
