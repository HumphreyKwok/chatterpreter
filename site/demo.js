// Text messages per second from three sections of the Dec 29 JP replay.
// https://www.youtube.com/watch?v=RT20LKOlOpo&t=3017s
// Only the counts are used. All viewers and messages are local examples.
const chatFrame = (() => {
  const peak = 5;
  const rates = [
    4, 2, 5, 3, 6, 3, 4,             // 15:09
    14, 10, 20, 27, 20, 14, 9, 9,    // 50:17
    2, 5, 1, 5, 5, 4, 4, 2, 3,       // 50:48
  ].map(rate => Math.min(rate, peak));
  const totals = [0];
  for (const rate of rates) totals.push(totals.at(-1) + rate);

  // Count completed rows from elapsed playback time, independent of refresh rate.
  return (ms, speed) => {
    const seconds = Math.floor(ms / 1000);
    const slot = seconds % rates.length;
    const rate = speed === 'auto' ? rates[slot] : speed === 'peak' ? peak : 1;
    const before = speed === 'auto'
      ? Math.floor(seconds / rates.length) * totals.at(-1) + totals[slot]
      : seconds * rate;
    const position = (ms % 1000) * rate / 1000;
    const rows = before + Math.floor(position);
    // Hold each line still between short slides.
    const untilNext = (1 - position % 1) * 1000 / rate;
    const offset = Math.max(0, 1 - untilNext / Math.min(125, 1000 / rate));
    return { rows, rate, offset, untilNext };
  };
})();

// Measure both the moving message centre and the divider in row heights.
function messageLanguage(index, offset, split, count, target) {
  if (split === 0) return 'ja';
  if (split === count) return target;
  return index + .5 - offset < split ? target : 'ja';
}

