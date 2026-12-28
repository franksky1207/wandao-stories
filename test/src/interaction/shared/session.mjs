/**
 * Shared isolated lifecycle host (quiz, challenge, narrative). Core contracts live in each named prototype,
 * not in the outer interface. No storage, progression or player result writes.
 *
 * prototype: { kind, initial(context), reduce(state,action), timed?, canPause? }
 * reduce returns the same object when an action is not accepted.
 */
let nextSessionId = 0;
const clone = value => structuredClone(value);
const defaultNow = () => globalThis.performance?.now() ?? Date.now();

export function createClock(now = defaultNow) {
  let start = now();
  let elapsed = 0;
  let running = false;
  return {
    reset() { start = now(); elapsed = 0; running = false; },
    resume() { if (!running) { start = now(); running = true; } },
    pause() { if (running) { elapsed += Math.max(0, now() - start); running = false; } },
    elapsed() { return elapsed + (running ? Math.max(0, now() - start) : 0); },
  };
}

export function createSession({
  prototype, context = {}, onChange = () => {}, now = defaultNow,
  setIntervalFn = globalThis.setInterval.bind(globalThis),
  clearIntervalFn = globalThis.clearInterval.bind(globalThis),
} = {}) {
  if (!prototype || typeof prototype.initial !== 'function' || typeof prototype.reduce !== 'function') {
    throw new TypeError('An explicit prototype contract is required.');
  }
  if (!['quiz','challenge','narrative'].includes(prototype.kind)) throw new TypeError('關卡類型未列入正式三類契約');
  const metadata = Object.freeze(clone({
    gameplayId: 'prototype-' + prototype.kind,
    versionId: 'batch0-interface',
    academyId: '01', fixtureId: 'test-only',
    ...context,
  }));
  const clock = createClock(now);
  let state = { kind: prototype.kind, status: 'idle', paused: false,
    context: metadata, sessionId: null };
  let ticker = null;
  let deadline = null;
  let mounted = true;
  let abort = new AbortController();
  const cleanups = new Set();
  const listeners = new Set();
  const pauseReasons = new Set();
  let focusDocument = null;

  const getState = () => clone({ ...state, elapsedMs: clock.elapsed() });
  const emit = () => onChange(getState());
  function stopTicker() {
    if (ticker !== null) clearIntervalFn(ticker);
    ticker = null;
    deadline = null;
  }
  function cleanRound() {
    stopTicker();
    clock.pause();
    abort.abort();
    for (const cleanup of cleanups) {
      try { cleanup(); } catch (error) { console.error('Interaction cleanup failed:', error); }
    }
    cleanups.clear();
    abort = new AbortController();
  }
  function isTimed() {
    return prototype.timed === true && state.status === 'active' && state.review === null && !state.paused;
  }
  function beginTicker() {
    stopTicker();
    if (!isTimed()) return;
    const token = state.sessionId;
    const index = state.index;
    deadline = now() + state.remainingMs;
    ticker = setIntervalFn(() => {
      if (!mounted || token !== state.sessionId || index !== state.index) return;
      syncTime();
    }, 100);
  }
  function syncTime(notify = true) {
    if (deadline === null || !isTimed()) return false;
    const remainingMs = Math.max(0, Math.min(state.remainingMs, deadline - now()));
    if (remainingMs <= 0) {
      state = prototype.reduce({ ...state, remainingMs: 0 }, { type: 'timeout' });
      stopTicker();
      if (notify) emit();
      return true;
    }
    if (remainingMs !== state.remainingMs) {
      state = { ...state, remainingMs };
      if (notify) emit();
    }
    return false;
  }
  function start() {
    if (!mounted) return false;
    cleanRound();
    // Preserve background/focus reasons when resetting a mounted challenge;
    // reset clears only a user-requested pause, not actual loss of visibility.
    pauseReasons.delete('user');
    if (prototype.canPause && focusDocument?.hidden) pauseReasons.add('visibility');
    clock.reset();
    if (pauseReasons.size === 0) clock.resume();
    state = {
      ...prototype.initial(metadata),
      kind: prototype.kind, status: 'active', paused: pauseReasons.size !== 0, context: metadata,
      sessionId: ++nextSessionId,
    };
    beginTicker();
    emit();
    return true;
  }
  function dispatch(action) {
    if (!mounted || state.status !== 'active' || state.paused || !action || typeof action.type !== 'string') return false;
    // Async and queued actions may carry the session and question/paragraph index.
    if (action.sessionId != null && action.sessionId !== state.sessionId) return false;
    if (action.expectedIndex != null && action.expectedIndex !== state.index) return false;
    // A slow callback/new click cannot take precedence over an expired question.
    if (syncTime() && action.type === 'answer') return false;
    // Timeout is an internal clock action, never an external shortcut.
    if (action.type === 'timeout') return false;
    const previous = state;
    const updated = prototype.reduce(previous, action);
    if (updated === previous) return false;
    if ((state.kind==='quiz'||state.kind==='challenge')&&updated.status==='complete'&&typeof updated.result?.success!=='boolean')throw new TypeError('結算須由玩法規則提供明確成功或未成功結果');
    state = updated;
    if (state.status === 'complete') {
      // Do not destroy the mount listeners; release resources bound to this round.
      cleanRound();
    } else if (!isTimed()) stopTicker();
    else if (previous.index !== state.index || previous.review !== state.review || ticker === null) beginTicker();
    emit();
    return true;
  }
  function pause(reason = 'user') {
    if (!mounted || state.status !== 'active' || !prototype.canPause) return false;
    pauseReasons.add(reason);
    if (state.paused) return true;
    clock.pause();
    state = { ...state, paused: true };
    stopTicker();
    emit();
    return true;
  }
  function resume(reason = 'user') {
    if (!mounted || state.status !== 'active' || !prototype.canPause) return false;
    pauseReasons.delete(reason);
    if (!state.paused || pauseReasons.size) return false;
    state = { ...state, paused: false };
    clock.resume();
    beginTicker();
    emit();
    return true;
  }
  function listen(target, type, handler, options) {
    if (!mounted || !target?.addEventListener) return () => {};
    target.addEventListener(type, handler, options);
    const unsubscribe = () => {
      target.removeEventListener(type, handler, options);
      listeners.delete(unsubscribe);
    };
    listeners.add(unsubscribe);
    return unsubscribe;
  }
  function bindFocus(doc = globalThis.document, win = globalThis.window) {
    if (!prototype.canPause || !doc || !win) return () => {};
    focusDocument = doc;
    const visibility = () => doc.hidden ? pause('visibility') : resume('visibility');
    const blur = () => pause('focus');
    const focus = () => { if (!doc.hidden) { resume('visibility'); resume('focus'); } };
    const removers = [
      listen(doc, 'visibilitychange', visibility),
      listen(win, 'blur', blur), listen(win, 'focus', focus),
    ];
    visibility();
    return () => {
      for (const remove of removers) remove();
      if (focusDocument === doc) focusDocument = null;
      resume('visibility'); resume('focus');
    };
  }
  function trackCleanup(cleanup) {
    if (typeof cleanup !== 'function') throw new TypeError('Cleanup must be callable.');
    if (!mounted || state.status !== 'active') { cleanup(); return () => {}; }
    cleanups.add(cleanup);
    return () => { if (cleanups.delete(cleanup)) cleanup(); };
  }
  function leave() {
    if (!mounted) return false;
    mounted = false;
    cleanRound();
    // The new controller created by cleanRound is unused after unmount.
    abort.abort();
    for (const unsubscribe of [...listeners]) unsubscribe();
    pauseReasons.clear();
    state = { kind: prototype.kind, status: 'idle', paused: false,
      context: metadata, sessionId: null };
    clock.reset();
    emit();
    return true;
  }
  return { start, reset: start, dispatch, pause, resume, leave,
    getState, bindFocus, listen, trackCleanup, getSignal: () => abort.signal };
}
