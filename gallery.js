(() => {
  const find = selector => document.querySelector(selector);
  const shot = find('#shot');
  const viewer = find('#viewer');
  const buttons = Array.from(document.querySelectorAll('.tool'));
  const screens = [
    [shot.getAttribute('src'), shot.alt],
    ['assets/design.png?v=0.6.0', 'Six colourful stickers in the design workspace with a smiling daisy selected.'],
    ['assets/trace.png?v=0.6.0', 'Six red cut paths surround the stickers on the cutting mat. Cut offset is set to 3 mm.'],
    ['assets/lettering.png?v=0.6.0', 'The words Lunar Club follow a 120-degree arc above a crescent moon and stars.'],
    ['assets/colour.png?v=0.6.0', 'Red outlines mark just the four teal flowers on a sheet of sixteen vinyl shapes.'],
    ['assets/orbit.png?v=0.6.0', 'Orbit in the Falcon A1 laser preview. A dithered blue planet and stars sit inside a red circular cut path.'],
    ['assets/alpine.png?v=0.6.0', 'Alpine’s blue mountain scene and red cut paths beside the G-code review, with direct microSD output selected.']
  ];
  const slides = buttons.map((button, index) => ({
    image: screens[index][0], alt: screens[index][1],
    label: button.querySelector('.tool-title').textContent,
    text: button.querySelector('.tool-text').textContent
  }));
  for (const [i, button] of buttons.entries()) {
    button.addEventListener('click', () => show(i));
    button.setAttribute('aria-label', slides[i].label);
  }
  let active = 0;
  function show(index) {
    active = (index + slides.length) % slides.length;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    const { image, label, alt, text } = slides[active];
    const position = (active + 1) + ' / ' + slides.length;
    for (const img of [shot, find('#large')]) {
      img.src = image;
      img.alt = alt;
    }
    find('#enlarge').href = find('.full').href = image;
    find('#enlarge').setAttribute('aria-label', 'Enlarge screenshot of ' + label.toLowerCase());
    const counter = document.createElement('span');
    counter.textContent = position;
    find('#slide-label').replaceChildren(counter, label);
    find('.tour-caption').textContent = text;
    find('#index').textContent = position;
    find('#title').textContent = label;
    find('#desc').textContent = text;
  }

  const preview = find('#preview');
  const project = find('#project');
  const screen = find('.screen');
  const choices = [...preview.querySelectorAll('.view button')];
  const views = {
    design: { slide: 1, description: 'the Sunny Days design' },
    trace: { slide: 2, description: 'the six Sunny Days cut paths' },
    laser: { slide: 5, description: 'the Orbit laser engraving preview' }
  };
  const intro = preview.querySelector('p');
  const stickerIntro = intro.textContent;
  let current = 'design';
  function setPreview(mode) {
    current = mode;
    const { slide, description } = views[mode];
    const { image, alt } = slides[slide];
    find('#headline span').textContent = mode === 'laser' ? 'Try laser' : 'From sketch to';
    find('#headline em').textContent = mode === 'laser' ? 'engraving' : 'sticker';
    intro.textContent = mode === 'laser'
      ? 'Explore Orbit in the experimental Creality Falcon A1 workspace. Save G-code for microSD or simulate a USB job.'
      : stickerIntro;
    preview.dataset.mode = mode;
    project.src = image;
    project.alt = alt;
    screen.href = image;
    screen.setAttribute('aria-label', 'Enlarge ' + description);
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice.dataset.preview === mode));
    }
  }
  function stepPreview(direction) {
    const index = choices.findIndex(choice => choice.dataset.preview === current);
    const next = choices[(index + direction + choices.length) % choices.length];
    setPreview(next.dataset.preview);
    return next;
  }
  function expandPreview() {
    show(views[current].slide);
    viewer.showModal();
  }
  for (const button of preview.querySelectorAll('[data-preview]')) {
    button.addEventListener('click', () => {
      setPreview(button.dataset.preview);
      if (button.matches('.piece') && viewer.showModal) expandPreview();
    });
  }
  find('.view').addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    stepPreview(e.key === 'ArrowRight' ? 1 : -1).focus();
  });
  find('.view').hidden = false;
  find('.stickers').removeAttribute('inert');
  const requested = new URLSearchParams(location.search).get('preview');
  setPreview(choices.some(choice => choice.dataset.preview === requested) ? requested : 'design');

  for (const button of document.querySelectorAll('[data-dir]')) {
    button.addEventListener('click', () => show(active + Number(button.dataset.dir)));
  }
  for (const region of [find('#tour'), viewer]) {
    region.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(active + (event.key === 'ArrowRight' ? 1 : -1));
        if (event.target.closest('.tool')) buttons[active].focus({ preventScroll: true });
      }
    });
  }
  for (const el of [project, shot, find('#large')]) {
    let start;
    el.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, { passive: true });
    el.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > 1.75 * Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        if (el === project) stepPreview(dx < 0 ? 1 : -1);
        else show(active + (dx < 0 ? 1 : -1));
      }
      start = null;
    }, { passive: false });
  }
  for (const link of document.querySelectorAll('[data-tour]')) {
    link.addEventListener('click', event => {
      if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (link === screen) expandPreview();
      else viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  find('.close').addEventListener('click', () => viewer.close());
  find('.selectors').hidden = false;
  show(0);
  find('#tour .controls').hidden = false;
})();
