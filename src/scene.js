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

// Times in this sequence are relative to the start of the cleanout. The objects in
// the bay hand off to identical cutouts in front of the doorway at contact.
function sortBelongings(scene, cue, follow, start, gone) {
  const camera = 460;
  const toolbox = 1440;
  const tip = 2110;
  const spill = 2660;
  const landed = 3160;
  const pickup = landed + 1000;
  const drop = 4600;
  const gather = drop + 320;
  const cinched = gather + 330;
  const drag = gone - 470;

  // A pose records the time, the grip point in the SVG, angle and scale.
  function move(target, poses) {
    const first = poses[0][0];
    const length = poses.at(-1)[0] - first;
    cue(target, start + first, length, poses.map(([time, x, y, angle = 0, scale = 1, easing = 'linear']) => ({
      offset: (time - first) / length, easing,
      transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`,
    })));
  }
  function show(target, from, until) {
    cue(target, start + from, until - from, { opacity: [1, 1] }, 'linear', 'none');
  }
  function remove(target, time) {
    follow(target, start + time - 1, 1, { opacity: [1, 0] }, 'steps(1, end)');
  }

  show('.sorting', 0, gone);
  function take(item, contact, side) {
    const shelf = scene.querySelector(`.cargo use[href="#${item}"]`);
    const x = Number(shelf.getAttribute('x'));
    const y = Number(shelf.getAttribute('y'));
    const hand = '.take-' + item;
    remove(shelf, contact);
    const outside = side < 0 ? -165 : 1567;
    show(hand + ` use[href="#${item}"]`, contact, contact + 570);
    move(hand, [
      [contact - 390, outside, 653, -4 * side, 1, 'ease-out'],
      [contact - 85, x + 26 * side, y - 42, -3 * side],
      [contact, x, y, 0, 1, 'ease-in-out'],
      [contact + 225, x + 72 * side, 632, -5 * side, 1.14, 'ease-in'],
      [contact + 570, outside, 602, 6 * side, 1.12],
    ]);
    move(hand + ' use[href="#fingers"]', [
      [contact - 85, -8, -15, -8, 1.12], [contact + 28, 0, 0],
    ]);
  }
  take('camera', camera, -1);
  take('toolbox', toolbox, 1);

  // Draw the remaining boxes forward in the wake of each pickup.
  for (const [box, time, distance] of [
    ['.left-box', camera + 340, -280], ['.right-box', toolbox + 320, 545], ['.back-row', tip, 680],
  ]) {
    follow(box, start + time, 490, [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${distance * .16}px, 10px) scale(1.05)`, opacity: 1, offset: .42 },
      { transform: `translate(${distance}px, 32px) scale(1.12)`, opacity: 0 },
    ], 'ease-in-out');
  }

  // The two sides of the bag share every movement, including the impacts.
  const bag = [
    [1930, 1600, 818, -6, 1, 'ease-out'], [2310, 1054, 833, 2], [2410, 1060, 832],
    [2840, 1060, 832], [2910, 1054, 844, 2, .97], [3040, 1060, 832],
    [4800, 1060, 832], [4880, 1068, 846, -2, .95], [gather + 70, 1060, 832],
    [drag, 1060, 832, 0, 1, 'ease-in'], [gone, 1640, 791, 10],
  ];
  scene.querySelectorAll('.bag').forEach(side => move(side, bag));
  // Gather the open liner into a tied neck only after the toy clears the rim.
  scene.querySelectorAll('.bag-mouth').forEach(rim => {
    cue(rim, start + gather, cinched - gather, [
      { transform: 'none', opacity: 1 },
      { transform: 'scaleX(.55)', opacity: 1, offset: .55 },
      { transform: 'translateY(-15px) scale(.15, .55)', opacity: 0 },
    ], 'ease-in-out');
  });
  cue('.bag-knot', start + gather, cinched - gather, [
    { opacity: 0, transform: 'translateY(50px) scaleY(.42)' },
    { opacity: 1, transform: 'translateY(25px) scaleY(.72)', offset: .46 },
    { opacity: 1, transform: 'none' },
  ]);
  remove('.keepsakes', tip);
  show('.tipping', tip, 3150);
  remove('.tipping use[href="#box-toy"]', spill);
  move('.tipping', [
    [tip, 532, 1060, 0, 1, 'ease-in-out'], [2440, 584, 785, 18],
    [spill, 650, 754, 60], [2770, 633, 710, 83, 1, 'ease-in'],
    [3150, -340, 672, 26],
  ]);
  move('.tip-hand', [
    [1840, -130, 935, 8, 1, 'ease-out'], [tip, 556, 1035, 0, 1, 'ease-in-out'],
    [2440, 615, 770, 2], [spill, 684, 762, 6], [2770, 661, 730, 7, 1, 'ease-in'],
    [3150, -308, 660],
  ]);
  show('.discard-photo', tip, 2940);
  move('.discard-photo', [
    [tip, 807, 976, 7, 1, 'ease-in-out'], [2450, 841, 702, 29, 1.14],
    [2620, 1007, 662, 76, 1.18, 'ease-in'], [2940, 1060, 987, 148, .9],
  ]);
  show('.papers', spill, 3070);
  move('.papers', [
    [spill, 802, 731, 20, .6], [2830, 977, 663, 109, 1.1, 'ease-in'],
    [3070, 1060, 960, 217, .83],
  ]);

  // The bear falls short. Leave it on the concrete for a beat, then lift
  // it by its paw. The hand and the toy follow the same arc until release.
  const resting = [722, 884, -89];
  const lift = [
    [pickup, ...resting, 1, 'ease-in-out'],
    [4430, 898, 612, -115, 1.1, 'ease-out'],
    [drop, 1044, 621, -105, 1, 'ease-in'],
  ];
  show('.fallen-toy', spill, 4880);
  move('.fallen-toy', [
    [spill, 889, 850, 50], [2780, 838, 778, 9, 1, 'ease-in'],
    [3050, 744, 888, -73], [3110, 728, 875, -92], [landed, ...resting],
    ...lift, [4880, 1060, 927, -90, .81],
  ]);
  cue('.toy-shadow', start + spill, 1770, [
    { opacity: 0 }, { opacity: .63, offset: .22 }, { opacity: .63, offset: .85 }, { opacity: 0 },
  ]);
  move('.last-grab', [
    [pickup - 340, 1520, 674, 0, 1, 'ease-out'], [pickup - 65, 747, 831, -5],
    ...lift.map(([time, x, y, , scale, easing]) => [time, x, y, 0, scale, easing]),
    // Pull in the drawstring, then lift the sack by the gathered neck.
    [drop + 165, 1270, 605, -8, 1, 'ease-in-out'],
    [gather, 1196, 824, 5, 1, 'ease-in-out'], [cinched, 1060, 798, 0, 1, 'ease-out'],
    [cinched + 180, 1183, 693, -5, .96, 'ease-in-out'],
    [drag - 250, 1195, 688, -4, .96, 'ease-in-out'],
    [drag, 1060, 811, 0, 1, 'ease-in'], [gone, 1644, 770, 10],
  ]);
  move('.last-grab use[href="#fingers"]', [
    [pickup - 70, -9, -18, -7, 1.14], [pickup, 0, 0], [drop, 0, 0],
    [drop + 70, -15, -16, -12, 1.16], [gather, 0, 0], [cinched, 0, 0],
    [cinched + 100, -12, -14, -6, 1.08], [drag, 0, 0],
  ]);
}

// A common end time keeps even the short pen strokes in sync when resuming.
function makeTimeline(scene) {
  const closeAt = 2440;
  const closeDuration = 1110;
  const settledAt = closeAt + closeDuration;
  const renterLockAt = settledAt + 260;
  const lockDuration = 960;
  const scribbleAt = renterLockAt + lockDuration + 500;
  const hikeAt = scribbleAt + 680;
  const ringAt = hikeAt + 1830;
  const retraceAt = ringAt + 380;
  const circledAt = retraceAt + 230;
  const redLockAt = circledAt + 1500;
  const dueAt = redLockAt + 300;
  const auctionAt = dueAt + 1410;
  const stampAt = auctionAt + 1300;
  const impactAt = stampAt + 180;
  const clearAt = impactAt + 1180;
  const unlockAt = clearAt + 430;
  const openAt = unlockAt + 900;
  const openedAt = openAt + 1220;
  const sortingAt = openedAt + 560;
  const sortingDuration = 6370;
  const emptyAt = sortingAt + sortingDuration;
  const offerAt = emptyAt + 1200;
  const duration = offerAt + 740;
  const tracks = [];
  function cue(target, start, length, frames, easing = 'linear', fill = 'both') {
    const element = typeof target === 'string' ? scene.querySelector(target) : target;
    const track = element.animate(frames, {
      delay: start, duration: length, endDelay: duration - start - length, easing, fill,
    });
    // Keep earlier cues for restart when a later cue replaces the same property.
    track.persist?.();
    track.pause();
    tracks.push(track);
    return track;
  }

  // An exit or return must not override an earlier cue during its delay.
  function follow(target, start, length, frames, easing) {
    cue(target, start, length, frames, easing, 'forwards');
  }

  // The tall stack rocks on its base. The last, open box stops more gently.
  const loads = [
    { start: 190, length: 710, lean: -3 },
    { start: 540, length: 750, lean: 4 },
    { start: 1020, length: 540, lean: -2 },
    { start: 1280, length: 660, lean: 1.5 },
  ];
  scene.querySelectorAll('.stack').forEach((stack, index) => {
    const { start, length, lean } = loads[index];
    const distance = 960 - stack.getBBox().x;
    cue(stack, start, length, [
      { opacity: 0, transform: `translate(${distance}px, 42px) scale(1.18) rotate(${lean}deg)` },
      { opacity: 1, transform: `translate(${distance * .78}px, 24px) scale(1.1) rotate(${lean}deg)`,
        offset: .14, easing: 'cubic-bezier(.21,.56,.52,.96)' },
      { opacity: 1, transform: `translate(4px, -3px) rotate(${-lean * .66}deg)`, offset: .75 },
      { opacity: 1, transform: `rotate(${lean * .24}deg)`, offset: .89 },
      { opacity: 1, transform: 'none' },
    ]);
  });

  function draw(target, start, length, easing = 'ease-in-out') {
    cue(target, start, length, [
      { strokeDasharray: '1', strokeDashoffset: '1', visibility: 'hidden' },
      { strokeDasharray: '1', strokeDashoffset: '0', visibility: 'visible' },
    ], easing);
  }

  // The top edge sticks first. The loose end of each notice settles afterward.
  function post(target, start, angle) {
    cue(target, start, 500, [
      { opacity: 0, transform: `translateY(-78px) rotate(${angle}deg) scale(1.24)`, easing: 'ease-in' },
      { opacity: 1, transform: 'translateY(2px) rotate(0deg) scale(1)', offset: .3 },
      { opacity: 1, transform: 'skewX(-2deg) scaleY(.94)', offset: .54 },
      { opacity: 1, transform: 'skewX(1deg) scaleY(1.02)', offset: .77 },
      { opacity: 1, transform: 'none' },
    ]);
    cue(target + ' .corner', start + 140, 470, {
      transform: ['none', 'rotate(-18deg) scale(1.34)', 'rotate(6deg) scale(.93)', 'none'],
    }, 'ease-out');
    cue(target + ' .paper-shadow', start, 500, [
      { transform: 'translate(15px, 42px) skewX(-8deg)', opacity: .14 },
      { transform: 'translate(3px, 7px)', opacity: .58, offset: .3 },
      { transform: 'translate(10px, 21px) skewX(-5deg)', opacity: .28, offset: .54 },
      { transform: 'translate(7px, 15px) skewX(-4deg)', opacity: .34 },
    ]);
  }

  // Both directions use the same path along the converging rails.
  function shutter(distance) {
    return `translateY(${distance * 340}px) skewY(${distance * -4.7}deg)`;
  }
  // The renter guides the door down and slows it to a stop at the sill.
  cue('.curtain', closeAt, closeDuration, {
    transform: [shutter(0), shutter(1)],
  }, 'cubic-bezier(.25,0,.7,1)');

  function shadeAt(time, opacity) {
    return { offset: (time - hikeAt) / (openedAt - hikeAt), opacity };
  }
  cue('.shade', hikeAt, openedAt - hikeAt, [
    shadeAt(hikeAt, 0), shadeAt(circledAt, .24), shadeAt(dueAt, .64),
    shadeAt(auctionAt, .86), shadeAt(openAt, .86), shadeAt(openedAt, 0),
  ]);

  // The two locks hang at opposing angles so both remain visible at auction.
  function lockCycle(selector, start, tilt, releaseAt) {
    const side = Math.sign(tilt);
    const rest = `rotate(${tilt}deg)`;
    cue(selector, start, lockDuration, [
      { opacity: 0, transform: `translate(${-32 * side}px, 85px) rotate(${23 * side}deg)` },
      { opacity: 1, transform: 'rotate(0deg)', offset: .32 },
      { opacity: 1, transform: 'rotate(0deg)', offset: .47, easing: 'ease-out' },
      { opacity: 1, transform: `rotate(${tilt + 12 * side}deg)`, offset: .61, easing: 'ease-in-out' },
      { opacity: 1, transform: `rotate(${tilt - 6 * side}deg)`, offset: .78, easing: 'ease-in-out' },
      { opacity: 1, transform: `rotate(${tilt + 2 * side}deg)`, offset: .92, easing: 'ease-in' },
      { opacity: 1, transform: rest },
    ]);
    cue(selector + ' .lock-body', start + 330, 155, [
      { transform: 'translateY(45px)', easing: 'ease-in' },
      { transform: 'translateY(-5px)', offset: .78 },
      { transform: 'translateY(0)' },
    ]);
    follow(selector + ' .lock-body', releaseAt, 120, { transform: ['translateY(0)', 'translateY(45px)'] });
    follow(selector, releaseAt + 100, 235, [
      { opacity: 1, transform: rest },
      { opacity: 0, transform: `translate(${-38 * side}px, 155px) rotate(${23 * side}deg)` },
    ], 'ease-in');
  }

  // Reveal the latch only after the shutter has settled on the sill.
  const retracted = 'translateX(42px)';
  cue('.hasp', settledAt, 90, { opacity: [0, 1] });
  cue('.bolt', settledAt + 60, 200, { transform: [retracted, 'none'] }, 'ease-in');
  lockCycle('.renter-lock', renterLockAt, 14, unlockAt + 240);

  // Scribble over the headline, ending at the left edge for the price strike.
  draw('.heading-strike', scribbleAt, 945, 'cubic-bezier(.25,.06,.73,1)');
  const advertisedPrice = 'translate(-12px, 6px) scale(1.05, 1.27)';
  cue('.offer-price', hikeAt, 320, { transform: [advertisedPrice, 'none'] }, 'ease-in-out');
  cue('.monthly', hikeAt, 200, { opacity: [1, 0], visibility: ['visible', 'hidden'] }, 'ease-in');
  draw('.strike', hikeAt + 350, 210, 'cubic-bezier(.5,0,.2,1)');
  // Each pen lift gets its own pause. The short dollar bar is a quick downstroke.
  const strokes = [[680, 210], [924, 75], [1050, 245], [1330, 180], [1550, 230]];
  scene.querySelectorAll('.digit').forEach((path, index) => {
    const [start, length] = strokes[index];
    draw(path, hikeAt + start, length, 'cubic-bezier(.36,.03,.63,.94)');
  });
  const rings = scene.querySelectorAll('.ring');
  draw(rings[0], ringAt, retraceAt - ringAt, 'ease-in');
  draw(rings[1], retraceAt, circledAt - retraceAt, 'ease-out');

  // The red shackle closes on contact with the notice, jostling the first lock.
  lockCycle('.padlock', redLockAt, -6, unlockAt);
  cue('.renter-lock', dueAt + 150, 490, {
    transform: ['rotate(14deg)', 'rotate(26deg)', 'rotate(9deg)', 'rotate(16deg)', 'rotate(14deg)'],
  }, 'ease-out', 'none');
  post('.due', dueAt, -13);
  post('.auction', auctionAt, 10);

  cue('.sold', stampAt, 400, [
    { opacity: 0, transform: 'scale(1.52) rotate(7deg)', easing: 'ease-in' },
    { opacity: 1, transform: 'scale(.97) rotate(0deg)', offset: .45 },
    { opacity: 1, transform: 'scale(1.018)', offset: .67 },
    { opacity: 1, transform: 'scale(1)' },
  ]);
  cue('.auction', impactAt, 215, {
    transform: ['none', 'translateY(4px) scaleY(.965)', 'scaleY(1.01)', 'none'],
  }, 'ease-out', 'none');
  cue('.flecks', impactAt, 390, {
    opacity: [0, 1, 0], transform: ['scale(.82)', 'scale(1.08)', 'scale(1.35)'],
  });

  // The flyer leaves first. The sale notice stays on the door as the locks
  // come off and rolls out of sight with the slats.
  cue('.price', clearAt, unlockAt - clearAt, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'translate(70px, -94px) rotate(14deg) scale(1.08)' },
  ], 'ease-in');
  follow('.bolt', unlockAt + 600, 140, { transform: ['none', retracted] }, 'ease-out');
  follow('.hasp', unlockAt + 740, 80, { opacity: [1, 0] });
  const raised = shutter(-1.04);
  follow('.curtain', openAt, openedAt - openAt, {
    transform: [shutter(1), raised],
  }, 'cubic-bezier(.36,0,.24,1)');
  cue('.posted-notices', openedAt, 1, { opacity: [1, 0] });

  sortBelongings(scene, cue, follow, sortingAt, sortingDuration);

  // Return the empty bay to its original position before advertising it again.
  follow('.curtain', emptyAt + 250, 780, {
    transform: [raised, shutter(0)],
  }, 'cubic-bezier(.25,0,.7,1)');
  scene.querySelectorAll('.increase').forEach(group => {
    cue(group, openAt, 100, { opacity: [1, 0] });
  });
  follow('.offer-price', openAt, 100, { transform: ['none', advertisedPrice] });
  follow('.monthly', offerAt, 100, {
    opacity: [0, 1], visibility: ['hidden', 'visible'],
  });
  follow('.price', offerAt, 520, [
    { opacity: 0, transform: 'translateY(-80px) rotate(8deg) scale(1.16)', easing: 'ease-in' },
    { opacity: 1, transform: 'translateY(3px) rotate(-1deg) scale(.98)', offset: .38 },
    { opacity: 1, transform: 'skewX(1deg) scaleY(1.017)', offset: .6 },
    { opacity: 1, transform: 'none' },
  ]);

  const clock = cue(scene, 0, duration, [
    { offset: 0, transform: 'none' },
    { offset: impactAt / duration, transform: 'none' },
    { offset: (impactAt + 30) / duration, transform: 'translate(-3px, 3px)' },
    { offset: (impactAt + 70) / duration, transform: 'translate(2px, -2px)' },
    { offset: (impactAt + 110) / duration, transform: 'translate(-1px, 1px)' },
    { offset: (impactAt + 190) / duration, transform: 'none' },
    { offset: 1, transform: 'none' },
  ]);
  return { tracks, clock };
}

