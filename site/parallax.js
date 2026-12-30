// Only decorative layers move. Stop requesting frames when the scene settles.
(() => {
  const hero = document.querySelector('.hero');
  const terrain = hero.querySelector('.contours');
  const stripe = hero.querySelector('.ribbon');
  const dots = hero.querySelector('.sights');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pointerX = 0;
  let pointerY = 0;
  let x = 0;
  let y = 0;
  let frame = 0;

  function draw() {
    frame = 0;
    const scroll = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight);
    x += (pointerX - x) * .09;
    y += (pointerY - y) * .09;
    terrain.style.translate = `${x * -38}px ${scroll * .32 - y * 28}px`;
    stripe.style.translate = `${x * 16 - scroll * .12}px ${y * 16}px`;
    dots.style.translate = `${x * 33}px ${y * 25 - scroll * .04}px`;
    if (Math.abs(x - pointerX) + Math.abs(y - pointerY) > .001) requestDraw();
  }

  function requestDraw() {
    if (!frame && !motion.matches) frame = requestAnimationFrame(draw);
  }

  function centre() {
    pointerX = 0;
    pointerY = 0;
    requestDraw();
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    pointerX = (event.clientX / innerWidth - .5) * 2;
    pointerY = (event.clientY / innerHeight - .5) * 2;
    requestDraw();
  });
  hero.addEventListener('pointerleave', centre);
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  motion.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    x = y = 0;
    for (const layer of [terrain, stripe, dots]) layer.style.removeProperty('translate');
    centre();
  });
  requestDraw();
})();
