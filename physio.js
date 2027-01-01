// Assessment knowledge: where it hurts + answers + home tests -> ranked opinion on the structure.
// Weights are clinical-reasoning defaults, not validated probabilities.
(function (root) {
  const kv = s => Object.fromEntries((s || '').split(' ').filter(Boolean).map(p => { const [k, v] = p.split(':'); return [k, +v]; }));
  // ---- rehab exercises: name | dose | muscles | cue
  const X = Object.fromEntries(`
catcamel|Cat-camel|2 × 8 slow|lowerback:2 abs:1|Small, easy range. It should feel relieving.
birddog|Bird dog|2 × 6 per side|lowerback:2 glutes:2 abs:2|Slide the foot back and keep your pelvis level.
pressup|Prone press-up|2 × 10|lowerback:1|Lie face down and push your chest up, hips stay down. Stop if pain moves down the leg.
walkbreak|Short walk|3 × 5 min a day|glutes:1 calves:1|Little and often beats one long walk.
sideknee|Side plank from the knees|3 × 20 s per side|obliques:3 abductors:2|Straight line from knee to shoulder.
bridgep|Hip bridge with pause|3 × 10|glutes:3 hamstrings:2|Use your buttocks, not your back.
hinge|Light hip hinge|3 × 10|hamstrings:2 glutes:2 lowerback:2|Practise bending with confidence, light weight.
suitcase|Suitcase carry|3 × 30 m per side|obliques:3 forearms:2 lowerback:2|Walk tall with one weight at your side.
kneechest|Knees to chest|2 × 10|lowerback:1|Pull gently and let your lower back round.
ptilt|Pelvic tilt|2 × 12|abs:2|Flatten your back into the floor, then let go.
deadbugr|Dead bug|3 × 8 per side|abs:3 obliques:2|Lower back stays flat.
nglide|Sciatic nerve glide|2 × 10 per side|hamstrings:1|Straighten the knee as you look up. Move, don’t stretch.
hipadd|Knee squeeze and press-out|5 × 10 s each way|adductors:2 abductors:2|Lie with knees bent. Squeeze a pillow, then push out against your hands.
backext|Back extension from the floor|3 × 10|lowerback:3 glutes:2|Lift your chest a few centimetres, hold for two seconds.
glutehold|Side-glute hold, standing|5 × 30 s|abductors:3|Push both feet apart into the floor without moving them.
bandside|Side step with band|3 × 10 per side|abductors:3 glutes:2|Short steps, feet always hip-width or wider.
slhip|Single-leg stand, level hips|4 × 30 s per side|abductors:3 calves:1|Don’t let the hip sink out to the side.
stepctl|Step-up with level hips|3 × 8 per side|abductors:3 glutes:3 quads:2|Slow, pelvis level.
addiso|Ball squeeze|5 × 30 s|adductors:3|Straight legs, ball between the ankles or knees.
addlift|Side-lying inner-thigh lift|3 × 12 per side|adductors:3|Lower leg lifts slowly.
copenh|Short Copenhagen plank|3 × 6 per side|adductors:3 obliques:1|Top knee on a bench. Build up slowly.
psoasiso|Standing knee-lift hold|5 × 20 s|hipflexors:3|Push your knee up into your hand.
psoasband|Slow knee lift with band|3 × 10 per side|hipflexors:3|Three seconds down.
hiprot|Hip rotation, lying|2 × 10 per side|abductors:1 adductors:1|Knees bent, let them fall in and out in a comfortable range.
latlunge|Lateral lunge|3 × 8 per side|adductors:3 glutes:2 quads:2|Sit back into the hip.
clamr|Clam|3 × 12 per side|abductors:3|Pelvis stays still.
glutestr|Figure-four stretch|3 × 30 s|glutes:2|Gentle. Stop if you get tingling.
slhinge|Single-leg hinge|3 × 8 per side|hamstrings:3 glutes:3 abductors:2|Hips stay square.
hamiso|Bridge hold, one-third up|5 × 30 s|hamstrings:3 glutes:2|Low bridge so the hip isn’t bent much.
hamlong|Long-lever bridge|3 × 10|hamstrings:3 glutes:2|Feet further away from you.
slider|Slider curl|3 × 6|hamstrings:3|Slide out slowly, reset.
nordic|Nordic lower|3 × 4|hamstrings:3|Lower as slowly as you can, push back up with your hands.
heeldig|Heel dig hold|5 × 20 s|hamstrings:2|Press your heel into the floor, knee bent.
quadiso|Wall sit hold|4 × 45 s|quads:3|Pain up to 3 of 10 is fine and should ease as you hold.
slr|Straight-leg raise|3 × 10|quads:2 hipflexors:2|Lock the knee before you lift.
tke|End-range knee straightening|3 × 12|quads:3|Band behind the knee, straighten fully and hold.
heelslide|Heel slide|2 × 12|hamstrings:1 quads:1|Bend as far as is comfortable.
slowsts|Slow sit-to-stand|3 × 10|quads:3 glutes:2|Three seconds down.
slowsplit|Slow split squat|4 × 6 per side|quads:3 glutes:2|Three seconds down, three up. Add weight over time.
decline|Single-leg squat to a box|3 × 8 per side|quads:3 glutes:2|Slow and level.
stepdown|Slow step-down|3 × 8 per side|quads:3 abductors:2 glutes:2|Knee over toes, control the last centimetres.
jumpland|Jump and hold|3 × 6|quads:3 calves:2 glutes:2|Land softly and hold for two seconds.
slbridge|Single-leg bridge|3 × 8 per side|glutes:3 hamstrings:2|Keep your hips level.
legraise|Side-lying leg raise|3 × 12|abductors:3|Lead with the heel.
balance|Single-leg balance|3 × 30 s per side|shins:2 calves:2 abductors:2|Turn your head to make it harder.
calfhold|Calf hold|5 × 45 s|calves:3|Both feet, halfway up, holding steady.
seatheel|Seated heel raise|3 × 15|calves:2|Slow up, slow down.
twoheel|Slow two-leg heel raise|3 × 12|calves:3|Three seconds up, three down.
flatheel|Heel raise from flat floor|3 × 12|calves:3|Don’t let the heel drop below the floor. No calf stretching.
bentheel|Bent-knee heel raise|3 × 15|calves:3|Targets soleus, the deep calf muscle.
oneheel|Single-leg heel raise|3 × 10 per side|calves:3|Full height every time.
stepheel|Heel raise off a step|3 × 12|calves:3|Lower below the step, slowly.
pogo|Small pogo hops|3 × 15|calves:3 shins:1|Low and quiet. Skip if it’s sore the next morning.
toeraise|Toe raise against a wall|3 × 15|shins:3|Lean on the wall and lift your toes.
tibband|Foot turn-in with band|3 × 12|calves:2 shins:1|Trains tibialis posterior. Slow return.
perband|Foot turn-out with band|3 × 12|calves:1 shins:2|Trains the peroneals. Slow return.
anklepump|Ankle circles and pumps|2 × 15|calves:1 shins:1|Free, easy movement.
toetowel|Heel raise with toes on a towel|3 × 12|calves:3|Rolled towel under the toes. Three seconds each way.
archstr|Toe pull-back stretch|10 × 10 s|calves:1|Pull your toes back before the first step in the morning.
shortfoot|Short foot|3 × 10|calves:1|Pull the ball of the foot towards the heel, toes relaxed.
sidehop|Side hop and hold|3 × 6 per side|calves:2 abductors:2 quads:1|Land, hold for two seconds.
eriso|Isometric outward press|5 × 30 s|cuff:3|Back of the hand into a wall, elbow at your side.
pendulum|Pendulum swing|2 × 30 s|shoulders:1 cuff:1|Lean forward and let the arm hang.
erband|Band external rotation|3 × 12|cuff:3 shoulders:1|Elbow tucked, slow return.
scaption|Raise in a V, light weight|3 × 10|shoulders:3 cuff:2|Thumbs up, to shoulder height.
er90|External rotation at 90 degrees|3 × 10|cuff:3 shoulders:2|Light band, arm out to the side.
wallsl|Wall slide|3 × 10|cuff:2 traps:2 shoulders:1|Reach up without shrugging.
pushplus|Push-up plus|3 × 10|chest:2 cuff:2|Push the floor away at the top.
bicepiso|Biceps hold|5 × 30 s|biceps:3|Elbow at 90 degrees, hold steady.
curlslow|Slow curl|3 × 10|biceps:3|Three seconds down.
tablesl|Table slide|2 × 12|shoulders:1|Slide your hand forward along a table.
ersti|Outward rotation stretch|3 × 30 s|cuff:1|Stick in both hands, push the sore arm gently outwards.
bandapart|Band pull-apart|3 × 15|cuff:3 traps:2|Arms straight.
plankshift|Weight shift on hands|3 × 10|shoulders:2 cuff:2 forearms:1|On hands and knees, rock slowly side to side.
wristext|Wrist-up hold|5 × 30 s|forearms:3|Forearm on a table, palm down, hold a light weight.
wristexte|Slow wrist lower, palm down|3 × 12|forearms:3|Help up with the other hand, lower for three seconds.
wristflex|Wrist-curl hold|5 × 30 s|forearms:3|Forearm on a table, palm up.
wristflexe|Slow wrist lower, palm up|3 × 12|forearms:3|Lower for three seconds.
rotham|Forearm rotation|3 × 10|forearms:2|Hold a hammer by the end.
farmer|Farmer’s hold|3 × 30 s|forearms:3 traps:1|Stand tall and grip hard.
hammer|Hammer curl|3 × 10|biceps:2 forearms:3|Thumbs up.
triiso|Triceps push-down hold|5 × 30 s|triceps:3|Press your fist into a table.
tribands|Slow triceps extension|3 × 12|triceps:3|Three seconds back up.
uglide|Ulnar nerve glide|2 × 8|forearms:1|Move, don’t stretch. No tingling allowed.
mglide|Median nerve and tendon glides|2 × 10|forearms:1|Fist, hook, straight fingers. Smooth movement.
thumbiso|Thumb hold|5 × 20 s|forearms:2|Push the thumb gently into your other hand.
thumbe|Slow thumb lift with band|3 × 12|forearms:2|Slow return.
grip|Grip squeeze|3 × 12|forearms:2|Soft ball, hold for two seconds.
wristneut|Neutral wrist hold|5 × 20 s|forearms:2|Wrist straight, light weight, thumb up.
chintuck|Chin tuck|2 × 10|neck:2|Make a double chin, no strain.
neckrot|Easy neck rotation|2 × 8 per side|neck:1 traps:1|Comfortable range only.
neckiso|Neck isometrics|3 × 15 s each way|neck:3|Press into your hand, no movement.
deepneck|Lying head nod and lift|3 × 8|neck:3|Nod first, then lift 1 cm.
levstr|Armpit look stretch|3 × 30 s|neck:1 traps:1|Look towards your armpit and pull gently.
shrug|Shrug with slow lower|3 × 10|traps:3|Light weight, three seconds down.
lyingy|Lying Y raise|3 × 10|traps:3 cuff:2|Shoulder blades down.
nrootg|Arm nerve glide|2 × 8|neck:1|Arm out to the side, tilt your head towards it as you straighten the elbow.
thorot|Open book rotation|2 × 8 per side|obliques:1 cuff:1|Let your eyes follow your hand.`.trim().split('\n').map(l => { const [id, name, dose, m, cue] = l.split('|'); return [id, { name, dose, m: kv(m), cue, rehab: true }]; }));

  const yn = (id, q, y, n) => ({ id, q, o: [['y', 'Yes', y], ['m', 'Sometimes'], ['n', 'No', n], ['u', 'Not sure']] });
  const tt = (id, q, y, n) => ({ ...yn(id, q, y, n), test: true });
  const ON = { id: 'on', q: 'How did it start?', o: [['pop', 'Suddenly, in one movement', 'It started suddenly in one movement'], ['fall', 'After a fall, twist or knock', 'It started after a fall, twist or knock'], ['load', 'Gradually, after doing more than usual', 'It came on after doing more than usual'], ['slow', 'Gradually, for no clear reason', 'It came on slowly for no clear reason']] };
  const PAT = { id: 'pat', q: 'How does it behave when you’re active?', o: [['warm', 'Stiff at first, then eases', 'It’s stiff at first and eases as you warm up'], ['worse', 'Builds the longer I go', 'It builds the longer you go'], ['sharp', 'Sharp in certain movements', 'It’s sharp in certain movements'], ['const', 'Aches most of the time', 'It aches most of the time']] };
  const NV = yn('nv', 'Any tingling, numbness or shooting pain away from the spot?', 'There’s tingling, numbness or shooting pain', 'There’s no tingling or numbness');

  // spot: id, label, view, x, y (right half of the figure). structure path: [view, d, width]
  // cond: id, name, clinical name, structure paths, prior, weights, what, easy, time, stages, opt{no: exercises to avoid, acts, ref}
  const c = (id, name, clin, at, prior, w, what, easy, time, st, opt = {}) => ({ id, name, clin, at, prior, w: Object.fromEntries(w.split(' ').map(t => { const m = t.match(/^(\w+)\.(\w+?)([-]?\d+)$/); return [m[1] + '.' + m[2], +m[3]]; })), what, easy, time, stages: st.split('|').map(s => s.trim().split(' ')), ...opt });
  const CHECK = 'check', URG = 'urgent';
  const FLEX = ['Roll-up', 'Spine twist', 'The hundred', 'Single-leg stretch', 'Child’s pose', 'dead', 'rdl'];
  const VERT = ['Roll-up', 'Spine twist', 'The hundred', 'Single-leg stretch', 'Child’s pose', 'Swimming on the mat', 'dead', 'rdl', 'bsq', 'ohp', 'pronepull'];
  const EXTN = ['Swimming on the mat', 'ohp', 'pronepull'];

  const A = {
    knee: { v: { f: [88, 272, 60, 84], b: [88, 272, 60, 84] },
      spots: [['cap', 'around or behind the kneecap', 'f', 110, 310], ['below', 'just below the kneecap', 'f', 117, 325], ['above', 'just above the kneecap', 'f', 118, 301], ['in', 'on the inner side, at the joint line', 'f', 107, 318], ['inlow', 'on the inner side, a few cm below the joint', 'f', 110, 334], ['out', 'on the outer side', 'f', 128, 314], ['back', 'at the back of the knee', 'b', 117, 316]],
      qs: [ON, PAT, yn('stairs', 'Does it hurt going down stairs?', 'It hurts going down stairs', 'Stairs are fine'), yn('sit', 'Does it ache after sitting with bent knees for a long time?', 'It aches after long sitting', 'Sitting doesn’t bother it'), yn('jump', 'Is jumping, landing or sprinting the worst thing?', 'Jumping and sprinting are worst', 'Jumping isn’t a particular problem'), yn('lock', 'Does it catch, lock or refuse to straighten fully?', 'It catches or locks', 'It doesn’t catch or lock'), yn('swell', 'Did it swell up within a few hours of an injury?', 'It swelled within hours', 'There was no fast swelling'), yn('give', 'Does it give way when you turn or pivot?', 'It gives way when you turn', 'It feels stable'), yn('stiff', 'Are you over 45 with stiffness in the morning that goes within half an hour?', 'You’re over 45 with short morning stiffness', 'There’s no age-related stiffness'),
        tt('squat', 'Do a slow squat. Does it bring on your pain?', 'Squatting brings it on', 'Squatting doesn’t bring it on'), tt('press', 'Press a fingertip on the sore spot. Is one small point clearly sore?', 'One small point is sore to press', 'There’s no single sore point'), tt('bend30', 'Stand on the leg and bend the knee slightly, about 30 degrees, ten times. Does it hurt on the outer side?', 'Repeated slight bending hurts on the outer side', 'Repeated slight bending is fine')],
      conds: [
        c('pfp', 'Kneecap joint', 'Patellofemoral pain', [['f', 'M110 307C110 317 113 322 117 322C122 322 125 317 124 307', 3]], 2, 'spot.cap4 squat.y3 squat.n-4 stairs.y2 sit.y3 on.load1 on.slow1 pat.worse1 press.n1 lock.y-1 swell.y-2 jump.y-1', 'The surface behind the kneecap is overloaded. It hurts most when the knee is bent under load.', 'Deep squats, downhill and long sitting. Shorter, quicker running steps help.', 'Often 6 to 12 weeks', 'quadiso legraise|slowsts bandside|stepdown slbridge'),
        c('patt', 'Patellar tendon', 'Patellar tendinopathy, or jumper’s knee', [['f', 'M117 321L117 333', 5]], 1, 'spot.below5 jump.y3 jump.n-1 press.y2 pat.warm2 on.load2 squat.y1 stairs.y1 sit.y1 swell.y-2', 'The tendon between kneecap and shin bone has had more load than it could recover from.', 'Jumping, sprinting and sudden stops for now. Keep loading it slowly.', 'Often 3 months or more', 'quadiso slr|slowsplit quadiso|decline jumpland'),
        c('quadt', 'Quadriceps tendon', 'Quadriceps tendinopathy', [['f', 'M119 291L117.500 305', 6]], 0, 'spot.above5 squat.y2 press.y2 pat.warm2 on.load2 jump.y1 stairs.y1', 'The tendon just above the kneecap is overloaded, often by heavy or deep squatting.', 'Deep and heavy squats until it settles.', 'Often 3 months or more', 'quadiso slr|slowsplit quadiso|decline jumpland'),
        c('medm', 'Inner meniscus', 'Medial meniscus', [['f', 'M106 318C109 321.500 113 321.500 116 320', 3.5]], 1, 'spot.in4 on.fall2 on.pop2 lock.y3 pat.sharp2 press.y1 squat.y1 stiff.y1 swell.y1 spot.cap-2', 'The cushion on the inner side of the joint is irritated or torn. Many of these settle with training.', 'Deep knee bends with twisting.', 'Often 6 to 12 weeks', 'heelslide slr|slowsts slbridge|stepdown balance'),
        c('latm', 'Outer meniscus', 'Lateral meniscus', [['f', 'M118 320C121 321.500 125 321.500 128 318', 3.5]], 0, 'spot.out3 on.fall2 on.pop2 lock.y3 pat.sharp2 press.y1 squat.y1 swell.y1 bend30.y-1', 'The cushion on the outer side of the joint is irritated or torn.', 'Deep knee bends with twisting.', 'Often 6 to 12 weeks', 'heelslide slr|slowsts slbridge|stepdown balance'),
        c('itb', 'Iliotibial band', 'Iliotibial band syndrome', [['f', 'M136 268C134 290 131 304 128 326', 3.5]], 1, 'spot.out4 pat.worse3 bend30.y3 on.load2 lock.y-2 on.fall-2 squat.n1', 'The band on the outside of the thigh is irritated where it crosses the knee. Typical in runners, at a predictable distance.', 'Downhill running and long runs. Stop before the pain starts.', 'Often 4 to 8 weeks', 'legraise clamr|bandside slbridge|stepdown slhip'),
        c('mcl', 'Inner knee ligament', 'Medial collateral ligament', [['f', 'M108 300L109 334', 3.5]], 0, 'spot.in3 on.fall4 press.y2 lock.y-1 give.y1 on.slow-3 on.load-2', 'The ligament on the inner side was stretched when the knee was forced inwards.', 'Sideways and twisting movements.', 'Often 2 to 8 weeks when mild', 'heelslide slr|slowsts balance|stepdown latlunge'),
        c('pes', 'Pes anserine tendons', 'Pes anserine tendinopathy or bursitis', [['f', 'M106 312C106 324 109 330 114 334', 3.5]], 0, 'spot.inlow5 stairs.y1 press.y3 on.load2 on.slow1 lock.y-2', 'Three tendons from the inner thigh and hamstring attach here, and the area is irritated.', 'Hills and lying with the knees pressed together.', 'Often 4 to 8 weeks', 'addiso heeldig|hamlong slowsts|slbridge stepdown'),
        c('koa', 'Knee joint surface', 'Knee osteoarthritis', [['f', 'M107 318L128 318', 5]], 0, 'stiff.y7 stiff.n-3 stairs.y1 on.slow3 pat.warm1 pat.const1 spot.in1 spot.cap1 squat.y1 on.fall-1', 'The joint has become more sensitive to load with age. Strength training is the main treatment.', 'Sudden jumps in load. Regular movement is good for it.', 'Improves over 2 to 3 months of training', 'slr quadiso|slowsts bridgep|stepctl balance', { acts: { cycle: 0, run: 2 } }),
        c('acl', 'Front cruciate ligament', 'Possible anterior cruciate ligament tear', [['f', 'M112 316L122 306', 4]], 0, 'spot.back-2 swell.y5 give.y4 on.pop3 on.fall3 swell.n-3 give.n-2 on.load-4 on.slow-4', 'A pop or twist, fast swelling and giving way together suggest a ligament tear inside the joint.', 'All pivoting and jumping until it has been examined.', 'Depends on what the examination shows', 'heelslide slr|slowsts balance|stepdown slbridge', { ref: CHECK, why: 'A possible ligament tear needs a hands-on examination, and perhaps a scan.' }),
        c('pcl', 'Rear cruciate ligament', 'Possible posterior cruciate ligament tear', [['b', 'M112 306L122 318', 4]], 0, 'spot.back5 swell.y3 swell.n-3 give.y2 on.fall4 on.pop1 on.load-4 on.slow-4', 'The ligament that stops the shin from sliding backward may be torn. It often comes from a blow to the front of a bent knee.', 'Deep knee bends, heavy hamstring work and pivoting until it has been examined.', 'Depends on what the examination shows', 'quadiso slr|slowsts balance|stepdown bandside', { ref: CHECK, why: 'A possible ligament tear needs a hands-on examination, and perhaps a scan.' }),
        c('lcl', 'Outer knee ligament', 'Lateral collateral ligament', [['f', 'M128 302L130 328', 3.5]], 0, 'spot.out3 on.fall4 press.y2 give.y2 lock.y-1 bend30.y-2 on.slow-3 on.load-3', 'The ligament on the outer side was stretched when the knee was forced outward.', 'Sideways and twisting movements.', 'Often 3 to 8 weeks when mild', 'heelslide slr|slowsts balance|stepdown bandside'),
        c('popl', 'Tendons at the back of the knee', 'Distal hamstring or popliteus tendinopathy', [['b', 'M127 296L127 324', 3.5], ['b', 'M108 296L108 324', 3.5]], 0, 'spot.back5 on.load2 pat.warm1 press.y1 squat.y1', 'A tendon that crosses the back of the knee is irritated.', 'Sprinting and downhill running.', 'Often 4 to 10 weeks', 'heeldig bridgep|hamlong twoheel|slider slbridge')] },

    back: { cap: 1, v: { b: [56, 138, 88, 104] },
      spots: [['mid', 'in the middle of the lower back', 'b', 89.5, 191], ['side', 'beside the spine, on one side', 'b', 111, 180], ['flank', 'higher up, in the muscle on one side', 'b', 118, 166], ['dimple', 'at the dimple above the buttock', 'b', 109, 204], ['butt', 'deep in the buttock', 'b', 121, 226]],
      qs: [ON, yn('leg', 'Does pain or tingling go down below the knee?', 'It goes down below the knee', 'It doesn’t go below the knee'), yn('sit', 'Is sitting for a while worse than walking?', 'Sitting is worse than walking', 'Sitting is no worse than walking'), yn('stand', 'Is standing or walking worse, and does sitting down ease it?', 'Standing or walking is worse and sitting eases it', 'Standing isn’t a problem'), yn('cough', 'Does coughing or sneezing make it worse?', 'Coughing makes it worse', 'Coughing doesn’t change it'), yn('roll', 'Does it catch when you turn over in bed or get out of a car?', 'It catches when you turn over in bed', 'Turning over in bed is fine'), yn('old', 'Are you over 60?', 'You’re over 60', 'You’re under 60'),
        { id: 'vf', q: 'Has anyone found something wrong with a vertebra?', o: [['n', 'No'], ['slip', 'It has slipped', 'You’ve been told that a vertebra has slipped'], ['crack', 'Stress fracture in the arch', 'You’ve been told about a stress fracture in a vertebra'], ['comp', 'It’s fractured or compressed', 'You’ve been told that a vertebra is fractured or compressed'], ['worn', 'Wear, or a disc problem', 'You’ve been told about wear or a disc problem'], ['x', 'Yes, but I don’t remember what', 'You’ve been told about a vertebra problem, but not remembered which']] },
        tt('flex', 'Bend forward slowly ten times. Does it get worse?', 'Repeated bending forward makes it worse', 'Bending forward is fine'), tt('ext', 'Lean back gently, hands on hips. Does it hurt?', 'Leaning back hurts', 'Leaning back is fine'), tt('slr', 'Sit tall and straighten one knee with your toes pulled up. Does it shoot down the leg?', 'Straightening the leg shoots pain down it', 'Straightening the leg is fine'), tt('one', 'Stand on one leg. Does it hurt at the dimple on that side?', 'Standing on one leg hurts at the dimple', 'Standing on one leg is fine'), tt('press', 'Press along the muscle beside the spine. Is it clearly sore?', 'The muscle is sore to press', 'The muscle isn’t sore to press')],
      conds: [
        c('disc', 'Lower lumbar disc', 'Disc-related back pain, probably L4–L5 or L5–S1', [['b', 'M96 193L104 193', 2.6], ['b', 'M96 203.300L104 203.300', 2.6]], 2, 'vf.worn2 spot.mid3 sit.y3 flex.y4 flex.n-3 cough.y3 ext.n1 on.pop2 stand.y-2 leg.y-1 slr.y-2 press.y-1 one.y-1', 'One of the lowest discs is irritated. Bending and sitting load it most.', 'Long sitting, slumping and heavy lifting from the floor, especially early in the morning.', 'Most improve clearly within 6 weeks, some take 3 months', 'pressup walkbreak|birddog bridgep|hinge suitcase', { no: FLEX, acts: { row: 3, cycle: 2, walk: 0, run: 2 } }),
        c('root', 'Nerve root in the lower back', 'Sciatica, L5 or S1 nerve root', [['b', 'M103 194C112 206 120 222 120 244', 3.5]], 1, 'leg.y5 leg.n-5 slr.y4 slr.n-2 cough.y2 sit.y1 flex.y1 spot.butt1 spot.mid1', 'A nerve is irritated where it leaves the spine, so you feel it in the leg.', 'Positions that send pain further down the leg. Pain moving back up towards the spine is a good sign.', 'Often 6 to 12 weeks', 'pressup nglide|birddog walkbreak|bridgep hinge', { no: FLEX, acts: { row: 3, cycle: 2, walk: 0, run: 2 }, note: 'See a doctor if the leg or foot becomes weak.' }),
        c('facet', 'Facet joint', 'Lumbar facet joint pain', [['b', 'M107 178L107 183', 5], ['b', 'M107 188L107 193', 5]], 1, 'vf.worn2 spot.side3 ext.y4 ext.n-3 stand.y2 flex.n1 leg.y-3 sit.y-2 roll.y1 on.slow1', 'The small joints at the back of the spine are irritated. They dislike arching.', 'Leaning back, long standing and overhead work.', 'Often 4 to 8 weeks', 'kneechest ptilt|deadbugr sideknee|bridgep suitcase', { no: EXTN, acts: { cycle: 0, swim: 1, run: 2 } }),
        c('muscle', 'Back muscle', 'Strain of erector spinae or quadratus lumborum', [['b', 'M110 158L108 200', 6]], 1, 'spot.side1 spot.flank4 press.y3 press.n-2 on.pop2 on.load3 flex.y1 leg.y-4 cough.y-1', 'The long muscle beside the spine was overloaded and is guarding.', 'Heavy lifting for a week or two. Keep moving.', 'Often 1 to 4 weeks', 'catcamel birddog|sideknee bridgep|hinge backext'),
        c('sij', 'Sacroiliac joint', 'Sacroiliac joint pain', [['b', 'M107 200L111 212', 4.5]], 0, 'spot.dimple5 one.y3 roll.y2 leg.y-3 spot.mid-3 on.fall1 stand.y1 flex.y-1', 'The joint between the spine and the pelvis is irritated.', 'Standing on one leg, crossing your legs and uneven loads.', 'Often 6 to 12 weeks', 'hipadd bridgep|clamr birddog|slbridge stepctl'),
        c('lis', 'Slipped vertebra', 'Spondylolisthesis', [['b', 'M96 198L104 198', 6]], 0, 'vf.slip14 ext.y2 stand.y2 leg.y1', 'One vertebra sits slightly forward on the one below. Many people have this without pain, and it often does well with strength training.', 'Leaning back, heavy overhead lifting and heavy back loading.', 'Often 3 months or more of training', 'ptilt hipadd|deadbugr sideknee|bridgep suitcase', { no: VERT, acts: { run: 2, row: 3, swim: 1, cycle: 1, walk: 0 }, ref: CHECK, clear: true, vf: 'slip', why: 'Ask whoever found the slipped vertebra how stable it is and what you’re allowed to lift.' }),
        c('pars', 'Stress fracture in a vertebra', 'Spondylolysis', [['b', 'M96 198L104 198', 6]], 0, 'vf.crack14 ext.y3 on.load1 one.y1', 'A small stress fracture in the arch at the back of the vertebra. Repeated arching and rotation load it.', 'Leaning back, jumping, and arching under load.', 'Often 3 months or more', 'ptilt hipadd|deadbugr sideknee|bridgep suitcase', { no: VERT, acts: { run: 3, row: 3, swim: 1, cycle: 1, walk: 0 }, ref: CHECK, clear: true, vf: 'crack', why: 'Ask whether it has healed and when you may run, jump and lift.' }),
        c('vcomp', 'Fractured vertebra', 'Vertebral compression fracture', [['b', 'M96 198L104 198', 6]], 0, 'vf.comp14 on.fall2 flex.y2', 'The front of the vertebra has been compressed. Bending forward under load is what it tolerates least.', 'Bending forward, lifting from the floor and twisting.', 'Often about 3 months to heal', 'hipadd walkbreak|birddog bridgep|sideknee suitcase', { no: VERT, acts: { run: 3, row: 3, swim: 1, cycle: 2, walk: 0 }, ref: CHECK, clear: true, vf: 'comp', why: 'Get a clear yes from a doctor before any loaded training.' }),
        c('vx', 'Unspecified vertebra problem', 'Type not known yet', [['b', 'M96 198L104 198', 6]], 0, 'vf.x14', 'Someone has found something in a vertebra, but what it is decides what you can do. Until you know, the plan avoids heavy bending, arching and impact.', 'Heavy lifting, deep bending, leaning back and jumping.', 'Depends on what it is', 'hipadd walkbreak|deadbugr sideknee|bridgep suitcase', { no: VERT, acts: { run: 2, row: 3, swim: 1, cycle: 1, walk: 0 }, ref: CHECK, clear: true, vf: 'x', why: 'Find the report, or ask for it. You need to know what was found, which level, and what you’re allowed to lift.' }),
        c('sten', 'Spinal canal', 'Lumbar spinal stenosis', [['b', 'M100 172L100 200', 4]], 0, 'old.y4 old.n-5 stand.y5 stand.n-3 leg.y1 ext.y2 sit.y-3 flex.n1', 'The space for the nerves is narrower, so the legs tire when you stand or walk. Bending forward opens it up.', 'Long standing and leaning back. Cycling is usually comfortable.', 'Slow, but training helps', 'kneechest ptilt|deadbugr slowsts|bridgep stepctl', { no: EXTN, acts: { cycle: 0, run: 2, walk: 1 }, ref: CHECK, why: 'Leg symptoms when walking can also come from circulation, so have a doctor confirm it.' })] },

    shoulder: { cap: 1, v: { f: [98, 70, 74, 84], b: [98, 70, 74, 84] },
      spots: [['outer', 'on the outer upper arm', 'f', 153, 114], ['top', 'right on top of the shoulder', 'f', 139, 88], ['front', 'at the front, in the groove', 'f', 143, 106], ['rear', 'at the back of the shoulder', 'b', 143, 104], ['deep', 'deep inside the joint', 'b', 137, 96]],
      qs: [ON, PAT, yn('over', 'Does reaching overhead hurt?', 'Reaching overhead hurts', 'Reaching overhead is fine'), yn('night', 'Does lying on it wake you at night?', 'Lying on it wakes you', 'Nights are fine'), yn('stiff', 'Has it become clearly stiffer over weeks or months?', 'It has become clearly stiffer', 'It hasn’t become stiff'), yn('slip', 'Does it feel like it could slip out, or has it dislocated before?', 'It feels unstable', 'It feels stable'), yn('neck', 'Does moving your neck change the pain?', 'Moving your neck changes it', 'Neck movement doesn’t change it'), NV,
        tt('arc', 'Lift your arm out to the side. Does it hurt mainly in the middle of the range, around shoulder height?', 'It hurts mid-range when you lift the arm sideways', 'There’s no painful mid-range'), tt('rot', 'Elbow at your side, turn your forearm outwards. Does it stop much earlier than the other arm, even if you help it?', 'Outward rotation is much shorter than on the other side', 'Outward rotation is equal on both sides'), tt('weak', 'Can you hold the arm up at shoulder height for five seconds?', 'You can hold the arm up', 'You can’t hold the arm up'), tt('cross', 'Pull the arm across your chest. Does it hurt on top?', 'Pulling the arm across hurts on top', 'Pulling the arm across is fine'), tt('curl', 'Palm up, push up against your other hand. Does it hurt at the front?', 'Resisted lifting with the palm up hurts at the front', 'Resisted lifting is fine')],
      conds: [
        c('supra', 'Supraspinatus tendon', 'Rotator cuff tendinopathy', [['f', 'M124 90C134 88 143 91 149 99', 5]], 2, 'spot.outer3 arc.y4 over.y2 night.y1 on.load2 weak.y1 rot.y-4 on.slow1 spot.deep1 spot.rear-2 neck.y-2 slip.y-1', 'The rotator cuff tendon that starts the arm lift is overloaded. The pain is often felt further down the outer arm.', 'Repeated overhead work and lying on it. Keep using the arm below shoulder height.', 'Often 3 months', 'eriso pendulum|erband scaption|er90 pushplus', { acts: { swim: 3, row: 1 } }),
        c('infra', 'Infraspinatus tendon', 'Rotator cuff tendinopathy, rear part', [['b', 'M116 112C128 108 140 104 149 101', 5]], 0, 'spot.rear5 over.y1 on.load2 night.y1 arc.y1 rot.y-3 neck.y-2', 'The cuff tendon that turns the arm outwards is overloaded. Common with throwing and swimming.', 'Throwing, serving and hard swimming.', 'Often 3 months', 'eriso pendulum|erband bandapart|er90 pushplus', { acts: { swim: 3 } }),
        c('biceps', 'Long biceps tendon', 'Biceps tendinopathy at the shoulder', [['f', 'M143 92C144 102 146 112 147 128', 4]], 0, 'spot.front5 curl.y4 curl.n-2 over.y1 on.load2 rot.y-3', 'The biceps tendon is irritated in its groove at the front of the shoulder.', 'Heavy curls, dips and deep pressing.', 'Often 6 to 12 weeks', 'bicepiso pendulum|curlslow erband|scaption pushplus', { no: ['curl', 'bench', 'dbbench'], acts: { swim: 3, row: 2 } }),
        c('acj', 'Joint on top of the shoulder', 'Acromioclavicular joint', [['f', 'M136 88L142 89.500', 6]], 0, 'spot.top5 cross.y4 cross.n-2 on.fall2 on.load1 arc.y-1', 'The joint between the collarbone and shoulder blade is irritated. Heavy pressing or a fall often starts it.', 'Bench press, dips and reaching across.', 'Often 6 to 12 weeks', 'eriso pendulum|bandapart erband|wallsl scaption', { no: ['bench', 'dbbench', 'pushup'], acts: { swim: 3 } }),
        c('frozen', 'Shoulder joint capsule', 'Frozen shoulder', [['f', 'M137 94C133 104 137 114 145 115', 4], ['b', 'M137 94C133 104 137 114 145 115', 4]], 0, 'rot.y5 rot.n-5 stiff.y4 stiff.n-2 night.y2 spot.deep2 on.slow2 on.load-1', 'The capsule around the joint has tightened, so the arm stops early in every direction.', 'Forcing it. Move often within what is comfortable.', 'Slow, often 1 to 3 years, but it usually improves', 'pendulum tablesl|ersti tablesl|wallsl erband', { ref: CHECK, why: 'A doctor can confirm it and discuss an injection, which can help early on.', acts: { swim: 3, row: 2 } }),
        c('insta', 'Front of the joint socket', 'Shoulder instability or labrum irritation', [['f', 'M135 96C133 101 134 107 138 111', 4]], 0, 'slip.y5 slip.n-3 on.fall3 on.pop2 spot.deep2 rot.y-3 pat.sharp1', 'The joint moves more than its stabilisers can control.', 'Arm out and turned back, as in a throw.', 'Often 3 months or more', 'eriso plankshift|erband bandapart|er90 pushplus', { acts: { swim: 3 } }),
        c('tear', 'Torn rotator cuff tendon', 'Possible rotator cuff tear', [['f', 'M124 90C134 88 143 91 149 99', 5]], 0, 'weak.n6 weak.y-5 on.fall3 on.pop2 night.y1 over.y1 on.load-2', 'Sudden weakness suggests that the tendon has torn rather than just become sore.', 'Lifting with that arm until it has been examined.', 'Depends on what the examination shows', 'pendulum tablesl|eriso wallsl|erband scaption', { ref: CHECK, why: 'If you can’t hold the arm up, have it examined within days.', acts: { swim: 3, row: 3 } }),
        c('ref', 'Nerve in the neck', 'Pain referred from the neck', [['b', 'M102 74C110 84 124 88 138 92', 3.5]], 0, 'neck.y5 neck.n-2 nv.y4 arc.y-2 over.y-1 spot.rear1', 'The shoulder may be innocent. Neck movement changes the pain, which points to a nerve higher up.', 'Long periods with your head forward.', 'Often 6 to 12 weeks', 'chintuck neckrot|nrootg deepneck|bandapart lyingy')] },

    achilles: { v: { b: [92, 314, 54, 116] },
      spots: [['mid', 'on the tendon, 2 to 6 cm above the heel', 'b', 118, 384], ['ins', 'right at the heel bone', 'b', 117, 403], ['incalf', 'in the upper inner calf', 'b', 110, 342], ['outcalf', 'in the upper outer calf', 'b', 126, 340], ['deep', 'low and deep in the calf', 'b', 119, 366]],
      qs: [ON, PAT, yn('morn', 'Are the first steps in the morning stiff?', 'The first steps in the morning are stiff', 'Mornings are fine'), yn('snap', 'Did it feel like a kick or a snap at the back of the leg?', 'It felt like a kick or a snap', 'There was no snap'), yn('shoe', 'Does the back of a shoe rubbing on the heel hurt?', 'Shoes rubbing on the heel hurt', 'Shoes don’t bother it'), yn('hill', 'Is uphill or stretching the calf worst?', 'Uphill or stretching is worst', 'Uphill is no worse'),
        tt('pinch', 'Pinch the tendon between two fingers. Is it sore or thicker than the other side?', 'The tendon is sore or thick to pinch', 'The tendon isn’t sore to pinch'), tt('one', 'Can you rise onto your toes on that leg alone?', 'You can rise on one leg', 'You can’t rise on one leg'), tt('knee', 'Rise onto your toes with a bent knee. Is that worse than with a straight knee?', 'Bent-knee rises are worse', 'Bent-knee rises are no worse')],
      conds: [
        c('mida', 'Achilles tendon, middle part', 'Midportion Achilles tendinopathy', [['b', 'M118 374L117.500 393', 5.5]], 2, 'spot.mid5 morn.y3 pat.warm3 pinch.y3 pinch.n-2 on.load2 snap.y-3 shoe.y-1', 'The tendon has had more load than it could recover from. It needs loading, not rest.', 'Sudden sprints, hills and jumps for now.', 'Often 3 months or more', 'calfhold seatheel|twoheel bentheel|stepheel pogo', { acts: { cycle: 1 } }),
        c('insa', 'Achilles tendon, at the heel', 'Insertional Achilles tendinopathy', [['b', 'M117.500 394L117 407', 6.5]], 1, 'spot.ins5 shoe.y3 hill.y2 morn.y2 pat.warm2 on.load2 snap.y-3', 'The tendon is irritated where it is pressed against the heel bone.', 'Stretching the calf, hills and flat shoes. A small heel lift helps.', 'Often 3 months or more', 'calfhold seatheel|flatheel bentheel|oneheel flatheel', { no: ['Downward dog'], acts: { cycle: 1 } }),
        c('gastroc', 'Inner calf muscle', 'Strain of gastrocnemius, medial head', [['b', 'M110 330C108 340 109 352 112 362', 6]], 0, 'spot.incalf5 spot.outcalf3 on.pop4 snap.y2 pat.sharp2 one.y1 knee.n1 on.slow-2 morn.y-1', 'Some fibres in the big calf muscle have torn, often in a push-off.', 'Sprinting and stretching in the first two weeks.', 'Often 3 to 8 weeks', 'anklepump seatheel|twoheel balance|oneheel pogo'),
        c('soleus', 'Deep calf muscle', 'Soleus strain or overload', [['b', 'M113 356C117 364 121 364 125 356', 6]], 0, 'spot.deep5 knee.y4 pat.worse2 on.load3 snap.y-2 on.slow1', 'The deep calf muscle is overloaded. It comes on gradually during runs and feels tight.', 'Long steady runs and hills until it settles.', 'Often 3 to 8 weeks', 'seatheel anklepump|bentheel twoheel|oneheel pogo'),
        c('rupt', 'Torn Achilles tendon', 'Possible Achilles tendon rupture', [['b', 'M118 374L117.500 393', 5.5]], 0, 'snap.y6 snap.n-6 one.n4 one.y-5 on.pop3 spot.mid2 on.load-3', 'A snap and no strength to rise on your toes suggest that the tendon has torn.', 'Everything on that leg. Don’t stretch or test it.', 'Depends on treatment', 'anklepump|seatheel|twoheel', { ref: URG, why: 'Get it examined today. Early treatment matters.' })] },

    hip: { v: { f: [86, 178, 68, 92], b: [86, 186, 68, 92] },
      spots: [['groin', 'deep in the groin', 'f', 119, 218], ['crease', 'at the front of the hip, where it bends', 'f', 127, 206], ['inner', 'high on the inner thigh', 'f', 107, 238], ['outer', 'on the bony point on the outside', 'f', 139, 224], ['butt', 'deep in the buttock', 'b', 121, 226], ['sit', 'at the sit bone', 'b', 113, 250]],
      qs: [ON, PAT, yn('lie', 'Does lying on that side at night hurt?', 'Lying on that side hurts', 'Lying on that side is fine'), yn('sit', 'Does sitting for a long time bring it on?', 'Long sitting brings it on', 'Sitting is fine'), yn('kick', 'Is changing direction, kicking or spreading the legs worst?', 'Direction changes or kicking are worst', 'Direction changes are fine'), yn('click', 'Does it click, catch or lock deep inside?', 'It clicks or catches deep inside', 'It doesn’t click or catch'), yn('old', 'Are you over 45, with trouble putting on socks?', 'You’re over 45 and socks are difficult', 'Socks are no problem'), NV,
        tt('one', 'Stand on that leg for 30 seconds. Does it hurt on the outside?', 'Standing on one leg brings it on', 'Standing on one leg is fine'), tt('squeeze', 'Lie with knees bent and squeeze your fists between them. Does it hurt in the groin?', 'Squeezing the knees together hurts', 'Squeezing the knees together is fine'), tt('pinch', 'Lie down, pull the knee to your chest and across. Does it pinch in the groin?', 'Pulling the knee across pinches in the groin', 'There’s no pinch when you pull the knee across'), tt('lift', 'Sit and lift the knee against your hand. Does it hurt at the front?', 'Resisted knee lift hurts at the front', 'Resisted knee lift is fine')],
      conds: [
        c('glut', 'Side-glute tendons', 'Gluteal tendinopathy', [['f', 'M134 208L139 223', 5], ['b', 'M128 204L138 224', 5]], 1, 'spot.outer5 one.y4 one.n-1 lie.y3 on.load1 on.slow2 pinch.y-1', 'The tendons on the outside of the hip are overloaded and squeezed against the bone.', 'Crossing your legs, hanging on one hip and stretching the outside. Sleep with a pillow between the knees.', 'Often 2 to 3 months or more', 'glutehold bridgep|bandside slhip|stepctl slhinge', { no: ['Figure-four stretch'] }),
        c('add', 'Inner-thigh tendon', 'Adductor longus tendinopathy or strain', [['f', 'M105 230C109 240 113 252 117 264', 4.5]], 1, 'spot.inner5 squeeze.y4 squeeze.n-3 kick.y3 on.pop2 on.load1 pat.warm1 click.y-1', 'The long inner-thigh muscle is overloaded where it attaches to the pubic bone.', 'Sprints, kicks and wide stances.', 'Often 6 to 12 weeks, less for a mild strain', 'addiso bridgep|addlift hipadd|copenh latlunge'),
        c('psoas', 'Hip flexor', 'Iliopsoas tendinopathy or strain', [['f', 'M107 196C114 206 119 214 121 226', 5]], 0, 'spot.crease5 lift.y4 lift.n-3 spot.groin1 on.load2 on.pop1 kick.y1', 'The muscle that lifts your knee is overloaded, often from sprints, kicks or hills.', 'High knees, sit-ups with straight legs and long strides.', 'Often 4 to 10 weeks', 'psoasiso bridgep|psoasband deadbugr|slhinge latlunge', { no: ['The hundred', 'Roll-up', 'Low lunge with rotation'] }),
        c('fai', 'Hip joint and labrum', 'Hip impingement or labrum irritation', [['f', 'M118 206C116 213 120 220 127 219', 4]], 1, 'spot.groin4 pinch.y4 pinch.n-3 click.y3 sit.y2 old.y-2 squeeze.y-1 pat.sharp1', 'The rim of the hip socket gets pinched when the hip is deeply bent.', 'Deep squats, low chairs and pulling the knee to the chest.', 'Often 3 months', 'hiprot bridgep|clamr slowsts|slhinge latlunge', { no: ['bsq', 'legpress', 'Child’s pose'], acts: { cycle: 1, row: 3 } }),
        c('hoa', 'Hip joint surface', 'Hip osteoarthritis', [['f', 'M123 207C120 213 123 219 129 217', 5]], 0, 'old.y5 old.n-4 spot.groin3 pat.warm1 on.slow3 pinch.y1 on.pop-2 squeeze.y-1', 'The hip joint is more sensitive to load and has lost some rotation. Training is the main treatment.', 'Sudden jumps in load.', 'Improves over 2 to 3 months of training', 'hiprot bridgep|slowsts clamr|stepctl slhip', { acts: { cycle: 0, run: 2 } }),
        c('phs', 'Hamstring tendon at the sit bone', 'Proximal hamstring tendinopathy', [['b', 'M113 248L116 266', 5]], 0, 'spot.sit5 sit.y3 on.load2 pat.warm2 nv.y-1', 'The hamstring tendon is squeezed against the sit bone.', 'Hard chairs, hamstring stretching, hills and speed.', 'Often 3 to 6 months', 'hamiso bridgep|hamlong slider|slhinge slbridge', { no: ['rdl', 'dead', 'Downward dog'], acts: { cycle: 2, row: 3, run: 3 } }),
        c('piri', 'Deep buttock muscle and sciatic nerve', 'Deep gluteal pain, or piriformis syndrome', [['b', 'M106 212C116 216 126 220 137 224', 4.5]], 0, 'spot.butt5 sit.y3 nv.y3 pinch.y1 one.y1', 'A deep buttock muscle is tense and may irritate the sciatic nerve next to it.', 'Long sitting, a wallet in the back pocket.', 'Often 4 to 10 weeks', 'glutestr nglide|clamr bridgep|slhinge bandside')] },

    hamstring: { v: { b: [86, 236, 66, 98] },
      spots: [['high', 'high up, at the sit bone', 'b', 113, 251], ['outm', 'in the middle, towards the outside', 'b', 127, 278], ['inm', 'in the middle, towards the inside', 'b', 109, 280], ['low', 'low down, just above the knee', 'b', 125, 303]],
      qs: [ON, PAT, yn('sprint', 'Did it start in a sprint or a stretch, like a kick or a split?', 'It started in a sprint or big stretch', 'It didn’t start in a sprint'), yn('sit', 'Does sitting on a hard chair hurt?', 'Hard chairs hurt', 'Hard chairs are fine'), yn('bruise', 'Was there a bruise?', 'There was a bruise', 'There was no bruise'), NV, yn('back', 'Does your back or neck position change the pain?', 'Back or neck position changes it', 'Back position doesn’t change it'),
        tt('press', 'Press on it. Is the muscle clearly sore in one place?', 'The muscle is sore in one place', 'The muscle isn’t sore to press'), tt('curl', 'Lie face down and bend the knee against resistance. Does it hurt?', 'Resisted knee bend hurts', 'Resisted knee bend is fine')],
      conds: [
        c('bf', 'Biceps femoris', 'Strain of the outer hamstring', [['b', 'M118 256C124 270 128 288 128 312', 6]], 1, 'spot.outm5 spot.low1 sprint.y3 on.pop3 bruise.y2 press.y3 curl.y3 curl.n-2 nv.y-2', 'The outer hamstring tore some fibres, usually while sprinting.', 'Sprinting and stretching until slow strength work is painless.', 'Often 2 to 8 weeks', 'heeldig bridgep|hamlong slider|slhinge nordic'),
        c('semi', 'Inner hamstrings', 'Strain of semitendinosus or semimembranosus', [['b', 'M112 256C109 274 108 292 108 312', 6]], 0, 'spot.inm5 spot.low1 sprint.y3 on.pop2 bruise.y1 press.y3 curl.y3 curl.n-2 nv.y-2', 'The inner hamstrings were overstretched, often in a kick or a deep stretch.', 'Deep stretches and high kicks.', 'Often 3 to 10 weeks', 'heeldig bridgep|hamlong slider|slhinge nordic'),
        c('phs2', 'Hamstring tendon at the sit bone', 'Proximal hamstring tendinopathy', [['b', 'M113 248L116 266', 5]], 1, 'spot.high5 sit.y4 on.load2 pat.warm2 bruise.y-3', 'The tendon is squeezed against the sit bone.', 'Hard chairs, hamstring stretching, hills and speed.', 'Often 3 to 6 months', 'hamiso bridgep|hamlong slider|slhinge slbridge', { no: ['rdl', 'dead', 'Downward dog'], acts: { cycle: 2, row: 3 } }),
        c('avul', 'Hamstring tendon torn off the sit bone', 'Possible proximal hamstring avulsion', [['b', 'M113 248L116 266', 5]], 0, 'spot.high3 bruise.y5 bruise.n-4 on.pop4 sprint.y2 on.load-3 on.slow-4', 'A sudden pop high up with a large bruise can mean that the tendon has come loose.', 'All hamstring load until it has been examined.', 'Depends on what the examination shows', 'heeldig|hamiso bridgep|hamlong', { ref: CHECK, why: 'Have it examined within days. Some of these need surgery, and early is better.' }),
        c('refh', 'Sciatic nerve', 'Pain referred from the back or buttock', [['b', 'M118 246C120 270 119 292 118 316', 3.5]], 0, 'nv.y4 back.y5 back.n-2 press.n3 press.y-2 curl.n2 sprint.y-2 on.slow2 on.pop-1', 'The muscle itself seems fine. The pain follows the nerve.', 'Long sitting and hard hamstring stretching.', 'Often 6 to 12 weeks', 'nglide walkbreak|birddog bridgep|hinge slhinge')] },

    shin: { v: { f: [94, 322, 46, 88] },
      spots: [['inlow', 'along the inner edge, lower half', 'f', 113, 376], ['point', 'one exact point on the bone', 'f', 117, 362], ['outer', 'in the muscle on the outer front', 'f', 124, 350]],
      qs: [ON, PAT, yn('len', 'Is the sore stretch longer than about 5 cm?', 'The sore stretch is longer than 5 cm', 'The sore area is shorter than 5 cm'), yn('rest', 'Does it hurt at rest or at night?', 'It hurts at rest or at night', 'It’s fine at rest'), yn('tight', 'Does the leg get tight and full at the same point in every run, then clear within minutes of stopping?', 'It gets tight at the same point and clears quickly', 'It doesn’t get tight in that way'), NV,
        tt('press', 'Press along the bone. Is there one very sore point?', 'One point on the bone is very sore', 'No single point on the bone stands out'), tt('toe', 'Walk on your heels for 20 steps. Does it bring on the pain?', 'Heel walking brings it on', 'Heel walking is fine'), yn('hop', 'Would a small hop hurt right on the bone? Don’t test it if walking already hurts.', 'Hopping hurts right on the bone', 'Hopping doesn’t hurt on the bone')],
      conds: [
        c('mtss', 'Inner edge of the shin bone', 'Medial tibial stress syndrome, or shin splints', [['f', 'M113 352C112 366 113 380 115 394', 4]], 2, 'spot.inlow5 len.y4 len.n-3 on.load2 pat.warm1 pat.worse1 press.n1 rest.y-3 hop.y-1', 'The bone surface and the calf attachments along it are overloaded, usually by more running.', 'Hard surfaces and jumps in distance.', 'Often 4 to 12 weeks', 'seatheel tibband|twoheel balance|oneheel pogo'),
        c('sfx', 'Shin bone', 'Possible stress fracture of the tibia', [['f', 'M114 362L120 362', 5]], 0, 'spot.point5 press.y3 len.n2 len.y-3 rest.y3 hop.y4 hop.n-3 on.load2 pat.warm-2', 'One sore point on the bone, pain with hopping and pain at rest suggest that the bone itself is injured.', 'All running and jumping. Walk only if it’s painless.', 'Often 6 to 12 weeks once unloaded', 'anklepump|seatheel balance|twoheel', { ref: CHECK, why: 'Stop running and get a doctor’s assessment. It may need a scan.' }),
        c('tiba', 'Front shin muscle', 'Tibialis anterior overload', [['f', 'M121 334C125 348 123 366 118 392', 5]], 0, 'spot.outer5 toe.y3 toe.n-2 on.load2 rest.y-1 tight.y-1', 'The muscle that lifts your foot is overworked, often by downhill or fast walking.', 'Downhill and overstriding.', 'Often 2 to 6 weeks', 'anklepump toeraise|toeraise twoheel|balance oneheel'),
        c('cecs', 'Muscle compartment', 'Chronic exertional compartment syndrome', [['f', 'M124 336C128 350 126 364 121 384', 6]], 0, 'tight.y6 tight.n-5 spot.outer2 nv.y3 pat.worse2 rest.y-2', 'The muscle swells inside a tight sheath during exercise. It passes quickly when you stop.', 'Running past the point where it starts.', 'Varies. Changing running style can help', 'toeraise anklepump|twoheel balance|oneheel', { ref: CHECK, why: 'It takes a pressure test to confirm. If the leg stays hard and very painful at rest, go to emergency care.' })] },

    foot: { v: { x: 1 },
      spots: [['heel', 'under the heel, towards the inside', 'sole', 34, 132], ['arch', 'in the arch', 'sole', 32, 92], ['ball', 'under the ball of the foot', 'sole', 42, 42], ['outa', 'at the outer ankle', 'side', 92, 78], ['ina', 'behind the inner ankle', 'side', 68, 64], ['top', 'on top of the foot', 'side', 136, 76]],
      qs: [ON, PAT, yn('morn', 'Are the first steps in the morning the worst?', 'The first steps in the morning are worst', 'Mornings aren’t special'), yn('roll', 'Did you roll the ankle?', 'You rolled the ankle', 'You didn’t roll the ankle'), yn('flat', 'Has the arch become flatter?', 'The arch has become flatter', 'The arch hasn’t changed'), yn('rest', 'Does one point on a bone ache at rest or at night?', 'A point on the bone aches at rest', 'It’s fine at rest'), yn('toes', 'Does it burn or tingle into two toes, like a pebble in the shoe?', 'It burns or tingles into the toes', 'There’s no burning in the toes'),
        tt('one', 'Rise onto your toes on that leg. Does it hurt at the inner ankle, or can’t you?', 'Single-leg toe rise is painful or weak at the inner ankle', 'Single-leg toe rise is fine'), tt('turn', 'Push the foot outwards against your hand. Does it hurt behind the outer ankle?', 'Pushing the foot outwards hurts', 'Pushing the foot outwards is fine'), tt('press', 'Press on the sore place. Is it bone, in one exact point?', 'One exact point on the bone is sore', 'The soreness isn’t on one point of bone')],
      conds: [
        c('pf', 'Plantar fascia', 'Plantar fasciitis, or plantar heel pain', [['sole', 'M36 134C32 110 36 80 44 50', 7]], 2, 'spot.heel5 spot.arch3 morn.y4 morn.n-2 pat.warm2 on.load1 on.slow1 roll.y-2', 'The thick band under the foot is overloaded where it attaches to the heel.', 'Going barefoot on hard floors. Cushioned shoes help.', 'Often 3 to 12 months, usually with steady improvement', 'archstr seatheel|toetowel shortfoot|oneheel toetowel'),
        c('atfl', 'Outer ankle ligament', 'Sprain of the anterior talofibular ligament', [['side', 'M88 72L104 82', 5]], 1, 'spot.outa4 roll.y5 roll.n-5 on.fall3 turn.y-1', 'The ligament at the front of the outer ankle was stretched when you rolled it.', 'Uneven ground and side cuts. A brace or tape helps in sport.', 'Often 2 to 6 weeks, longer for bigger sprains', 'anklepump twoheel|balance perband|sidehop oneheel'),
        c('delt', 'Inner ankle ligament', 'Sprain of the deltoid ligament', [['side', 'M66 62L74 84', 5]], 0, 'spot.ina4 roll.y5 roll.n-5 on.fall3 one.n1 one.y-1 flat.y-2', 'The strong ligament under the inner ankle was stretched when the foot was forced outward.', 'Uneven ground, side cuts and running on tired feet.', 'Often 4 to 10 weeks', 'anklepump seatheel|balance twoheel|oneheel sidehop'),
        c('synd', 'Ligament between the shin bones', 'Possible high ankle sprain, or syndesmosis injury', [['side', 'M88 46L98 52', 5]], 0, 'spot.outa2 spot.top3 roll.y4 roll.n-5 on.fall4 turn.y2 press.n1', 'The ligaments that hold the two shin bones together just above the ankle may be hurt. It heals more slowly than an ordinary sprain.', 'Running, jumping and turning on a planted foot until it has been examined.', 'Often 6 to 12 weeks, longer if it’s unstable', 'anklepump seatheel|twoheel balance|oneheel balance', { ref: CHECK, why: 'A high ankle sprain can be unstable. Get it examined before you load it.' }),
        c('pero', 'Peroneal tendons', 'Peroneal tendinopathy', [['side', 'M78 30C78 60 80 80 104 92', 4]], 0, 'spot.outa4 turn.y5 turn.n-3 on.load2 roll.y1 pat.warm1', 'The tendons behind the outer ankle that hold the foot steady are overloaded.', 'Slanted surfaces and side cuts.', 'Often 6 to 12 weeks', 'anklepump seatheel|perband twoheel|balance sidehop'),
        c('tp', 'Tibialis posterior tendon', 'Tibialis posterior tendinopathy', [['side', 'M70 26C70 56 74 78 110 86', 4]], 0, 'spot.ina5 one.y4 one.n-2 flat.y3 spot.arch1 on.load1 on.slow1', 'The tendon that holds up your arch is overloaded.', 'Long walks in flat shoes. Arch support helps.', 'Often 3 months or more', 'tibband seatheel|tibband twoheel|oneheel balance', { note: 'See a physiotherapist if the arch is getting flatter.' }),
        c('mort', 'Nerve between the toes', 'Morton’s neuroma', [['sole', 'M46 52L50 30', 4]], 0, 'spot.ball4 toes.y5 toes.n-3 press.y-1', 'A small nerve between the long foot bones is squeezed.', 'Narrow shoes and high heels.', 'Often 6 to 12 weeks after changing shoes', 'shortfoot anklepump|shortfoot twoheel|balance oneheel'),
        c('meta', 'Ball of the foot', 'Metatarsalgia', [['sole', 'M28 44C36 38 48 38 56 46', 6]], 0, 'spot.ball5 toes.n2 on.load2 pat.worse2 rest.y-2', 'The joints under the ball of the foot carry more than they like.', 'Thin soles and forefoot running.', 'Often 4 to 10 weeks', 'shortfoot seatheel|toetowel balance|oneheel'),
        c('msfx', 'Long foot bone', 'Possible metatarsal stress fracture', [['side', 'M116 80L152 96', 5]], 0, 'spot.top4 press.y4 press.n-3 rest.y4 on.load3 roll.y-1 spot.ball1', 'One sore point on a bone after more running suggests a bone injury.', 'All running and jumping.', 'Often 6 to 10 weeks once unloaded', 'anklepump|seatheel balance|twoheel', { ref: CHECK, why: 'Stop running and get a doctor’s assessment. It may need a scan.' }),
        c('ext', 'Tendons on top of the foot', 'Extensor tendinopathy', [['side', 'M100 50C116 66 140 80 172 92', 4]], 0, 'spot.top5 on.load2 press.n2 press.y-2 rest.y-2 pat.warm1', 'The tendons that lift your toes are irritated, often by tight laces or hills.', 'Tight laces and steep hills.', 'Often 2 to 6 weeks', 'anklepump toeraise|toeraise twoheel|balance oneheel')] },

    elbow: { v: { f: [128, 136, 58, 76], b: [128, 136, 58, 76] },
      spots: [['out', 'on the outer bony point', 'f', 163, 170], ['in', 'on the inner bony point', 'f', 149, 172], ['front', 'in the crease at the front', 'f', 156, 174], ['tip', 'at the back, on the tip', 'b', 157, 170]],
      qs: [ON, PAT, yn('grip', 'Does gripping or lifting with the palm down hurt?', 'Gripping with the palm down hurts', 'Gripping is fine'), yn('ring', 'Any tingling in the ring and little finger?', 'There’s tingling in the ring and little finger', 'There’s no tingling in the fingers'), yn('lump', 'Is there a soft swelling on the tip?', 'There’s a soft swelling on the tip', 'There’s no swelling on the tip'), yn('snap', 'Did you feel a pop at the front, and has the arm been weaker since?', 'There was a pop and the arm is weaker', 'There was no pop'),
        tt('ext', 'Arm straight, palm down. Push your hand up against resistance. Does it hurt on the outside?', 'Pushing the hand up hurts on the outside', 'Pushing the hand up is fine'), tt('flex', 'Arm straight, palm up. Curl your wrist against resistance. Does it hurt on the inside?', 'Curling the wrist hurts on the inside', 'Curling the wrist is fine'), tt('push', 'Push down as if getting up from a chair. Does it hurt at the back?', 'Pushing down hurts at the back', 'Pushing down is fine')],
      conds: [
        c('ecrb', 'Wrist extensor tendon', 'Tennis elbow, extensor carpi radialis brevis', [['f', 'M163 168C166 178 168 188 169 200', 4]], 2, 'spot.out5 ext.y4 ext.n-3 grip.y3 on.load2 on.slow1 ring.y-1', 'The tendon that lifts your wrist is overloaded at the outer elbow.', 'Lifting with the palm down and hard gripping.', 'Often 3 to 12 months, usually with steady improvement', 'wristext grip|wristexte rotham|hammer farmer', { acts: { row: 3 } }),
        c('cfo', 'Wrist flexor tendon', 'Golfer’s elbow, common flexor tendon', [['f', 'M150 172C154 182 160 192 164 204', 4]], 0, 'spot.in5 flex.y4 flex.n-3 on.load2 grip.y1 ring.y-1', 'The tendon that bends your wrist is overloaded at the inner elbow. Common with pull-ups and climbing.', 'Pull-ups, heavy rows and climbing.', 'Often 3 to 6 months', 'wristflex grip|wristflexe rotham|hammer farmer', { no: ['pulldown', 'curl'], acts: { row: 3 } }),
        c('ucl', 'Inner elbow ligament', 'Sprain of the ulnar collateral ligament', [['f', 'M150 170L155 182', 4]], 0, 'spot.in4 on.pop4 on.fall3 flex.n3 flex.y-2 ext.n1 ring.y-1 on.slow-2', 'The ligament on the inner side was stretched, usually by throwing or by a fall on the hand.', 'Throwing, and lifting with the elbow pushed inward.', 'Often 6 to 12 weeks when partial', 'grip wristflex|wristflexe rotham|hammer farmer'),
        c('ulnar', 'Ulnar nerve', 'Cubital tunnel syndrome', [['b', 'M148 156C150 168 153 176 158 190', 3.5]], 0, 'ring.y6 ring.n-4 spot.in3 pat.const1', 'The nerve behind the inner elbow, your funny bone, is irritated.', 'Leaning on the elbow and sleeping with it bent.', 'Often 6 to 12 weeks', 'uglide grip|uglide wristflexe|farmer hammer', { note: 'See a doctor if the hand gets weak.' }),
        c('trit', 'Triceps tendon', 'Triceps tendinopathy', [['b', 'M152 154L157 169', 5]], 0, 'spot.tip4 push.y4 push.n-2 lump.y-3 on.load2', 'The triceps tendon is overloaded where it attaches to the elbow tip.', 'Dips, heavy pressing and lockouts.', 'Often 2 to 3 months', 'triiso grip|tribands hammer|pushplus farmer', { no: ['triext', 'bench', 'dbbench', 'pushup'] }),
        c('burs', 'Bursa on the elbow tip', 'Olecranon bursitis', [['b', 'M157 170L157.500 171', 9]], 0, 'spot.tip3 lump.y6 lump.n-4 push.n1 on.fall1', 'The small cushion over the elbow tip is swollen.', 'Leaning on it.', 'Often 2 to 6 weeks', 'grip|hammer grip|farmer', { note: 'If it’s hot, red or you have a fever, see a doctor the same day.' }),
        c('bic', 'Biceps tendon at the elbow', 'Biceps tendinopathy at the elbow', [['f', 'M152 160L157 176', 4.5]], 0, 'spot.front5 on.load2 pat.warm1 snap.y-3', 'The biceps tendon is overloaded where it crosses the elbow.', 'Heavy curls and chin-ups.', 'Often 2 to 3 months', 'bicepiso grip|curlslow rotham|hammer farmer', { no: ['curl', 'pulldown'], acts: { row: 3 } }),
        c('bicr', 'Torn biceps tendon at the elbow', 'Possible distal biceps tendon rupture', [['f', 'M152 160L157 176', 4.5]], 0, 'snap.y7 snap.n-6 spot.front3 on.pop3 on.load-2', 'A pop at the front and weakness when turning a key suggest that the tendon has torn.', 'All lifting with that arm.', 'Depends on treatment', 'grip|bicepiso|curlslow', { ref: URG, why: 'Get it examined in the next day or two. Repair works best early.' })] },

    wrist: { v: { f: [142, 206, 52, 68], b: [142, 206, 52, 68] },
      spots: [['thumb', 'on the thumb side', 'f', 174, 231], ['little', 'on the little-finger side', 'f', 167, 233], ['palm', 'in the palm or fingers', 'f', 171, 246], ['dorsal', 'on the back of the wrist', 'b', 170, 232]],
      qs: [ON, PAT, yn('fall', 'Did you fall on your hand?', 'You fell on your hand', 'You didn’t fall on your hand'), yn('night', 'Do your thumb, index and middle finger go numb, especially at night?', 'The first fingers go numb at night', 'The fingers don’t go numb'), yn('twist', 'Does twisting, like opening a jar, hurt or click?', 'Twisting hurts or clicks', 'Twisting is fine'), yn('lump', 'Is there a smooth, firm lump?', 'There’s a smooth lump', 'There’s no lump'),
        tt('fink', 'Fold your thumb into your fist and tilt the wrist towards the little finger. Is there sharp pain on the thumb side?', 'Tilting with the thumb tucked in hurts sharply', 'Tilting with the thumb tucked in is fine'), tt('snuff', 'Press in the hollow at the base of the thumb. Is it clearly sore?', 'The hollow at the base of the thumb is sore', 'The hollow at the base of the thumb isn’t sore'), tt('up', 'Lift the hand against resistance, palm down. Does it hurt on the back?', 'Resisted lifting of the hand hurts', 'Resisted lifting is fine')],
      conds: [
        c('dq', 'Thumb tendons', 'De Quervain’s, abductor pollicis longus and extensor pollicis brevis', [['f', 'M170 212C172 222 174 232 177 244', 4]], 1, 'spot.thumb5 fink.y5 fink.n-3 on.load2 fall.y-2', 'The two tendons that lift your thumb are irritated in their tunnel.', 'Lifting with the thumb out, long phone use.', 'Often 6 to 12 weeks', 'thumbiso wristneut|thumbe grip|hammer farmer', { acts: { row: 3, cycle: 2 } }),
        c('cts', 'Median nerve', 'Carpal tunnel syndrome', [['f', 'M168 214C169 226 170 236 171 250', 4]], 1, 'night.y6 night.n-4 spot.palm3 twist.n1 fall.y-1', 'The nerve to your first fingers is squeezed at the wrist.', 'Bent wrists, especially at night. A straight night splint helps.', 'Often 6 to 12 weeks when mild', 'mglide grip|mglide wristneut|farmer hammer', { acts: { cycle: 2, row: 2 }, note: 'See a doctor if the thumb gets weak or numbness is constant.' }),
        c('tfcc', 'Cartilage on the little-finger side', 'TFCC irritation', [['f', 'M165.500 232L170 233', 5]], 0, 'spot.little5 twist.y4 twist.n-2 fall.y2', 'The small cartilage disc that steadies the wrist is irritated.', 'Push-ups on a flat hand and twisting under load.', 'Often 6 to 12 weeks', 'wristneut grip|rotham wristexte|plankshift farmer', { no: ['pushup', 'Downward dog', 'Leg pull front'] }),
        c('scaph', 'Scaphoid bone', 'Possible scaphoid fracture', [['f', 'M173 237L174 240', 6]], 0, 'fall.y6 fall.n-7 snuff.y5 snuff.n-3 spot.thumb2', 'A fall on the hand and soreness in the hollow of the thumb can mean a broken wrist bone, even when it seems mild.', 'All load on that hand.', 'Depends on what the examination shows', 'anklepump|grip|wristneut', { ref: URG, why: 'Get it examined and X-rayed today or tomorrow. These are easy to miss.' }),
        c('exten', 'Wrist extensor tendons', 'Extensor tendinopathy at the wrist', [['b', 'M166 212C167 224 169 234 172 246', 4]], 0, 'spot.dorsal4 up.y4 up.n-2 on.load2 lump.y-2', 'The tendons on the back of the wrist are overloaded.', 'Push-ups on a flat hand and heavy pressing with a bent wrist.', 'Often 4 to 10 weeks', 'wristext grip|wristexte rotham|plankshift farmer', { no: ['pushup'], acts: { row: 2, cycle: 2 } }),
        c('gang', 'Joint capsule', 'Ganglion cyst', [['b', 'M170 232L171 232.500', 8]], 0, 'spot.dorsal3 lump.y6 lump.n-5 on.slow2', 'A small, harmless pocket of joint fluid.', 'Nothing special, unless a position hurts.', 'Many go away by themselves', 'grip wristneut|wristexte|plankshift')] },

    neck: { v: { b: [58, 50, 104, 84] },
      spots: [['mid', 'in the middle of the neck', 'b', 100, 70], ['side', 'on one side, close to the spine', 'b', 105, 74], ['blade', 'at the top inner corner of the shoulder blade', 'b', 117, 97], ['top', 'in the muscle between neck and shoulder', 'b', 119, 86], ['head', 'at the base of the skull', 'b', 104, 58]],
      qs: [ON, PAT, NV, yn('arm', 'Does pain go below the shoulder into the arm or hand?', 'It goes into the arm or hand', 'It stays out of the arm'), yn('desk', 'Is it worst after screen work?', 'It’s worst after screen work', 'Screen work doesn’t matter'), yn('headache', 'Does it give you a headache on the same side?', 'It gives a headache on the same side', 'There’s no headache'), yn('clumsy', 'Have your hands become clumsy or your walking unsteady?', 'Your hands are clumsy or your walking is unsteady', 'Hands and walking are normal'),
        tt('turn', 'Turn your head to the sore side. Is it blocked or sharp close to the spine?', 'Turning to the sore side is blocked or sharp', 'Turning is fine'), tt('spur', 'Tilt your head gently back and to the sore side. Does it send pain into the arm?', 'Tilting back sends pain into the arm', 'Tilting back doesn’t reach the arm'), tt('press', 'Press on the muscle. Does it recreate your pain?', 'Pressing the muscle recreates the pain', 'Pressing the muscle doesn’t recreate it')],
      conds: [
        c('nfac', 'Neck facet joint', 'Cervical facet joint pain', [['b', 'M105 70L105 77', 5]], 2, 'spot.side4 turn.y4 turn.n-2 on.pop1 arm.y-3 on.slow1 headache.y1 pat.sharp1', 'One of the small joints in the neck is irritated and blocks rotation.', 'Forcing the blocked direction, sleeping on your front.', 'Often 1 to 4 weeks', 'neckrot chintuck|neckiso thorot|deepneck lyingy', { acts: { swim: 3, cycle: 1 } }),
        c('lev', 'Levator scapulae', 'Overload of the muscle that lifts the shoulder blade', [['b', 'M104 62C107 76 111 88 118 98', 4.5]], 1, 'spot.blade5 press.y3 press.n-2 desk.y2 on.load1 arm.y-2 turn.y1', 'The muscle from the neck to the corner of the shoulder blade is overworked.', 'Raised shoulders, a bag on one side.', 'Often 2 to 6 weeks', 'levstr neckrot|shrug lyingy|bandapart suitcase'),
        c('trap', 'Upper trapezius', 'Upper trapezius muscle pain', [['b', 'M106 72C112 82 122 87 135 89', 5]], 1, 'spot.top5 press.y3 press.n-2 desk.y3 on.slow1 arm.y-3', 'The muscle between neck and shoulder is tired and tense, not damaged.', 'Long periods without a break.', 'Often 2 to 6 weeks', 'neckrot levstr|shrug bandapart|lyingy farmer'),
        c('nroot', 'Nerve root in the neck', 'Cervical radiculopathy, probably C6 or C7', [['b', 'M102 74C110 84 124 90 142 96', 3.5]], 0, 'arm.y5 arm.n-5 nv.y4 nv.n-2 spur.y4 spur.n-2 spot.blade1', 'A nerve is irritated where it leaves the neck, so you feel it in the arm.', 'Leaning the head back and to that side.', 'Often 6 to 12 weeks', 'chintuck nrootg|deepneck neckrot|bandapart lyingy', { no: ['ohp', 'dbohp', 'The hundred', 'Roll-up'], acts: { cycle: 2, swim: 3 }, note: 'See a doctor if the arm or hand gets weak.' }),
        c('subo', 'Small muscles under the skull', 'Suboccipital muscles, neck-related headache', [['b', 'M101 57L109 57', 5]], 0, 'spot.head5 headache.y4 headache.n-2 desk.y2 press.y1 arm.y-2', 'The small muscles that hold your head up are overworked and can give a headache.', 'Head-forward screen posture.', 'Often 2 to 8 weeks', 'chintuck neckrot|deepneck thorot|lyingy bandapart', { note: 'See a doctor for a new, sudden or very severe headache.' }),
        c('ndisc', 'Neck disc', 'Disc-related neck pain, probably C5–C6 or C6–C7', [['b', 'M96 74L104 74', 4]], 0, 'spot.mid4 desk.y1 pat.const2 arm.y1 turn.y1 press.n1 on.slow1', 'A disc low in the neck is irritated.', 'Long periods with your head bent forward.', 'Often 4 to 12 weeks', 'chintuck neckrot|deepneck neckiso|lyingy bandapart', { no: ['Roll-up', 'The hundred'] }),
        c('myel', 'Spinal cord in the neck', 'Possible pressure on the spinal cord', [['b', 'M100 62L100 86', 4]], 0, 'clumsy.y20 clumsy.n-20', 'Clumsy hands or unsteady walking can mean pressure on the spinal cord.', 'All training until you’ve been examined.', 'Depends on what the examination shows', 'neckrot|neckrot|neckrot', { ref: URG, why: 'See a doctor today.' })] }
  };
  // a scaphoid placeholder must never show an ankle exercise
  A.wrist.conds.find(x => x.id === 'scaph').stages = [['mglide'], ['grip'], ['wristneut']];
  A.knee.sure = A.achilles.sure = true;

  // the individual muscles (ids from anatomy.js) behind each cause. SPLIT: a scan can tell the parts apart, symptoms rarely can
  const AN = root.Anatomy || (typeof require === 'function' ? require('./anatomy.js') : null);
  const PARTS = {
    glut: 'gmin gmed', add: 'addl grac pect addm', psoas: 'psoas iliac', piri: 'piri rot qf', phs: 'sm st bfl', phs2: 'sm st bfl', bf: 'bfl bfs', semi: 'st sm', muscle: 'es ql mult', supra: 'supra', infra: 'infra tmin', tear: 'supra infra subs', biceps: 'bicl', bic: 'bicl bics',
    gastroc: 'gasm gasl', soleus: 'sol', tiba: 'tiba edl', pero: 'per', tp: 'tibp', ecrb: 'fext', exten: 'fext', cfo: 'fflex', trit: 'trlo trla', lev: 'lev', trap: 'tru', subo: 'subo', itb: 'tfl', popl: 'pop'
  };
  const SPLIT = new Set(['glut', 'add', 'psoas', 'piri', 'semi', 'bf', 'muscle', 'infra', 'gastroc', 'tiba']);
  const byId = {};
  for (const a in A) { A[a].spotQ = { id: 'spot', q: 'Where does it hurt?', o: A[a].spots.map(s => [s[0], s[1][0].toUpperCase() + s[1].slice(1), 'The pain is ' + s[1]]) }; for (const k of A[a].conds) { k.area = a; k.parts = (PARTS[k.id] || '').split(' ').filter(Boolean); k.split = SPLIT.has(k.id); byId[k.id] = k; } }

  // ---- background a physio asks about. Shared by all areas.
  const SPORT = { foot: 'Football', run: 'Running', gym: 'Weights', racket: 'Racket or throwing sports', jump: 'Basketball, handball or volleyball', swim: 'Swimming', cycle: 'Cycling', dance: 'Dance, gymnastics or martial arts', work: 'Work or daily life', none: 'Nothing special' };
  const low1 = t => t[0].toLowerCase() + t.slice(1);
  const CTX = [
    { id: 'sport', q: 'What were you doing in the period it started?', multi: true, o: Object.entries(SPORT).map(([k, v]) => [k, v, k === 'none' ? null : 'Fits an injury from ' + low1(v)]) },
    { id: 'when', q: 'When do you feel it?', multi: true, o: [['max', 'In sprints, turns or kicks', 'You feel it in sprints, turns or kicks'], ['during', 'During steady activity', 'You feel it during steady activity'], ['after', 'The same evening', 'It comes the same evening'], ['next', 'The next morning', 'It’s worse the next morning'], ['rest', 'Also at rest', 'You feel it at rest']] },
    { id: 'leg', q: 'Is it the leg you kick with?', only: a => arr(a.sport).includes('foot'), areas: ['hip', 'knee', 'hamstring', 'foot'], o: [['same', 'Yes', 'It’s your kicking leg'], ['other', 'No, the standing leg', 'It’s your standing leg'], ['both', 'Both or neither']] },
    { id: 'chg', q: 'What had changed before it came?', multi: true, o: [['more', 'More sessions or longer', 'You had increased the amount'], ['hard', 'Harder or faster', 'You had increased the intensity'], ['back', 'Back after a break', 'You had just come back from a break'], ['shoe', 'New shoes or boots', 'You had changed shoes'], ['surf', 'New surface, such as artificial turf', 'You had changed surface'], ['life', 'Poor sleep, stress or illness', 'You had poor sleep, stress or illness'], ['no', 'Nothing I know of']] },
    { id: 'dur', q: 'How long have you had it?', o: [['d', 'Under 2 weeks'], ['w', '2 to 6 weeks'], ['m', '6 weeks to 3 months'], ['l', '3 to 12 months', 'It has lasted more than 3 months'], ['y', 'Over a year', 'It has lasted more than a year']] },
    { id: 'prev', q: 'What about earlier injuries?', multi: true, o: [['first', 'This is the first time'], ['same', 'Same place before', 'You’ve had it in the same place before'], ['near', 'Another injury in the same leg or arm', 'You’ve had another injury in the same limb'], ['surg', 'Surgery or a serious injury there', 'You’ve had surgery or a serious injury there']] },
    { id: 'day', q: 'What does a normal day look like?', multi: true, o: [['sit', 'Mostly sitting', 'You sit most of the day'], ['stand', 'On my feet', 'You’re on your feet most of the day'], ['lift', 'Heavy lifting', 'You lift a lot'], ['child', 'Carrying small children', 'You carry small children a lot']] },
    { id: 'health', q: 'Does any of this apply? It can change what’s likely. Skip it if you prefer.', multi: true, o: [['diab', 'Diabetes', 'Diabetes makes this more likely'], ['thyr', 'Thyroid disease', 'Thyroid disease makes this more likely'], ['infl', 'Psoriasis, inflammatory bowel or joint disease', 'Inflammatory disease makes this more likely'], ['bone', 'Osteoporosis or long-term cortisone', 'Weaker bone makes this more likely'], ['quin', 'Fluoroquinolone antibiotics lately', 'This antibiotic can weaken tendons'], ['preg', 'Pregnant, or gave birth in the past year', 'Pregnancy and the first year after make this more likely', 'f'], ['meno', 'In or past menopause', 'More common around and after menopause', 'f'], ['no', 'None of these']] }
  ];
  // Who gets what, and in which situation. Small, capped nudges: they settle close calls and rarely change a clear one.
  const BG = Object.fromEntries(`
glut|sex.f2 sex.m-1 age.o1 age.m1 health.meno1 sport.run1 day.stand1 chg.more1
add|sex.m1 sport.foot3 when.max2 leg.same1 prev.same1 sport.jump1
psoas|sport.foot2 sport.dance2 sport.run1 leg.same1 sex.f1 when.max1
fai|sex.m1 sport.foot2 sport.dance2 day.sit1 when.max1 dur.l1 dur.y1
hoa|age.o3 age.y-3 sex.f1 prev.surg2 when.rest1 dur.y1
phs|sport.run2 chg.hard1 day.sit1 dur.l1
piri|day.sit2 sport.run1
pfp|sex.f2 sport.run2 age.y1 chg.more1
patt|sex.m1 sport.jump3 sport.foot1 when.next1
quadt|sport.gym2 age.m1
medm|sport.foot1 age.m1 age.o1 prev.same1
latm|sport.foot1
itb|sport.run3 sport.cycle1 chg.more1 when.during1
mcl|sport.foot2 sport.jump1
pes|age.o1 sex.f1 sport.run1
koa|age.o3 age.y-4 sex.f1 prev.surg2
acl|sex.f2 sport.foot2 sport.jump2 sport.dance1
pcl|sport.foot1
lcl|sport.foot1
delt|sport.foot1 sport.dance1
synd|sport.foot2 sport.jump1
ucl|sport.racket3
disc|age.m1 day.sit1 day.lift1 prev.same1
root|age.m1 prev.same1
facet|age.o1 sport.dance1
muscle|day.lift1 sport.gym1 chg.hard1
sij|sex.f1 health.preg4 health.infl2
sten|age.o3 age.y-4
pars|sport.dance2 sport.racket1 age.y2 age.o-2
vcomp|age.o2 health.bone4 sex.f1
supra|sport.racket2 sport.swim2 sport.gym1 age.m1 age.o1 health.diab1
infra|sport.racket2 sport.swim1
biceps|sport.racket1 sport.gym1
acj|sport.gym3
frozen|sex.f1 age.m2 age.o1 age.y-3 health.diab3 health.thyr2
insta|age.y2 sport.racket1 sport.jump1 prev.same2
tear|age.o2 age.y-2
mida|sex.m1 sport.run2 sport.foot1 sport.racket1 health.quin3 health.diab1 when.next1 chg.shoe1
insa|sport.run1 chg.shoe1 health.quin3 health.infl2 when.next1
gastroc|sport.racket2 age.m1 sex.m1
soleus|sport.run2 chg.more1 when.during1
rupt|sex.m2 sport.racket2 sport.foot1 sport.jump1 age.m1 health.quin3
bf|sex.m1 sport.foot3 sport.run1 when.max2 prev.same2
semi|sport.dance2 sport.foot1 prev.same1
phs2|sport.run2 day.sit1 dur.l1
refh|day.sit1 prev.near1
mtss|sex.f1 sport.run2 chg.more1 chg.surf1 chg.shoe1
sfx|sex.f2 sport.run2 chg.more2 health.bone2 when.rest1
cecs|sport.run1 sport.foot1 age.y1
tiba|sport.run1 chg.surf1
pf|sport.run1 day.stand2 age.m1 when.next1 health.infl1
atfl|sport.foot2 sport.jump2 prev.same2
pero|prev.same2 sport.foot1
tp|sex.f2 age.m1 age.o1 day.stand1
mort|sex.f2 age.m1
meta|sex.f1 sport.run1
msfx|sex.f2 sport.run2 sport.dance2 chg.more1 health.bone2 when.rest1
ext|sport.foot1 chg.shoe2
ecrb|sport.racket2 age.m1 day.lift1
cfo|sport.gym2 sport.racket1 age.m1
ulnar|day.sit1
trit|sport.gym2
burs|sex.m1 health.infl1
bicr|sex.m3 sport.gym1 age.m1
dq|sex.f3 health.preg3 day.child2
cts|sex.f2 health.diab2 health.thyr2 health.preg2 age.m1
tfcc|sport.racket1 sport.gym1
scaph|sex.m1 age.y1
gang|sex.f2
nfac|age.m1
lev|day.sit1 day.child1
trap|day.sit2 chg.life1
nroot|age.m1 age.o1
ndisc|day.sit1 age.m1
subo|day.sit1 chg.life1`.trim().split('\n').map(l => { const [id, w] = l.split('|'); return [id, Object.fromEntries(w.split(' ').map(t => { const m = t.match(/^(\w+)\.(\w+?)(-?\d)$/); return [m[1] + '.' + m[2], +m[3]]; }))]; }));
  const ageBand = a => a == null || !(a > 0) ? null : a < 35 ? 'y' : a < 55 ? 'm' : 'o';
  // what the background says about one cause: capped, with the reasons in words
  function background(id, ans, who) {
    const w = BG[id] || {}, fit = [], no = []; let s = 0;
    const add = (k, yes, less) => { const v = w[k]; if (!v) return; s += v; if (v > 0 && yes) fit.push([v, yes]); else if (v < 0 && less) no.push([-v, less]); };
    if (who.sex === 'f' || who.sex === 'm') add('sex.' + who.sex, who.sex === 'f' ? 'More common in women' : 'More common in men', who.sex === 'f' ? 'Less common in women' : 'Less common in men');
    const b = ageBand(who.age); if (b) add('age.' + b, 'Typical at your age', 'Unusual at your age');
    CTX.forEach(q => arr(ans[q.id]).forEach(v => { const o = q.o.find(o => o[0] === v); if (o && !(o[3] && who.sex === 'm')) add(q.id + '.' + v, o[2]); }));
    const st = l => l.sort((x, y) => y[0] - x[0]).map(x => x[1]);
    return { score: Math.max(-3, Math.min(4, s)), fit: st(fit), no: st(no) };
  }
  // the way back to a sport, each step only when the one before gives no reaction the next morning
  const BACK = {
    foot: ['Easy running in a straight line, 20 minutes', 'Passing and turns at half speed', 'Sprints, cuts, long passes and shots', 'Two full training sessions', 'Part of a match, then a full match'],
    run: ['Brisk walking, 30 minutes', 'Run 1 minute, walk 1 minute, 10 rounds', 'Easy running, 20 to 30 minutes', 'Your normal distance, easy pace', 'Hills and speed'],
    racket: ['Shadow swings and footwork', 'Easy rallies from the baseline, 20 minutes', 'Serves or throws at half power', 'Full practice', 'Match'],
    jump: ['Running and two-leg landings', 'Jumps and shots without opponents', 'Cuts and one-leg landings at full speed', 'Two full training sessions', 'Match'],
    gym: ['Half your normal weight, slow', 'Three quarters, full range', 'Normal weight, fewer sets', 'Normal programme'],
    swim: ['Kick and easy strokes, 15 minutes', 'Main stroke, easy, half distance', 'Normal distance, easy', 'Speed and paddles'],
    cycle: ['Flat and easy, 20 minutes', 'Normal time, easy gear', 'Hills', 'Intervals'],
    dance: ['Basic movements, small range', 'Full range without jumps', 'Jumps and turns at half intensity', 'Full class']
  };

  // Several places, onsets and behaviours can be true at once.
  const MULTI = new Set(['spot', 'on', 'pat', ...CTX.filter(q => q.multi).map(q => q.id)]);
  const arr = v => v == null || v === '' ? [] : Array.isArray(v) ? v : [v];
  const EXCL = [['mida', 'rupt'], ['supra', 'tear'], ['bic', 'bicr'], ['mtss', 'sfx'], ['meta', 'msfx'], ['bf', 'avul'], ['semi', 'avul'], ['phs2', 'avul'], ['disc', 'root'], ['fai', 'hoa'], ['supra', 'infra'], ['bf', 'semi'], ['frozen', 'insta'], ['mida', 'insa'], ['atfl', 'synd'], ['mcl', 'lcl'], ['cfo', 'ucl']];
  const clash = (a, b) => EXCL.some(p => p.includes(a) && p.includes(b));

  // which individual muscles: chosen by hand, otherwise named by the scan ('glut:gmin')
  const partsOf = (id, ans) => { const p = ans.part && ans.part[id]; return p && p.length ? p : arr(ans.scan).filter(v => v.startsWith(id + ':')).map(v => v.split(':')[1]); };
  // broken bones: [bone in the model, name, usual place], and which cause to borrow the exercises from
  const FX = { knee: ['medm', 'b_fem|thigh bone|low b_tib|shin bone|top b_fib|calf bone|top b_pat|kneecap'], hip: ['hoa', 'b_fem|thigh bone|top b_hip|pelvis'], hamstring: ['medm', 'b_fem|thigh bone|mid b_hip|pelvis'], shin: ['mtss', 'b_tib|shin bone|mid b_fib|calf bone|mid'], achilles: ['synd', 'b_calc|heel bone b_tal|ankle bone'],
    foot: ['synd', 'b_fib|outer ankle|low b_tib|inner ankle|low b_tal|ankle bone b_calc|heel bone b_mt|midfoot bone b_toe|toe'], shoulder: ['frozen', 'b_clav|collarbone b_hum|upper arm bone|top b_scap|shoulder blade'], elbow: ['ecrb', 'b_hum|upper arm bone|low b_uln|ulna, the forearm bone on the little finger side|top b_rad|radius, the forearm bone on the thumb side|top'],
    wrist: ['tfcc', 'b_rad|radius, the forearm bone on the thumb side|low b_uln|ulna, the forearm bone on the little finger side|low b_scaph|scaphoid b_carp|small wrist bone b_mc|hand bone b_fing|finger'], back: ['facet', 'vert|vertebra b_rib|rib b_hip|pelvis'], neck: ['nfac', 'b_cerv|neck vertebra'] };
  const LONG = new Set(['b_fem', 'b_tib', 'b_fib', 'b_hum', 'b_rad', 'b_uln']), FXDAM = { part: 'A small crack', full: 'Broken, not operated on', op: 'Operated on' };
  for (const a in FX) {
    FX[a] = { from: FX[a][0], bones: FX[a][1].split(/ (?=b_)/).map(x => x.split('|')) };
    const k = { ...c('fx' + a, 'Broken bone', 'Fracture', [], -20, 'on.fall1', 'The bone is broken or cracked. Bone usually heals well, but it needs time without load first, and the muscles around it get weak while you wait.', 'All load on it, until the doctor who follows you up says it’s fine.', 'Often 6 to 12 weeks before the bone is solid, and longer before you’re back to full strength', 'x', { ref: CHECK, clear: true, fx: true, why: 'Follow what the hospital or doctor told you. If it hasn’t been X-rayed, get it seen today. Go to the emergency department at once if it looks bent, the skin is broken, or it’s numb, cold or pale below the injury.' }), area: a, parts: [], stages: a === 'hip' || a === 'hamstring' ? [['hiprot', 'heelslide'], ['slowsts', 'clamr'], ['stepctl', 'slhip']] : byId[FX[a].from].stages };
    A[a].conds.push(k); byId[k.id] = k;
  }
  const boneOf = (id, ans) => { const k = byId[id]; if (!k || !k.fx) return null; const l = FX[k.area].bones; return l.find(b => ans && ans.bone && ans.bone[id] === b[0]) || (l.length === 1 ? l[0] : null); };
  const boneZone = (id, ans) => { const b = boneOf(id, ans), z = ans && ans.zone && ans.zone[id]; return b && LONG.has(b[0]) ? (z && z !== 'u' ? z : b[2]) : null; };

  // how bad it is, and where in the structure it sits
  const DAM = { irr: 'Irritated or strained', part: 'Partly torn', full: 'Completely torn', op: 'Operated on' };
  const NOTEAR = new Set('pfp koa disc root facet sij lis pars vcomp vx sten frozen ref ulnar burs cts gang scaph sfx msfx mtss cecs mort meta hoa refh piri muscle nfac nroot ndisc myel trap lev subo'.split(' '));
  const canTear = id => !NOTEAR.has(id) && !byId[id].fx;
  const WHERE = Object.fromEntries(`
pfp|behind the kneecap
patt|in the tendon, just below the tip of the kneecap
quadt|in the tendon, just above the kneecap
medm|between the bones, on the inner side of the knee
latm|between the bones, on the outer side of the knee
itb|where the band crosses the outer side of the knee
mcl|along the inner side of the knee, usually near its upper end
lcl|along the outer side of the knee, down to the top of the calf bone
pcl|deep in the middle of the knee, behind the front cruciate ligament
acl|deep in the middle of the knee, usually near its upper end
pes|on the inner shin bone, just below the knee
koa|the surfaces between the thigh bone and the shin bone
popl|at the back of the knee
disc|between the lowest vertebrae
root|where the nerve leaves the lower back
facet|the small joints at the back of the lowest vertebrae
sij|where the sacrum meets the hip bone
supra|in the tendon, where it fixes to the top of the upper arm bone
infra|in the tendon, where it fixes to the back of the upper arm bone
biceps|in the long tendon, in the groove at the front of the shoulder
acj|where the collarbone meets the shoulder blade
frozen|the capsule around the shoulder joint
insta|the front rim of the shoulder socket
tear|in the tendons, where they fix to the upper arm bone
mida|2 to 6 cm above the heel, where the tendon is thinnest
insa|where the tendon fixes to the heel bone
gastroc|where the muscle turns into tendon, usually on the inner side
soleus|deep in the calf, below the big calf muscle
rupt|usually 2 to 6 cm above the heel
glut|in the tendon, where it fixes to the bony point on the outside of the hip
add|in the tendon, where it fixes to the pubic bone
psoas|in the tendon, where it crosses the front of the hip joint
fai|the front upper rim of the hip socket
hoa|the surfaces inside the hip joint
phs|in the tendon, where it fixes to the sit bone
phs2|in the tendon, where it fixes to the sit bone
piri|deep in the buttock, where the sciatic nerve passes
bf|usually where the muscle turns into tendon, on the outer side
semi|usually high up, on the inner side
avul|at the sit bone
mtss|along the inner edge of the shin bone, lower half
sfx|at one point on the shin bone
tiba|on the outer front of the shin
pf|where the band fixes to the heel bone
atfl|at the front of the outer ankle
delt|below the inner ankle bone
synd|between the two shin bones, just above the ankle
pero|behind the outer ankle bone
tp|behind the inner ankle bone
mort|between the third and fourth toe, most often
meta|under the ball of the foot
msfx|at one point on a long foot bone
ext|on top of the foot
ecrb|in the tendon, at the outer bony point of the elbow
cfo|in the tendon, at the inner bony point of the elbow
ucl|on the inner side of the elbow, just below the bony point
ulnar|behind the inner bony point of the elbow
trit|in the tendon, at the tip of the elbow
burs|over the tip of the elbow
bic|in the tendon, at the front of the elbow
bicr|in the tendon, at the front of the elbow
dq|in the tendons on the thumb side of the wrist
cts|under the band at the front of the wrist
tfcc|on the little-finger side of the wrist
scaph|at the base of the thumb
exten|in the tendons on the back of the wrist
nfac|the small joints at the back of the neck
lev|at the top inner corner of the shoulder blade
trap|between the neck and the shoulder
subo|just under the skull`.trim().split('\n').map(l => l.split('|')));
  const zoned = id => canTear(id) && byId[id].parts.length > 0;
  const whereOf = (id, ans, parts) => {
    if (byId[id].fx) { const b = boneOf(id, ans), z = boneZone(id, ans); return !b ? '' : b[0] === 'vert' ? (arr(ans.vert).length ? levels(ans.vert).join(' and ') : '') : z ? { top: 'the upper end', mid: 'the middle', low: 'the lower end' }[z] + ' of the ' + (byId[id].area === 'foot' ? (b[0] === 'b_fib' ? 'calf bone' : 'shin bone') : b[1].split(',')[0]) : 'the ' + b[1].split(',')[0]; }
    const z = ans && ans.zone && ans.zone[id]; if (!z || z === 'u' || !zoned(id)) return WHERE[id] || '';
    if (z === 'mid') return 'in the middle, in the muscle itself';
    const l = [...new Set((parts && parts.length ? parts : byId[id].parts).map(p => AN.AT[p] && AN.AT[p][z === 'top' ? 0 : 1]).filter(Boolean))];
    return `at the ${z === 'top' ? 'upper' : 'lower'} end` + (l.length ? ', at ' + l.slice(0, 2).join(' and ') : '');
  };
  // a cause as it stands when we know how bad it is. Complete tears and operations need a go-ahead from a professional.
  const harm = (k, ans) => { if (k.fx) { const d = (ans && ans.dam && ans.dam[k.id]) || 'full'; return { ...k, dam: d, gate: true }; } const d = canTear(k.id) && ans && ans.dam && ans.dam[k.id]; if (!d || d === 'u' || d === 'irr') return { ...k, dam: d === 'irr' ? d : null }; const x = { ...k, dam: d, clin: k.clin.replace(/^Possible (.)/, (_, c) => c.toUpperCase()) };
    return d === 'part' ? x : { ...x, ref: 'check', clear: true, gate: true, time: k.id === 'acl' || k.id === 'pcl' ? 'Often 9 months or more before sports with turns' : 'Often 4 to 9 months',
      why: d === 'op' ? 'Follow the plan from your surgeon or physiotherapist first. Tell me when they say you can train on your own.' : 'A complete tear should be examined. A doctor and you decide between training and surgery, and some tears are easier to repair early.' }; };
  const dress = (id, name, d) => byId[id].fx ? name : !d || d === 'irr' ? name : d === 'op' ? name.replace(/^Torn (.)/, (_, c) => c.toUpperCase()) + ', operated on' : /torn/i.test(name) ? name : (d === 'part' ? 'Partly torn ' : 'Torn ') + low1(name);
  const levels = v => arr(v).slice().sort((a, b) => LV.indexOf(a) - LV.indexOf(b)).map(x => x.toUpperCase());
  const LV = ['t11', 't12', 'l1', 'l2', 'l3', 'l4', 'l5', 's1'];
  // top edge of each vertebra in the drawing
  const vertY = v => LV.indexOf(v) === 7 ? 204.5 : 203 - (7 - LV.indexOf(v)) * 9.4;
  const vertAt = v => (arr(v).length ? arr(v) : ['l5']).map(x => ['b', `M96.5 ${vertY(x) + 4.2}L103.5 ${vertY(x) + 4.2}`, 7]);
  const NERVE = { t11: 'around the lower belly', t12: 'around the lower belly and the groin', l1: 'the groin', l2: 'the front of the upper thigh', l3: 'the front of the thigh and the knee', l4: 'the knee and the inner shin', l5: 'the outer shin and the top of the foot', s1: 'the calf, the heel and the outer foot' };
  const nameOf = (id, sel, vert, ans) => {
    const k = byId[id]; if (k.fx) { const b = boneOf(id, ans), d = ans && ans.dam && ans.dam[id], n = b && b[1].split(',')[0]; return !b ? k.name : (d === 'part' ? 'Cracked ' : 'Broken ') + n + (d === 'op' ? ', operated on' : ''); } if (k.vf) return k.name + (arr(vert).length ? ', around ' + levels(vert).join(' and ') : ''); if (!sel || !sel.length || sel.length >= k.parts.length) return k.name;
    const n = sel.map(p => AN.M[p].name).map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x), t = /tendon/i.test(k.name + k.clin) ? (n.length > 1 ? ' tendons' : ' tendon') : '';
    return (n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]) + t;
  };

  // One cause rarely explains everything. Find the best match, then ask which cause explains what is left over.
  function assess(area, ans, inc = {}, who = {}) {
    const S = A[area], qs = [S.spotQ, ...S.qs], scan = arr(ans.scan).map(v => v.split(':')[0]), sus = arr(ans.sus);
    const given = qs.filter(q => arr(ans[q.id]).some(v => v !== 'u'));
    const rank = S.conds.map(k => {
      const ext = (scan.includes(k.id) ? 6 : 0) + (sus.includes(k.id) ? 3 : 0);
      const bg = background(k.id, ans, who); let score = k.prior + ext + bg.score, max = k.prior; const fit = [], against = [], miss = [], ex = {};
      for (const q of qs) {
        const W = o => k.w[q.id + '.' + o] || 0;
        const best = q.o.map(o => [W(o[0]), o]).sort((x, y) => y[0] - x[0])[0];
        max += Math.max(0, best[0]);
        const txt = v => q.o.find(o => o[0] === v)[2], picks = arr(ans[q.id]).filter(v => v !== 'u');
        let v = 0;
        if (picks[0] === 'm') { v = W('y') / 2; if (v > 0) { fit.push([v, 'Sometimes: ' + txt('y')[0].toLowerCase() + txt('y').slice(1)]); ex[q.id + '.y'] = v; } }
        else if (picks.length) {
          const pos = picks.filter(o => W(o) > 0).sort((x, y) => W(y) - W(x));
          if (pos.length) { v = W(pos[0]) + (pos[1] ? 1 : 0); pos.forEach(o => { fit.push([W(o), txt(o)]); ex[q.id + '.' + o] = W(o); }); }
          else { v = Math.min(...picks.map(W)); if (v < 0) against.push([-v, txt(picks.find(o => W(o) === v))]); }
        }
        score += v;
        if (best[0] >= 3 && v <= 0 && best[1][2]) miss.push([best[0], best[1][2]]);
      }
      const s = l => l.sort((x, y) => y[0] - x[0]).map(x => x[1]);
      return { c: k, score, pct: Math.max(0, score - ext - bg.score) / max, ex, bg, scan: scan.includes(k.id), sus: sus.includes(k.id), fit: s(fit), against: s(against), miss: s(miss) };
    }).sort((x, y) => y.score - x.score || y.pct - x.pct);

    // positive findings; "no" answers never need explaining
    const finds = qs.flatMap(q => arr(ans[q.id]).filter(v => !['u', 'n'].includes(v)).map(v => ({ k: q.id + '.' + (v === 'm' ? 'y' : v), half: v === 'm', big: !MULTI.has(q.id) || q.id === 'spot', t: q.o.find(o => o[0] === (v === 'm' ? 'y' : v))[2] })));
    const got = [], take = (r, left) => got.push({ ...r, adds: left });
    const leftFor = r => finds.filter(f => f.big && r.ex[f.k] >= (f.half ? 1.5 : 2) && !got.some(g => (g.ex[f.k] || 0) >= (f.half ? 1 : 2)));
    // a known finding needs no guess next to it unless the answers really support one
    const known = rank.some(r => r.scan || r.sus);
    if (rank[0] && (!known || rank[0].scan || rank[0].sus || rank[0].fit.length >= 2)) take(rank[0], []);
    for (let n = 0; n < 2 && rank[0]; n++) {
      const cand = rank.filter(r => !r.c.ref && !got.some(g => g.c.id === r.c.id || clash(g.c.id, r.c.id)) && inc[r.c.id] !== false && r.score >= 4 && r.pct >= .2 && r.score >= rank[0].score * .3 && (!known || r.fit.length >= 2))
        .map(r => ({ r, l: leftFor(r) })).map(x => ({ ...x, v: x.l.reduce((a, f) => a + x.r.ex[f.k], 0) })).filter(x => x.v >= 4 && x.l.some(f => x.r.ex[f.k] >= (f.half ? 1.5 : 3))).sort((a, b) => b.v - a.v || b.r.score - a.r.score);
      if (!cand.length) break;
      take(cand[0].r, cand[0].l.map(f => f.t));
    }
    // what a scan or a clinician said, and what the person added by hand, is always part of the picture
    rank.filter(r => (r.scan || r.sus || inc[r.c.id] || (r.c.vf && r.c.vf === ans.vf)) && !got.some(g => g.c.id === r.c.id)).forEach(r => take(r, []));
    let list = got.filter(g => inc[g.c.id] !== false).sort((x, y) => !!y.c.fx - !!x.c.fx || y.score - x.score);
    if (!list.length) list = [got[0] || { ...rank[0], adds: [] }];
    const ids = new Set(list.map(g => g.c.id)), rest = rank.filter(r => !ids.has(r.c.id));
    const lead = list[0].score - (rest[0] ? rest[0].score : 0);
    const answers = 1 + given.length, ready = (arr(ans.spot).length > 0 && given.length >= 5) || scan.length > 0 || sus.length > 0;
    list = list.map((g, i) => {
      const fits = g.fit.length >= 2 && g.pct >= .25;
      const few = given.length < 3, label = g.c.vf && g.c.vf === ans.vf ? 'From what you’ve been told' : few && g.scan ? 'From your scan' : few && g.sus ? 'From your physio or doctor' : g.scan && fits ? 'Your scan and your answers agree' : g.scan ? 'On your scan, but your answers don’t clearly point here' : g.sus && fits ? 'Your physio or doctor and your answers agree' : g.sus ? 'Suspected by your physio or doctor, but your answers don’t clearly point here'
        : i ? (g.pct >= .4 ? 'Probably also' : 'Possibly also') : SURE[Math.min(S.cap || 2, g.pct >= .55 && lead >= 4 ? 2 : g.pct >= .35 && lead >= 2 ? 1 : 0)];
      const part = partsOf(g.c.id, ans), h = harm(g.c, ans); return { ...g, c: h, label, part, where: whereOf(g.c.id, ans, part), name: dress(g.c.id, nameOf(g.c.id, part, ans.vert, ans), h.dam) };
    });
    const open = finds.filter(f => f.big && !list.some(g => g.ex[f.k] > 0)).map(f => f.t);
    const warn = rest.filter(r => r.c.ref && r.pct >= .4 && r.fit.length >= 2 && r.score >= 5).slice(0, 2);
    return { rank, rest, list, warn, open, top: list[0], ready, answered: given.length, total: qs.length };
  }
  const SURE = ['Close call', 'My best guess', 'Fairly sure'];
  // The next question worth asking: first how it started, then whatever could rule out something serious here,
  // then the question that best separates the likeliest causes. Returns null when more answers would hardly change the opinion.
  function next(area, ans, inc = {}, who = {}, asked = []) {
    const S = A[area], done = q => asked.includes(q.id) || arr(ans[q.id]).length > 0, left = S.qs.filter(q => !done(q)), n = S.qs.length - left.length;
    if (!left.length) return null;
    const r = assess(area, ans, inc, who), W = (k, q, o) => k.w[q.id + '.' + o] || 0, spots = arr(ans.spot);
    const start = left.find(q => q.id === 'on'); if (start) return start;
    const here = k => { const w = S.spots.map(x => k.w['spot.' + x[0]] || 0); return !w.some(x => x > 0) || spots.some(x => (k.w['spot.' + x] || 0) > 0); };
    const best = (k, q) => Math.max(...q.o.map(o => W(k, q, o[0])));
    const must = S.conds.filter(k => k.ref && here(k)).map(k => S.qs.filter(q => q.id !== 'pat').map(q => [best(k, q), q]).sort((x, y) => y[0] - x[0])[0]).filter(x => x[0] >= 3 && !done(x[1])).sort((x, y) => y[0] - x[0]);
    if (must.length) return must[0][1];
    const known = arr(ans.scan).length + arr(ans.sus).length > 0, lead = r.rank[0].score - (r.rank[1] ? r.rank[1].score : 0);
    if (n >= (known ? 4 : 8) || (n >= 5 && lead >= 5 && r.rank[0].pct >= .5)) return null;
    const near = r.rank.filter(k => k.score >= r.rank[0].score - 8).slice(0, 5);
    const worth = q => q.o.reduce((m, o) => Math.max(m, near.reduce((t, x, i) => t + near.slice(i + 1).reduce((u, y) => u + Math.abs(W(x.c, q, o[0]) - W(y.c, q, o[0])) / (1 + (near[0].score - x.score + near[0].score - y.score) / 4), 0), 0)), 0);
    const pickd = left.map(q => [worth(q), q]).sort((x, y) => y[0] - x[0])[0];
    if (pickd[0] > 1) return pickd[1];
    // one cause already stands out: still ask what would speak for or against it
    const top = r.rank[0].c, check = left.map(q => [best(top, q) - Math.min(...q.o.map(o => W(top, q, o[0]))), q]).sort((x, y) => y[0] - x[0])[0];
    return n < 4 && check[0] > 0 ? check[1] : null;
  }

  // rehab exercises that work against another problem in the same person
  const RNO = { glut: ['glutestr'], fai: ['kneechest', 'latlunge', 'decline'], insa: ['stepheel'], facet: ['pressup', 'backext'], sten: ['pressup', 'backext'], lis: ['pressup', 'backext'], pars: ['pressup', 'backext'], vcomp: ['kneechest', 'ptilt'], vx: ['pressup', 'backext', 'kneechest'], disc: ['kneechest'], root: ['kneechest'], phs: ['slider', 'nordic'], psoas: ['slr'], insta: ['ersti'] };
  // rotate through the programmes: the main problem in every session, the others in turn
  function rehab(ids, stage, n = 0) {
    ids = arr(ids).filter(id => byId[id]); const no = new Set(ids.flatMap(id => RNO[id] || [])), seen = new Set(), out = [];
    const pick = (id, all) => { let l = byId[id].stages[stage].filter(x => !no.has(x)); if (!l.length) l = byId[id].stages[stage].slice(0, 1); (all ? l : [l[n % l.length]]).forEach(x => { if (!seen.has(X[x].name)) { seen.add(X[x].name); out.push({ ...X[x], dx: id }); } }); };
    if (ids.length === 1) pick(ids[0], true);
    else { const o = ids.slice(1); pick(ids[0]); o.map((_, i) => o[(i + n) % o.length]).forEach(id => pick(id)); }
    return out;
  }

  // strain each rehab exercise puts on areas other than the one it treats (0-3)
  const SX = Object.fromEntries(Object.entries({
    slowsts: 'knee:1', slowsplit: 'knee:2 hip:1', decline: 'knee:2 hip:1', stepdown: 'knee:2', jumpland: 'knee:3 achilles:3 shin:3 foot:3 back:1', quadiso: 'knee:1', stepctl: 'knee:1', latlunge: 'knee:2 hip:1', tke: 'knee:1', slr: 'hip:1',
    hinge: 'back:1 hamstring:1', slhinge: 'back:1 hamstring:2', suitcase: 'back:1 elbow:1 wrist:1', farmer: 'elbow:2 wrist:2', backext: 'back:2 neck:1', pressup: 'back:1 wrist:1 shoulder:1', birddog: 'wrist:1 shoulder:1', kneechest: 'hip:1',
    pogo: 'achilles:3 shin:3 foot:3 knee:2 back:1', sidehop: 'achilles:2 foot:3 knee:2 shin:2', oneheel: 'achilles:2 foot:1 shin:1', stepheel: 'achilles:2 foot:1', twoheel: 'achilles:1 foot:1', toetowel: 'foot:1 achilles:1', bentheel: 'achilles:1', flatheel: 'achilles:1', calfhold: 'achilles:1', balance: 'foot:1', walkbreak: 'foot:1 achilles:1',
    sideknee: 'shoulder:1', copenh: 'hip:2 knee:2 shoulder:1', plankshift: 'wrist:2 shoulder:1', pushplus: 'shoulder:2 wrist:2', er90: 'shoulder:2', scaption: 'shoulder:2 neck:1', lyingy: 'neck:1 shoulder:1', wallsl: 'shoulder:1', ersti: 'shoulder:1', shrug: 'neck:1',
    nordic: 'hamstring:3 knee:1', slider: 'hamstring:2', hamlong: 'hamstring:1', slbridge: 'hamstring:1', curlslow: 'elbow:2', hammer: 'elbow:2 wrist:1', tribands: 'elbow:2', psoasband: 'hip:1', glutestr: 'hip:1'
  }).map(([k, v]) => [k, kv(v)]));
  const LIM = p => p >= 6 ? 0 : p >= 3 ? 1 : p >= 1 ? 2 : 3;

  // One rehab programme for all injuries together. groups: [{ids, area, stage, pain}], pain: area -> 0-10.
  // An exercise is left out when it works against another problem; exercises that help several problems go first.
  // Rehab gets harder the longer a stage goes well. Level 1: more reps or longer holds. 2: a weight, or one more set. 3: both. Every other session then uses the harder version.
  const HARDER = { slbridge: 'slider', latlunge: 'copenh', bandside: 'decline', stepctl: 'decline', stepdown: 'decline', slhip: 'stepctl', hinge: 'suitcase', backext: 'suitcase', scaption: 'er90', erband: 'er90', bandapart: 'lyingy', twoheel: 'oneheel', flatheel: 'oneheel', hamlong: 'slbridge' };
  const WEIGHT = new Set(['slhinge', 'latlunge', 'hinge', 'stepctl', 'decline', 'slowsplit', 'bridgep', 'hamlong', 'slbridge', 'slowsts', 'oneheel', 'stepheel', 'bentheel', 'seatheel']);
  function ramp(dose, lv, key, easy) {
    const m = /^([345]) × (\d+)( s\b| m\b)?(.*)$/.exec(dose); if (!m || / min/.test(dose) || (!lv && !easy) || /stretch/i.test(X[key].name)) return dose;
    let n = +m[1], v = +m[2]; const u = m[3] || '', w = WEIGHT.has(key) && lv >= 2;
    const more = x => u === ' s' ? Math.min(60, x + (x >= 30 ? 15 : 5)) : u === ' m' ? x + 10 : x + 2;
    if (lv === 1 || lv >= 3) v = more(v);
    if (!easy && ((lv === 2 && !w) || (lv >= 3 && !w) || lv >= 4)) n = Math.min(Math.max(n, 4), 5);
    if (easy) n = Math.max(2, n - 1);
    return `${n} × ${v}${u}${m[4]}${w ? ', with weight' : ''}`;
  }
  function combine(groups, pain, n = 0) {
    const G = groups.slice().sort((a, b) => b.pain - a.pain), all = G.flatMap(g => g.ids.map((id, i) => ({ id, area: g.area, stage: g.stage, lv: g.lv || 0, easy: g.easy, main: i === 0, rest: g.pain === 0 })));
    const nmo = id => (groups.find(g => g.names && g.names[id]) || { names: {} }).names[id] || byId[id].name;
    const out = [], items = [], seen = new Set();
    const enemy = (x, me) => {
      const c = all.find(o => o.id !== me.id && (RNO[o.id] || []).includes(x)); if (c) return nmo(c.id);
      const a = Object.keys(SX[x] || {}).find(ar => ar !== me.area && pain[ar] != null && SX[x][ar] > LIM(pain[ar]));
      return a ? { area: a } : null;
    };
    const helps = x => all.filter(o => byId[o.id].stages[o.stage].includes(x)).length;
    const pick = (me, every) => {
      let ok = []; const bad = [];
      for (let s = me.stage; s >= 0 && !ok.length; s--) for (const x of byId[me.id].stages[s]) { const e = enemy(x, me); if (e) bad.push([x, e]); else ok.push(x); }
      const r = ok.length ? n % ok.length : 0; ok = ok.slice(r).concat(ok.slice(0, r)).filter(x => !seen.has(X[x].name));
      if (n % 2 === 0) ok.sort((a, b) => helps(b) - helps(a));
      const use = every ? ok : ok.slice(0, 1);
      use.forEach(x => { const h = HARDER[x]; if (me.stage === 2 && me.lv >= 2 && !me.easy && n % 2 && h && !enemy(h, me) && !seen.has(X[h].name)) x = h; seen.add(X[x].name); const lv = me.lv || 0, d = ramp(X[x].dose, lv, x, me.easy); items.push({ ...X[x], dose: d, lv, ...(/weight$/.test(d) ? { cue: X[x].cue + ' Use a weight you could manage three more times.' } : {}), dx: me.id, dxName: nmo(me.id), area: me.area, stage: me.stage }); });
      bad.forEach(([x, e]) => out.push({ name: X[x].name, helps: nmo(me.id), hurts: e, instead: use[0] ? X[use[0]].name : null }));
    };
    if (all.length === 1) pick(all[0], !all[0].rest);
    else {
      const m = all.filter(o => o.main), o = all.filter(o => !o.main), cap = G.length > 1 ? 4 : 3;
      const rot = o.map((_, i) => o[(i + n) % o.length]);
      (m.length > cap ? m.map((_, i) => m[(i + n) % m.length]) : m).concat(rot).forEach(x => { if (items.length < cap) pick(x); });
    }
    return { items, out };
  }

  // How one problem can lead to another. [a, b, a -> b, b -> a]. Plausible mechanisms, not proof of what came first.
  const LINKS = [
    ['acl', 'medm', 'a knee without its front cruciate ligament slides more, which wears on the inner meniscus', 'both are often hurt in the same twist'],
    ['acl', 'mcl', 'both are often hurt in the same twist, when the knee is forced inward', 'both are often hurt in the same twist, when the knee is forced inward'],
    ['atfl', 'pero', 'after a sprain the tendons behind the outer ankle have to do the ligament’s job', 'weak outer ankle tendons make it easier to roll the ankle again'],
    ['fai', 'glut', 'a sore hip joint often goes with weaker side glutes, so their tendons get overloaded', 'when the side glutes are weak and sore, the hip is held less steady and the joint takes more of the load'],
    ['fai', 'psoas', 'the hip flexor tightens to guard a sore joint and gets overworked', 'a tired hip flexor changes how the hip bends, which can irritate the front of the joint'],
    ['fai', 'add', 'less movement in the joint makes the groin muscles work harder', 'groin pain changes how you turn and load the hip'],
    ['fai', 'piri', 'the deep buttock muscles tighten to protect a stiff joint', 'tight deep rotators limit how the hip turns'],
    ['glut', 'psoas', 'when the side glutes tire, the hip flexor helps hold the pelvis', 'an overworked hip flexor tilts the pelvis and leaves the glutes in a weaker position'],
    ['glut', 'piri', 'the deep buttock muscles step in for weak side glutes', 'buttock pain switches the side glutes off'],
    ['glut', 'add', 'poor side control makes the inner thigh work harder', 'groin pain changes how you stand on the leg'],
    ['add', 'psoas', 'both muscles share the work in kicks and sprints, so one takes over for the other', 'both muscles share the work in kicks and sprints, so one takes over for the other'],
    ['hoa', 'glut', 'a stiff hip joint weakens the side glutes and overloads their tendons', 'weak side glutes put more load on the joint'],
    ['hoa', 'psoas', 'the hip flexor shortens when the joint gets stiff', 'a tight hip flexor limits the joint further'],
    ['phs', 'piri', 'the sore tendon sits right next to the sciatic nerve and the deep buttock muscles', 'a tense deep buttock makes you load the hamstring differently'],
    ['phs', 'glut', 'the glutes lose strength when the hamstring tendon hurts', 'weak glutes leave more work to the hamstrings'],
    ['disc', 'glut', 'back pain changes how you walk and stand, which overloads the side of the hip', 'limping on a sore hip loads the back unevenly'],
    ['root', 'glut', 'the L5 nerve drives the side glutes, so an irritated nerve can weaken them', 'limping on a sore hip loads the back unevenly'],
    ['root', 'piri', 'the same nerve runs through the buttock, so both can be sensitive', 'the same nerve runs from the back through the buttock, so both can be sensitive'],
    ['fai', 'disc', 'when the hip can’t bend fully, the lower back bends more instead', 'back pain changes how you use the hip'],
    ['fai', 'facet', 'when the hip is stiff, the lower back moves more instead', 'back pain changes how you use the hip'],
    ['sij', 'glut', 'the side glutes help steady this joint and get overworked', 'weak side glutes leave the joint less steady'],
    ['facet', 'psoas', 'the hip flexor attaches to the lower spine and tenses when it hurts', 'a tight hip flexor pulls the lower back into more arch'],
    ...['lis', 'pars', 'vcomp', 'vx'].flatMap(v => [
      [v, 'glut', 'the nerves to the side glutes leave the spine at L4 to S1, so a problem there can weaken them or be felt at the hip', 'limping on a sore hip loads the back unevenly'],
      [v, 'fai', 'back pain changes how you use the hip', 'when the hip can’t move freely, the lower back moves more instead'],
      [v, 'psoas', 'the hip flexor attaches to the lumbar vertebrae and tenses when they hurt', 'a tight hip flexor pulls the lower back into more arch'],
      [v, 'root', 'a changed vertebra can leave less room for the nerve next to it', 'nerve pain makes you hold your back differently']]),
    ['disc', 'muscle', 'the back muscles tense up to guard the disc', 'a tired back leaves more load on the disc'],
    ['facet', 'sij', 'the two joints share load, so one stiff joint overloads the other', 'the two joints share load, so one stiff joint overloads the other'],
    ['glut', 'itb', 'weak side glutes let the thigh drop inwards and tension the band', 'knee pain changes your stride and loads the hip'],
    ['glut', 'pfp', 'weak side glutes let the knee drift inwards and load the kneecap', 'knee pain makes you use the hip less, and it weakens'],
    ['fai', 'pfp', 'a stiff hip changes how the knee tracks', 'knee pain changes how you bend the hip'],
    ['pfp', 'patt', 'both come from more knee load than you’re used to', 'both come from more knee load than you’re used to'],
    ['pfp', 'itb', 'both are linked to how the thigh is controlled when you run', 'both are linked to how the thigh is controlled when you run'],
    ['medm', 'koa', 'a worn or torn cushion leaves the joint surface with more load', 'an ageing joint wears on the cushion'],
    ['soleus', 'mida', 'a tired calf passes more load to the tendon', 'a sore tendon makes the calf weaker'],
    ['soleus', 'mtss', 'the deep calf pulls on the inner edge of the shin', 'shin pain changes your push-off'],
    ['mida', 'pf', 'a stiff calf and tendon pull more on the sole', 'heel pain makes you push off differently'],
    ['tp', 'pf', 'when the arch loses support, the sole is stretched more', 'heel pain changes how the arch is loaded'],
    ['atfl', 'pero', 'after a sprain, these tendons work overtime to hold the ankle steady', 'weak peroneals make another sprain more likely'],
    ['supra', 'biceps', 'the biceps tendon helps out when the cuff is sore', 'pain at the front changes how the cuff works'],
    ['supra', 'acj', 'the two share the space on top of the shoulder', 'a sore joint on top changes how the arm lifts'],
    ['lev', 'nfac', 'a tense muscle pulls on the neck joints', 'the muscle tenses to guard the sore joint'],
    ['trap', 'lev', 'the two muscles share the job of holding the shoulder blade', 'the two muscles share the job of holding the shoulder blade'],
    ['nroot', 'supra', 'a neck nerve feeds the shoulder muscles and can weaken them', 'shoulder pain makes the neck tense'],
    ['nroot', 'ecrb', 'a neck nerve feeds the forearm and can make the elbow more sensitive', 'elbow pain makes you tense the whole arm']
  ];
  const cap1 = t => t[0].toUpperCase() + t.slice(1), nm = id => byId[id].name;
  // plain sentences on how the chosen problems may be connected; `first` is what the person noticed first
  // when: start dates per cause. A known order decides which way the story is told.
  function links(ids, first, nf = nm, when = {}) {
    const out = [];
    LINKS.forEach(([a, b, ab, ba]) => {
      if (!ids.includes(a) || !ids.includes(b)) return;
      const known = when[a] && when[b] && when[a] !== when[b], turn = known ? when[b] < when[a] : first === b, f = turn ? [b, a, ba] : [a, b, ab], other = turn ? ab : ba;
      out.push({ from: nf(f[0]), to: nf(f[1]), ids: f.slice(0, 2), text: cap1(f[2]) + '.', back: known || first === a || first === b || other === f[2] ? null : cap1(other) + '.', lead: f[0] === first });
    });
    return out.sort((x, y) => y.lead - x.lead);
  }

  // Quick tests worth repeating every week. Scores: 2 clearly sore or not possible, 1 a little, 0 fine.
  const GOODYES = new Set(['shoulder.weak', 'achilles.one']); // here "yes" is the good answer
  const score = (a, id, v) => v === 'm' ? 1 : v === 'y' || v === 'n' ? ((v === 'y') !== GOODYES.has(a + '.' + id) ? 2 : 0) : null;
  const unscore = (a, id, n) => n === 1 ? 'm' : (n === 2) !== GOODYES.has(a + '.' + id) ? 'y' : 'n';
  const BASIC = { knee: ['squat'], back: ['flex', 'ext'], shoulder: ['arc', 'weak'], hip: ['one', 'pinch'], hamstring: ['curl'], shin: ['toe'], achilles: ['one'], foot: ['one'], elbow: ['push', 'ext'], wrist: ['up'], neck: ['turn'] };
  function retests(area, ids, ans) {
    const l = A[area].qs.filter(q => q.test).map(q => ({ q, s: score(area, q.id, arr(ans[q.id])[0]) || 0, w: Math.max(0, ...ids.map(k => byId[k] && byId[k].w && byId[k].w[q.id + '.' + unscore(area, q.id, 2)] || 0)) }))
      .filter(x => x.s > 0 || x.w >= 2).sort((x, y) => (y.s > 0) - (x.s > 0) || y.w - x.w).slice(0, 3).map(x => x.q);
    return l.length ? l : A[area].qs.filter(q => BASIC[area].includes(q.id));
  }
  // First and latest result of each test, and whether anything has moved
  function progress(i, today) {
    if (!i.dx) return null; const area = i.area, t0 = i.dx.t || (i.checks && i.checks[0] || {}).t || 0, base = {};
    A[area].qs.filter(q => q.test).forEach(q => { const v = score(area, q.id, arr((i.dx.ans || {})[q.id])[0]); if (v != null) base[q.id] = v; });
    const all = [{ t: t0, r: base }, ...(i.tests || [])].filter(x => Object.keys(x.r).length), n = (i.tests || []).length, last = all[all.length - 1];
    if (!last) return { rows: [], n, last: 0 };
    const rows = Object.keys(last.r).map(id => { const f = all.find(x => x.r[id] != null), q = A[area].qs.find(q => q.id === id); return { id, q, first: f.r[id], now: last.r[id], t0: f.t, t1: last.t }; }).filter(x => x.q);
    const sum = k => rows.reduce((a, x) => a + x[k], 0), days = rows.length ? (last.t - Math.min(...rows.map(x => x.t0))) / 864e5 : 0;
    const h = i.hist || i.checks || [], p0 = (h.find(x => x.t >= Math.min(...rows.map(x => x.t0)) - 864e5) || h[0] || { p: 0 }).p, p1 = (h[h.length - 1] || { p: 0 }).p;
    return { rows, n, last: last.t, days, better: rows.filter(x => x.now < x.first).length, worse: rows.filter(x => x.now > x.first).length, stuck: n >= 2 && days >= 20 && sum('now') > 0 && sum('now') >= sum('first') * .75 && p1 >= p0 - 1 };
  }
  // what each step back to a sport looks like as a session: [name, dose, cue]
  const DRILLS = {
    foot: [null, [['Passing and first touch', '10 min', 'Short passes with both feet, against a wall or with a partner.'], ['Easy turns with the ball', '8 min', 'Half speed. Wide, round turns first, then tighter.']], [['Sprint build-ups', '6 × 30 m', 'From half to almost full speed. Walk back between each.'], ['Cuts and changes of direction', '8 min', 'Plant, turn and go. Start at 70 percent.'], ['Long passes and shots', '8 min', 'Inside of the foot first, full kicks last.']], [['Team training', '60 min', 'Join everything except match play the first time.']], [['Team training or part of a match', '60 min', 'Start with 20 to 30 minutes of match play, then add more each week.']]],
    racket: [[['Shadow swings and footwork', '10 min', 'Smooth and easy, no ball.']], [['Easy rallies or throws', '15 min', 'Half speed, short distance. Add a little each time.']], [['Rallies at normal speed', '12 min', 'Stop while it still feels good.'], ['Serves or throws at half power', '8 min', 'Ten at a time, with a break between.']], [['Full practice', '60 min', 'Everything except match play the first time.']], [['Practice or a short match', '60 min', 'One set, or half a match, the first time.']]],
    jump: [[['Two-leg jumps and landings', '6 min', 'Land softly with bent knees.']], [['Jumps and shots', '10 min', 'No opponents yet.'], ['Ball handling and easy passes', '8 min', 'Half speed.']], [['Cuts and one-leg landings', '8 min', 'Start at 70 percent and build to full speed.'], ['Jumps and shots', '10 min', 'Normal height, soft landings.']], [['Team training', '60 min', 'Join everything except match play the first time.']], [['Team training or part of a match', '60 min', 'Start with 20 to 30 minutes of match play, then add more each week.']]],
    dance: [[['Basic movements', '10 min', 'Small range, easy pace.']], [['Full range without jumps', '15 min', 'Slow and controlled.']], [['Jumps and turns', '10 min', 'Half intensity, soft landings.'], ['Short sequences', '8 min', 'Put two or three parts together.']], [['Full class', '60 min', 'Skip what gives pain above 3.']]]
  };
  const api = { DRILLS, ramp, next, retests, progress, score, unscore, A, X, byId, assess, rehab, combine, links, LV, DAM, FX, FXDAM, LONG, boneOf, boneZone, canTear, zoned, whereOf, harm, dress, vertY, vertAt, levels, NERVE, partsOf, nameOf, CTX, SPORT, BACK, background, arr, MULTI, SURE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Physio = api;
})(typeof self !== 'undefined' ? self : this);
