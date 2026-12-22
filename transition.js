/* Page transitions for work / about / play.
   Leaving: the primary-blue screen fades in and the destination's name rises into place (same motion as the
   site's scroll reveals); then the next page loads.
   Arriving: the name drifts up and fades, then the blue gently fades away to reveal the page.
   Load this in <head> so the arrival screen is there before anything paints. */
(function () {
  var KEY = 'tl-transition';
  var BLUE = '#ffffff';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var FONT = '"IBM Plex Mono",ui-monospace,Menlo,monospace';

  var css = [
    '.pt{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:' + BLUE + ';pointer-events:none;opacity:0;transition:opacity .4s ease}',
    '.pt.on{opacity:1}',
    '.pt-petals{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}',
    '.pt-word{position:relative;z-index:1}',
    '.pt-word{display:block;max-width:min(88vw,1100px);text-align:center;color:#111;font-family:' + FONT + ';font-weight:500;font-size:clamp(40px,8vw,120px);line-height:1;letter-spacing:0;opacity:0;transform:translateY(16px);transition:opacity .3s ease .06s,transform .38s cubic-bezier(.2,.65,.2,1) .06s}',
    '.pt.on .pt-word{opacity:1;transform:none}',
    '.pt-ch{opacity:0}.pt-ch.on{opacity:1;animation:ptStrike .12s cubic-bezier(.2,.7,.2,1)}.pt.arrive .pt-ch,.pt.out .pt-ch{opacity:1;animation:none}',
    '.pt-word{white-space:nowrap}.pt-word{position:relative}.pt-caret{position:absolute;top:.08em;left:0;width:.07em;height:.9em;background:currentColor;animation:ptBlink 1s steps(1) infinite}.pt-caret.typing{animation:none}.pt.arrive .pt-caret,.pt.out .pt-caret{display:none}',
    '@keyframes ptStrike{0%{opacity:.5;transform:translateY(.05em)}100%{opacity:1;transform:none}}@keyframes ptBlink{50%{opacity:0}}',
    '.pt-word svg{display:inline-block;vertical-align:top;width:.36em;height:.36em;margin:-.04em 0 0 .06em;color:#fff;animation:ptBob 1.4s ease-in-out infinite alternate}',
    '@keyframes ptBob{to{transform:translateY(-.06em) rotate(-8deg)}}',
    /* arriving: start fully covered, then lift the word and fade the blue */
    '.pt.arrive,.pt.arrive .pt-word{transition:none}',
    '.pt.out{opacity:0;transition:opacity .55s ease .18s}',
    '.pt.out .pt-word{opacity:0;transform:translateY(-12px);transition:opacity .3s ease,transform .45s cubic-bezier(.4,0,.2,1)}',
    /* paints the cover before the page body exists (no flash of the new page) */
    'html.pt-in::after{content:"";position:fixed;inset:0;z-index:2147483000;background:' + BLUE + ';pointer-events:none}',
    '@media (prefers-reduced-motion:reduce){.pt-word,.pt.out .pt-word{transform:none!important}.pt-word svg{animation:none}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || root).appendChild(style);


  /* the hero's cherry blossom petals, drifting across the transition screen too */
  var SPR = null;
  function sprites() {
    if (SPR) return SPR;
    SPR = [];
    var mk = function (blur, hue) {
      var c = document.createElement('canvas'); c.width = 120; c.height = 150;
      var g = c.getContext('2d');
      g.filter = blur ? 'blur(' + blur + 'px)' : 'none';
      g.translate(60, 75); g.scale(.78, .78); g.translate(-60, -75);
      var p = new Path2D('M60 140 C30 118 14 86 16 56 C18 30 34 14 50 18 C55 19 58 24 60 30 C62 24 65 19 70 18 C86 14 102 30 104 56 C106 86 90 118 60 140 Z');
      var lg = g.createLinearGradient(60, 140, 60, 14);
      lg.addColorStop(0, 'hsl(' + (hue - 6) + ' 72% 56%)');
      lg.addColorStop(.16, 'hsl(' + hue + ' 76% 76%)');
      lg.addColorStop(.55, 'hsl(' + (hue + 2) + ' 82% 87%)');
      lg.addColorStop(1, 'hsl(' + (hue + 4) + ' 90% 94%)');
      g.fillStyle = lg; g.fill(p);
      var rg = g.createRadialGradient(46, 60, 2, 50, 64, 46);
      rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fill(p);
      g.strokeStyle = 'hsla(' + (hue - 4) + ' 60% 62% / .22)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(60, 132); g.quadraticCurveTo(57, 86, 60, 36); g.stroke();
      g.strokeStyle = 'hsla(' + (hue - 6) + ' 55% 58% / .3)'; g.lineWidth = 1.2; g.stroke(p);
      return c;
    };
    [345, 350, 340].forEach(function (h) { SPR.push([mk(0, h), mk(1.4, h), mk(3.2, h)]); });
    return SPR;
  }
  var PKEY = 'tl-petals';
  function petals(host, saved) {
    if (reduce || !window.Path2D) return null;
    var cv = document.createElement('canvas');
    cv.className = 'pt-petals';
    host.insertBefore(cv, host.firstChild);
    var ctx = cv.getContext('2d'), S = sprites();
    var W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var make = function (top) {
      var z = Math.random(), size = (W < 600 ? 18 : 26) + z * z * (W < 600 ? 30 : 58);
      return { x: rnd(-.05, 1.05) * W, y: top ? rnd(-H * .15, -size) : rnd(-H * .05, H), s: size,
        si: (Math.random() * S.length) | 0, bi: z > .86 ? 2 : z < .3 ? 1 : 0,
        vy: 30 + z * 60 + rnd(0, 16), sway: rnd(14, 46) * (.6 + z * .6), sf: rnd(.35, .9), sp: rnd(0, 6.28),
        rot: rnd(0, 6.28), vr: rnd(-.9, .9), flip: rnd(0, 6.28), vf: rnd(.8, 2.2), tilt: rnd(.35, 1),
        a: z < .3 ? .7 + z : z > .86 ? .82 : .96 };
    };
    var n = Math.round(Math.min(26, Math.max(10, W / 58))), P = [];
    // coming from another page: pick up the same petals where they were, moved on by the time the load took
    if (saved && saved.P && saved.P.length) {
      var el = Math.min(1.2, Math.max(0, (Date.now() - saved.t) / 1000)), kx = W / (saved.W || W), ky = H / (saved.H || H);
      saved.P.forEach(function (p) {
        p.x *= kx; p.y = p.y * ky + p.vy * el; p.sp += p.sf * el; p.flip += p.vf * el; p.rot += p.vr * el;
        P.push(p.y - p.s > H ? make(true) : p);
      });
    }
    while (P.length < n) P.push(make(false));
    P.length = n;
    var last = 0;
    var seen = false;
    var frame = function (now) {
      if (cv.isConnected) seen = true; else if (seen) return;
      var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.sp += p.sf * dt; p.flip += p.vf * dt; p.rot += p.vr * dt; p.y += p.vy * dt;
        if (p.y - p.s > H) { P[i] = make(true); continue; }
        var x = p.x + Math.sin(p.sp) * p.sway, fx = Math.cos(p.flip);
        ctx.save();
        ctx.globalAlpha = p.a;
        ctx.translate(x, p.y); ctx.rotate(p.rot + Math.sin(p.sp) * .5);
        ctx.scale(.25 + .75 * Math.abs(fx), 1 - (1 - p.tilt) * .4 * Math.abs(Math.sin(p.flip)));
        ctx.drawImage(S[p.si][p.bi], -p.s * .4, -p.s * .5, p.s * .8, p.s);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    };
    // draw straight away so the very first painted frame already has petals (no pop-in)
    frame(performance.now());
    return { snap: function () { return { t: Date.now(), W: W, H: H, P: P }; } };
  }

  // the intro page (index.html) borrows the same falling petals for its own screen
  window.tlPetals = function (host) { return petals(host, null); };
  window.tlPetalsSave = function (pet) { try { if (pet) sessionStorage.setItem(PKEY, JSON.stringify(pet.snap())); } catch (e) {} };

  function cover(name, saved) {
    var el = document.createElement('div');
    el.className = 'pt';
    el.setAttribute('aria-hidden', 'true');
    el._pet = petals(el, saved);
    if (name === '__plain') { document.body.appendChild(el); return el; }   // coming from the landing intro: plain blue
    var word = document.createElement('div');
    word.className = 'pt-word';
    // long names ("how i made this site") shrink so the whole line fits; mono glyphs are ~0.6em wide
    word.style.fontSize = 'min(clamp(40px,8vw,120px),calc(min(86vw,1060px) / ' + (name.length * 0.62).toFixed(2) + '))';
    // the name is typed in, one key at a time, with a caret (see go())
    for (var ci = 0; ci < name.length; ci++) { var ch = document.createElement('span'); ch.className = 'pt-ch'; ch.textContent = name[ci] === ' ' ? '\u00a0' : name[ci]; word.appendChild(ch); }
    var caret = document.createElement('span'); caret.className = 'pt-caret'; word.appendChild(caret);
    el.appendChild(word);
    document.body.appendChild(el);
    return el;
  }

  // ---- arriving ----
  var incoming = null;
  try { incoming = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  if (incoming) {
    root.classList.add('pt-in');
    var el = null;
    var place = function () {
      if (el || !document.body) return;
      var saved = null;
      try { saved = JSON.parse(sessionStorage.getItem(PKEY) || 'null'); sessionStorage.removeItem(PKEY); } catch (e) {}
      el = cover(incoming, saved);
      el.classList.add('arrive', 'on');
      root.classList.remove('pt-in');
    };
    if (document.body) place();
    else {
      var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); place(); } });
      mo.observe(root, { childList: true });
    }
    var reveal = function () {
      place();
      // wait for the heading font so the word never swaps typefaces mid-transition
      var ready = (document.fonts && document.fonts.load) ? document.fonts.load('500 100px "IBM Plex Mono"').catch(function () {}) : Promise.resolve();
      var go = function () {
        void el.offsetWidth;
        setTimeout(function () {
          el.classList.remove('arrive');
          el.classList.add('out');
          setTimeout(function () { el.remove(); }, 800);
        }, reduce ? 60 : 180);
      };
      Promise.race([ready, new Promise(function (r) { setTimeout(r, 400); })]).then(go);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reveal); else reveal();
  }

  if (!reduce) { var warm = function () { try { sprites(); } catch (e) {} }; addEventListener('load', function () { if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 1500 }); else setTimeout(warm, 300); }); }

  // ---- leaving ----
  function go(href, name) {
    var el = cover(name);
    try { sessionStorage.setItem(KEY, name); } catch (e) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    var leave = function () {
      try { if (el._pet) sessionStorage.setItem(PKEY, JSON.stringify(el._pet.snap())); } catch (e) {}
      location.href = href;
    };
    var chs = el.querySelectorAll('.pt-ch'), caret = el.querySelector('.pt-caret');
    if (reduce || !chs.length) { for (var i = 0; i < chs.length; i++) chs[i].classList.add('on'); setTimeout(leave, reduce ? 260 : 560); return; }
    // type the page name like the intro: a steady key rhythm with tiny human wobble, then a short beat
    var step = Math.max(55, Math.min(95, 620 / chs.length)), k = 0;
    var put = function (c) { if (caret) caret.style.left = (c ? c.offsetLeft + c.offsetWidth + 2 : chs[0].offsetLeft) + 'px'; };
    put(null);
    if (caret) caret.classList.add('typing');
    var type = function () {
      if (k < chs.length) { chs[k].classList.add('on'); put(chs[k]); var sp = chs[k].textContent === '\u00a0'; k++; setTimeout(type, (sp ? step * 1.4 : step) + (Math.random() * 30 - 12)); }
      else { if (caret) caret.classList.remove('typing'); setTimeout(leave, 260); }
    };
    setTimeout(type, 200);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-page]');
    if (!a) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    var here = location.pathname.split('/').pop() || 'index.html';
    if (href.split('#')[0] === here) {           // same page: just scroll, no transition
      if (href.indexOf('#') < 0) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
      return;
    }
    e.preventDefault();
    go(href, a.getAttribute('data-page'));
  });

  // "back to the top": scroll with script instead of jumping to the #top anchor, which some phone browsers (iOS Safari) skip
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#top"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { if (window.scrollY > 4) window.scrollTo(0, 0); }, 900);  // safety net if a smooth scroll stalls
  });

  // coming back with the browser's back button: never leave a cover on screen
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) document.querySelectorAll('.pt').forEach(function (n) { n.remove(); });
  });
})();
