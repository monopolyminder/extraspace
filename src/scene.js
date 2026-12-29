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

// A pose records time relative to the sequence, position in the SVG, angle and scale.
function motionFrom(cue, start) {
  return function move(target, poses) {
    const first = poses[0][0];
    const length = poses.at(-1)[0] - first;
    cue(target, start + first, length, poses.map(([time, x, y, angle = 0, scale = 1, easing = 'linear']) => ({
      offset: (time - first) / length, easing,
      transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`,
    })));
  };
}

function sendPostcard(cue, start) {
  const move = motionFrom(cue, start);
  const scale = .78;
  const settled = 390;
  const windup = settled + 1000;
  const release = windup + 260;
  const landed = release + 1550;
  cue('.mail', start, landed + 180, [
    { opacity: 1 }, { opacity: 1, offset: .96 }, { opacity: 0 },
  ], 'linear', 'none');

  // Scale around the foot of the post so the opening and landing stay aligned.
  const boxX = 150 * (1 - scale);
  const boxY = 1080 * (1 - scale);
  const position = `translate(${boxX}px, ${boxY}px) scale(${scale})`;
  cue('.mailbox', start + 200, 500, [
    { opacity: 0, transform: position }, { opacity: 1, transform: position },
  ], 'ease-in-out');

  // Keep the paper pinched between the fingers and thumb through the windup.
  const held = [
    [0, 1630, 211, -3, scale, 'ease-out'], [280, 928, 266, -5, scale, 'ease-out'],
    [settled, 940, 264, -4, scale], [windup, 940, 264, -4, scale, 'ease-in-out'],
    [release - 130, 975, 282, -6, scale, 'ease-in'], [release, 867, 241, 5, scale],
  ];
  for (const part of ['.toss-hand', '.toss-thumb']) {
    move(part, [
      ...held, [release + 90, 833, 234, 9, scale, 'ease-in'], [release + 400, 1325, 219, -4, scale],
    ]);
  }
  cue('.thumb-joint', start + release - 50, 180, {
    transform: ['rotate(0deg)', 'rotate(27deg)'],
  }, 'ease-out');
  // Keep the right edge under the thumb. The flight sets the final size at the mailbox.
  cue('.postcard-paper', start + release, 400, { transform: ['scale(.86)', 'scale(1)'] });

  // The card falls in front of the mailbox, following its local coordinates.
  const cardScale = .145 * scale;
  function flutter(afterRelease, x, y, angle, tilt) {
    return [release + afterRelease, boxX + x * scale, boxY + y * scale,
      angle, `${cardScale}, ${cardScale * tilt}`];
  }
  move('.postcard', [
    ...held, [release + 110, 660, 232, 15, .73 * scale], [release + 250, 464, 335, 6, .39 * scale],
    [release + 400, 354, 529, -19, .19 * scale], flutter(560, 326, 650, -28, 1),
    flutter(630, 316, 695, 7, .54), flutter(750, 337, 744, 27, .95),
    flutter(840, 316, 785, -8, .43), flutter(980, 216, 851, -29, 1),
    flutter(1070, 184, 890, 4, .44), flutter(1200, 226, 942, 22, .97),
    flutter(1290, 221, 977, -6, .5), flutter(1410, 197, 1031, -17, .95),
    flutter(1490, 232, 1068, 8, .48), flutter(1550, 239, 1076, -4, .37),
  ]);
  cue('.card-shadow', start + landed - 140, 140, { opacity: [0, .65] }, 'ease-in');
}

function payRent(scene, cue, bills, start, first, month, missed, due) {
  const move = motionFrom(cue, start);
  const turn = missed - start;
  const impact = 830;
  const rows = scene.querySelectorAll('.payment');
  cue('.rent-money', start, due - start, [
    { opacity: 1 }, { opacity: 1, offset: .97 }, { opacity: 0 },
  ], 'linear', 'none');
  cue('.ledger', start, 290, {
    opacity: [0, 1], transform: ['translateY(-21px)', 'none'],
  }, 'ease-out');

  // Hold the pocket still for the payments, then tip it and give it a second shake.
  move('.rent-wallet', [
    [0, -215, 787, -19, 1, 'ease-out'], [230, 207, 704, -4], [300, 200, 708, -6],
    [turn, 200, 708, -6, 1, 'ease-in'], [turn + 90, 177, 688, -12, 1, 'ease-in-out'],
    [turn + 355, 165, 553, 99], [turn + 410, 166, 584, 110, 1, 'ease-out'],
    [turn + 535, 155, 528, 90, 1, 'ease-in'], [turn + 625, 167, 562, 104, 1, 'ease-out'],
    [turn + 900, 118, 632, 33, 1, 'ease-in'], [turn + 1220, -220, 757, -8],
  ]);
  // The sleeve pivots at the wrist as the palm turns.
  cue('.paying-arm', missed + 90, 1130, [
    { transform: 'none', easing: 'ease-in-out' },
    { transform: 'rotate(-66deg)', offset: 265 / 1130 },
    { transform: 'rotate(-64deg)', offset: 535 / 1130, easing: 'ease-out' },
    { transform: 'rotate(-19deg)', offset: 810 / 1130 },
    { transform: 'none' },
  ]);

  function stamp(row, at) {
    cue(row.querySelector('.payment-stamp'), at - 120, 240, [
      { opacity: 0, transform: 'scale(1.38)', easing: 'ease-in' },
      { opacity: 1, transform: 'scale(.94)', offset: .5 },
      { opacity: 1, transform: 'scale(1)' },
    ]);
  }

  // Peel from the front of the fan. Endpoints are the receipt amounts in wallet coordinates.
  const fan = [[30, -89, 17], [-31, -121, -17]];
  bills.forEach((bill, index) => {
    const at = first + index * month;
    const lift = at - start;
    const [x, y, angle] = fan[index];
    const rowY = -124 + 70 * index;
    move(bill, [
      [lift, x, y, angle, 1, 'ease-in'],
      [lift + 90, x + 44, y - 64, angle - 12],
      [lift + 175, 103, -195 + 49 * index, -6, .86],
      [lift + 260, 231, rowY - 10, 14, .62, 'ease-out'],
      [lift + 350, 328 - 10 * index, rowY, 8, .49],
    ]);
    cue(bill, at + 285, 65, { opacity: [1, 0] });
    cue(rows[index], at + 290, 95, { opacity: [0, 1] });
    stamp(rows[index], at + 465);
  });

  // When the bills run out, the red stamp lands on the penny's first bounce.
  const last = rows[rows.length - 1];
  cue(last, missed, 120, { opacity: [0, 1] });
  stamp(last, missed + impact);
  const fall = motionFrom(cue, missed);
  fall('.penny', [
    [380, 189, 674, -26, 1, 'ease-in'], [impact, 226, 1045, 37, 1, 'ease-out'],
    [impact + 107, 230, 984, 52, 1, 'ease-in'], [impact + 215, 233, 1045, 23, 1, 'ease-out'],
    [impact + 268, 234, 1031, 12, 1, 'ease-in'], [impact + 320, 233, 1045, 3],
    [impact + 422, 230, 1069, 0],
  ]);
  cue('.penny', missed + 380, 35, { opacity: [0, 1] });
  cue('.coin-face', missed + 380, impact - 380, {
    transform: ['scaleX(1)', 'scaleX(.22)', 'scaleX(1)'],
  });
  cue('.coin-face', missed + impact + 320, 102, {
    transform: ['none', 'scaleY(.28)'],
  }, 'linear', 'forwards');
  cue('.penny-shadow', missed + impact - 130, 130, { opacity: [0, .66] }, 'ease-in');
}

// Times in this sequence are relative to the start of the cleanout. The objects in
// the bay hand off to identical cutouts in front of the doorway at contact.
function sortBelongings(scene, cue, follow, start, gone) {
  const move = motionFrom(cue, start);
  const camera = 460;
  const toolbox = 1340;
  const tip = 2110;
  const spill = 2660;
  const landed = 3160;
  const pickup = landed + 1000;
  const drop = 4600;
  const gather = drop + 320;
  const cinched = gather + 330;
  const drag = gone - 470;

  function show(target, from, until) {
    cue(target, start + from, until - from, { opacity: [1, 1] }, 'linear', 'none');
  }
  function remove(target, time) {
    follow(target, start + time - 1, 1, { opacity: [1, 0] }, 'steps(1, end)');
  }

  show('.sorting', 0, gone);
  // Reach from the nearer edge, leaving the props in their original orientation.
  function take(item, contact, side, reach = 390, easing = 'ease-out') {
    const shelf = scene.querySelector(`.cargo use[href="#${item}"]`);
    const x = Number(shelf.getAttribute('x'));
    const y = Number(shelf.getAttribute('y'));
    const hand = '.take-' + item;
    remove(shelf, contact);
    const outside = side < 0 ? -165 : 1567;
    const exit = contact + 490;
    show(hand + ` use[href="#${item}"]`, contact, exit);
    move(hand, [
      [contact - reach, outside, 653, -4 * side, 1, easing],
      [contact - 85, x + 26 * side, y - 42, -3 * side],
      [contact, x, y, 0, 1, 'ease-in-out'],
      [contact + 190, x + 72 * side, 632, -5 * side, 1.14, 'ease-in'],
      [exit, outside, 602, 6 * side, 1.12],
    ]);
    move(hand + ' use[href="#fingers"]', [
      [contact - 85, 8, -15, 8, 1.12], [contact + 28, 0, 0],
    ]);
  }
  // Ease in as the shutter clears the camera, then slow down at the handle.
  take('camera', camera, -1, camera, 'cubic-bezier(.28,0,.58,.91)');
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
    [pickup - 70, 9, -18, 7, 1.14], [pickup, 0, 0], [drop, 0, 0],
    [drop + 70, 15, -16, 12, 1.16], [gather, 0, 0], [cinched, 0, 0],
    [cinched + 100, 12, -14, 6, 1.08], [drag, 0, 0],
  ]);
}

// The crowd steps into the foreground only after the auction notice settles.
function auctionBids(scene, cue, follow, firstBid, winningBid, impact) {
  const enter = firstBid - 530;
  cue('.crowd', enter, 1, { opacity: [0, 1] });
  scene.querySelectorAll('.bidder').forEach((person, i) => {
    cue(person, enter + i * 55, 430, [
      { opacity: 0, transform: 'translate(-100px, 250px)', easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(-5px)', offset: .75 },
      { opacity: 1, transform: 'none' },
    ]);
  });
  // Move the entire group once the winning paddle is down.
  follow('.crowd', impact + 480, 530, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'translate(-150px, 270px)' },
  ], 'ease-in');

  // Angles are measured from vertical. Subtract the parent's angle at each
  // joint so the handle stays in the grip as the elbow opens and closes.
  const bids = [
    { start: firstBid, lower: winningBid + 90, tilt: -9 },
    { start: winningBid, lower: impact + 160, tilt: -4 },
  ];
  scene.querySelectorAll('.bid').forEach((arm, i) => {
    const { start, lower, tilt } = bids[i];
    const length = lower + 285 - start;
    // At rest the paddle tucks behind the head. Ease only the ends of the
    // swing so the paddle stays solid as the next bidder raises theirs.
    const poses = [
      [0, 142, -26, -28, 0],
      [65, 98, -32, -40, 1],
      [120, 62, -23, -25, 1],
      [270, 21, -6, tilt + 3, 1, 'ease-out'],
      [350, 25, -8, tilt, 1],
      [lower - start, 26, -9, tilt - 2, 1, 'ease-in'],
      [length - 115, 68, -19, -10, 1],
      [length - 65, 98, -32, -28, 1],
      [length, 142, -26, -28, 0],
    ];
    function joint(node, position) {
      cue(node, start, length, poses.map(([time, upper, forearm, paddle, opacity, easing = 'linear']) => ({
        offset: time / length, easing, ...position(upper, forearm, paddle, opacity),
      })));
    }
    joint(arm, (upper, forearm, paddle, opacity) => ({ opacity, transform: `rotate(${upper}deg)` }));
    joint(arm.querySelector('.elbow'), (upper, forearm) => ({
      transform: `translateY(-116px) rotate(${forearm - upper}deg)`,
    }));
    joint(arm.querySelector('.wrist'), (upper, forearm, paddle) => ({
      transform: `translateY(-120px) rotate(${paddle - forearm}deg)`,
    }));
  });
}

// A common end time keeps even the short pen strokes in sync when resuming.
function makeTimeline(scene) {
  const closeAt = 2180;
  const closeDuration = 1000;
  const settledAt = closeAt + closeDuration;
  const renterLockAt = settledAt + 180;
  const lockDuration = 960;
  const scribbleAt = renterLockAt + lockDuration + 500;
  const hikeAt = scribbleAt + 680;
  const ringAt = hikeAt + 1830;
  const retraceAt = ringAt + 380;
  const circledAt = retraceAt + 230;
  const paymentsAt = circledAt + 2000;
  const firstPaymentAt = paymentsAt + 350;
  const month = 750;
  const bills = [...scene.querySelectorAll('.banknote')].reverse();
  const missedAt = firstPaymentAt + bills.length * month;
  const dueAt = missedAt + 1650;
  const redLockAt = dueAt + 1390;
  const auctionAt = redLockAt + 1500;
  const firstBidAt = auctionAt + 980;
  const winningBidAt = firstBidAt + 545;
  const stampAt = winningBidAt + 700;
  const impactAt = stampAt + 180;
  const unlockAt = impactAt + 1070;
  const openAt = unlockAt + 840;
  const openedAt = openAt + 1060;
  const sortingAt = openedAt - 220;
  const sortingDuration = 6370;
  const emptyAt = sortingAt + sortingDuration;
  const resetAt = emptyAt + 550;
  const offerAt = resetAt + 720;
  const duration = offerAt + 520;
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

  // Share the scene clock so the label and segments pause and replay with the art.
  // Keep the payment label through the missed payment and past-due notice.
  const stages = [0, scribbleAt, paymentsAt, redLockAt, auctionAt, offerAt];
  scene.closest('.hero-art').querySelectorAll('.scene-journey li').forEach((step, index) => {
    const start = stages[index];
    const last = index === stages.length - 1;
    const end = stages[index + 1] ?? duration;
    const fill = last ? 'forwards' : 'none';
    cue(step, start, end - start, { backgroundColor: ['var(--accent)', 'var(--accent)'] }, 'linear', fill);
    cue(step.querySelector('span'), start, end - start, { visibility: ['visible', 'visible'] }, 'linear', fill);
    // Switch on the next label's cue so rounding can't leave two segments lit.
    if (!last) follow(step, end, 0, { backgroundColor: ['var(--text)', 'var(--text)'] });
  });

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
    shadeAt(hikeAt, 0), shadeAt(circledAt, .24), shadeAt(missedAt, .24), shadeAt(dueAt, .64),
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
  cue('.bolt', settledAt + 40, 140, { transform: [retracted, 'none'] }, 'ease-in');
  lockCycle('.renter-lock', renterLockAt, 14, unlockAt + 240);

  // Bring the postcard in with the first stroke over the headline.
  draw('.heading-strike', scribbleAt, 945, 'cubic-bezier(.25,.06,.73,1)');
  sendPostcard(cue, scribbleAt);

  const advertisedPrice = 'var(--advertised-price)';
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

  payRent(scene, cue, bills, paymentsAt, firstPaymentAt, month, missedAt, dueAt);
  // The past-due notice covers the payment record before the second lock arrives.
  post('.due', dueAt, -13);
  follow('.ledger', dueAt + 70, 110, { opacity: [1, 0] });
  lockCycle('.padlock', redLockAt, -6, unlockAt);
  cue('.renter-lock', redLockAt + 450, 490, {
    transform: ['rotate(14deg)', 'rotate(26deg)', 'rotate(9deg)', 'rotate(16deg)', 'rotate(14deg)'],
  }, 'ease-out', 'none');
  post('.auction', auctionAt, 10);

  // Peel the ad away as the bidding starts.
  cue('.price', auctionAt + 420, 430, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'translate(70px, -94px) rotate(14deg) scale(1.08)' },
  ], 'ease-in');
  auctionBids(scene, cue, follow, firstBidAt, winningBidAt, impactAt);

  // Keep the letters between the rails even on the way down.
  cue('.sold', stampAt, 400, [
    { opacity: 0, transform: 'scale(1.16) rotate(7deg)', easing: 'ease-in' },
    { opacity: 1, transform: 'scale(.97) rotate(0deg)', offset: .45 },
    { opacity: 1, transform: 'scale(1.018)', offset: .67 },
    { opacity: 1, transform: 'scale(1)' },
  ]);
  scene.querySelectorAll('.posted-notices .notice').forEach(paper => {
    cue(paper, impactAt, 215, {
      transform: ['none', 'translateY(4px) scaleY(.965)', 'scaleY(1.01)', 'none'],
    }, 'ease-out', 'none');
  });
  cue('.flecks', impactAt, 390, {
    opacity: [0, 1, 0], transform: ['scale(.86)', 'scale(1.04)', 'scale(1.23)'],
  });

  // The stamp and notices roll out of sight with the slats after the crowd leaves.
  follow('.bolt', unlockAt + 600, 140, { transform: ['none', retracted] }, 'ease-out');
  follow('.hasp', unlockAt + 740, 80, { opacity: [1, 0] });
  const raised = shutter(-1.04);
  follow('.curtain', openAt, openedAt - openAt, {
    transform: [shutter(1), raised],
  }, 'cubic-bezier(.36,0,.24,1)');
  cue('.posted-notices', openedAt, 1, { opacity: [1, 0] });

  sortBelongings(scene, cue, follow, sortingAt, sortingDuration);

  // Hold on the empty bay, then return to the opening shot with only the old offer.
  follow('.curtain', resetAt, offerAt - resetAt, {
    transform: [raised, shutter(0)],
  }, 'cubic-bezier(.25,0,.7,1)');
  scene.querySelectorAll('.increase').forEach(group => {
    cue(group, openAt, 100, { opacity: [1, 0] });
  });
  follow('.offer-price', openAt, 100, { transform: ['none', advertisedPrice] });
  follow('.monthly', offerAt, 100, {
    opacity: [0, 1], visibility: ['hidden', 'visible'],
  });
  follow('.price', offerAt, duration - offerAt, {
    opacity: [0, 1], transform: ['translateY(-46px) rotate(4deg)', 'none'],
  }, 'ease-out');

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
    // The ad's button disappears during playback. Keep Pause within reach.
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
