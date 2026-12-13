// Requires jsdom as a development dependency. Run with node tests/classroom.cjs.
const { JSDOM } = require('jsdom');
const assert = require('node:assert/strict');
const html = require('fs').readFileSync(
  require('path').join(__dirname, '../index.html'),
  'utf8',
);
function boot(test, saved) {
  const dom = new JSDOM(html, {
    url: 'https://test.local',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.clock = 10000;
  w.Date.now = () => w.clock;
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Object.assign(w, {
    assert,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => {},
    confirm: () => true,
  });
  w.localStorage.setItem('qm_stars', '7');
  w.localStorage.setItem('qm_settings', '{"mname":"Jo","thresh":"-40"}');
  if (saved) w.localStorage.setItem('qm_classes_v1', saved);
  let result;
  try {
    result = w.eval(
      w.document.querySelector('script').textContent +
        '\n(' +
        test.toString() +
        ')()',
    );
  } catch (error) {
    w.close();
    throw error;
  }
  if (result?.then) return result.finally(() => w.close());
  w.close();
  return result;
}
const saved = boot(() => {
  const click = (id) => $(id).click(),
    input = (id, v) => {
      $(id).value = v;
      $(id).dispatchEvent(new Event('input'));
    };
  for (const el of document.querySelectorAll('[data-t]'))
    for (const l of ['pt', 'en']) assert.ok(T[l][el.dataset.t], el.dataset.t);
  assert.equal(score(), 7);
  assert.equal($('nameTag').textContent, 'Jo');
  click('startLang');
  assert.equal(lang, 'en');
  track = {};
  context = { state: 'running' };
  begin();
  click('moreBtn');
  assert.ok($('drawer').open);
  input('preset', 'group');
  assert.equal(threshEl.value, '-32');
  input('starEvery', '60');
  click('drawerTimer');
  click('drawerPause');
  window.clock += 100;
  loop(lastT + 100);
  assert.equal(timerT, 0);
  click('drawerPause');
  window.clock += 100;
  loop(lastT + 100);
  assert.ok(timerT > 0.09);
  db = -10;
  for (let i = 0; i < 5; i++) advance(0.1, db);
  assert.equal(wake, 0);
  for (let i = 0; i < 20; i++) advance(0.1, db);
  assert.equal(wake, 1);
  db = -80;
  for (let i = 0; i < 101; i++) advance(0.1, db);
  assert.equal(wake, 0);
  room.session.progress = 59.95;
  timerT = timerDur - 0.05;
  advance(0.1, db);
  assert.equal(score(), 8);
  assert.ok(happy);
  drawHappy(1);
  click('sleepBtn');
  assert.equal(friends.length, 0);
  input('scope', 'session');
  assert.equal(score(), 1);
  click('newSession');
  assert.equal(score(), 0);
  assert.equal(room.previous.earned, 1);
  assert.ok(paused);
  input('scope', 'total');
  assert.equal(score(), 8);
  $('roomName').value = 'B';
  $('addRoom').dispatchEvent(new Event('submit', { cancelable: true }));
  assert.equal(score(), 0);
  assert.equal(threshEl.value, '-42');
  assert.equal(rooms.length, 2);
  input('mname', 'Boo');
  switchRoom(0);
  assert.equal(score(), 8);
  assert.equal(threshEl.value, '-32');
  click('calib');
  for (let i = 0; i < 30; i++) calibrate(0.1, -53);
  assert.equal(threshEl.value, '-43');
  click('hide');
  assert.ok($('panel').hidden);
  click('unlock');
  assert.ok(!$('panel').hidden);
  return localStorage.getItem(storageKey);
});
boot(() => {
  assert.equal(score(), 8);
  switchRoom(1);
  assert.equal($('nameTag').textContent, 'Boo');
  assert.equal(score(), 0);
}, saved);
boot(() => {
  $('demo').click();
  assert.equal(score(), 0);
  room.session.progress = 119.99;
  loop(lastT + 100);
  assert.equal(score(), 1);
  assert.equal(localStorage.getItem(storageKey), null);
});

boot(() => {
  $('demo').click();
  for (const hz of [30, 60, 120]) {
    wake = 0;
    loudFor = 0;
    smoothDb = -90;
    simulate(true);
    for (let i = 0; i < hz / 2; i++) loop(lastT + 1000 / hz);
    assert.equal(wake, 0);
    for (let i = 0; i < hz / 2; i++) loop(lastT + 1000 / hz);
    assert.ok(Math.abs(wake - 0.34) < 0.001);
    window.dispatchEvent(new Event('blur'));
    assert.equal(spaceNoise, false);
  }
  window.prompt = () => '1234';
  window.alert = () => {};
  $('moreBtn').click();
  $('lock').click();
  assert.ok($('panel').hidden);
  window.prompt = () => '0000';
  $('unlock').click();
  assert.ok($('panel').hidden);
  window.prompt = () => '1234';
  $('unlock').click();
  assert.ok(!$('panel').hidden);
  room.total = 3;
  window.confirm = () => false;
  $('resetStars').click();
  assert.equal(score(), 3);
  window.confirm = () => true;
  startHappy('goalMsg');
  $('resetStars').click();
  assert.equal(score(), 0);
  assert.equal(happy, false);
});
boot(() => {
  track = { muted: true };
  context = { state: 'running' };
  begin();
  loop(lastT + 100);
  assert.equal(room.session.time, 0);
  track.muted = false;
  loop(lastT + 100);
  assert.ok(room.session.time > 0);
  track.readyState = 'ended';
  const before = room.session.time;
  loop(lastT + 100);
  assert.equal(before, room.session.time);
});

// Advance the wall clock independently of the animation loop.
boot(() => {
  $('demo').click();
  $('timerMin').value = '5';
  $('timerBtn').click();
  room.session.progress = 119.99;
  window.clock += 60000;
  loop(lastT + 60000);
  assert.equal($('timeLeft').textContent, '4:00');
  assert.equal(score(), 0);
  assert.equal(room.session.time, 0);
  window.clock += 500;
  $('pause').click();
  window.clock += 3600000;
  $('pause').click();
  assert.equal(timerT, 60.5);
  window.clock += 240000;
  loop(lastT + 240000);
  assert.ok(happy && !timerOn);
  assert.equal(score(), 0);
  assert.ok($('calib').disabled);
});

const pendingDemo = boot(async () => {
  let grant,
    stopped = false;
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: () =>
        new Promise((resolve) => {
          grant = resolve;
        }),
    },
  });
  window.AudioContext = class {
    async resume() {}
    async close() {}
  };
  const pending = $('go').onclick();
  $('demo').click();
  grant({
    getTracks: () => [
      {
        stop() {
          stopped = true;
        },
      },
    ],
  });
  await pending;
  assert.ok(demo && started && stopped);
  assert.equal(analyser, null);
  assert.equal(context, null);
});
const audioChecks = boot(async () => {
  let calls = 0,
    closed = 0,
    stopped = 0,
    frames = 0;
  let failure = 'NotAllowedError',
    signal = 0.001;
  const devices = new EventTarget();
  devices.getUserMedia = async () => {
    calls++;
    if (failure) throw new DOMException('test', failure);
    const input = {
      muted: false,
      readyState: 'live',
      stop() {
        stopped++;
      },
    };
    return { getTracks: () => [input], getAudioTracks: () => [input] };
  };
  Object.defineProperty(navigator, 'mediaDevices', { value: devices });
  window.AudioContext = class {
    state = 'running';
    async resume() {
      this.state = 'running';
    }
    async close() {
      closed++;
    }
    createMediaStreamSource() {
      return { connect() {} };
    }
    createAnalyser() {
      return {
        getFloatTimeDomainData(data) {
          data.fill(signal);
        },
      };
    }
  };
  window.requestAnimationFrame = () => frames++;
  await $('go').onclick();
  assert.equal(micError, 'denied');
  assert.equal(closed, 1);
  assert.ok(!started && !$('go').disabled);
  failure = '';
  await Promise.all([$('go').onclick(), $('go').onclick()]);
  assert.equal(calls, 2);
  assert.equal(frames, 1);
  assert.ok(started && !offline);
  const tick = () => {
    window.clock += 100;
    loop(lastT + 100);
  };
  $('timerBtn').click();
  $('calib').click();
  tick();
  track.muted = true;
  track.onmute();
  assert.equal(calibration, null);
  assert.equal(threshEl.value, '-40');
  tick();
  assert.equal(room.session.time, 0);
  assert.equal(timerT, 0.2);
  track.muted = false;
  track.onunmute();
  $('calib').click();
  for (let i = 0; i < 30; i++) tick();
  assert.equal(threshEl.value, '-50');
  assert.equal(room.settings.thresh, '-50');
  signal = 0.9;
  $('calib').click();
  for (let i = 0; i < 30; i++) tick();
  assert.equal(notice, 'invalid');
  assert.equal(room.settings.thresh, '-50');
  signal = 0;
  for (let i = 0; i < 12; i++) tick();
  assert.ok(offline);
  assert.equal(room.session.time, 0);
  signal = 0.001;
  tick();
  assert.ok(!offline);
  assert.equal(room.session.time, 0.1);
  context.state = 'suspended';
  context.onstatechange();
  assert.ok(offline);
  assert.equal(context.state, 'running');
  context.state = 'interrupted';
  document.dispatchEvent(new Event('visibilitychange'));
  tick();
  assert.ok(!offline);
  let retry;
  window.setTimeout = (fn, delay) => {
    retry = { fn, delay };
    return 42;
  };
  failure = 'NotFoundError';
  track.readyState = 'ended';
  track.onended();
  assert.ok(offline && !$('retry').hidden);
  assert.equal(retry.delay, 1000);
  await retry.fn();
  assert.equal(retry.delay, 2000);
  assert.equal(micError, 'missing');
  assert.equal(stopped, 1);
  failure = '';
  const loops = frames;
  await retry.fn();
  assert.equal(frames, loops);
  assert.ok(!offline && $('retry').hidden);
  assert.equal(score(), 7);
  assert.ok(timerOn);
  failure = 'NotAllowedError';
  track.readyState = 'ended';
  track.onended();
  await retry.fn();
  assert.equal(retryHandle, null);
  assert.equal(micError, 'denied');
  failure = '';
  await $('drawerRetry').onclick();
  assert.ok(!offline);
});
Promise.all([pendingDemo, audioChecks]).then(() =>
  console.log('Classroom and audio checks passed'),
);