(() => {
  if (typeof chatSamples === 'undefined') return;

  const room = document.querySelector('#demo');
  const channels = room.querySelector('.channels');
  const target = room.querySelector('#target');
  const viewport = room.querySelector('.viewport');
  const divider = room.querySelector('.divider');
  const playback = room.querySelector('#playback');
  const speed = room.querySelector('#speed');
  const meter = room.querySelector('.rate b');
  const feed = room.querySelector('.feed');
  const count = feed.children.length;
  let customTarget = false;
  let copy = translations[document.documentElement.lang];
  target.value = document.documentElement.lang;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewers = [
    ['Sora', '#6658be'], ['natsu', '#a34e67'], ['Clover', '#287e6c'],
    ['riku', '#526780'], ['Maple', '#b45a26'], ['Kai', '#216eae'],
    ['mori', '#507c44'], ['Aoi', '#984d7d'], ['Aster', '#7c58a9'],
    ['Haru', '#997133'], ['Ren', '#357784'],
    ['umi', '#476ba5'], ['Kohaku', '#96652c'], ['Noa', '#a35054'],
    ['Yuki', '#6856a2'], ['aki', '#438779'], ['Mio', '#9c526f'],
    ['Kei', '#836636'], ['Fuyu', '#44747a'], ['Rin', '#875ba7'],
  ];
  let topic = channels.querySelector(':checked').value;
  let queue = firstMessages();
  let paused = motion.matches;
  let inView = false;
  let split = count / 2;
  let scrollOffset = 0;
  let elapsed = 0;
  let lastTime;
  let frame;
  let completed = 0;

  function firstMessages() {
    return chatSamples[topic].slice(0, count).map((sample, i) => ({ sample, viewer: viewers[i] }));
  }

  function updateLines() {
    const language = target.value;
    queue.forEach(({ sample }, i) => {
      const line = feed.children[i].lastElementChild;
      const lang = messageLanguage(i, scrollOffset, split, count, language);
      if (line.lang === lang) return;
      line.lang = lang;
      line.textContent = sample[lang];
      if (lang === 'ja') line.removeAttribute('title');
      else line.title = sample.ja;
    });
  }

  function message({ viewer: [name, color] }) {
    const item = document.createElement('li');
    const author = document.createElement('b');
    const line = document.createElement('span');

    item.dataset.initial = name[0].toUpperCase();
    item.style.setProperty('--avatar', color);
    author.textContent = name;
    item.append(author, line);
    return item;
  }

  function render() {
    scrollOffset = 0;
    feed.style.transform = '';
    feed.replaceChildren(...queue.map(message));
    updateLines();
  }

  function appendMessage() {
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const sample = pick(chatSamples[topic].filter(line => !queue.some(row => row.sample === line)));
    const viewer = pick(viewers.filter(person => !queue.some(row => row.viewer === person)));
    const next = { sample, viewer };
    queue = [...queue, next];
    feed.append(message(next));
  }

  function advance(time) {
    const delta = time - (lastTime ?? time);
    lastTime = time;
    elapsed += delta;
    const { rows, rate, offset } = chatFrame(elapsed, speed.value);
    if (meter.textContent !== String(rate)) meter.textContent = rate;

    // At most one incoming row. Never queue animations or replay a backlog.
    const due = Math.min(rows - completed, count + 1);
    for (let i = 0; i < due; i++) {
      if (queue.length === count) appendMessage();
      feed.firstElementChild.remove();
      queue = queue.slice(1);
    }
    completed = rows;
    scrollOffset = motion.matches ? 0 : offset;
    if (scrollOffset) {
      if (queue.length === count) appendMessage();
      feed.style.transform = 'translateY(calc(-' + scrollOffset + ' * var(--row)))';
    } else {
      feed.style.transform = '';
    }
    updateLines();
    frame = requestAnimationFrame(advance);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    const { offset, untilNext } = chatFrame(elapsed, speed.value);
    if (paused && queue.length > count) {
      // Snap to full rows so pause never clips a translation.
      if (offset >= .5) {
        completed++;
        elapsed = Math.ceil(elapsed + untilNext);
        queue = queue.slice(1);
      } else {
        queue = queue.slice(0, count);
      }
      render();
    }
    meter.textContent = chatFrame(elapsed, speed.value).rate;
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(advance);
  }

  function labelPlayback() {
    playback.title = paused ? copy.resume : copy.pause;
    playback.setAttribute('aria-label', playback.title);
  }

  function setPaused(value) {
    paused = value;
    room.classList.toggle('paused', paused);
    labelPlayback();
    schedule();
  }

  function moveDivider(position) {
    split = Math.max(0, Math.min(count, position));
    const percent = split / count * 100;
    viewport.style.setProperty('--split', percent + '%');
    divider.setAttribute('aria-valuenow', String(percent));
    divider.setAttribute('aria-valuetext', split === 0 ? copy.onlyOriginal
      : split === count ? copy.onlyTranslated : copy.split.replace('{percent}', Math.round(percent)));
    updateLines();
  }

  function pointerRow(event) {
    const bounds = viewport.getBoundingClientRect();
    return (event.clientY - bounds.top) / bounds.height * count;
  }

  // Capture the pointer so a drag can reach either edge, even outside the room.
  let grabOffset = 0;
  divider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    grabOffset = pointerRow(event) - split;
    divider.setPointerCapture(event.pointerId);
  });
  divider.addEventListener('pointermove', event => {
    if (divider.hasPointerCapture(event.pointerId)) moveDivider(pointerRow(event) - grabOffset);
  });
  divider.addEventListener('lostpointercapture', () => moveDivider(Math.round(split)));
  viewport.querySelector('.track').addEventListener('click', event => {
    moveDivider(Math.round(pointerRow(event)));
  });
  divider.addEventListener('keydown', event => {
    const positions = { ArrowUp: split - 1, ArrowDown: split + 1, Home: 0, End: count };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    moveDivider(Math.round(positions[event.key]));
  });

  playback.addEventListener('click', () => setPaused(!paused));
  room.addEventListener('change', event => {
    if (event.target === target) {
      customTarget = true;
      updateLines();
      return;
    }
    if (channels.contains(event.target)) {
      topic = event.target.value;
      queue = firstMessages();
    }
    if (event.target === speed || channels.contains(event.target)) {
      elapsed = completed = 0;
      queue = queue.slice(0, count);
    }
    render();
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {
    if (motion.matches) setPaused(true);
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .5;
    schedule();
  }, { threshold: .5 }).observe(viewport);

  render();
  moveDivider(split);
  setPaused(paused);
  for (const control of room.querySelectorAll('[hidden]')) control.hidden = false;

  // Keep native #demo focus and history. Scroll only enough to reveal the controls.
  function alignDemoLink() {
    const { height, bottom } = room.getBoundingClientRect();
    const fitsAtTop = bottom + window.scrollY <= window.innerHeight;
    room.style.scrollMarginTop = fitsAtTop ? '100vh' : Math.max(0, window.innerHeight - height - 16) + 'px';
  }
  alignDemoLink();
  new ResizeObserver(alignDemoLink).observe(document.querySelector('.opening'));
  window.addEventListener('resize', alignDemoLink);

  // Compare the same expression across regions without interrupting playback.
  const panel = document.querySelector('.examples');
  const stepper = panel.querySelector('.stepper');
  const comparisons = [
    ['endfield', 3], ['endfield', 1], ['endfield', 4],
    ['endfield', 18], ['general', 1], ['general', 2],
  ];
  let current = 0;

  function compare(step) {
    current = (current + step + comparisons.length) % comparisons.length;
    const [category, index] = comparisons[current];
    const example = chatSamples[category][index];
    panel.querySelector('h3').textContent = channels.querySelector('[data-i18n="' + category + '"]').textContent;
    for (const field of panel.querySelectorAll('[lang]')) field.textContent = example[field.lang];
  }

  stepper.firstElementChild.addEventListener('click', () => compare(-1));
  stepper.lastElementChild.addEventListener('click', () => compare(1));
  compare(0);
  stepper.hidden = false;

  document.addEventListener('pagelanguagechange', () => {
    const lang = document.documentElement.lang;
    copy = translations[lang];
    if (!customTarget) target.value = lang;
    labelPlayback();
    moveDivider(split);
    compare(0);
  });
})();