function initScene() {
  const scene = document.querySelector('.scene');
  if (!scene?.animate || !window.IntersectionObserver) return;
  const button = document.querySelector('.scene-control');
  const rentToday = scene.querySelector('.rent-today');
  const dialog = document.querySelector('#report');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  buildShutter(scene);
  const { tracks, clock } = makeTimeline(scene);
  scene.classList.add('staged');
  const actions = { idle: 'begin', playing: 'pause', paused: 'play', ended: 'begin' };
  let playback = motion.matches ? 'idle' : 'playing';
  let inView = false;
  let ready = false;
  let running = false;

  function sync() {
    const play = playback === 'playing' && ready && inView && !document.hidden && !dialog.open;
    if (play !== running) {
      running = play;
      for (const track of tracks) {
        if (play) track.play();
        else track.pause();
      }
    }
    const action = actions[playback];
    button.dataset.state = action;
    button.querySelector('span').textContent = button.dataset[action];
  }

  clock.onfinish = () => {
    running = false;
    playback = 'ended';
    sync();
  };
  function startOver() {
    for (const track of tracks) track.currentTime = 0;
    playback = 'playing';
    sync();
    // The flyer's button disappears during playback. Keep Pause within reach.
    if (document.activeElement === rentToday) button.focus({ preventScroll: true });
  }
  rentToday.addEventListener('click', startOver);
  rentToday.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) startOver();
  });
  button.addEventListener('click', () => {
    if (playback === 'ended') return startOver();
    playback = playback === 'playing' ? 'paused' : 'playing';
    sync();
  });
  // Honor a switch to reduced motion mid-cycle.
  motion.addEventListener('change', () => {
    if (!motion.matches || playback !== 'playing') return;
    playback = 'paused';
    sync();
  });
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
    rentToday.setAttribute('role', 'button');
    rentToday.setAttribute('tabindex', '0');
    sync();
  }).catch(() => {
    for (const track of tracks) track.cancel();
  });
}

initScene();
