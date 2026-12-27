// SVG coordinates are in the original 1402 × 1122 illustration. Each slat is
// slightly narrower at the far jamb. The lintel clips the extra winding turns.
function buildShutter(scene) {
  const slats = scene.querySelector('.slats');
  for (let row = 1; row <= 23; row++) {
    const rib = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    rib.setAttribute('href', '#rib');
    rib.setAttribute('transform', `matrix(1 ${6 * row / 830} 0 1 0 ${-33 * row})`);
    slats.appendChild(rib);
  }
}

// A common end time keeps even the short pen strokes in sync when resuming.
function makeTimeline(scene) {
  const duration = 10000;
  const tracks = [];
  function cue(target, start, length, frames, easing = 'linear') {
    const element = typeof target === 'string' ? scene.querySelector(target) : target;
    const track = element.animate(frames, {
      delay: start, duration: length, endDelay: duration - start - length, easing, fill: 'both',
    });
    track.pause();
    tracks.push(track);
    return track;
  }

  function draw(target, start, length) {
    cue(target, start, length, [
      { strokeDasharray: '1', strokeDashoffset: '1', visibility: 'hidden' },
      { strokeDasharray: '1', strokeDashoffset: '0', visibility: 'visible' },
    ]);
  }

  // The graph and correction appear in the order a pen would draw them.
  draw('.trend', 1250, 680);
  draw('.arrow-tip', 1930, 180);
  cue('.monthly', 1770, 190, { opacity: [1, 0] });
  draw('.strike', 1850, 260);
  scene.querySelectorAll('.digit').forEach((letter, index) => {
    draw(letter, 2160 + index * 190, 185);
  });
  const rings = scene.querySelectorAll('.ring');
  draw(rings[0], 2930, 335);
  draw(rings[1], 3265, 235);

  // The top edge sticks first. The loose end of each notice settles afterward.
  function post(target, start, angle) {
    cue(target, start, 560, [
      { opacity: 0, transform: `translateY(-98px) rotate(${angle}deg) scale(1.34)` },
      { opacity: 1, transform: 'translateY(2px) rotate(0deg) scale(1)', offset: .36 },
      { opacity: 1, transform: 'skewX(-2deg) scaleY(.94)', offset: .54 },
      { opacity: 1, transform: 'skewX(1deg) scaleY(1.02)', offset: .77 },
      { opacity: 1, transform: 'none' },
    ], 'ease-out');
  }

  // Travel 219 units at the near rail and 181 at the far rail.
  const closeAt = 4320;
  const closeDuration = 1110;
  const settledAt = closeAt + closeDuration;
  const impact = .73;
  cue('.roller', closeAt - 70, 130, { opacity: [0, 1] });
  const travel = [
    { offset: 0, distance: 0, easing: 'cubic-bezier(.44,0,.8,.64)' },
    { offset: impact, distance: 1, easing: 'ease-out' },
    { offset: .82, distance: .946, easing: 'ease-in' },
    { offset: .93, distance: 1 },
    { offset: .96, distance: .988 },
    { offset: 1, distance: 1 },
  ];
  cue('.curtain', closeAt, closeDuration, travel.map(({ distance, ...timing }) => ({
    ...timing, transform: `translateY(${distance * 219}px) skewY(${distance * -2.7}deg)`,
  })));

  // Once the shutter settles, slide the bolt and bring in the notice and lock together.
  const lockAt = settledAt + 260;
  cue('.hasp', settledAt, 90, { opacity: [0, 1] });
  cue('.bolt', settledAt + 60, 200, { transform: ['translateX(42px)', 'translateX(0)'] }, 'ease-in');
  post('.due', lockAt, -13);
  cue('.padlock', lockAt, 960, [
    { opacity: 0, transform: 'translate(32px, 85px) rotate(-23deg)' },
    { opacity: 1, transform: 'translate(0, 0) rotate(0deg)', offset: .32 },
    { opacity: 1, transform: 'rotate(0deg)', offset: .47 },
    { opacity: 1, transform: 'rotate(10deg)', offset: .61 },
    { opacity: 1, transform: 'rotate(-6deg)', offset: .78 },
    { opacity: 1, transform: 'rotate(2deg)', offset: .92 },
    { opacity: 1, transform: 'rotate(-2deg)' },
  ]);
  cue('.lock-body', lockAt + 330, 155, {
    transform: ['translateY(45px)', 'translateY(-5px)', 'translateY(0)'],
    offset: [0, .8, 1],
  }, 'ease-in');
  post('.auction', 7220, 10);

  cue('.sold', 8590, 430, [
    { opacity: 0, transform: 'scale(1.54) rotate(7deg)' },
    { opacity: 1, transform: 'scale(.96) rotate(0deg)', offset: .48 },
    { opacity: 1, transform: 'scale(1.035)', offset: .7 },
    { opacity: 1, transform: 'scale(1)' },
  ]);
  cue('.flecks', 8785, 390, {
    opacity: [0, 1, 0], transform: ['scale(.82)', 'scale(1.08)', 'scale(1.35)'],
  });
  const impactAt = closeAt + impact * closeDuration;
  const clock = cue(scene, 0, duration, [
    { offset: 0, transform: 'none' },
    { offset: impactAt / duration, transform: 'none' },
    { offset: (impactAt + 40) / duration, transform: 'translateY(3px)' },
    { offset: (impactAt + 140) / duration, transform: 'none' },
    { offset: .878, transform: 'none' },
    { offset: .881, transform: 'translate(-3px, 3px)' },
    { offset: .885, transform: 'translate(2px, -2px)' },
    { offset: .889, transform: 'translate(-1px, 1px)' },
    { offset: .897, transform: 'none' },
    { offset: 1, transform: 'none' },
  ]);
  return { tracks, clock };
}

function initScene() {
  const scene = document.querySelector('.scene');
  if (!scene?.animate || !window.IntersectionObserver) return;
  const button = document.querySelector('.scene-control');
  const dialog = document.querySelector('#report');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  buildShutter(scene);
  const { tracks, clock } = makeTimeline(scene);
  scene.classList.add('staged');
  let inView = false;
  let ready = false;
  let paused = false;
  let ended = false;
  let running = false;

  function sync() {
    const play = ready && inView && !document.hidden && !dialog.open && !paused && !ended;
    if (play !== running) {
      running = play;
      for (const track of tracks) {
        if (play) track.play();
        else track.pause();
      }
    }
    const state = ended ? 'replay' : paused ? 'play' : 'pause';
    button.dataset.state = state;
    button.querySelector('span').textContent = button.dataset[state];
  }

  clock.onfinish = () => {
    running = false;
    ended = true;
    sync();
  };
  button.addEventListener('click', () => {
    if (ended) {
      for (const track of tracks) track.currentTime = 0;
      paused = ended = false;
    } else {
      paused = !paused;
    }
    sync();
  });
  // Reduced motion defaults to the complete illustration. Replay remains opt-in.
  function respectMotion() {
    if (!motion.matches) return;
    for (const track of tracks) track.finish();
    running = false;
    ended = true;
    sync();
  }
  respectMotion();
  motion.addEventListener('change', respectMotion);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .25;
    sync();
  }, { threshold: .25 }).observe(scene);
  const image = scene.querySelector('img');
  Promise.all([image.decode(), document.fonts.ready]).then(() => {
    ready = true;
    button.hidden = false;
    sync();
  }).catch(() => {
    for (const track of tracks) track.cancel();
  });
}

initScene();
