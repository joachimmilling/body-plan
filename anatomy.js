// Individual muscles, drawn on the right half of the figure (x > 100, mirrored for the other side).
// id | name | group used by the planner | share of the group's work | region | what it does
(function (root) {
  const M = {};
  `gmax|Gluteus maximus|glutes|1|Hip|The big buttock muscle. Drives the hip forward when you climb, lift and sprint.
gmed|Gluteus medius|abductors|1|Hip|Holds the pelvis level when you stand on one leg.
gmin|Gluteus minimus|abductors|.9|Hip|The deepest side glute, right against the hip bone. Steadies the hip joint and turns the thigh inwards.
tfl|Tensor fasciae latae|abductors|.6|Hip|Tensions the band on the outside of the thigh.
piri|Piriformis|glutes|.45|Hip|Turns the thigh outwards. The sciatic nerve passes right under it.
rot|Deep hip rotators|glutes|.4|Hip|Small muscles that keep the hip joint centred.
qf|Quadratus femoris|glutes|.35|Hip|Turns the thigh outwards, close to the sit bone.
psoas|Psoas major|hipflexors|1|Hip|Runs from the lower spine to the thigh and lifts the knee.
iliac|Iliacus|hipflexors|1|Hip|Lines the inside of the pelvis and lifts the knee together with psoas.
sart|Sartorius|hipflexors|.5|Thigh|The long strap across the thigh. Helps bend and turn the hip.
pect|Pectineus|adductors|.7|Hip|Short groin muscle that pulls the thigh in and up.
addl|Adductor longus|adductors|1|Thigh|The groin muscle most often strained in kicking and sprinting.
addm|Adductor magnus|adductors|.9|Thigh|The large, deep inner-thigh muscle. Also helps extend the hip.
grac|Gracilis|adductors|.7|Thigh|Thin muscle from the groin to the inner knee.
rf|Rectus femoris|quads|.8|Thigh|The only quad that also crosses the hip. Lifts the knee and straightens the leg.
vl|Vastus lateralis|quads|1|Thigh|The outer quad.
vm|Vastus medialis|quads|1|Thigh|The inner quad, just above the kneecap.
vi|Vastus intermedius|quads|.9|Thigh|The deep quad, under rectus femoris.
bfl|Biceps femoris, long head|hamstrings|1|Thigh|The outer hamstring. The one most often strained in sprints.
bfs|Biceps femoris, short head|hamstrings|.6|Thigh|Only crosses the knee, and bends it.
st|Semitendinosus|hamstrings|1|Thigh|Inner hamstring with a long tendon at the knee.
sm|Semimembranosus|hamstrings|1|Thigh|The deep inner hamstring.
pop|Popliteus|hamstrings|.2|Lower leg|Small muscle that unlocks the knee.
gasm|Gastrocnemius, inner head|calves|1|Lower leg|The larger half of the big calf muscle. Works hardest with a straight knee.
gasl|Gastrocnemius, outer head|calves|.9|Lower leg|The outer half of the big calf muscle.
sol|Soleus|calves|1|Lower leg|The deep calf. Carries most of the load in steady running.
tibp|Tibialis posterior|calves|.5|Lower leg|The deepest calf muscle. Holds up the arch of the foot.
fhl|Big-toe flexor|calves|.3|Lower leg|Flexor hallucis longus. Pushes off through the big toe.
fdl|Toe flexors|calves|.3|Lower leg|Flexor digitorum longus. Curls the toes and supports the arch.
per|Peroneals|calves|.5|Lower leg|Hold the ankle steady from the outside.
tiba|Tibialis anterior|shins|1|Lower leg|Lifts the foot and brakes the landing.
edl|Toe extensors|shins|.7|Lower leg|Lift the toes.
rect|Rectus abdominis|abs|1|Trunk|The six-pack. Bends the trunk and stops the back from arching.
tva|Transversus abdominis|abs|.6|Trunk|The deep belt around the waist.
eo|External oblique|obliques|1|Trunk|Turns the trunk and resists twisting.
ql|Quadratus lumborum|obliques|.6|Trunk|Deep side muscle between the pelvis and the lowest rib.
es|Erector spinae|lowerback|1|Trunk|The long muscles that hold the spine upright.
mult|Multifidus|lowerback|.9|Trunk|Small, deep muscles that steady each vertebra.
lat|Latissimus dorsi|lats|1|Trunk|Pulls the arm down and back.
tmaj|Teres major|lats|.8|Shoulder|Helps the lat pull the arm down.
tru|Upper trapezius|traps|1|Shoulder|Lifts the shoulder blade.
trm|Middle trapezius|traps|1|Shoulder|Pulls the shoulder blades together.
trl|Lower trapezius|traps|1|Shoulder|Pulls the shoulder blade down and helps you reach overhead.
rho|Rhomboids|cuff|.8|Shoulder|Pull the shoulder blade towards the spine.
supra|Supraspinatus|cuff|1|Shoulder|Starts the arm lift. The cuff tendon that most often gets sore.
infra|Infraspinatus|cuff|1|Shoulder|Turns the arm outwards.
tmin|Teres minor|cuff|.9|Shoulder|Small partner of infraspinatus.
subs|Subscapularis|cuff|.6|Shoulder|The front part of the cuff. Turns the arm inwards.
serr|Serratus anterior|chest|.5|Trunk|Holds the shoulder blade against the ribs.
pecc|Pectoralis major, upper|chest|.9|Trunk|The upper chest. Lifts the arm forwards.
pecs|Pectoralis major, lower|chest|1|Trunk|The main part of the chest. Pushes and hugs.
pmin|Pectoralis minor|chest|.5|Shoulder|Tips the shoulder blade forwards.
da|Front deltoid|shoulders|1|Shoulder|Lifts the arm forwards.
dm|Side deltoid|shoulders|1|Shoulder|Lifts the arm sideways.
dp|Rear deltoid|shoulders|.6|Shoulder|Pulls the arm back.
bicl|Biceps, long head|biceps|1|Arm|Its tendon runs through the front of the shoulder.
bics|Biceps, short head|biceps|1|Arm|The inner half of the biceps.
brac|Brachialis|biceps|.9|Arm|The strongest elbow bender, under the biceps.
trlo|Triceps, long head|triceps|1|Arm|Straightens the elbow and also crosses the shoulder.
trla|Triceps, outer head|triceps|1|Arm|Straightens the elbow.
fext|Wrist extensors|forearms|1|Arm|Lift the wrist. Sore in tennis elbow.
fflex|Wrist flexors|forearms|1|Arm|Bend the wrist and grip.
brr|Brachioradialis|forearms|.8|Arm|Bends the elbow with the thumb up.
scm|Sternocleidomastoid|neck|1|Neck|Turns and bends the head.
scal|Scalenes|neck|.8|Neck|Deep side neck muscles. The arm nerves pass between them.
lev|Levator scapulae|neck|.8|Neck|From the neck to the top corner of the shoulder blade.
spl|Splenius|neck|.8|Neck|Turns and lifts the head from behind.
subo|Suboccipitals|neck|.7|Neck|Tiny muscles under the skull that hold the head up.`.split('\n').forEach(l => { const [id, name, g, f, region, fn] = l.split('|'); M[id] = { id, name, g, f: +f, region, fn }; });

  // surface and deep, front and back
  const D = {
    fs: {
      scm: 'M106.500 63L101.200 85L104 88L107.600 76Z', tru: 'M109 76C113 81 122 85 131 87.500C124 89.500 116 89 109.500 87Z',
      da: 'M135 89.500C139.500 89.800 143.500 92.500 146 97C146.500 108 147 118 147.800 126C143 120 138 112 135 104C133 98 132.500 93 135 89.500Z', dm: 'M141 90C148 91.500 153 102 153.500 115C153.300 121 151.500 125 149.200 127C148 118 148 106 147 97C145.500 94 143.500 91.800 141 90Z',
      pecc: 'M101.500 93C112 90 124 90 131 92C131 96 132 100 133.500 104.500C122 102 111 101 101.500 102Z', pecs: 'M101.500 103C111 102 123 103 134 106C136 111 138 115 140 119C136 129 124 134 113 130.500C106 128.500 102 126 101.500 122Z',
      serr: 'M130.500 134L137 130.500L136.500 137.500L130 141.500ZM129.500 143L136 139.500L135.500 146.500L129 150.500ZM128.500 152L134.800 148.500L133.500 156L128.300 159Z',
      eo: 'M118.500 135C122.500 136 126 135.800 129 134.500C128 143 127.300 152 127.300 161C129.500 160.500 131.500 159.500 132.300 158.500C130 167 128.500 173 128 178C127 190 130 199 132.500 207C126 205 119 199 117 191C119 172 119.500 154 118.500 135Z',
      rect: 'M101.500 128L111 133.500C114 134.500 115 137 115 141L114.500 149L101.500 149ZM101.500 152L114.500 152L114.500 168L101.500 168ZM101.500 171L114.500 171L114 187L101.500 187ZM101.500 190L113 190C112 205 108 219 101.500 228Z',
      bics: 'M141.500 125C144 126 145.500 127 147 128C149 142 151 156 152.500 169.500C151 169 150 167 149.500 165C146 154 142 140 141.500 125Z', bicl: 'M148 128C150 129 152 129.300 153 129C156 142 158 154 158.500 165C157.500 168.500 155.500 169.800 153.800 169.500C152.200 156 150 142 148 128Z',
      brr: 'M157.800 169C161.500 171 164 182 165.500 194C166.500 205 168.500 216 171.500 230L168.800 230.500C165 216 162 204 160.500 194C159 185 158 177 157.800 169Z', fflex: 'M152 174C154 175.500 155.800 175 156.800 172.500C157.500 186 161 202 167.500 230.800L166.500 231C162 213 154 196 152 174Z',
      tfl: 'M132 207.500C135 209 137 214 138 220C138.800 228 138.500 236 137.200 243C134 236 132 222 132 207.500Z', sart: 'M130.500 208C128.500 222 122.500 240 116.500 257C112 272 109.500 288 109 303L106.800 303C105.800 288 108.500 270 112.500 255C118 238 125 222 128 208.500Z',
      pect: 'M106 226C111 222.500 116 222.500 121 224.500C120 232 118.500 240 116.500 247C113.500 239 110 232 106 226Z', addl: 'M103.500 229C108 233 113 241 115.500 250C114 256 112 261 110.500 267C107 254 104.500 242 103.500 229Z', grac: 'M101.800 232C103.800 246 107 260 108.500 272C107 283 106 294 105.800 302C104.200 290 102.300 262 101.800 232Z',
      rf: 'M128.500 220C131.500 234 131.500 256 128.500 276C126.500 288 123 298 119.500 303.500C115.500 298 115.500 284 118 270C121 252 125 236 128.500 220Z', vl: 'M132.800 228C135.500 240 137.500 250 136.800 262C135.500 280 130.500 296 124.800 303C123 302 124.500 297 127 290C131.500 272 133.500 250 132.800 228Z', vm: 'M114.500 272C113.500 284 114.500 296 118 305C114.500 309 110.200 306 110 299C110.200 290 112 281 114.500 272Z',
      tiba: 'M119 330C122.800 332 124.300 344 123.300 358C122 376 119.500 388 117.500 396C115.500 378 115.500 352 119 330Z', per: 'M125.300 331C129 340 129 354 127 368C126 378 124.500 388 123.700 396C121.800 386 126.200 356 125.300 331Z',
      gasm: 'M108 333C111 334 112.800 340 112.300 349L108.500 354C106.500 346 106.500 340 108 333Z', sol: 'M112.800 352C113.600 364 113.500 376 113.800 390C110 382 108.500 368 109 357Z'
    },
    bs: {
      tru: 'M101 63L106.800 65L108 75.500C113 82.500 125 86.500 134.500 88.500C127 92 118 95 109 96L101 94Z', trm: 'M101 95.500L109 97.500C116 97 123 95 129 93C122 99 116.500 106.500 113.300 114L101 114Z', trl: 'M101 115.500L112.600 115.500C109.500 130 104.500 142 101 150Z', spl: 'M101 54L106 54L106.500 62.500L101 61Z',
      dp: 'M138 90.500C142 92 144 97 145 103C146 112 147.500 120 149 127C142 118 133 110 127 102C130 96.500 134 92.500 138 90.500Z', dm: 'M140 90.200C148 92 153 102 153.500 116C153 121 152 125 150.300 126.500C148.500 118 147 108 146 101C145 96 143 92.500 140 90.200Z',
      infra: 'M125.500 103.500C130 110 136 116 141 121C139.500 124 137 125.500 134 126C128 122 120.500 118.500 114.500 118C117 112 120.500 107 125.500 103.500Z', tmaj: 'M114 119.800C121 120 128 123.500 133.300 127.500C129 131 121 130.500 112.800 127.500Z',
      lat: 'M113 129.500C122 133.500 132 134.500 136.500 131.500C135.500 150 131 164 128.500 175.500C120 171 111 163 105.500 151C109.500 144 111.500 136 113 129.500Z',
      trlo: 'M141.500 127C144 128 146 129 147.500 129.500C149 142 151 156 153 169.800C151.500 169 150.300 167.500 149.500 165C146 154 142.500 142 141.500 127Z', trla: 'M148.800 129.800C150.500 130.200 152 130.200 153 130C156 142 158 154 158.500 165C157.600 168.500 156 170 154.300 170C152.300 156 150.500 142 148.800 129.800Z',
      fext: 'M157.800 170C162 172.500 165 184 167 198C169 210 170.500 220 171.500 230L168.500 230.500C164 214 158.500 192 157.800 170Z', fflex: 'M152 174C154 175 155.800 174.500 156.800 172.500C158 190 162 212 167.500 230.700L166.500 231C162 213 154 196 152 174Z',
      es: 'M101 156C105 163 114 172.500 122.500 177.500C120.500 184 119.500 188 118.500 192L101 202Z', eo: 'M126 180L128.500 179.500C128.500 188 130.500 196 133 203C129 200 125 197 122 194Z',
      gmed: 'M120.500 197C128 198 133.500 204.500 136 212C137.500 218 138 222 137.800 226C130.500 214.500 119 207.500 107 204.500Z', gmax: 'M101 207C116 209 130 215 136.500 230.500C137.500 242 131 249 119.500 250C110 251 103 248 101 242Z',
      addm: 'M101.800 252.500L104.500 253.500C104 266 104.800 280 106.300 294C103.500 284 102 268 101.800 252.500Z', sm: 'M105.500 254C107.500 254.700 109.500 254.800 111 254.700C111.500 272 110.800 292 109 309C107 300 105.300 278 105.500 254Z', st: 'M112.300 254.500C114.500 254.500 116 254.200 117.500 253.700C121 268 122.500 284 121.500 298C120 290 118.500 284 116.500 283C114.500 290 112.500 300 111 310C112 292 112.800 272 112.300 254.500Z', bfl: 'M119 253.200C126 254.500 132 253 136 249.500C136.500 262 134.500 276 132.500 286C131 297 128.500 305 126.500 311L122.500 302C124 288 122.500 270 119 253.200Z',
      gasm: 'M107.500 322C111 318.500 114 320 115.800 324C117 340 116 356 112.500 366C107.500 357 104.500 338 107.500 322Z', gasl: 'M119 324C123.500 318 127.500 318 128.500 324C131.500 338 129.500 353 126.300 363C121 359 116.800 342 119 324Z', sol: 'M113.300 368C115.300 362 116.800 356 117.600 351C119.800 357.500 122.500 362.500 125.500 365.500C124 374 122.500 380 120 385L114 384C113 379 112.600 373 113.300 368Z', per: 'M130.200 336C131.800 350 130 368 126.500 387L124.300 387C127.200 372 130.200 352 130.200 336Z'
    },
    fd: {
      scal: 'M102.300 64L106 66C106.500 72 108 78 111 85L105 86C103.500 78 102.300 72 102.300 64Z', subs: 'M113 99C122 96.500 134 96.500 144 99L145 104C138 106.500 130 115 121 128C116 118 113 108 113 99Z', pmin: 'M106 107L130 92.500L133 95L112 124L108 121Z',
      brac: 'M148 142C152 146 156.500 156 158.500 168C157 175 153.500 176 151.500 173C149.500 163 148 152 148 142Z', tva: 'M107 140C118 140 128 144 133 150C129.500 162 127.500 174 128.500 186L122 192C120 182 114 174 107 168Z',
      psoas: 'M103.500 160C107 170 111.500 186 116 201C119.500 212 121 221 120.500 230C116.500 226 112.500 215 109.500 204C106 190 103.500 176 103.500 160Z', iliac: 'M114 191C121 189 129 193 132.500 200C130.500 210 126.500 219 122.300 227C122 216 119 203 114 191Z',
      gmin: 'M133.800 200C137 204 139.500 213 139.800 223L136.800 226C134.500 218 133.300 209 133.800 200Z', addm: 'M104 232C112 236 119 246 120.500 262C118 276 114 290 109.500 301C107.500 278 105 254 104 232Z', vi: 'M126 232C131 246 131.500 266 128 282C126 292 123.500 299 120.500 303C117.500 298 119 286 121 272C123 256 124.500 244 126 232Z',
      edl: 'M122.500 334C126 348 125 372 120.500 398L118.300 398C121.500 378 122.500 354 122.500 334Z', tibp: 'M111 340C114 350 114.500 370 113 394L110.800 394C109.500 376 109 356 111 340Z'
    },
    bd: {
      subo: 'M101 52L109.500 54L105.500 60.500L101 59Z', spl: 'M101 61L104 62C104 70 103 82 101 92Z', lev: 'M105.500 61C108 72 112 84 118.500 95.500L114.500 98C109 87 105.500 74 104.500 64Z', rho: 'M102 90C106 93 110 96.500 112.500 99L114 125C109.500 119 105 113 102 108Z',
      supra: 'M114 97C122 91.500 134 89.500 147 95.500L147.500 99.500C137 96.500 126 98 115 100.500Z', infra: 'M115 102.500C126 100.500 138 99.500 148 101.500L147.500 106.500C138 109.500 128 117.500 120 128C117 120 115 110 115 102.500Z', tmin: 'M121.500 128C130 118.500 139 111 148 108.500L148.500 112.500C140 115.500 131 123 123.500 132Z',
      es: 'M107 96C109.500 96 111.500 100 112.700 106C113.200 124 113.200 146 112.700 166C112.200 180 111 192 110 201L107.300 201C107.800 166 107.800 130 107 96Z', mult: 'M101.500 150L106 156C106.500 172 106.500 186 106 202L101.500 208Z', ql: 'M114.500 162L123 166C123.500 178 124 187 125.500 194L112.500 197C113.800 186 114.500 174 114.500 162Z',
      gmin: 'M115 203C123 199 131.500 203.500 135.500 211C138 216.500 139.500 221 139.800 225.500C137 227 134.500 226.500 132 225C125.500 220.500 119 212 115 203Z', piri: 'M103 216C112 217 124 223 134.500 228.500L133.500 232C123 229.500 112 227 104 224Z', rot: 'M108 229.500C116 230 126 232 134 234.200L133 237.700C124 237.500 116 237 109 236Z', qf: 'M113 239L133 240L131.500 248.500L114 247Z',
      addm: 'M103 244C107 246 110 249 111 252C107 264 106 278 107 294C104 282 103 264 103 244Z', sm: 'M112.500 250.500C118 262 119 284 114.500 311L109 311C107.500 292 107.500 272 112.500 250.500Z', bfs: 'M126.500 272C131.500 280 131.500 296 128.500 313L125 313C123 298 123.500 284 126.500 272Z',
      pop: 'M108 331C114 325 122 319.500 128 318L128.500 322C122 325.500 116 331.500 110 339Z', tibp: 'M115.500 338C119.500 336 122 340 122.300 348C122 364 118.500 382 114 399L111.500 399C113.800 380 114 358 115.500 338Z', fhl: 'M124.500 346C128.500 352 128.500 366 124.500 382C121.500 392 118.500 398 116.500 403L114.800 402C119.500 388 123.500 368 124.500 346Z', fdl: 'M110.500 342C113.200 352 113 374 110.700 396L109 392C107.800 374 108 356 110.500 342Z'
    }
  };

  // default share per group, adjusted for exercises that clearly favour one part
  const byG = {}; for (const m of Object.values(M)) (byG[m.g] = byG[m.g] || []).push(m);
  const OV = [
    [/Clam/, { gmin: .7, tfl: .2, piri: 1, rot: 1 }], [/Side-glute|Side step|level hips|leg raise|Side kick|Single-leg (stand|balance)|Step-up/i, { gmed: 1, gmin: 1, tfl: .35 }],
    [/Bent-knee|Seated heel/, { gasm: .25, gasl: .25, sol: 1 }], [/turn-in/, { tibp: 1, gasm: .1, gasl: .1, sol: .2, per: 0 }], [/turn-out/, { per: 1, gasm: .1, gasl: .1, sol: .1, tibp: 0 }],
    [/squat|leg press|sit-to-stand|wall sit|step-up|step-down|lunge/i, { rf: .55 }], [/Straight-leg raise/, { rf: 1, vl: .5, vm: .6, vi: .5 }], [/deadlift|hinge/i, { bfs: .3 }],
    [/overhead press|dumbbell press/i, { dp: .15 }], [/lateral raise/i, { da: .4, dp: .3 }], [/Y-T-W|pull-apart|row/i, { dp: 1, da: .1, dm: .4, rho: 1, infra: .6, tmin: .5, supra: .2, subs: .1 }],
    [/external rotation|outward press/i, { infra: 1, tmin: 1, supra: .4, subs: 0, rho: .1 }], [/V, light/, { supra: 1, infra: .4, rho: .1, subs: .3 }], [/Shrug/, { tru: 1, trm: .3, trl: .1 }], [/Y raise|Wall slide/, { trl: 1, trm: .7, tru: .5 }],
    [/Wrist-up|palm down/, { fext: 1, fflex: .1 }], [/Wrist-curl|palm up/, { fflex: 1, fext: .1 }], [/Dead bug|Pelvic tilt/i, { tva: 1 }], [/Bird dog|Cat-camel/i, { mult: 1, es: .7 }], [/Suitcase|side plank/i, { ql: 1 }], [/knee-lift|knee lift/, { rf: .4 }],
    [/chin tuck|head nod/i, { scm: .4, scal: .8, spl: .4, subo: .8, lev: .1 }], [/Armpit/, { lev: 1, scm: .2 }]
  ];
  function spread(name, m) {
    const ov = Object.assign({}, ...OV.filter(([r]) => r.test(name || '')).map(x => x[1])), o = {};
    for (const g in m) for (const x of byG[g] || []) { const v = m[g] * (ov[x.id] ?? x.f); if (v > .05) o[x.id] = v; }
    return o;
  }
  function load(sessions) {
    const o = {};
    for (const s of sessions) for (const it of s.items || []) {
      const vol = it.sets ? it.sets : it.rehab ? 1.5 : it.flow ? 2 : it.work || 1, f = spread(it.name, it.m);
      for (const k in f) o[k] = (o[k] || 0) + vol * f[k] / 3;
    }
    return o;
  }
  const isDeep = id => !(id in D.fs) && !(id in D.bs);
  // box around one muscle, for the close-up
  function box(id) {
    let best = null;
    for (const k of ['bs', 'fs', 'bd', 'fd']) if (D[k][id]) { const n = D[k][id].match(/-?\d+(\.\d+)?/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2), b = { key: k, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; b.area = (b.x1 - b.x0) * (b.y1 - b.y0); if (!best || b.area > best.area * 1.1) best = b; }
    return best;
  }
  // where each muscle attaches: upper end, lower end
  const AT = Object.fromEntries(`
gmin|the front outer side of the hip bone|the front of the bony point on the outside of the thigh bone
gmed|the outer side of the hip bone|the bony point on the outside of the thigh bone
gmax|the back of the pelvis|the outer band of the thigh and the back of the thigh bone
tfl|the front corner of the hip bone|the outer band of the thigh
piri|the sacrum|the top of the thigh bone
rot|the lower pelvis|the top of the thigh bone
qf|the sit bone|the back of the thigh bone
psoas|the lower spine|the inner side of the thigh bone, just below the hip joint
iliac|the inside of the hip bone|the inner side of the thigh bone, just below the hip joint
pect|the pubic bone|the back of the upper thigh bone
addl|the pubic bone|the middle of the thigh bone
addm|the pubic bone and the sit bone|the inner side of the thigh bone, down to the knee
grac|the pubic bone|the inner side of the shin bone, just below the knee
bfl|the sit bone|the outer side of the knee
bfs|the back of the thigh bone|the outer side of the knee
st|the sit bone|the inner side of the shin bone, just below the knee
sm|the sit bone|the back of the inner knee
pop|the outer side of the thigh bone at the knee|the back of the upper shin bone
gasm|the back of the thigh bone, just above the inner knee|the Achilles tendon
gasl|the back of the thigh bone, just above the outer knee|the Achilles tendon
sol|the back of the upper shin|the Achilles tendon
tibp|the back of the shin bones|the inner side of the foot, at the arch
per|the outer side of the shin|the outer edge and sole of the foot
tiba|the outer side of the upper shin|the inner edge of the foot
edl|the front of the upper shin|the top of the toes
supra|the top of the shoulder blade|the top of the upper arm bone
infra|the back of the shoulder blade|the back of the upper arm bone
tmin|the outer edge of the shoulder blade|the back of the upper arm bone
subs|the front of the shoulder blade|the front of the upper arm bone
bicl|the top of the shoulder socket|the forearm, just below the elbow
bics|the front of the shoulder blade|the forearm, just below the elbow
trlo|the shoulder blade, just below the socket|the tip of the elbow
trla|the back of the upper arm bone|the tip of the elbow
fext|the outer bony point of the elbow|the back of the hand
fflex|the inner bony point of the elbow|the palm side of the hand`.trim().split('\n').map(l => { const [id, a, b] = l.split('|'); return [id, [a, b]]; }));
  // ligaments, tendons and cartilage
  const L = Object.fromEntries(`
n_acl|Anterior cruciate ligament (ACL)|knee|Runs through the middle of the knee. Stops the shin bone from sliding forward and controls twisting.
n_pcl|Posterior cruciate ligament (PCL)|knee|Crosses behind the ACL. Stops the shin bone from sliding backward.
n_mcl|Inner side ligament of the knee (MCL)|knee|Stops the knee from bending inward.
n_lcl|Outer side ligament of the knee (LCL)|knee|Stops the knee from bending outward.
n_medm|Inner meniscus|knee|A cushion between the thigh bone and the shin bone, on the inner side.
n_latm|Outer meniscus|knee|A cushion between the thigh bone and the shin bone, on the outer side.
n_qt|Quadriceps tendon|knee|Joins the front thigh muscles to the kneecap.
b_pt|Patellar tendon|knee|Joins the kneecap to the shin bone.
x_itb|Iliotibial band|knee|A long band down the outside of the thigh. Steadies the hip and the knee.
x_ach|Achilles tendon|achilles|Joins the calf muscles to the heel. The thickest tendon in the body.
n_atfl|Front outer ankle ligament (ATFL)|foot|The one most often hurt when you roll the ankle.
n_cfl|Middle outer ankle ligament (CFL)|foot|Runs from the outer ankle down to the heel bone.
n_ptfl|Rear outer ankle ligament (PTFL)|foot|Steadies the ankle at the back.
n_delt|Inner ankle ligament (deltoid)|foot|A strong fan that stops the ankle from rolling outward.
n_synd|Ligament between the shin bones (syndesmosis)|foot|Holds the two shin bones together just above the ankle.
n_pf|Plantar fascia|foot|The thick band that holds up the arch, from the heel to the toes.
n_lpl|Long plantar ligament|foot|Lies deep in the sole and supports the outer arch.
n_hlab|Labrum of the hip|hip|A rim of cartilage that seals and deepens the hip socket.
n_ilf|Front hip ligament (iliofemoral)|hip|The strongest ligament in the body. Stops the hip from bending too far back.
n_slab|Labrum of the shoulder|shoulder|A rim of cartilage that deepens the shallow shoulder socket.
n_ac|Ligament on top of the shoulder (AC)|shoulder|Joins the collarbone to the shoulder blade.
n_cc|Collarbone ligament (coracoclavicular)|shoulder|Holds the collarbone down.
n_ca|Roof ligament of the shoulder (coracoacromial)|shoulder|Forms the roof above the rotator cuff tendons.
n_ucl|Inner elbow ligament (UCL)|elbow|Stops the elbow from opening on the inside when you throw.
n_rcl|Outer elbow ligament (RCL)|elbow|Steadies the outside of the elbow.
n_ret|Roof of the carpal tunnel|wrist|A band across the wrist. The median nerve passes under it.
n_sil|Ligaments of the sacroiliac joint|back|Tie the sacrum to the hip bones.
n_ill|Iliolumbar ligament|back|Ties the lowest vertebra to the hip bone.
n_ssp|Ligament along the spine (supraspinous)|back|Joins the tips of the vertebrae.`.trim().split('\n').map(l => { const [id, name, g, fn] = l.split('|'); return [id, { id, name, g, fn }]; }));
  const api = { M, D, L, AT, load, spread, isDeep, box };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Anatomy = api;
})(typeof self !== 'undefined' ? self : this);
