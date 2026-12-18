(() => {
  const button = document.querySelector('.simulate');
  const label = button.querySelector('span');
  const icon = button.querySelector('use');
  const carriage = document.querySelector('#head');
  const feed = document.querySelector('#feed');
  const line = document.querySelector('#cut');
  const guide = document.querySelector('#guide');
  const status = document.querySelector('.readout [role="status"]');
  const amount = document.querySelector('#amount');
  const tracker = document.querySelector('#tracker');
  const point = document.querySelector('#point');
  const progress = document.querySelector('#progress');
  for (const path of [line, progress, document.querySelector('#plan')]) {
    path.setAttribute('d', guide.getAttribute('d'));
  }
  const print = document.querySelector('#print').transform.baseVal.consolidate().matrix;
  const length = line.getTotalLength();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // The blade only travels along the rail. Feed the mat to match its other axis.
  const contactY = 210;
  const home = 337;
  const loadTime = 800;
  const cutTime = 8800;
  const duration = 2 * loadTime + cutTime;
  let elapsed = 0;
  let lastTime;
  let frame;
  let mode = 'ready';

  function position(time) {
    const fraction = Math.max(0, Math.min((time - loadTime) / cutTime, 1));
    const tip = line.getPointAtLength(length * fraction);
    const p = tip.matrixTransform(print);
    const travel = Math.min(1, time / loadTime, (duration - time) / loadTime);
    const engagement = travel * travel * (3 - 2 * travel);
    const y = (contactY - p.y) * engagement;
    const scale = 1 + y * .000218;
    const origin = 500 * (1 - scale);
    const x = home + (p.x * scale + origin - home) * engagement;
    feed.setAttribute('transform', 'matrix(' + scale + ' 0 0 1 ' + origin + ' ' + y + ')');
    carriage.setAttribute('transform', 'translate(' + x + ' 0)');
    // The diagram fits the gap as the grid retracts. It uses the same registered path.
    const zoom = Math.max(0, Math.min(.56, (-y - 22) / 310));
    tracker.setAttribute('visibility', zoom > .12 ? 'visible' : 'hidden');
    tracker.setAttribute('transform', 'translate(500 ' + (693 + y/2) + ') scale(' + zoom + ') translate(-220 -155)');
    point.setAttribute('cx', tip.x);
    point.setAttribute('cy', tip.y);
    const percent = time > 0 && time < duration ? ' · ' + Math.floor(fraction * 100) + '%' : '';
    if (amount.textContent !== percent) amount.textContent = percent;
    progress.style.strokeDashoffset = line.style.strokeDashoffset = 1 - fraction;
    guide.style.visibility = fraction === 1 ? 'hidden' : 'visible';
  }

  function setMode(next) {
    mode = next;
    const states = {
      ready: ['play', reduce.matches ? 'Show cut path' : 'Simulate a cut', ''],
      running: ['pause', 'Pause cut', 'Simulating cut'],
      paused: ['play', 'Resume cut', 'Simulation paused'],
      done: ['replay', reduce.matches ? 'Reset preview' : 'Replay cut', 'Cut path complete']
    };
    const [symbol, text, message] = states[mode];
    icon.setAttribute('href', '#' + symbol);
    label.textContent = text;
    status.textContent = message;
  }

  function step(now) {
    if (lastTime !== undefined) elapsed = Math.min(duration, elapsed + now - lastTime);
    lastTime = now;
    position(elapsed);
    if (elapsed === duration) setMode('done');
    else frame = requestAnimationFrame(step);
  }
  function pause() {
    cancelAnimationFrame(frame);
    setMode('paused');
  }
  button.addEventListener('click', () => {
    if (reduce.matches) {
      const clear = mode === 'done';
      position(clear ? 0 : duration);
      setMode(clear ? 'ready' : 'done');
    } else if (mode === 'running') {
      pause();
    } else {
      if (mode !== 'paused') elapsed = 0;
      lastTime = undefined;
      setMode('running');
      frame = requestAnimationFrame(step);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'running') pause();
  });
  reduce.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    position(0);
    setMode('ready');
  });
  setMode('ready');
  button.hidden = false;
})();
