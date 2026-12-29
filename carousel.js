// サンプル一覧：自動でゆっくり流れ、マウスや指でつかんで動かせる
(() => {
  const SPEED = 40; // 1秒に流れる距離（px）
  const loop = document.getElementById('loop');
  const list = loop.querySelector('ul');
  const items = [...list.children];

  // 途切れず回すため、同じ並びを前後ぶん足す（読み上げとTab移動の対象にはしない）
  for (let n = 0; n < 2; n++) {
    for (const li of items) {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      list.append(copy);
    }
  }
  loop.classList.add('on');

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0;          // 左へ送った距離
  let glide = 0;      // 手を離したあとの勢い（px/秒）
  let hover = false, focused = false, down = false, dragged = false, visible = true;
  let startX = 0, lastX = 0, lastT = 0, before = 0;

  const setWidth = () => items[0].offsetWidth + parseFloat(getComputedStyle(items[0]).marginRight);
  const draw = () => {
    const one = setWidth() * items.length;
    x = ((x % one) + one) % one;
    list.style.transform = `translate3d(${-x}px,0,0)`;
  };

  const tick = (t) => {
    const dt = Math.min((t - before) / 1000, 0.05);
    before = t;
    if (visible && !down) {
      if (Math.abs(glide) > 5) {
        x += glide * dt;
        glide *= Math.exp(-4 * dt);
        draw();
      } else if (!hover && !focused && !calm.matches) {
        x += SPEED * dt;
        draw();
      }
    }
    requestAnimationFrame(tick);
  };

  loop.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  loop.addEventListener('pointerleave', () => { hover = false; });

  loop.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = true; dragged = false; glide = 0;
    startX = lastX = e.clientX; lastT = e.timeStamp;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    if (!dragged) {
      if (Math.abs(e.clientX - startX) < 6) return;
      dragged = true;
      loop.setPointerCapture(e.pointerId);
      loop.classList.add('drag');
    }
    const move = lastX - e.clientX;
    const dt = Math.max(e.timeStamp - lastT, 1) / 1000;
    glide = Math.max(-2500, Math.min(2500, move / dt));
    x += move;
    lastX = e.clientX; lastT = e.timeStamp;
    draw();
  });
  const release = (e) => {
    if (!down) return;
    down = false;
    loop.classList.remove('drag');
    if (!dragged || calm.matches || e.timeStamp - lastT > 100) glide = 0;
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  // 動かしたあとに指を離しただけでは、リンクを開かない
  loop.addEventListener('click', (e) => {
    if (dragged && e.detail > 0) { e.preventDefault(); e.stopPropagation(); }
    dragged = false;
  }, true);
  loop.addEventListener('dragstart', (e) => e.preventDefault());

  // トラックパッドの横スクロール
  loop.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    glide = 0; x += e.deltaX; draw();
  }, { passive: false });

  // Tabキーで選んだものは止めて見せる
  loop.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    focused = true; glide = 0;
    loop.scrollLeft = 0;
    const i = items.indexOf(e.target.closest('li'));
    if (i >= 0) { x = i * setWidth() - Math.max((loop.clientWidth - items[0].offsetWidth) / 2, 0); draw(); }
  });
  loop.addEventListener('focusout', () => { focused = false; });
  loop.addEventListener('scroll', () => { loop.scrollLeft = 0; });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(loop);
  addEventListener('resize', draw);
  draw();
  requestAnimationFrame((t) => { before = t; tick(t); });
})();
