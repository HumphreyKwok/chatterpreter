// Decides what to translate next. Chrome's translator handles one text at a time, so order matters:
// messages already on screen go first (newest first), then upcoming ones in the order they will appear.
(() => {
  const CACHE_LIMIT = 5000;
  const PREFETCH_LIMIT = 300;
  const SAMPLE_SIZE = 30;
  const MAX_CONSECUTIVE_FAILURES = 5;

  const median = (values) => {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };

  const withSample = (samples, value) => [...samples, value].slice(-SAMPLE_SIZE);

  const isMoreUrgent = (a, b) => {
    const aShown = a.viewers.length > 0;
    const bShown = b.viewers.length > 0;
    if (aShown !== bShown) return aShown;
    return aShown ? a.order > b.order : a.order < b.order;
  };

  const createQueue = ({ onChange, onBroken }) => {
    const cache = new Map(); // key -> translation
    const waiting = new Map(); // key -> { key, order, viewers }
    let translate = null;
    let activePump = null;
    let lastOrder = 0;
    let failures = 0;
    let engineMs = [];
    let lateMs = [];

    const nextOrder = () => {
      lastOrder += 1;
      return lastOrder;
    };

    const store = (key, translation) => {
      if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
      cache.set(key, translation);
    };

    // Messages that have left the chat list are dropped instead of translated.
    const isAbandoned = (job) =>
      job.viewers.length > 0 && job.viewers.every((viewer) => !viewer.isAlive());

    const nextJob = () => {
      let best = null;
      for (const job of [...waiting.values()]) {
        if (isAbandoned(job)) waiting.delete(job.key);
        else if (!best || isMoreUrgent(job, best)) best = job;
      }
      return best;
    };

    const deliver = (viewer, translation) => {
      if (viewer.isTimed) lateMs = withSample(lateMs, performance.now() - viewer.since);
      viewer.show(translation);
    };

    const run = async (job) => {
      const { key } = job;
      const startedAt = performance.now();
      try {
        const translation = await translate(key);
        // A stop or seek can discard this job and enqueue the same key again.
        if (waiting.get(key) !== job) return;
        failures = 0;
        engineMs = withSample(engineMs, performance.now() - startedAt);
        store(key, translation);
        job.viewers.forEach((viewer) => {
          if (viewer.isAlive()) deliver(viewer, translation);
        });
      } catch (error) {
        if (waiting.get(key) !== job) return;
        failures += 1;
        console.warn('[chat-translator] could not translate:', error);
        if (failures >= MAX_CONSECUTIVE_FAILURES) {
          translate = null;
          onBroken(error);
        }
      } finally {
        if (waiting.get(key) === job) {
          waiting.delete(key);
          onChange();
        }
      }
    };

    const pump = async () => {
      if (activePump) return;
      const token = Symbol();
      activePump = token;
      try {
        while (activePump === token && translate) {
          const job = nextJob();
          if (!job) break;
          await run(job);
        }
      } finally {
        if (activePump === token) activePump = null;
      }
    };

    const start = (translateText) => {
      translate = translateText;
      failures = 0;
      pump();
    };

    const stop = () => {
      // A new language must not wait for the previous translator's last promise to settle.
      activePump = null;
      translate = null;
      waiting.clear();
      cache.clear(); // A restart may select a different language or glossary.
      engineMs = [];
      lateMs = [];
    };

    const prefetch = (keys) => {
      if (!translate) return;
      for (const key of keys) {
        if (waiting.size >= PREFETCH_LIMIT) break;
        if (!cache.has(key) && !waiting.has(key)) {
          waiting.set(key, { key, order: nextOrder(), viewers: [] });
        }
      }
      pump();
    };

    const forgetPrefetched = () => {
      [...waiting.values()]
        .filter((job) => job.viewers.length === 0)
        .forEach((job) => waiting.delete(job.key));
    };

    // isTimed is false for messages that were on screen before translation was switched on.
    const request = (key, { isAlive, show, isTimed }) => {
      if (!translate) return;
      const viewer = { isAlive, show, isTimed, since: performance.now() };
      if (cache.has(key)) {
        if (isTimed) lateMs = withSample(lateMs, 0);
        show(cache.get(key));
        onChange();
        return;
      }
      const job = waiting.get(key) ?? { key, viewers: [] };
      job.order = nextOrder();
      job.viewers.push(viewer);
      waiting.set(key, job);
      pump();
    };

    const stats = () => ({
      engineMs: median(engineMs),
      lateMs: median(lateMs),
      late: [...waiting.values()].filter((job) => job.viewers.length > 0).length,
    });

    return { start, stop, prefetch, forgetPrefetched, request, stats };
  };

  globalThis.__chatTranslator = { ...globalThis.__chatTranslator, createQueue };
})();
