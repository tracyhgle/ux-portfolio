/* Footer cherry tree: a pixel-art blossom tree in the middle of the footer, dropping the
   same petals that fall in the hero. Petals start inside the crown, sway down, and settle
   onto the pink patch under the trunk before fading. Load with defer on any page with .foot-row. */
(function () {
  var row = document.querySelector('.foot-row');
  if (!row) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = [
    '.foot-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:28px}',
    '.foot-row>.foot-right{justify-self:end!important}',
    '.foot-right .btn{white-space:nowrap}',
    '.foot-tree{position:relative;margin:0;width:clamp(190px,22vw,320px);aspect-ratio:128/118;justify-self:center}',
    '.foot-tree img{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:block;user-select:none;-webkit-user-drag:none}',
    '.foot-tree canvas{position:absolute;left:-30%;top:0;width:160%;height:104%;pointer-events:none}',
    '@media (max-width:860px){.foot-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;row-gap:8px}.foot-tree{grid-column:1/-1;grid-row:1;width:clamp(180px,48vw,280px)}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var fig = document.createElement('figure');
  fig.className = 'foot-tree';
  fig.setAttribute('aria-hidden', 'true');
  fig.innerHTML = '<img src="assets/blossom-tree.png" alt="" width="128" height="118" decoding="async" loading="lazy">';
  var right = row.querySelector('.foot-right');
  row.insertBefore(fig, right || null);
  if (reduce || !window.Path2D) return;

  var cv = document.createElement('canvas');
  fig.appendChild(cv);
  var ctx = cv.getContext('2d');

  // the hero's petal, painted small (same pinks: hue 340-354, deep base to pale tip)
  var SPR = [];
  [345, 350, 340].forEach(function (hue) {
    [0, 1].forEach(function (blur) {
      var c = document.createElement('canvas'); c.width = 60; c.height = 75;
      var g = c.getContext('2d');
      g.filter = blur ? 'blur(.8px)' : 'none';
      g.scale(.5, .5); g.translate(60, 75); g.scale(.78, .78); g.translate(-60, -75);
      var p = new Path2D('M60 140 C30 118 14 86 16 56 C18 30 34 14 50 18 C55 19 58 24 60 30 C62 24 65 19 70 18 C86 14 102 30 104 56 C106 86 90 118 60 140 Z');
      var lg = g.createLinearGradient(60, 140, 60, 14);
      lg.addColorStop(0, 'hsl(' + (hue - 6) + ' 72% 56%)');
      lg.addColorStop(.16, 'hsl(' + hue + ' 76% 76%)');
      lg.addColorStop(.55, 'hsl(' + (hue + 2) + ' 82% 87%)');
      lg.addColorStop(1, 'hsl(' + (hue + 4) + ' 90% 94%)');
      g.fillStyle = lg; g.fill(p);
      g.strokeStyle = 'hsla(' + (hue - 6) + ' 55% 58% / .35)'; g.lineWidth = 2; g.stroke(p);
      SPR.push(c);
    });
  });

  // crown and ground, in the tree image's own 128 x 118 pixel grid
  var CROWN = { x0: 14, x1: 106, y0: 22, y1: 74 }, GROUND = 106;
  var W = 0, H = 0, dpr = 1, k = 1, ox = 0, P = [], on = false, raf = 0, last = 0;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var make = function (anywhere) {
    var s = rnd(12, 20) * k / 2.4;
    var x = rnd(CROWN.x0, CROWN.x1), y = rnd(CROWN.y0 + 10, CROWN.y1);
    return { x: ox + x * k, y: (anywhere ? rnd(CROWN.y0, GROUND) : y) * k, s: s, img: SPR[(Math.random() * SPR.length) | 0],
      vy: rnd(14, 26) * k / 2.4, sway: rnd(4, 12) * k / 2.4, sf: rnd(.6, 1.3), sp: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-1.4, 1.4),
      flip: rnd(0, 6.28), vf: rnd(1, 2.6), land: GROUND * k + rnd(-3, 3) * k, rest: 0, a: 0 };
  };
  var fit = function () {
    var r = cv.getBoundingClientRect(), fr = fig.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    k = fr.width / 128; ox = fr.left - r.left;
    if (!P.length) for (var i = 0; i < 22; i++) P.push(make(true));
  };
  var frame = function (now) {
    raf = 0; if (!on) return;
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (p.rest) {                                 // settled on the ground: lie still, then fade away
        p.rest += dt; p.a = Math.max(0, 1 - (p.rest - 1.2) / 1.4);
        if (p.rest > 2.6) { P[i] = make(false); continue; }
      } else {
        p.sp += p.sf * dt; p.flip += p.vf * dt; p.rot += p.vr * dt; p.y += p.vy * dt;
        p.a = Math.min(1, p.a + dt * 2.5);
        if (p.y >= p.land) { p.y = p.land; p.rest = .001; p.x += Math.sin(p.sp) * p.sway; p.sway = 0; }
      }
      var x = p.x + Math.sin(p.sp) * p.sway, fx = p.rest ? .9 : Math.cos(p.flip);
      ctx.save(); ctx.globalAlpha = p.a;
      ctx.translate(x, p.y); ctx.rotate(p.rest ? 1.5 : p.rot + Math.sin(p.sp) * .5);
      ctx.scale(.25 + .75 * Math.abs(fx), p.rest ? .55 : 1);
      ctx.drawImage(p.img, -p.s * .4, -p.s * .5, p.s * .8, p.s);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  };
  var start = function () { if (on) return; on = true; fit(); last = 0; raf = requestAnimationFrame(frame); };
  var stop = function () { on = false; cancelAnimationFrame(raf); raf = 0; };
  addEventListener('resize', function () { if (on) { P = []; fit(); } }, { passive: true });
  var inView = false;
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (inView) start(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) start(); else stop(); }, { rootMargin: '120px' }).observe(fig);
  else start();
})();
