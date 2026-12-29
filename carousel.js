(() => {
  const track = document.getElementById('track');
  const items = [...track.children];
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const count = document.getElementById('count');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let now = 0;

  const show = (i) => {
    now = i;
    count.textContent = `${i + 1} / ${items.length}`;
    prev.disabled = i === 0;
    next.disabled = i === items.length - 1;
  };
  const center = (el) => el.offsetLeft - track.offsetLeft + el.offsetWidth / 2;
  const go = (i) => track.scrollTo({
    left: center(items[i]) - track.clientWidth / 2,
    behavior: calm.matches ? 'auto' : 'smooth',
  });

  prev.addEventListener('click', () => go(Math.max(now - 1, 0)));
  next.addEventListener('click', () => go(Math.min(now + 1, items.length - 1)));

  // 指やトラックパッドで動かしたときも、中央に来たものに番号を合わせる
  track.addEventListener('scroll', () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    const gap = items.map((el) => Math.abs(center(el) - mid));
    const i = gap.indexOf(Math.min(...gap));
    if (i !== now) show(i);
  }, { passive: true });

  show(0);
})();
