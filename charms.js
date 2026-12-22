/* Hero charms: realistic keyboard trinkets (jelly star keycaps, angel wings, a silver heart key,
   a keychain, a glass heart, pearls, keycaps) fall into the hero and pile up on and around
   the floating keyboard. Grab one and drag or throw it. Physics by matter-js (assets/matter.min.js). */
(() => {
  const hero = document.querySelector('.hero.moss');
  if (!hero || !window.Matter) return;
  const { Engine, Bodies, Body, Composite, Constraint, Vertices, Sleeping } = Matter;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // sprite size (css px) and the convex outline the physics uses, centred on the sprite
  const META = {"star":{"w":96,"h":87.7,"v":[[-47.2,-11.1],[-44.6,-14.3],[-5.2,-41.4],[0.5,-43.6],[5.1,-41.4],[44.3,-14.3],[47.2,-10.7],[47.2,-6.8],[31.7,38.6],[29.3,42.2],[26.6,43.2],[-26.8,43.2],[-31.7,39.0],[-47.2,-6.2]]},"starPink":{"w":86,"h":78.6,"v":[[-42.4,-9.6],[-40.0,-12.7],[-2.9,-38.2],[0.5,-39.0],[2.9,-38.1],[39.5,-12.9],[42.4,-9.1],[42.1,-5.7],[28.4,34.6],[26.3,37.8],[23.8,38.7],[-24.0,38.7],[-28.4,34.9],[-42.4,-6.0]]},"wings":{"w":210,"h":87.6,"v":[[-104.3,40.8],[-102.0,37.8],[-54.2,-18.6],[-40.1,-34.9],[-32.3,-41.6],[-27.8,-43.1],[27.8,-43.1],[31.9,-41.6],[39.3,-35.3],[54.2,-18.6],[101.7,37.8],[103.9,40.8],[102.8,42.6],[-103.1,42.6]]},"smallWing":{"w":68,"h":91.6,"v":[[-33.5,43.2],[-12.7,-37.8],[-10.8,-42.0],[-9.2,-43.7],[-5.2,-45.5],[-1.8,-45.5],[5.2,-43.2],[13.5,-38.6],[27.2,-17.7],[30.2,-12.2],[33.0,-3.5],[33.5,4.0],[32.8,5.6],[-32.1,45.3]]},"keychain":{"w":48,"h":163.7,"v":[[-23.4,-61.3],[-19.7,-71.4],[-13.0,-77.8],[-3.5,-81.2],[3.5,-81.2],[10.1,-79.2],[14.7,-76.3],[19.4,-71.4],[23.1,-61.0],[22.6,54.4],[18.5,62.2],[-0.3,80.7],[-18.8,62.2],[-22.8,54.7]]},"heart":{"w":104,"h":89.7,"v":[[-50.4,-27.4],[-39.9,-40.2],[-26.9,-44.5],[26.5,-44.5],[35.0,-42.6],[45.0,-35.9],[50.2,-27.4],[50.6,-13.3],[46.6,-4.6],[39.4,4.0],[-0.2,44.1],[-39.4,4.2],[-45.5,-2.8],[-51.6,-18.0]]},"pearl":{"w":44,"h":44.0,"v":[[-21.8,-1.7],[-16.7,-14.2],[-7.5,-20.6],[1.8,-21.8],[7.4,-20.6],[16.5,-14.3],[20.6,-7.2],[21.7,1.6],[17.9,12.4],[12.4,17.9],[1.8,21.7],[-8.8,20.0],[-15.8,15.1],[-20.6,7.4]]},"keyEsc":{"w":78,"h":81.9,"v":[[-38.7,-23.8],[-32.8,-36.8],[-21.5,-40.7],[21.4,-40.7],[32.7,-36.8],[38.5,-23.7],[38.5,23.6],[36.0,32.6],[31.5,37.5],[21.4,40.5],[-21.5,40.5],[-28.0,39.3],[-34.8,34.6],[-38.7,23.4]]},"keyHeart":{"w":78,"h":81.9,"v":[[-38.7,-23.8],[-32.8,-36.8],[-21.5,-40.7],[21.4,-40.7],[32.7,-36.8],[38.5,-23.7],[38.5,23.6],[36.0,32.6],[31.5,37.5],[21.4,40.5],[-21.5,40.5],[-28.0,39.3],[-34.8,34.6],[-38.7,23.4]]},"silverKey":{"w":84,"h":146.4,"v":[[-41.5,-59.3],[-16.2,-72.2],[-14.4,-72.7],[16.5,-70.4],[17.3,-69.9],[41.0,-53.6],[41.2,-52.6],[21.6,68.3],[20.4,69.0],[2.8,72.4],[-2.1,72.4],[-3.1,71.6],[-37.1,-42.5],[-41.5,-58.5]]}};
  // what drops in, in order; phones get the first few only
  const PHONE = ['star', 'silverKey', 'starPink', 'heart', 'smallWing', 'pearl'];
  const SET = ['star', 'wings', 'silverKey', 'starPink', 'heart', 'keychain', 'keyHeart', 'smallWing', 'pearl', 'star', 'keyEsc', 'smallWing~', 'pearl'];

  const css = document.createElement('style');
  css.textContent = `
.charms{position:absolute;left:50%;top:0;width:100vw;height:100%;translate:-50% 0;z-index:2;pointer-events:none;overflow:hidden}
.charm{position:absolute;left:0;top:0;pointer-events:auto;touch-action:none;will-change:transform;filter:drop-shadow(0 10px 9px rgba(122,62,88,.16)) drop-shadow(0 2px 2px rgba(122,62,88,.12));-webkit-user-select:none;user-select:none}
.charm img{display:block;width:100%;height:100%;-webkit-user-drag:none;user-select:none;pointer-events:none}
.charm.held{filter:drop-shadow(0 22px 16px rgba(122,62,88,.2)) drop-shadow(0 4px 4px rgba(122,62,88,.12))}
`;
  document.head.appendChild(css);

  const layer = document.createElement('div');
  layer.className = 'charms'; layer.setAttribute('aria-hidden', 'true');
  hero.appendChild(layer);

  const engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
  engine.gravity.y = 1;
  const world = engine.world;
  let W = 0, H = 0, k = 1, walls = [], kb = null;
  const items = [];

  function scaleFor(w) { return w <= 480 ? 0.46 : w <= 860 ? 0.78 : w >= 1700 ? 1.12 : 1; }
  function count(w) { return w <= 480 ? PHONE.length : w <= 860 ? 10 : SET.length; }
  function list(w) { return w <= 480 ? PHONE : SET; }

  function build() {
    const r = layer.getBoundingClientRect();
    W = r.width; H = r.height;
    walls.forEach(b => Composite.remove(world, b));
    const T = 200, o = { isStatic: true, friction: 0.6, restitution: 0.15 };
    // the floor sits level with the front edge of the keyboard
    // the keyboard may still be dropping in (or lifted on hover): take away its current shift to get where it rests
    const kbEl = document.getElementById('kb'), kr = kbEl && kbEl.getBoundingClientRect();
    const kdy = kbEl ? (parseFloat((getComputedStyle(kbEl).translate || '').split(' ')[1]) || 0) : 0;
    const F = kr ? Math.min(H, kr.bottom - kdy - r.top + 6) : H;
    walls = [
      Bodies.rectangle(W / 2, F + T / 2, W * 3, T, o),
      Bodies.rectangle(-T / 2, H / 2 - 600, T, H * 3 + 1200, o),     // side walls, tall so throws stay in
      Bodies.rectangle(W + T / 2, H / 2 - 600, T, H * 3 + 1200, o),
    ];
    // the keyboard is a solid trapezoid: charms land on it and slide off its sloped sides
    const el = document.getElementById('kb');
    if (el) {
      const b = el.getBoundingClientRect(), x0 = b.left - r.left, y0 = b.top - kdy - r.top, w = b.width, h = b.height;
      // on phones the pile rests on the keys themselves, clear of the headline
      const ph = innerWidth <= 480, inset = w * (ph ? 0.08 : 0.15), top = y0 + h * (ph ? 0.42 : 0.03), bot = y0 + h * 0.9;
      const v = [{ x: x0 + inset, y: top }, { x: x0 + w - inset, y: top }, { x: x0 + w, y: bot }, { x: x0, y: bot }];
      const c = Vertices.centre(v);
      walls.push(Bodies.fromVertices(c.x, c.y, [v], o));
    }
    Composite.add(world, walls);
  }

  function make(name, i) {
    const flip = name.endsWith('~'), key = flip ? name.slice(0, -1) : name, m = META[key];
    const w = m.w * k, h = m.h * k;
    let verts = m.v.map(([x, y]) => ({ x: (flip ? -x : x) * k, y: y * k }));
    const c = Vertices.centre(verts);
    const x = W * (0.12 + 0.76 * ((i * 0.618 + 0.21) % 1)), y = -h - 40 - i * 150;
    const body = Bodies.fromVertices(x, y, [verts], {
      friction: 0.5, frictionStatic: 0.8, restitution: 0.22, frictionAir: 0.012, density: 0.0016,
      angle: (Math.random() - 0.5) * 1.2, sleepThreshold: 40,
    });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
    const el = document.createElement('div');
    el.className = 'charm';
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.innerHTML = `<img src="assets/charms/${key}.webp" alt="" draggable="false" width="${Math.round(w)}" height="${Math.round(h)}"${flip ? ' style="transform:scaleX(-1)"' : ''}>`;
    layer.appendChild(el);
    const it = { body, el, w, h, cx: -c.x, cy: -c.y, key: name };
    el.addEventListener('pointerdown', e => grab(e, it));
    items.push(it);
    Composite.add(world, body);
  }

  function place(it) {
    const b = it.body, a = b.angle, ca = Math.cos(a), sa = Math.sin(a);
    const x = b.position.x + it.cx * ca - it.cy * sa - it.w / 2, y = b.position.y + it.cx * sa + it.cy * ca - it.h / 2;
    it.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(4)}rad)`;
  }

  // ---- grab, drag and throw ----
  let hold = null;
  function pt(e) { const r = layer.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function grab(e, it) {
    if (e.button > 0) return;
    e.preventDefault();
    const p = pt(e), b = it.body;
    Sleeping.set(b, false);
    const c = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.18, damping: 0.08, length: 0 });
    Composite.add(world, c);
    hold = { it, c, id: e.pointerId };
    it.el.classList.add('held');
    try { it.el.setPointerCapture(e.pointerId); } catch (_) {}
    wake();
  }
  function move(e) { if (hold && e.pointerId === hold.id) hold.c.pointA = pt(e); }
  function drop(e) {
    if (!hold || e.pointerId !== hold.id) return;
    Composite.remove(world, hold.c); hold.it.el.classList.remove('held'); hold = null;
  }
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  // ---- loop: fixed 60 Hz steps, paused off screen ----
  let raf = 0, last = 0, acc = 0, on = false, started = false;
  const STEP = 1000 / 60;
  function frame(now) {
    raf = 0;
    if (!on) return;
    acc += Math.min(64, now - (last || now)); last = now;
    while (acc >= STEP) { Engine.update(engine, STEP); acc -= STEP; }
    let awake = !!hold;
    for (const it of items) {
      const b = it.body;
      // anything lost off the page drops back in from the top
      if (b.position.y > H + 400 || b.position.x < -300 || b.position.x > W + 300) {
        Body.setPosition(b, { x: W * (0.2 + Math.random() * 0.6), y: -it.h - 20 }); Body.setVelocity(b, { x: 0, y: 0 });
      }
      if (b.position.y < -900) Body.setVelocity(b, { x: b.velocity.x, y: Math.max(b.velocity.y, 0) });
      if (!b.isSleeping) awake = true;
      place(it);
    }
    if (awake) raf = requestAnimationFrame(frame);
  }
  function wake() { if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } }

  function start() {
    if (started) return; started = true;
    k = scaleFor(innerWidth);
    build();
    const n = count(innerWidth);
    for (let i = 0; i < n; i++) make(list(innerWidth)[i], i);
    if (reduce) {
      // no falling: settle the pile before showing it
      for (const it of items) Body.setPosition(it.body, { x: it.body.position.x, y: H * 0.3 - (items.indexOf(it) % 3) * 90 });
      for (let s = 0; s < 600; s++) Engine.update(engine, STEP);
    }
    items.forEach(place);
    wake();
  }

  new IntersectionObserver(([en]) => {
    on = en.isIntersecting;
    if (on) { if (!started) setTimeout(start, reduce ? 0 : 1500); else { items.forEach(it => Sleeping.set(it.body, false)); wake(); } }
  }, { rootMargin: '80px' }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (document.hidden) on = false; else if (started) { on = true; wake(); } });

  let rt = 0, lastW = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (!started) return;
      const nk = scaleFor(innerWidth);
      build();
      if (nk !== k || Math.abs(innerWidth - lastW) > 200) {
        // rebuild the set at the new size so charms stay in proportion
        items.forEach(it => { Composite.remove(world, it.body); it.el.remove(); }); items.length = 0;
        k = nk; const n = count(innerWidth); for (let i = 0; i < n; i++) make(list(innerWidth)[i], i);
      } else items.forEach(it => { Sleeping.set(it.body, false); Body.setPosition(it.body, { x: Math.min(W - 40, Math.max(40, it.body.position.x)), y: Math.min(it.body.position.y, H - 40) }); });
      lastW = innerWidth; wake();
    }, 180);
  });
})();
