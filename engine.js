// Planning engine. The plan is a pure function of (profile, logs, today):
// nothing about the future is stored, so every log or pain check-in rewrites it.
(function (root) {
  const P = root.Physio || (typeof require === 'function' ? require('./physio.js') : null);
  const DAY = 864e5;
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const fmtD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addD = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return fmtD(d); };
  const diffD = (a, b) => Math.round((parseD(b) - parseD(a)) / DAY);
  const kv = s => Object.fromEntries((s || '').split(' ').filter(Boolean).map(p => { const [k, v] = p.split(':'); return [k, +v]; }));

  const MUSCLES = {
    neck: ['Neck', 'Holds and turns your head.'],
    traps: ['Trapezius', 'Lifts and steadies the shoulder blades.'],
    shoulders: ['Shoulders', 'Raise the arm in every direction.'],
    cuff: ['Rotator cuff and mid back', 'Small stabilisers that keep the shoulder centred.'],
    chest: ['Chest', 'Pushes and brings the arms together.'],
    biceps: ['Biceps', 'Bends the elbow. Works in every pull.'],
    triceps: ['Triceps', 'Straightens the elbow. Works in every push.'],
    forearms: ['Forearms', 'Grip and wrist control.'],
    abs: ['Abdominals', 'Stop the lower back from over-arching.'],
    obliques: ['Obliques', 'Rotate the trunk and resist twisting.'],
    lats: ['Lats', 'Pull the arms down and back. The engine in swimming.'],
    lowerback: ['Lower back', 'Keeps the spine steady while the hips move.'],
    hipflexors: ['Hip flexors', 'Lift the knee in every stride.'],
    abductors: ['Side glutes', 'Keep the pelvis level when you stand on one leg.'],
    glutes: ['Glutes', 'Drive the hips forward. They take work off the lower back.'],
    adductors: ['Inner thigh', 'Steady the leg and the groin.'],
    quads: ['Quads', 'Straighten the knee and absorb landing.'],
    hamstrings: ['Hamstrings', 'Bend the knee and brake the leg when you run.'],
    calves: ['Calves', 'Push off. They carry several times body weight when you run.'],
    shins: ['Shins', 'Lift the foot and control landing.']
  };

  const AREAS = {
    neck: 'Neck', shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', back: 'Lower back', hip: 'Hip or groin',
    hamstring: 'Hamstring', knee: 'Knee', shin: 'Shin', achilles: 'Achilles or calf', foot: 'Foot or ankle'
  };

  // id, name, pattern, equipment (g gym, d dumbbells, b none), type (w load, r reps, t seconds), muscles, joint stress 0-3, cue
  const EX = [
    ['bsq', 'Back squat', 'squat', 'g', 'w', 'quads:3 glutes:3 lowerback:1 adductors:2', 'back:3 knee:2 hip:2 shoulder:1', 'Brace first, then sit between your heels.'],
    ['legpress', 'Leg press', 'squat', 'g', 'w', 'quads:3 glutes:2 adductors:1', 'knee:2 back:1 hip:1', 'Stop before your lower back rolls off the pad.'],
    ['goblet', 'Goblet squat', 'squat', 'd', 'w', 'quads:3 glutes:2 abs:1', 'knee:2 back:1 hip:1', 'Hold the weight at your chest and keep your torso tall.'],
    ['boxsq', 'Sit-to-stand from a chair', 'squat', 'b', 'r', 'quads:3 glutes:2', 'knee:1 hip:1', 'Lower slowly for three seconds, stand up normally.'],
    ['wallsit', 'Wall sit', 'squat', 'b', 't', 'quads:3 glutes:1', 'knee:1', 'Slide down only as far as feels comfortable.'],
    ['dead', 'Deadlift', 'hinge', 'g', 'w', 'glutes:3 hamstrings:3 lowerback:3 lats:1 forearms:2', 'back:3 hamstring:2 hip:2', 'Push the floor away and keep the bar close.'],
    ['rdl', 'Romanian deadlift', 'hinge', 'd', 'w', 'hamstrings:3 glutes:3 lowerback:2 forearms:1', 'back:2 hamstring:2 hip:1', 'Send your hips back. Stop when your back wants to round.'],
    ['thrust', 'Hip thrust', 'hinge', 'd', 'w', 'glutes:3 hamstrings:2', 'back:1 hip:1 hamstring:1', 'Finish with ribs down, not by arching your back.'],
    ['bridge', 'Hip bridge', 'hinge', 'b', 'r', 'glutes:3 hamstrings:2', 'hamstring:1', 'Squeeze at the top for two seconds.'],
    ['split', 'Split squat', 'lunge', 'd', 'w', 'quads:3 glutes:3 adductors:2 abductors:1', 'knee:2 hip:2 foot:1', 'Drop straight down, front foot flat.'],
    ['stepup', 'Step-up', 'lunge', 'd', 'w', 'quads:3 glutes:2 abductors:2', 'knee:2 hip:1 achilles:1', 'Push through the whole foot. Don’t bounce off the back leg.'],
    ['revlunge', 'Reverse lunge', 'lunge', 'b', 'r', 'quads:2 glutes:3 adductors:1', 'knee:2 hip:1 foot:1', 'Step back and keep your front shin upright.'],
    ['sidestep', 'Low step-up', 'lunge', 'b', 'r', 'quads:2 glutes:2 abductors:2', 'knee:1 hip:1', 'Use a low step and move slowly.'],
    ['bench', 'Bench press', 'hpush', 'g', 'w', 'chest:3 triceps:2 shoulders:2', 'shoulder:2 elbow:1 wrist:1', 'Shoulder blades back and down, feet planted.'],
    ['dbbench', 'Dumbbell press', 'hpush', 'd', 'w', 'chest:3 triceps:2 shoulders:2', 'shoulder:2 elbow:1', 'Keep elbows about 45 degrees from your sides.'],
    ['pushup', 'Push-up', 'hpush', 'b', 'r', 'chest:3 triceps:2 shoulders:2 abs:1', 'shoulder:2 wrist:2 elbow:1', 'Body in one line. Raise your hands on a bench if needed.'],
    ['incpush', 'Incline push-up on a table', 'hpush', 'b', 'r', 'chest:3 triceps:2 shoulders:1', 'shoulder:1 wrist:1 elbow:1', 'The higher the surface, the easier it gets.'],
    ['ohp', 'Overhead press', 'vpush', 'g', 'w', 'shoulders:3 triceps:2 traps:1 abs:1', 'shoulder:3 back:2 neck:2 elbow:1', 'Squeeze your glutes so your back doesn’t arch.'],
    ['dbohp', 'Seated dumbbell press', 'vpush', 'd', 'w', 'shoulders:3 triceps:2 traps:1', 'shoulder:3 neck:1 back:1 elbow:1', 'Press slightly in front of your ears.'],
    ['lateral', 'Lateral raise', 'vpush', 'd', 'w', 'shoulders:3 traps:1', 'shoulder:2 neck:1', 'Light weight, stop at shoulder height.'],
    ['wallslide', 'Wall slide', 'vpush', 'b', 'r', 'shoulders:2 cuff:3 traps:2', 'shoulder:1', 'Slide your forearms up the wall without shrugging.'],
    ['cablerow', 'Seated cable row', 'hpull', 'g', 'w', 'lats:3 cuff:3 biceps:2 forearms:1', 'back:1 elbow:1', 'Pull to your lower ribs and pause.'],
    ['dbrow', 'One-arm dumbbell row', 'hpull', 'd', 'w', 'lats:3 cuff:3 biceps:2 forearms:1', 'back:1 elbow:1', 'Support yourself on a bench and pull towards your hip.'],
    ['ytw', 'Lying Y-T-W raise', 'hpull', 'b', 'r', 'cuff:3 traps:3 shoulders:1', 'neck:1 shoulder:1', 'Lift from the shoulder blades, look at the floor.'],
    ['pulldown', 'Lat pulldown', 'vpull', 'g', 'w', 'lats:3 biceps:2 cuff:2', 'shoulder:1 elbow:1', 'Pull your elbows into your back pockets.'],
    ['pullover', 'Dumbbell pullover', 'vpull', 'd', 'w', 'lats:3 chest:1 triceps:1', 'shoulder:2', 'Keep your ribs down as the weight travels back.'],
    ['pronepull', 'Prone lat sweep', 'vpull', 'b', 'r', 'lats:2 cuff:3 lowerback:1', 'neck:1', 'Lie face down and sweep your arms from overhead to your hips.'],
    ['plank', 'Plank', 'core', 'b', 't', 'abs:3 obliques:2 shoulders:1', 'back:1 shoulder:1 wrist:0', 'Tuck your pelvis slightly and keep breathing.'],
    ['pallof', 'Pallof press', 'core', 'g', 'w', 'obliques:3 abs:2', '', 'Resist the cable pulling you round.'],
    ['deadbug', 'Dead bug', 'core', 'b', 'r', 'abs:3 obliques:2 hipflexors:1', '', 'Keep your lower back flat against the floor.'],
    ['sideplank', 'Side plank', 'core', 'b', 't', 'obliques:3 abductors:2', 'shoulder:1', 'Bend your knees to make it easier.'],
    ['calf', 'Standing calf raise', 'calf', 'd', 'w', 'calves:3', 'achilles:2 foot:1', 'Full height, one-second pause, slow down.'],
    ['calfbw', 'Two-leg calf raise', 'calf', 'b', 'r', 'calves:3', 'achilles:1 foot:1', 'Hold a wall for balance.'],
    ['banded', 'Side-lying leg raise', 'hipab', 'b', 'r', 'abductors:3 glutes:1', '', 'Lead with the heel, toes pointing slightly down.'],
    ['copen', 'Short Copenhagen plank', 'hipab', 'b', 't', 'adductors:3 obliques:1', 'hip:2 knee:1', 'Top knee on a bench, lift the lower leg to meet it.'],
    ['curl', 'Dumbbell curl', 'arm', 'd', 'w', 'biceps:3 forearms:2', 'elbow:2 wrist:1', 'Keep your elbows still.'],
    ['triext', 'Triceps extension', 'arm', 'd', 'w', 'triceps:3', 'elbow:2 shoulder:1', 'Only your forearms move.']
  ].map(([id, name, pat, eq, type, m, s, cue]) => ({ id, name, pat, eq, type, m: kv(m), s: kv(s), cue }));
  const EXM = Object.fromEntries(EX.map(e => [e.id, e]));

  // name, dose per level (3), muscles, stress, cue
  const flow = rows => rows.map(([name, dose, m, s, cue]) => ({ name, dose, m: kv(m), s: kv(s), cue }));
  const PILATES = flow([
    ['Pelvic curl', '10 slow reps', 'glutes:3 hamstrings:2 abs:1', '', 'Peel up one vertebra at a time.'],
    ['Dead bug tap', '10 per side', 'abs:3 hipflexors:1', '', 'Lower back stays heavy on the mat.'],
    ['The hundred', '10 breath cycles', 'abs:3 hipflexors:2', 'neck:2 back:1', 'Keep your head down if your neck tires.'],
    ['Side kick series', '12 per side', 'abductors:3 glutes:2 obliques:1', '', 'Hips stacked, waist lifted.'],
    ['Single-leg stretch', '10 per side', 'abs:3 obliques:2 hipflexors:1', 'neck:2 back:1', 'Reach long through the straight leg.'],
    ['Swimming on the mat', '3 × 20 s', 'lowerback:3 glutes:2 cuff:2', 'back:2 neck:1', 'Reach longer, not higher.'],
    ['Leg pull front', '3 × 20 s', 'abs:3 shoulders:2 obliques:1', 'wrist:2 shoulder:1', 'Lift one foot at a time without shifting.'],
    ['Roll-up', '8 reps', 'abs:3 hipflexors:2', 'back:3 neck:1', 'Bend your knees if you have to jerk.'],
    ['Spine twist', '8 per side', 'obliques:3 lowerback:1', 'back:2', 'Grow taller before you turn.'],
    ['Clam', '15 per side', 'abductors:3', '', 'Pelvis stays still.']
  ]);
  const YOGA = flow([
    ['Cat-camel', '10 slow reps', 'lowerback:2 abs:1', '', 'Move with your breath.'],
    ['Open book rotation', '8 per side', 'obliques:2 cuff:1', '', 'Let your eyes follow your hand.'],
    ['Half-kneeling hip stretch', '2 × 40 s per side', 'hipflexors:3 quads:1', 'knee:1', 'Tuck your pelvis, then shift forward.'],
    ['Downward dog', '5 breaths × 3', 'shoulders:2 hamstrings:2 calves:2', 'wrist:2 shoulder:2 achilles:1', 'Bend your knees and lengthen your back.'],
    ['Warrior two', '5 breaths per side', 'quads:2 adductors:2 shoulders:1', 'knee:1 hip:1', 'Front knee tracks over your toes.'],
    ['Low lunge with rotation', '6 per side', 'hipflexors:2 obliques:2 glutes:1', 'hip:1 wrist:1', 'Slow, with a full breath at the end.'],
    ['Figure-four stretch', '2 × 40 s per side', 'glutes:2 abductors:2', '', 'Pull until you feel it in the buttock.'],
    ['Child’s pose', '8 breaths', 'lats:2 lowerback:1', 'knee:1', 'Breathe into your back.']
  ]);

  const ACTS = {
    weights: { name: 'Weights', kind: 'strength', s: {}, rpe: 6, m: {} },
    pilates: { name: 'Pilates', kind: 'flow', list: PILATES, base: [25, 35, 45], s: {}, rpe: 4, m: {} },
    yoga: { name: 'Yoga and mobility', kind: 'flow', list: YOGA, base: [20, 30, 40], s: {}, rpe: 3, m: {} },
    run: { name: 'Running', kind: 'cardio', s: kv('knee:3 shin:3 achilles:3 foot:3 hip:2 hamstring:2 back:1'), rpe: 5, m: kv('calves:3 quads:3 glutes:2 hamstrings:2 hipflexors:2 shins:2 abductors:1') },
    swim: { name: 'Swimming', kind: 'cardio', base: [20, 30, 40], s: kv('shoulder:3 neck:2 back:1 elbow:1'), rpe: 5, m: kv('lats:3 shoulders:3 cuff:2 triceps:2 abs:1 glutes:1 chest:1') },
    cycle: { name: 'Cycling', kind: 'cardio', base: [30, 45, 60], s: kv('knee:1 back:1 neck:1 wrist:1 hip:1'), rpe: 5, m: kv('quads:3 glutes:2 hamstrings:1 calves:1 hipflexors:1') },
    row: { name: 'Rowing', kind: 'cardio', base: [15, 25, 35], s: kv('back:2 wrist:1 elbow:2 knee:1 hip:1 hamstring:1'), rpe: 6, m: kv('lats:3 quads:2 glutes:2 cuff:2 biceps:1 lowerback:2') },
    walk: { name: 'Brisk walking', kind: 'cardio', base: [25, 35, 50], s: kv('foot:1 achilles:1 knee:1 shin:1 hip:1'), rpe: 3, m: kv('calves:2 glutes:2 quads:1 shins:1 hamstrings:1') }
  };

  // Rehab: three stages per area. calm it down -> load it -> back to full use
  const R = (name, dose, m, cue) => ({ name, dose, m: kv(m), cue, rehab: true });
  const REHAB = {
    back: [
      [R('Cat-camel', '2 × 8 slow', 'lowerback:2 abs:1', 'Small, easy range. It should feel relieving.'), R('Bird dog', '2 × 6 per side', 'lowerback:2 glutes:2 abs:2', 'Slide the foot back and keep your pelvis level.')],
      [R('Side plank from the knees', '3 × 20 s per side', 'obliques:3 abductors:2', 'Straight line from knee to shoulder.'), R('Hip bridge with pause', '3 × 10', 'glutes:3 hamstrings:2', 'Use your buttocks, not your back.')],
      [R('Suitcase carry', '3 × 30 m per side', 'obliques:3 forearms:2 lowerback:2', 'Walk tall with one weight at your side.'), R('Light hip hinge', '3 × 10', 'hamstrings:2 glutes:2 lowerback:2', 'Practise bending with confidence, light weight.')]],
    knee: [
      [R('Wall sit hold', '4 × 30 s', 'quads:3', 'High position is fine. Steady effort.'), R('Straight-leg raise', '3 × 10', 'quads:2 hipflexors:2', 'Lock the knee before you lift.')],
      [R('Slow sit-to-stand', '3 × 10', 'quads:3 glutes:2', 'Three seconds down.'), R('Side-lying leg raise', '3 × 12', 'abductors:3', 'Strong side glutes steady the knee.')],
      [R('Slow step-down', '3 × 8 per side', 'quads:3 abductors:2 glutes:2', 'Knee over toes, control the last few centimetres.'), R('Single-leg bridge', '3 × 8 per side', 'glutes:3 hamstrings:2', 'Keep your hips level.')]],
    shoulder: [
      [R('Isometric outward press', '4 × 20 s', 'cuff:3', 'Press the back of your hand into a wall, elbow at your side.'), R('Pendulum swing', '2 × 30 s', 'shoulders:1 cuff:1', 'Lean forward and let the arm hang.')],
      [R('Band external rotation', '3 × 12', 'cuff:3 shoulders:1', 'Elbow tucked, slow return.'), R('Wall slide', '3 × 10', 'cuff:2 traps:2 shoulders:1', 'Reach up without shrugging.')],
      [R('External rotation at 90 degrees', '3 × 10', 'cuff:3 shoulders:2', 'Light band, arm out to the side.'), R('Push-up plus', '3 × 10', 'chest:2 cuff:2', 'Push the floor away at the top.')]],
    achilles: [
      [R('Calf hold', '5 × 30 s', 'calves:3', 'Both feet, halfway up, holding steady.'), R('Seated heel raise', '3 × 12', 'calves:2', 'Slow up, slow down.')],
      [R('Slow two-leg heel raise', '3 × 12', 'calves:3', 'Three seconds up, three seconds down.'), R('Bent-knee heel raise', '3 × 12', 'calves:3', 'Targets the deep calf muscle.')],
      [R('Single-leg heel raise', '3 × 10 per side', 'calves:3', 'Full height every time.'), R('Small pogo hops', '3 × 15', 'calves:3 shins:1', 'Low and quiet. Skip if it is sore the next morning.')]],
    shin: [
      [R('Seated heel raise', '3 × 15', 'calves:2', 'Easy effort.'), R('Toe raise against wall', '3 × 12', 'shins:3', 'Lean on the wall and lift your toes.')],
      [R('Slow heel raise', '3 × 12', 'calves:3', 'Straight knees.'), R('Single-leg balance', '3 × 30 s per side', 'shins:2 calves:2 abductors:2', 'Barefoot if comfortable.')],
      [R('Single-leg heel raise', '3 × 10 per side', 'calves:3', 'Full height.'), R('Skipping drill', '4 × 20 s', 'calves:2 shins:2', 'Land softly under your hips.')]],
    foot: [
      [R('Ankle circles and pumps', '2 × 15', 'calves:1 shins:1', 'Free, easy movement.'), R('Towel scrunch', '3 × 12', 'calves:1', 'Pull a towel towards you with your toes.')],
      [R('Heel raise with toes on a towel', '3 × 12', 'calves:3', 'Slow. Stretches and loads the sole.'), R('Single-leg balance', '3 × 30 s per side', 'shins:2 calves:2 abductors:1', 'Turn your head to make it harder.')],
      [R('Single-leg heel raise', '3 × 10 per side', 'calves:3', 'Full range.'), R('Side hop and hold', '3 × 6 per side', 'calves:2 abductors:2 quads:1', 'Land, hold for two seconds.')]],
    hip: [
      [R('Ball squeeze', '5 × 15 s', 'adductors:3', 'Pillow between your knees, gentle pressure.'), R('Clam', '2 × 12 per side', 'abductors:3', 'Pelvis stays still.')],
      [R('Hip bridge', '3 × 12', 'glutes:3 hamstrings:2', 'Pause at the top.'), R('Side-lying inner-thigh lift', '3 × 12 per side', 'adductors:3', 'Lower leg lifts, slow.')],
      [R('Lateral lunge', '3 × 8 per side', 'adductors:3 glutes:2 quads:2', 'Sit back into the hip.'), R('Single-leg hinge', '3 × 8 per side', 'glutes:3 hamstrings:2 abductors:2', 'Hips stay square.')]],
    hamstring: [
      [R('Heel dig hold', '5 × 20 s', 'hamstrings:2', 'Lie down, knee bent, press the heel into the floor.'), R('Hip bridge', '2 × 10', 'glutes:3 hamstrings:2', 'Easy effort.')],
      [R('Long-lever bridge', '3 × 10', 'hamstrings:3 glutes:2', 'Feet further away from you.'), R('Slider curl', '3 × 6', 'hamstrings:3', 'Slide out slowly, reset.')],
      [R('Single-leg hinge', '3 × 8 per side', 'hamstrings:3 glutes:2', 'Reach long.'), R('Nordic lower', '3 × 4', 'hamstrings:3', 'Lower as slowly as you can, push back up with your hands.')]],
    neck: [
      [R('Chin tuck', '2 × 10', 'neck:2', 'Make a double chin, no strain.'), R('Easy neck rotation', '2 × 8 per side', 'neck:1 traps:1', 'Comfortable range only.')],
      [R('Neck isometrics', '3 × 15 s each way', 'neck:3', 'Press into your hand, no movement.'), R('Lying Y raise', '3 × 10', 'traps:3 cuff:2', 'Shoulder blades down.')],
      [R('Shrug with slow lower', '3 × 10', 'traps:3', 'Light weight.'), R('Band pull-apart', '3 × 15', 'cuff:3 traps:2', 'Arms straight.')]],
    elbow: [
      [R('Wrist hold', '5 × 30 s', 'forearms:3', 'Forearm on a table, hold a light weight still.'), R('Grip squeeze', '3 × 10', 'forearms:2', 'Soft ball or towel.')],
      [R('Slow wrist lower', '3 × 12', 'forearms:3', 'Help up with the other hand, lower for three seconds.'), R('Forearm rotation', '3 × 10', 'forearms:2', 'Hold a hammer or light weight by the end.')],
      [R('Hammer curl', '3 × 10', 'biceps:2 forearms:3', 'Thumbs up.'), R('Farmer’s hold', '3 × 30 s', 'forearms:3 traps:1', 'Stand tall and grip hard.')]],
    wrist: [
      [R('Wrist circles', '2 × 10', 'forearms:1', 'Easy range.'), R('Palm press hold', '4 × 20 s', 'forearms:2', 'Press palms together at chest height.')],
      [R('Slow wrist curl', '3 × 12', 'forearms:3', 'Both directions, light weight.'), R('Grip squeeze', '3 × 12', 'forearms:2', 'Hold for two seconds.')],
      [R('Weight shift on hands', '3 × 10', 'forearms:2 shoulders:1', 'On hands and knees, rock forwards.'), R('Farmer’s hold', '3 × 30 s', 'forearms:3', 'Grip hard.')]]
  };
  const STAGES = ['Calm it down', 'Build it up', 'Back to full use'];

  const GOALS = {
    feel: 'Feel good and stay healthy', muscle: 'Build muscle', strength: 'Get stronger', stamina: 'Improve stamina', lose: 'Lose weight',
    race: 'Run a race', rehab: 'Get back after pain or injury'
  };
  const RACES = { '5k': [5, 7, 4], '10k': [10, 14, 8], half: [21.1, 19, 15], marathon: [42.2, 32, 26] }; // distance, longest training run, minimum sensible peak
  const LEVELS = ['New or returning', 'Train now and then', 'Train regularly'];

  // ---------- pain ----------
  function painHist(issue, logs) {
    const h = (issue.checks || []).map(c => ({ t: c.t, p: c.p, ...(c.flare ? { flare: true } : {}) }));
    for (const l of logs) if (l.pains && l.pains[issue.id] != null) h.push({ t: l.at, p: l.pains[issue.id] });
    return h.sort((a, b) => a.t - b.t);
  }
  const painNow = (issue, logs) => { const h = painHist(issue, logs); return h.length ? h[h.length - 1].p : 0; };
  // Expected pain if things settle. Only used for weeks that haven't happened yet.
  function projPain(p, ahead, rising) {
    const a = ahead - (rising ? 1 : 0);
    if (p >= 6) return a < 2 ? p : a < 4 ? 4 : 2;
    if (p >= 3) return a < 3 ? p : a < 6 ? 2 : 1;
    return a < 3 ? p : Math.min(p, 1);
  }
  const limitFor = p => p >= 6 ? 0 : p >= 3 ? 1 : p >= 1 ? 2 : 3;
  const stageFor = p => p >= 6 ? 0 : p >= 3 ? 1 : 2;

  // strain an activity puts on an area; the diagnoses override the general value
  function actStress(issues, a, ar) {
    const v = issues.filter(i => i.area === ar && i.dx).flatMap(i => i.dx.all).map(c => c.acts && c.acts[a]).filter(x => x != null);
    return v.length ? Math.max(...v) : ACTS[a].s[ar] || 0;
  }

  // the diagnoses of an injury, named after the exact muscles when those are known
  function withParts(dx) {
    const all = [dx.id, ...(dx.more || [])].filter(x => P.byId[x]).map(x => { const sel = (dx.part && dx.part[x]) || [], k = P.byId[x]; const vert = dx.ans && dx.ans.vert; return { ...P.harm(k, dx.ans), where: P.whereOf(x, dx.ans, sel), name: P.dress(x, P.nameOf(x, sel, vert, dx.ans), P.harm(k, dx.ans).dam), at: k.vf ? P.vertAt(vert) : k.at, levels: k.vf && vert && vert.length ? vert : null, parts: sel.length ? sel : k.parts }; });
    return { ...dx, c: all[0], all };
  }

  // A tear heals on its own schedule: low pain alone never moves it on. Returns the lowest pain level the plan may assume that week.
  const since = (dx, c, date) => diffD((dx.ans.date && dx.ans.date[c.id]) || fmtD(new Date(dx.t || Date.now())), date) / 7;
  // running and other hard use stay out for the first 12 weeks after a complete tear or an operation
  const fresh = (dx, date) => !!dx && !!dx.all && !dx.full && dx.all.some(c => c.gate && since(dx, c, date) < 12);
  function hold(dx, date) {
    if (!dx || !dx.all) return 0;
    return Math.max(0, ...dx.all.map(c => {
      if (!c.dam || c.dam === 'irr' || dx.full) return 0;
      const wk = since(dx, c, date);
      if (c.dam === 'part' && !c.fx) return wk < (c.id === 'acl' || c.id === 'pcl' ? 12 : 6) ? 3 : 0;
      return !dx.checked || wk < 6 ? 6 : 3;
    }));
  }

  // Broken bones, complete tears and anything urgent. 2: nothing that uses the limb. 1: easy use only. 0: normal rules.
  const LEGS = ['knee', 'hip', 'hamstring', 'shin', 'achilles', 'foot'], ARMS = ['shoulder', 'elbow', 'wrist'];
  function lock(i, date) {
    const d = i.dx; if (!d || !d.all || d.full) return null;
    const g = d.all.filter(c => c.gate || (!d.checked && (c.ref === 'urgent' || c.clear))); if (!g.length) return null;
    const wk = Math.min(...g.map(c => c.gate ? since(d, c, date) : 0)), lv = !d.checked || (g.some(c => c.gate) && wk < 6) ? 2 : wk < 12 ? 1 : 0;
    return lv ? { lv, part: LEGS.includes(i.area) ? 'leg' : ARMS.includes(i.area) ? 'arm' : 'trunk', area: i.area, ok: !!d.checked } : null;
  }
  // what is still fine at level 2, by injured part
  const SAFE = { leg: new Set(['cablerow', 'pulldown', 'dbbench', 'bench', 'dbohp', 'pullover', 'ytw', 'pronepull', 'curl', 'triext', 'Open book rotation']), arm: new Set(['bridge', 'legpress', 'boxsq', 'wallsit', 'calfbw', 'banded', 'Pelvic curl', 'Side kick series', 'Clam', 'Figure-four stretch']), trunk: new Set() };
  const HEAVY = { leg: ['squat', 'hinge', 'lunge', 'calf'], arm: ['hpush', 'vpush', 'hpull', 'vpull', 'arm', 'hinge'], trunk: ['squat', 'hinge', 'lunge', 'hpush', 'vpush', 'hpull', 'vpull', 'core', 'calf', 'arm'] };
  const lockEx = (l, e) => l.lv === 2 ? SAFE[l.part].has(e.id || e.name) : !(e.type === 'w' && HEAVY[l.part].includes(e.pat) && !(l.part === 'trunk' && e.id === 'cablerow'));
  const LOCKACT = { leg: { 2: ['weights'], 1: ['weights', 'cycle', 'swim', 'walk', 'pilates', 'yoga'] }, arm: { 2: ['weights', 'walk'], 1: ['weights', 'walk', 'cycle', 'pilates', 'yoga'] }, trunk: { 2: [], 1: ['weights', 'walk', 'cycle', 'pilates', 'yoga'] } };

  // ---------- weekly mix ----------
  function mix(p) {
    const N = p.days.length, notes = [];
    const acts = p.acts.slice();
    const str = acts.filter(a => a === 'weights' || a === 'pilates');
    let car = acts.filter(a => ACTS[a].kind === 'cardio');
    const soft = acts.filter(a => a === 'yoga');
    const out = [];
    const addS = n => { const s = str.length ? str : ['weights']; for (let i = 0; i < n; i++) out.push(s[i % s.length]); };
    const addO = (n, list) => { for (let i = 0; i < n; i++) out.push(list[i % list.length]); };
    if (p.goal === 'race') {
      const runs = N <= 2 ? N : N === 3 ? 2 : N <= 5 ? 3 : 4, left = N - runs;
      addO(runs, ['run']);
      if (left) { addS(Math.min(left, N >= 6 ? 2 : 1)); }
      const others = car.filter(a => a !== 'run').concat(soft);
      const rest = N - out.length;
      if (rest > 0) addO(rest, others.length ? others : ['walk']);
      if (!acts.includes('run')) notes.push('Running was added because your goal is a race.');
      if (!str.length && left) notes.push('One strength session was added to prepare your legs for the running.');
    } else if (p.goal === 'muscle' || p.goal === 'strength') {
      const others = car.concat(soft, str.filter(a => a !== 'weights'));
      const w = others.length ? (N >= 5 ? 4 : N === 4 ? 3 : Math.min(N, 2)) : N;
      addO(Math.min(w, 5), ['weights']);
      if (N > out.length) addO(N - out.length, others.length ? others : ['walk']);
      if (!acts.includes('weights')) notes.push('Weights were added because your goal needs resistance training.');
    } else {
      const wantS = p.goal === 'stamina' ? (N >= 5 ? 2 : N >= 3 ? 1 : 0) : Math.min(2, Math.ceil(N / 2));
      if (p.goal === 'stamina' && !car.length) { car = ['walk']; notes.push('Brisk walking was added because stamina needs some steady cardio.'); }
      if (p.goal === 'lose' && !car.length) { car = ['walk']; notes.push('Brisk walking was added. It burns energy and is easy to recover from.'); }
      const others = car.concat(soft);
      let s = str.length || p.goal === 'lose' ? wantS : (N >= 3 ? 1 : 0);
      if (!others.length) s = N;
      if (!str.length && s) notes.push('One strength session was added. All major muscles benefit from regular strength work.');
      addS(s);
      if (N > out.length) addO(N - out.length, others);
    }
    return { list: out, notes };
  }

  function schedule(p, list) {
    // Order the chosen weekdays from the plan's first day, long run at the weekend, avoid repeating a type back to back.
    const s0 = parseD(p.start).getDay();
    const days = p.days.map(d => ({ d, off: (d - s0 + 7) % 7 })).sort((a, b) => a.off - b.off);
    const left = {}; list.forEach(a => left[a] = (left[a] || 0) + 1);
    const res = new Array(days.length).fill(null);
    if (left.run) {
      let i = days.findIndex(x => x.d === 0); if (i < 0) i = days.findIndex(x => x.d === 6); if (i < 0) i = days.length - 1;
      res[i] = 'run'; left.run--; res.long = i;
    }
    for (let i = 0; i < res.length; i++) {
      if (res[i]) continue;
      const near = [res[i - 1], res[i + 1]];
      const c = Object.keys(left).filter(a => left[a] > 0).sort((a, b) => (near.includes(a) - near.includes(b)) || left[b] - left[a]);
      res[i] = c[0]; left[c[0]]--;
    }
    return days.map((x, i) => ({ dow: x.d, off: x.off, act: res[i], long: res.long === i }));
  }

  const TPL = {
    full: [['squat', 'hpush', 'hpull', 'hinge', 'core', 'calf', 'arm'], ['hinge', 'vpush', 'vpull', 'lunge', 'core', 'hipab', 'arm'], ['lunge', 'hpush', 'vpull', 'hinge', 'core', 'calf', 'arm']],
    split: [['hpush', 'vpull', 'vpush', 'hpull', 'arm', 'arm', 'core'], ['squat', 'hinge', 'lunge', 'calf', 'core', 'hipab']]
  };
  const REPS = { strength: [10, 8, 6, 5], muscle: [12, 10, 10, 8], x: [12, 12, 10, 8] };

  function roundKg(k) { return k >= 20 ? Math.round(k / 2.5) * 2.5 : Math.max(1, Math.round(k)); }

  // ---------- learn from logs ----------
  function learn(p, logs) {
    const e1 = {}, reps = {}, mult = {}, lastFeel = {}; let pace = [8, 7, 6][p.level], paceKnown = false;
    for (const l of logs) {
      if (l.skipped) continue;
      const f = l.feel || 'right';
      mult[l.act] = clamp((mult[l.act] || 1) * ({ easy: 1.06, right: 1, hard: .95, max: .85 })[f], .55, 1.4);
      lastFeel[l.act] = f;
      for (const it of l.items || []) {
        const ex = EXM[it.ex]; if (!ex || !(it.reps > 0)) continue;
        const rir = it.rir == null ? 3 : it.rir;
        const left = f === 'easy' ? rir + 2 : f === 'right' ? rir : f === 'hard' ? Math.max(0, rir - 1) : 0;
        if (ex.type === 'w' && it.kg > 0) {
          let est = it.kg * (1 + (it.reps + left) / 30) * (f === 'max' ? .95 : 1);
          if (e1[it.ex]) est = clamp(est, e1[it.ex].v * .88, e1[it.ex].v * 1.12);
          e1[it.ex] = { v: est, w: l.w };
        } else if (ex.type !== 'w') {
          const step = ex.type === 't' ? 5 : 1;
          reps[it.ex] = { v: it.reps + ({ easy: 2, right: 0, hard: -1, max: -3 })[f] * step, w: l.w };
        }
      }
      if (l.act === 'run' && l.km > 0 && l.min > 0) { const q = clamp(l.min / l.km, 3.5, 13); pace = paceKnown ? pace * .6 + q * .4 : q; paceKnown = true; }
    }
    return { e1, reps, mult, lastFeel, pace };
  }

  // ---------- build ----------
  function build(p, allLogs, today) {
    const logs = allLogs.filter(l => l.plan === p.id).sort((a, b) => a.at - b.at);
    const byId = Object.fromEntries(logs.map(l => [l.sid, l]));
    const L = learn(p, logs);
    const nowW = Math.floor(diffD(p.start, today) / 7);
    const race = p.goal === 'race' && RACES[p.race];
    const W = race && p.raceDate ? clamp(Math.floor(diffD(p.start, p.raceDate) / 7) + 1, 3, 40) : p.weeks || 14;
    const issues = (p.issues || []).filter(i => !i.done).map(i => {
      const h = painHist(i, logs), n = h.length;
      // a flare-up is planned day by day further down, so the weeks ahead keep the level from before it
      const top = n ? h[n - 1] : null, calm = top && top.flare ? ((h.slice().reverse().find(x => !x.flare) || {}).p ?? Math.min(top.p, 5)) : n ? top.p : 0;
      const f = (i.flares || []).slice(-1)[0], ago = f ? diffD(f.d, today) : 99, fl = f ? { ...f, day: ago + 1, on: ago <= 1, ask: ago >= 2 && !!top && !!top.flare } : null;
      // still clearly sore in the latest test: stay a step back, even if everyday pain is low
      const ts = (i.tests || []).slice(-1)[0], back = !!ts && diffD(fmtD(new Date(ts.t)), today) < 10 && Object.values(ts.r).some(v => v >= 2);
      return { ...i, calm, fl, back, hist: h, dx: i.dx && P && P.byId[i.dx.id] ? withParts(i.dx) : null, hold: i.dx && P && P.byId[i.dx.id] ? hold(withParts(i.dx), today) : 0, pain: n ? h[n - 1].p : 0, rising: n > 1 && !top.flare && h[n - 1].p - h[n - 2].p >= 2 };
    });
    const done = logs.filter(l => !l.skipped);
    const last = done[done.length - 1];
    const gap = last ? diffD(last.date, today) : 0;
    const { list, notes } = mix(p);
    const slots = schedule(p, list);
    const base = Math.max(1.5, p.longest || 0);
    const longHist = [];            // longest run per week, planned or logged
    const growthLvl = [.018, .011, .006][p.level];
    const isBuild = w => w >= 2 && (w - 2) % 4 !== 3;
    const buildsBetween = (a, b) => { let n = 0; for (let i = a + 1; i <= b; i++) if (i < 2 || isBuild(i)) n++; return n; };
    const repTbl = REPS[p.goal] || REPS.x;
    const weeks = [], conflicts = {}; let peakLong = 0;
    // how many weeks each rehab stage has gone well, and how long everything below the waist has been calm
    const held = {}; let calmW = 0, sportW = 0;
    const was = (i, w) => { const e = addD(p.start, w * 7 + 6), l = i.hist.filter(x => fmtD(new Date(x.t)) <= e); return (l[l.length - 1] || i.hist[0] || { p: 0 }).p; };
    const sport = !issues.length ? null : p.sport === undefined ? issues.flatMap(i => i.dx && i.dx.ans ? [].concat(i.dx.ans.sport || []) : []).find(x => P && P.DRILLS[x]) : P && P.DRILLS[p.sport] ? p.sport : null;
    const LOW = ['hip', 'hamstring', 'knee', 'shin', 'achilles', 'foot', 'back'];

    for (let w = 0; w < W; w++) {
      const intro = w < 2, b = intro ? -1 : Math.floor((w - 2) / 4), k = intro ? w : (w - 2) % 4;
      const taper = race ? (w === W - 1 ? 2 : w === W - 2 && W > 5 ? 1 : 0) : 0;
      const deload = !intro && !taper && k === 3;
      const ahead = Math.max(0, w - Math.max(0, nowW));
      const isF = w >= nowW;
      const pain = {}; issues.forEach(i => pain[i.area] = Math.max(pain[i.area] || 0, i.dx && i.dx.all.some(c => c.ref) && !i.dx.checked ? Math.max(6, i.pain) : projPain(i.calm, ahead, i.rising), i.back && !ahead ? 3 : 0, hold(i.dx, addD(p.start, w * 7))));
      const ban = () => new Set(issues.filter(i => i.dx && pain[i.area] >= 2).flatMap(i => i.dx.all.flatMap(c => c.no || [])));
      let banned = ban();
      const stress = (a, ar) => { return actStress(issues, a, ar); };
      const okEx = e => !banned.has(e.id) && !banned.has(e.name) && Object.keys(pain).every(a => (e.s[a] || 0) <= limitFor(pain[a])) && locks.every(l => lockEx(l, e));
      const breakF = gap > 10 && ahead < 1 ? .8 : 1;
      const vol = (intro ? [.75, .88][k] : (1 + b * .08 + k * .05) * (deload ? .65 : 1)) * (taper === 1 ? .7 : taper === 2 ? .45 : 1) * breakF;
      const phase = intro ? 'Introduction' : taper ? 'Taper' : ['Foundation', 'Build', 'Peak'][Math.min(b, 2)] + (b > 2 ? ' ' + (b - 1) : '');
      const phIdx = intro ? 0 : Math.min(3, b + 1);

      const rl = {};
      issues.forEach(i => {
        const real = w < nowW ? Math.max(was(i, w), hold(i.dx, addD(p.start, w * 7))) : pain[i.area], st = stageFor(real), h = held[i.id] && held[i.id].st === st ? held[i.id] : (held[i.id] = { st, n: 0 });
        if (!deload) h.n++;
        const care = i.dx && i.dx.all.some(c => c.gate || c.fx || (c.dam && c.dam !== 'irr') || (c.ref && !i.dx.checked));
        rl[i.id] = st ? Math.min(care ? 1 : 4, Math.floor(Math.max(0, h.n - 1) / 2)) : 0;
      });
      const lows = issues.filter(i => sport !== 'foot' || LOW.includes(i.area));
      const easyNow = lows.every(i => (w < nowW ? was(i, w) : pain[i.area]) < 3 && !hold(i.dx, addD(p.start, w * 7)) && !fresh(i.dx, addD(p.start, w * 7)) && !lock(i, addD(p.start, w * 7)) && !(i.back && !ahead));
      calmW = easyNow ? calmW + 1 : 0; if (!easyNow) sportW = Math.max(0, sportW - 1);
      // two good weeks on each step back to the sport, never a new step in an easier week
      const sportOn = !!sport && easyNow && calmW >= 4 && w >= 6 && !race; if (sportOn && !deload) sportW++;
      const step = sportOn ? Math.min(P.DRILLS[sport].length - 1, Math.floor(Math.max(0, sportW - 1) / 2)) : -1; let hosted = false;

      // activity rules: 6+ replaces, 3-5 reduces
      const locks = issues.map(i => lock(i, addD(p.start, w * 7))).filter(Boolean);
      const raw = new Set(issues.filter(i => fresh(i.dx, addD(p.start, w * 7))).map(i => i.area));
      const status = a => {
        let st = 'ok', why = null;
        const lk = locks.find(l => !LOCKACT[l.part][l.lv].includes(a) && !(l.part === 'trunk' && l.ok && a === 'walk')); if (lk) return { st: 'stop', why: lk.area };
        for (const ar in pain) {
          const s = stress(a, ar);
          if ((s >= 2 && pain[ar] >= 6) || (s >= 3 && raw.has(ar))) return { st: 'stop', why: ar };
          if (s >= 2 && pain[ar] >= 3) { st = 'less'; why = ar; }
        }
        return { st, why };
      };
      const subFor = (a, why) => {
        const pref = p.acts.concat(['cycle', 'walk', 'swim', 'pilates']).filter(x => x !== a && ACTS[x].kind !== 'strength' && status(x).st === 'ok');
        const card = pref.filter(x => ACTS[x].kind === 'cardio');
        const c = (card.length ? card : pref).slice().sort((x, y) => stress(x, why) - stress(y, why));
        return c[0] || (locks.length ? status('weights').st === 'stop' ? 'rest' : 'weights' : 'yoga');
      };

      // running distance this week: never more than 10% past the longest of the last 4 weeks
      const recent = longHist.slice(-4); const l30 = Math.max(recent.length < 4 ? base : base * .5, ...recent, 1.5);
      const rf = L.lastFeel.run;
      let g = rf === 'easy' ? 1.1 : (ahead < 2 && rf === 'hard') ? 1 : (ahead < 2 && rf === 'max') ? .85 : race ? 1.1 : 1.07;
      const cap = race ? race[1] : Math.max(base, Math.min(base * 2.2, p.minutes / L.pace));
      let long = intro ? base * [.8, .95][k] : deload ? l30 * .7 : l30 * g;
      if (taper === 1) long = l30 * .6; if (taper === 2) long = l30 * .35;
      long = Math.min(long * breakF, cap, l30 * 1.1);
      if (status('run').st === 'less') long *= .7;
      const half = x => Math.max(1.5, x >= 10 ? Math.floor(x * 2 + 1e-6) / 2 : Math.floor(x * 10 + 1e-6) / 10);

      const count = {}, sessions = [], weekPain = { ...pain }; let weekRun = 0;
      const nStr = slots.filter(s => s.act === 'weights').length;
      for (const sl of slots) {
        const date = addD(p.start, w * 7 + sl.off), id = `w${w}d${sl.dow}`;
        if (race && p.raceDate && date >= p.raceDate) continue;
        const lg = byId[id];
        if (lg) { // history is frozen as it was planned
          sessions.push({ ...lg.snap, id, date, w, log: lg });
          if (lg.act === 'run' && !lg.skipped) weekRun = Math.max(weekRun, lg.km || (lg.snap && lg.snap.jog) || 0);
          count[sl.act] = (count[sl.act] || 0) + 1; continue;
        }
        // a flare-up: calm it for two days, then ease back in for the rest of the week
        Object.assign(pain, weekPain); issues.forEach(i => { if (!i.fl) return; const d = diffD(i.fl.d, date); if (d >= 0 && d <= 7) pain[i.area] = Math.max(pain[i.area], d <= 1 ? 6 : 3); }); banned = ban();
        let act = (p.swaps || {})[id] || sl.act, from = null, why = null, less = false;
        const st = status(act);
        if (st.st === 'stop') { from = act; why = st.why; act = subFor(act, why); }
        else if (st.st === 'less') { less = true; why = st.why; }
        const n = count[sl.act] = (count[sl.act] || 0) + 1;
        if (act === 'rest') { // nothing is safe yet
          sessions.push({ id, date, w, act: 'walk', planned: sl.act, from, why, less: false, rest: true, title: 'Rest', min: 10, rpe: 1, load: 0, phase, tips: [], items: [{ name: 'Rest today', dose: 'until you’ve been cleared', cue: 'Only do what your doctor has said is fine, such as short walks.', m: {} }] }); continue;
        }
        const s = { id, date, w, act, planned: sl.act, from, why, less, items: [], tips: [] };
        const A = ACTS[act];

        // rehab first
        const reh = [], groups = [];
        issues.forEach(i => {
          if (i.dx && i.dx.all.some(c => c.ref === 'urgent' || c.fx) && !i.dx.checked) return; // no exercises on a broken bone before a go-ahead
          const st = stageFor(pain[i.area]);
          if (i.dx) groups.push({ ids: i.dx.all.map(c => c.id), names: Object.fromEntries(i.dx.all.map(c => [c.id, c.name])), area: i.area, stage: st, pain: i.pain, lv: pain[i.area] > weekPain[i.area] ? 0 : rl[i.id], easy: deload });
          else (issues.length > 1 || i.pain === 0 ? [REHAB[i.area][st][(n + w) % 2]] : REHAB[i.area][st]).forEach(r => reh.push({ ...r, area: i.area, stage: st }));
        });
        if (groups.length) { const c = P.combine(groups, pain, n + w); reh.unshift(...c.items); if (w >= nowW && w < nowW + 8) c.out.forEach(o => { const k = o.name + o.helps; if (!conflicts[k]) conflicts[k] = { ...o, w }; }); }
        const rehCap = issues.length > 1 ? 4 : 3;
        s.items.push(...reh.slice(0, rehCap));
        const rehMin = Math.min(rehCap, reh.length) * 4;

        if (A.kind === 'strength') {
          const tpl = (nStr >= 4 && (p.goal === 'muscle' || p.goal === 'strength')) ? TPL.split : TPL.full;
          const ti = (n - 1 + (nStr === 1 ? w % 2 : 0)) % tpl.length, t = tpl[ti];
          const room = clamp(Math.round((p.minutes - 6 - rehMin) / 8.5), 2, 7);
          const used = new Set();
          for (const pat of t.slice(0, room)) {
            const all = EX.filter(e => e.pat === pat && (p.gear === 'gym' || (p.gear === 'home' ? e.eq !== 'g' : e.eq === 'b')) && !used.has(e.id));
            // beginners start with the simpler variation in the introduction
            const fit = all.filter(e => okEx(e)), twin = { boxsq: 'sit-to-stand', wallsit: 'Wall sit', bridge: 'ridge', sideplank: 'ide plank', wallslide: 'Wall slide', banded: 'Side-lying leg', deadbug: 'Dead bug', calfbw: 'heel raise', copen: 'Copenhagen', pushup: 'Push-up' };
            const fresh = fit.filter(e => !(twin[e.id] && reh.some(r => r.name.includes(twin[e.id]))));
            const okd = fresh.length ? fresh : fit;
            if (!okd.length) { if (all.length) s.tips.push(`No ${({ squat: 'squat', hinge: 'hip hinge', lunge: 'lunge', hpush: 'push', vpush: 'overhead press', hpull: 'row', vpull: 'pulldown', core: 'core', calf: 'calf', hipab: 'hip', arm: 'arm' })[pat]} work today, to rest the sore area.`); continue; }
            let pick = 0; if (okd.length > 1 && ((p.level === 0 && intro && okd[0].eq === 'g' && okd[0].type === 'w') || n === 3 || (n === 4 && tpl === TPL.split))) pick = 1;
            const e = okd[pick]; used.add(e.id);
            const orig = all[pick] || all[0];
            const small = ['calf', 'arm', 'hipab', 'core'].includes(pat);
            let sets = intro || deload || taper ? 2 : (p.goal === 'muscle' && b >= 1 && k >= 1 && !small) ? 4 : 3;
            if (k === 2 && !intro && !taper && !small && p.goal !== 'muscle' && s.items.filter(x => x.ex).length < 2) sets = 4; // the last building week adds a set to the two main lifts
            if ((L.mult.weights || 1) < .88) sets = Math.max(2, sets - 1);
            const rir = intro || deload || taper ? 4 : k === 0 ? 3 : 2;
            const it = { ex: e.id, name: e.name, sets, rir, m: e.m, cue: e.cue, type: e.type };
            if (orig !== e && !okEx(orig)) it.instead = orig.name;
            if (e.type === 'w') {
              it.reps = small ? Math.max(10, repTbl[phIdx] + 2) : repTbl[phIdx];
              const q = L.e1[e.id];
              if (q) it.kg = roundKg(q.v * (1 + growthLvl * buildsBetween(q.w, w)) / (1 + (it.reps + rir) / 30) * (breakF < 1 ? .92 : 1));
            } else {
              const step = e.type === 't' ? 5 : 1, top = e.type === 't' ? 60 : 20, st0 = e.type === 't' ? [20, 30, 40][p.level] : [8, 10, 12][p.level];
              const q = L.reps[e.id];
              it.reps = clamp((q ? q.v + step * Math.ceil(buildsBetween(q.w, w) / 2) : st0 + step * Math.floor(buildsBetween(0, w) / 1.5)), step === 5 ? 10 : 4, top);
              if (deload) it.reps = Math.max(step === 5 ? 10 : 4, it.reps - 2 * step);
            }
            s.items.push(it);
          }
          // too little left after protecting a sore area: fill up from what is still comfortable
          const mainN = () => s.items.filter(i => i.ex).length;
          for (const e of EX) {
            if (mainN() >= Math.min(4, room)) break;
            if (e.eq !== 'b' || used.has(e.id) || !okEx(e)) continue;
            used.add(e.id);
            s.items.push({ ex: e.id, name: e.name, sets: 2, rir: 3, m: e.m, cue: e.cue, type: e.type, reps: e.type === 't' ? 25 : 12 });
          }
          s.min = Math.round((6 + rehMin + s.items.filter(i => !i.rehab).reduce((a, i) => a + i.sets * 2.7, 0)) / 5) * 5;
          s.title = tpl === TPL.split ? (n % 2 ? 'Upper body' : 'Lower body') : 'Full-body strength ' + 'ABC'[ti % 3];
          s.rpe = intro || deload ? 5 : 7;
        } else if (A.kind === 'flow') {
          const min = Math.round(clamp(A.base[p.level] * vol * (L.mult[act] || 1), 15, p.minutes) / 5) * 5;
          const pool = A.list.filter(e => okEx(e)), nItems = Math.min(pool.length, Math.max(3, Math.round((min - rehMin) / 4.5)));
          for (let i = 0; i < nItems; i++) s.items.push({ ...pool[(i + (n - 1) * 3) % pool.length], flow: true });
          s.min = min; s.title = act === 'pilates' ? 'Pilates mat session' : 'Yoga and mobility'; s.rpe = A.rpe;
        } else {
          const quality = !from && !less && !intro && !deload && !taper && issues.every(i => i.pain < 3 && !i.hold) && n === 2 && (p.level > 0 || b >= 1) && (p.goal !== 'rehab');
          if (act === 'run') {
            const km = half(sl.long ? long : quality ? long * .65 : long * .6);
            s.km = km; s.min = Math.round(km * L.pace); s.long = sl.long; s.quality = quality;
            const walkRun = (p.level === 0 && base < 5 && w < 10) || (less);
            const ratio = w < 2 || less ? '1 min run, 1 min walk' : w < 6 ? '3 min run, 1 min walk' : '6 min run, 1 min walk';
            s.title = (sl.long ? 'Long run' : quality ? 'Faster run' : 'Easy run');
            const wu = quality ? 1 : 0;
            if (quality) {
              const reps = clamp(3 + b + Math.min(k, 2), 3, 8), t = b >= 1 ? 3 : 2;
              s.items.push({ name: 'Easy jog', dose: '10 min', cue: 'Loosen up.', m: ACTS.run.m, work: .5 }, { name: 'Brisk intervals', dose: `${reps} × ${t} min, 2 min easy between`, cue: 'Hard enough that you can only say a few words.', m: ACTS.run.m, work: 1.5 }, { name: 'Easy jog', dose: `until ${km} km in total`, cue: 'Finish relaxed.', m: ACTS.run.m, work: .5 });
              s.min = Math.max(s.min, 20 + reps * (t + 2)); s.rpe = 7;
            } else {
              s.items.push({ name: walkRun ? 'Run and walk' : 'Steady running', dose: walkRun ? `${km} km: ${ratio}` : `${km} km`, cue: 'You should be able to talk in full sentences.', m: ACTS.run.m, work: s.min / 12 }); s.rpe = sl.long ? 5 : 4;
            }
            s.move = s.min; s.min += rehMin; weekRun = Math.max(weekRun, km);
          } else {
            const mn = Math.round(clamp(A.base[p.level] * vol * (L.mult[act] || 1) * (n === 1 ? 1.1 : .9) * (less ? .7 : 1), 10, Math.max(15, p.minutes - rehMin)) / 5) * 5;
            s.min = mn + rehMin; s.quality = quality; s.rpe = quality ? 7 : A.rpe;
            s.title = A.name + (quality ? ' intervals' : ', steady');
            const main = Math.max(5, mn - 10);
            if (act === 'swim') {
              const lap = quality ? 50 : 100, c = Math.max(2, Math.round(main / (quality ? 1.8 : [4, 3.2, 2.6][p.level])));
              s.items.push({ name: 'Warm-up, any stroke', dose: '5 min', cue: 'Long, relaxed strokes.', m: A.m, work: .5 }, { name: quality ? 'Faster lengths' : 'Steady swimming', dose: `${c} × ${lap} m, ${quality ? 30 : 20} s rest`, cue: 'Breathe out fully under water.', m: A.m, work: main / 12 }, { name: 'Easy backstroke or kick', dose: '5 min', cue: 'Let your shoulders open.', m: kv('lats:1 glutes:2 quads:2 shoulders:1'), work: .5 });
            } else if (quality) {
              const r = clamp(Math.round(main / 5), 3, 8);
              s.items.push({ name: 'Warm-up', dose: '5 min easy', cue: 'Build gradually.', m: A.m, work: .5 }, { name: 'Hard and easy', dose: `${r} × 3 min hard, 2 min easy`, cue: 'Strong but repeatable. The last should match the first.', m: A.m, work: main / 10 }, { name: 'Cool-down', dose: '5 min easy', cue: 'Let your breathing settle.', m: A.m, work: .3 });
            } else s.items.push({ name: A.name, dose: `${mn} min at talking pace`, cue: 'You should be able to talk in full sentences.', m: A.m, work: mn / 12 });
          }
        }
        // the way back to a sport takes over the long run, or another cardio day
        if (step >= 0 && !hosted && !from && !less && !s.quality && A.kind === 'cardio' && (act === 'run' ? s.long : !slots.some(x => x.act === 'run'))) {
          hosted = true; const d = P.DRILLS[sport][step];
          s.sport = { k: sport, step };
          if (d) {
            const reh = s.items.filter(i => i.rehab), rm = reh.length * 4, main = s.items.filter(i => !i.rehab), full = d[0][1] === '60 min', sc = deload ? .6 : 1;
            const items = d.map(([name, dose, cue]) => ({ name, dose: deload ? dose.replace(/^(\d+)/, (_, x) => Math.max(3, Math.round(x * sc))) : dose, cue, m: { ...ACTS.run.m, adductors: 2 }, work: full ? 4 : 1, drill: true }));
            s.jog = s.km ? long : 0; if (full) { s.items = [...reh.slice(0, 2), ...items]; s.min = Math.round(60 * sc) + Math.min(2, reh.length) * 4; s.move = s.min; s.rpe = 7; }
            else { const warm = s.km ? half(s.km * .6) : 0; if (warm) { s.items = [...reh, { ...main[0], name: 'Easy jog', dose: `${warm} km`, cue: 'Loosen up.' }, ...items]; } else s.items = [...reh, { ...main[0], dose: '10 min at talking pace' }, ...items]; s.move = (warm ? Math.round(warm * L.pace) : 10) + items.reduce((a, i) => a + (+(/^(\d+) min/.exec(i.dose) || [])[1] || 8), 0); s.min = s.move + rm; s.rpe = 6; }
            s.title = { foot: 'Football', racket: 'Racket or throwing drills', jump: 'Ball and jump drills', dance: 'Dance and movement' }[sport]; s.long = false; s.km = 0; weekRun = Math.max(weekRun, s.jog);
          }
        }
        // yoga that found no day of its own: a few minutes after the first session that isn't strength
        if (p.acts.includes('yoga') && !list.includes('yoga') && A.kind === 'cardio' && !sessions.some(x => x.items.some(i => i.flow))) { const pool = ACTS.yoga.list.filter(okEx); if (pool.length) { for (let i = 0; i < Math.min(2, pool.length); i++) s.items.push({ ...pool[(i + w) % pool.length], flow: true }); s.min += 6; } }
        s.load = Math.round(s.min * s.rpe);
        s.phase = phase;
        sessions.push(s);
      }
      if (race && p.raceDate && w === W - 1) sessions.push({ id: 'race', date: p.raceDate, w, act: 'run', planned: 'run', race: true, title: ({ '5k': '5 km race', '10k': '10 km race', half: 'Half marathon', marathon: 'Marathon' })[p.race], km: race[0], min: Math.round(race[0] * L.pace), rpe: 8, load: Math.round(race[0] * L.pace * 8), phase, tips: [], items: [{ name: 'Race day', dose: race[0] + ' km', cue: 'Start slower than you want to. Nothing new today.', m: ACTS.run.m, work: 6 }], log: byId.race });
      longHist.push(isF ? weekRun : Math.max(0, weekRun));
      if (weekRun) peakLong = Math.max(peakLong, weekRun);
      const rehL = issues.reduce((a, i) => { const x = [stageFor(pain[i.area]), rl[i.id]]; return i.dx && (!a || x[0] > a[0] || (x[0] === a[0] && x[1] > a[1])) ? x : a; }, null);
      weeks.push({ w, rehL, sportAt: step >= 0 && hosted ? { k: sport, step } : null, start: addD(p.start, w * 7), end: addD(p.start, w * 7 + 6), phase, deload, taper, intro, sessions, load: sessions.reduce((a, s) => a + (s.load || 0), 0), projected: isF && issues.length > 0 && ahead >= 2 });
    }

    // what is new each week, in plain words
    weeks.forEach((x, w) => {
      const out = x.news = [], prev = weeks.slice(0, w).reverse().find(y => !y.deload); if (w === 0) return out.push('Learn the exercises with easy weights.');
      if (x.taper) return out.push('Less training, so you’re fresh for the race.'); if (x.deload) return out.push('Easier week: fewer sets and shorter sessions, so your body catches up.');
      const ex = y => y.sessions.flatMap(s => s.items.filter(i => i.ex)), A = ex(x), B = ex(prev), a = A.find(i => i.type === 'w'), c = B.find(i => i.type === 'w'), run = y => Math.max(0, ...y.sessions.map(s => s.km || 0)), mode = y => { const i = y.sessions.flatMap(s => s.items).find(i => i.name === 'Run and walk' || i.name === 'Steady running'); return !i ? null : i.name === 'Steady running' ? 0 : +(/: (\d+) min run/.exec(i.dose) || [])[1]; };
      const ma = mode(x), mc = mode(prev), top = l => Math.max(0, ...l.filter(i => i.type === 'w').map(i => i.sets));
      if (a && c && a.reps !== c.reps) out.push(`Strength: sets of ${a.reps}, with heavier weights.`); else if (a && c && top(A) > top(B)) out.push(top(A) > 3 ? 'Strength: one more set on the main lifts.' : 'Strength: three sets instead of two.'); else if (a && c && a.rir < c.rir) out.push('Strength: closer to your limit, with fewer reps left.');
      const nu = [...new Set(A.map(i => i.name))].filter(n => !B.some(i => i.name === n)); if (nu.length) out.push(`New exercises: ${nu.slice(0, 3).map(n => n.replace(/^(?!Romanian|Copenhagen)./, m => m.toLowerCase())).join(', ')}.`);
      if (x.rehL && prev.rehL) { const [s1, l1] = x.rehL, [s0, l0] = prev.rehL; if (s1 > s0) out.push('Rehab: harder exercises, if the pain has settled.'); else if (s1 === s0 && l1 > l0) out.push(['', 'Rehab: more reps and longer holds.', 'Rehab: add weight, and harder versions every other session.', 'Rehab: more reps with the weight.', 'Rehab: one more set.'][l1]); }
      if (ma != null && mc != null && ma !== mc) out.push(ma ? `Running: ${ma} minutes at a time.` : 'Running: no walking breaks.'); else if (run(x) > run(prev) + .04 && !x.sportAt) out.push(`Longest run: ${run(x)} km.`);
      const so = x.sportAt, sp = weeks.slice(0, w).reverse().find(y => y.sportAt); if (so && (!sp || sp.sportAt.step !== so.step)) out.push(`Back to ${{ foot: 'football', racket: 'racket or throwing sports', jump: 'ball sports', dance: 'dance' }[so.k]}, step ${so.step + 1} of ${P.BACK[so.k].length}: ${P.BACK[so.k][so.step].replace(/, 20 minutes$/, '').replace(/^./, m => m.toLowerCase())}.`);
      if (!out.length) out.push('Same as last week. Add a little weight where it feels easy.');
    });
    if (p.acts.includes('yoga') && !list.includes('yoga') && list.some(a => ACTS[a].kind === 'cardio')) notes.push('Your days leave no room for a full yoga session, so a few minutes are added after a cardio session. Add a day to get a full one.');
    if (sport && !race && !weeks.some(x => x.sportAt)) notes.push(!list.some(a => ACTS[a].kind === 'cardio') ? 'To add sport drills, the plan needs a day for running or other cardio. You can add one under “Change your plan”.' : 'Sport drills come into the plan once you’ve had about four calm weeks in a row.');
    const warnings = [];
    if (race) {
      if (peakLong && peakLong < race[2]) warnings.push(`At a safe build-up your longest run reaches ${peakLong} km, and this race calls for at least ${race[2]} km. Choose a later date or a shorter race.`);
      if (peakLong * L.pace > p.minutes * 1.3) warnings.push(`Long runs will take up to ${Math.round(peakLong * L.pace / 10) * 10} minutes, longer than your usual ${p.minutes}.`);
    }
    if (gap > 10) warnings.push(`It’s been ${gap} days since your last session, so this week starts a little lighter.`);
    return { sport, askSport: issues.length > 0 && !race && p.sport === undefined && !sport, weeks, notes, warnings, issues, conflicts: Object.values(conflicts), nowW, W, peakLong, pace: L.pace };
  }

  // ---------- helpers for views ----------
  function muscleLoad(sessions) {
    const o = {};
    for (const s of sessions) for (const it of s.items || []) {
      const vol = it.sets ? it.sets : it.rehab ? 1.5 : it.flow ? 2 : it.work || 1;
      for (const m in it.m) o[m] = (o[m] || 0) + vol * it.m[m] / 3;
    }
    return o;
  }
  const flat = pl => pl.weeks.flatMap(w => w.sessions);
  const dose = it => it.dose || (it.type === 't' ? `${it.sets} × ${it.reps} s` : `${it.sets} × ${it.reps}` + (it.kg ? ` · ${it.kg} kg` : ''));

  // How to do one exercise with a clock: sets, reps or seconds, sides, rest
  function steps(it) {
    const d = it.dose || '', sides = /per side/.test(d) ? ['First side', 'Other side'] : /each way/.test(d) ? ['One way', 'Other way'] : null; let m;
    if (it.sets) return it.type === 't' ? { sets: it.sets, secs: it.reps, rest: 60 } : { sets: it.sets, reps: it.reps, w: it.type === 'w', rest: it.type === 'w' ? 90 : 60 };
    if ((m = /^(\d+) × (\d+) s\b/.exec(d))) return { sets: +m[1], secs: +m[2], sides, rest: Math.min(30, +m[2]) };
    if ((m = /^(\d+) × (\d+) min.*?(\d+) min easy/.exec(d))) return { sets: 1, parts: Array.from({ length: +m[1] * 2 - 1 }, (_, i) => i % 2 ? ['Easy', m[3] * 60] : ['Hard', m[2] * 60]) };
    if ((m = /^(\d+) × (\d+) min a day/.exec(d)) || (m = /^()(\d+) min\b/.exec(d))) return { sets: 1, secs: m[2] * 60, long: true };
    if ((m = /^([\d.]+ km): (\d+) min run, (\d+) min walk/.exec(d))) return { sets: 1, clock: true, text: m[1], loop: [['Run', m[2] * 60], ['Walk', m[3] * 60]] };
    if (/\bkm\b/.test(d) || /^\d+ × \d+ m, /.test(d)) return { sets: 1, clock: true, text: d };
    if ((m = /^(\d+) × (\d+ m)\b/.exec(d))) return { sets: +m[1], text: m[2], sides, rest: 45 };
    if ((m = /^(\d+) breaths × (\d+)/.exec(d))) return { sets: +m[2], text: m[1] + ' breaths', rest: 15 };
    if ((m = /^(\d+) × (\d+)/.exec(d))) return { sets: +m[1], reps: +m[2], sides, rest: 45 };
    if ((m = /^(\d+) (?:slow reps|reps|per side)/.exec(d))) return { sets: 1, reps: +m[1], sides };
    return { sets: 1, text: d };
  }

  // What a log or check-in changed, in plain words
  function changes(a, b, today) {
    const out = [], seen = new Set(), A = Object.fromEntries(flat(a).map(s => [s.id, s]));
    const push = (k, o) => { if (!seen.has(k)) { seen.add(k); out.push(o); } };
    for (const s of flat(b)) {
      const o = A[s.id]; if (!o || s.log || o.log || s.date < today) continue;
      if (o.act !== s.act) push('act' + o.act + s.act, { what: ACTS[o.act].name, from: ACTS[o.act].name, to: ACTS[s.act].name, date: s.date });
      else if (s.km && o.km && s.km !== o.km) push('km' + s.long, { what: s.title, from: o.km + ' km', to: s.km + ' km', date: s.date });
      else if (ACTS[s.act].kind !== 'strength' && !s.km && Math.abs(s.min - o.min) >= 5) push('min' + s.act, { what: s.title.replace(/, steady| intervals/, ''), from: o.min + ' min', to: s.min + ' min', date: s.date });
      const oi = Object.fromEntries(o.items.filter(i => i.ex).map(i => [i.ex, i])), ni = new Set(s.items.map(i => i.ex || i.name));
      for (const it of s.items) {
        if (it.rehab) { if (!o.items.some(x => x.rehab && x.name === it.name)) push('re' + it.name, { what: it.name, from: null, to: `added for your ${it.dx ? (it.dxName || P.byId[it.dx].name).replace(/^(?!Achilles|TFCC)./, m => m.toLowerCase()) : AREAS[it.area].toLowerCase()}`, date: s.date }); continue; }
        if (!it.ex) continue;
        const q = oi[it.ex];
        if (q && it.kg !== q.kg && it.kg) push(it.ex, { what: it.name, from: q.kg ? q.kg + ' kg' : 'find your weight', to: it.kg + ' kg', date: s.date });
        else if (q && it.type !== 'w' && it.reps !== q.reps) push(it.ex, { what: it.name, from: q.reps + (it.type === 't' ? ' s' : ' reps'), to: it.reps + (it.type === 't' ? ' s' : ' reps'), date: s.date });
        else if (!q && it.instead) push('sw' + it.ex, { what: it.instead, from: it.instead, to: it.name, date: s.date });
      }
    }
    return out;
  }

  function food(p, sessions, dayS) {
    const hrs = sessions.reduce((a, s) => a + s.min, 0) / 60;
    const pr = p.goal === 'race' ? 1.8 : p.goal === 'muscle' || p.goal === 'strength' ? 1.8 : p.goal === 'stamina' ? (hrs > 4 ? 1.8 : 1.5) : p.goal === 'rehab' ? 1.6 : 1.4;
    const s = dayS, cardio = s && ACTS[s.act].kind === 'cardio';
    const c = !s ? 3 : !cardio ? 4 : s.min >= 150 || s.race ? 8 : s.min >= 75 ? 6 : s.min >= 45 ? 5 : 4;
    if (p.goal === 'lose') return { pr: 1.6, c: !s ? 2 : !cardio ? 3 : s.min >= 75 ? 5 : s.min >= 45 ? 4 : 3, label: !s ? 'Rest day' : 'Training day' };
    return { pr, c, label: !s ? 'Rest day' : c >= 6 ? 'Long session' : 'Training day' };
  }

  const bmi = p => p.weight && p.height ? p.weight / (p.height / 100) ** 2 : 0;
  // why losing weight isn't a goal this app should help with, if so
  function noLose(p) {
    if (p.goal !== 'lose') return '';
    if (!(p.height >= 130 && p.height <= 230) || !p.weight) return 'Add your height and weight. They’re needed to check that losing weight is safe for you.';
    if ((p.health || []).includes('preg')) return 'Losing weight isn’t a goal here during pregnancy or the first year after. Talk to your midwife or doctor, and choose another goal.';
    if (bmi(p) < 21) return 'You’re already light for your height, so losing weight isn’t a good goal. Choose another one, and talk to a doctor if your weight worries you.';
    return '';
  }

  // weekly weigh-ins: the slope over the last four weeks, so one odd day doesn't count for much
  function weighTrend(p) {
    const all = (p.weights || []).slice().sort((a, b) => a.d < b.d ? -1 : 1), last = all[all.length - 1];
    if (!last) return { all, n: 0 };
    const l = all.filter(x => diffD(x.d, last.d) <= 28), span = diffD(l[0].d, last.d);
    if (l.length < 3 || span < 14) return { all, last, n: l.length };
    const xs = l.map(x => diffD(l[0].d, x.d) / 7), mx = xs.reduce((a, b) => a + b) / l.length, my = l.reduce((a, x) => a + x.kg, 0) / l.length;
    const rate = xs.reduce((a, x, i) => a + (x - mx) * (l[i].kg - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const b = bmi({ ...p, weight: last.kg }), fast = b >= 30 ? 1.2 : b >= 25 ? .75 : .4;
    return { all, last, n: l.length, rate, state: rate < -fast ? 'fast' : rate < -.1 ? 'down' : rate <= .1 ? 'flat' : 'up' };
  }
  const weighDue = (p, today) => { const l = weighTrend(p).last; return p.goal === 'lose' && !noLose(p) && (!l || diffD(l.d, today) >= 7); };

  const api = { weighTrend, weighDue, bmi, noLose, build, steps, hold, lock, actStress, mix, changes, muscleLoad, flat, dose, food, painHist, painNow, projPain, stageFor, MUSCLES, AREAS, ACTS, GOALS, RACES, LEVELS, STAGES, EXM, DOW, addD, diffD, fmtD, parseD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
