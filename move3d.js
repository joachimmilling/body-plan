/* Body plan: the 3D model shows an exercise. Joints, skinning, poses and props. */
(function (root) {
  let clock = 0, T, R, scene, canvas, bones, J, list, key, props, raf = 0, cur = null, host = null, t0 = 0, playing = true, yawAdd = 0, sexNow = null;
  const D2R = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
  // joint positions on the resting model (right side has negative x)
  const JP = { pel: [0, .95, -.03], lum: [0, 1.05, -.045], che: [0, 1.18, -.05], nek: [0, 1.45, -.045], hea: [0, 1.545, -.03] };
  const SIDE = { sca: [.03, 1.405, .0], hum: [.155, 1.383, -.022], elb: [.222, 1.12, -.02], wri: [.258, .885, .012], hip: [.086, .885, -.012], kne: [.075, .45, -.014], ank: [.078, .068, -.03], toe: [.112, .02, .062] };
  const PAR = { lum: 'pel', che: 'lum', nek: 'che', hea: 'nek', sca: 'che', hum: 'sca', elb: 'hum', wri: 'elb', hip: 'pel', kne: 'hip', ank: 'kne', toe: 'ank' };
  const NAMES = ['pel', 'lum', 'che', 'nek', 'hea', ...['R', 'L'].flatMap(s => Object.keys(SIDE).map(k => k + s))];
  const ss = (a, b, v) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  const ARM = new Set('bicl bics brac brr trlo trla fext fflex x_thumb x_sup b_hum b_rad b_uln b_scaph b_carp b_mc b_fing'.split(' ')), CUFF = new Set('supra infra tmin subs tmaj b_scap b_clav rho lev tru trm trl pmin serr'.split(' '));

  // how much each joint moves a point of a given part
  function weigh(id, x, y, z) {
    const s = x < 0 ? 'R' : 'L', ax = Math.abs(x), w = {}, put = (k, v) => { if (v > .002) w[k] = (w[k] || 0) + v; };
    const chain = (ks, cuts, along, total) => { let rest = total; for (let i = 0; i < cuts.length; i++) { const u = ss(cuts[i][0], cuts[i][1], along); put(ks[i], rest * (1 - u)); rest *= u; } put(ks[ks.length - 1], rest); };
    const arm = t => { // along the arm, downwards
      const d = (1.383 - y) * .965 + (ax - .155) * .25; chain(['hum' + s, 'elb' + s, 'wri' + s], [[.235, .305], [.485, .53]], d, t); };
    const trunk = t => { const v = y + z * .25; let r = t, u = ss(.985, 1.07, v); put('pel', r * (1 - u)); r *= u; u = ss(1.1, 1.22, v); put('lum', r * (1 - u)); r *= u; u = ss(1.415, 1.475, y + z * .35); put('che', r * (1 - u)); r *= u; u = ss(1.5, 1.56, y + z * .55); put('nek', r * (1 - u)); put('hea', r * u); };
    const leg = t => { const d = (.885 - y) + (ax - .086) * .35, u = ss(-.05, .075, d); put('pel', t * (1 - u)); const q = t * u; chain(['hip' + s, 'kne' + s, 'ank' + s, 'toe' + s], [[-(-.885 + .5), -(-.885 + .405)], [.795, .835], [2, 3]], .885 - y, q); };
    if (id === 'x_skin' || id === 'f_head') { if (y > 1.35) trunk(1); else if (y < .3) { const u = ss(.045, .085, z - .0); if (y > .1) leg(1); else { put('ank' + s, 1 - u); put('toe' + s, u); } } else arm(1); return w; }
    if (ARM.has(id)) { if (['bicl', 'bics', 'trlo'].includes(id)) { const u = ss(1.42, 1.36, y); put('sca' + s, 1 - u); arm(u); } else arm(1); return w; }
    if (/^b_(cal|tal|mt)/.test(id)) { put('ank' + s, 1); return w; } if (id === 'b_toe') { put('toe' + s, 1); return w; }
    if (id === 'b_fem') { put('hip' + s, 1); return w; } if (id === 'b_tib' || id === 'b_fib') { put('kne' + s, 1); return w; } if (id === 'b_pat') { put('hip' + s, .5); put('kne' + s, .5); return w; } if (id === 'b_hip' || id === 's1') { put('pel', 1); return w; } if (id === 'b_skull') { put('hea', 1); return w; } if (id === 'b_rib' || id === 'b_ster' || id === 'b_tho') { put('che', 1); return w; }
    if (id === 'da' || id === 'dm' || id === 'dp') { const u = ss(.0, .075, (1.40 - y) * .8 + (ax - .13) * .55); put('sca' + s, 1 - u); put('hum' + s, u); return w; }
    if (id === 'b_scap' || id === 'b_clav') { const u = id === 'b_clav' ? ss(.0, .06, ax) : 1; put('che', 1 - u); put('sca' + s, u); return w; }
    if (['supra', 'infra', 'tmin', 'subs', 'tmaj'].includes(id)) { const u = ss(.12, .165, ax); put('sca' + s, 1 - u); put('hum' + s, u); return w; }
    if (id === 'pecc' || id === 'pecs' || id === 'lat') { const u = ss(.115, .175, ax) * (y > 1.18 ? 1 : 0); trunk(1 - u); put('hum' + s, u); return w; }
    if (CUFF.has(id)) { const u = ss(.035, .1, ax) * .8 * ss(1.15, 1.25, y); trunk(1 - u); put('sca' + s, u); return w; }
    if (y > 1.0 && ax < .2) { trunk(1); return w; }
    if (y > .83) { leg(1); const p = w.pel || 0; if (p > 0 && y > .985) { delete w.pel; trunk(p); } return w; }
    if (y < .11 && z > .03) { put('ank' + s, 1); return w; }
    leg(1); return w;
  }

  function build(sex) {
    const p = root.Body3D.parts(sex); T = p.T; if (scene && sexNow === sex) return; sexNow = sex;
    if (!R) {
      canvas = document.createElement('canvas'); canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
      R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
      let d = null; canvas.addEventListener('pointerdown', e => { d = e.clientX; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (d == null) return; yawAdd -= (e.clientX - d) * .01; d = e.clientX; if (!raf) frame(performance.now()); }); ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => d = null));
    }
    scene = new T.Scene(); scene.add(new T.HemisphereLight(0xffffff, 0x8d8a92, 1.25)); key = new T.DirectionalLight(0xffffff, 2.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0008; key.shadow.normalBias = .004; const sc = key.shadow.camera; sc.left = sc.bottom = -1.5; sc.right = sc.top = 1.5; sc.near = .1; sc.far = 8; scene.add(key, key.target);
    bones = {}; J = {}; NAMES.forEach(n => { const k = n.length === 4 ? n.slice(0, 3) : n, s = n[3], a = s ? SIDE[k] : JP[k]; J[n] = V(s === 'R' ? -a[0] : a[0], a[1], a[2]); const b = new T.Bone(); b.name = n; bones[n] = b; });
    NAMES.forEach(n => { const k = n.length === 4 ? n.slice(0, 3) : n, s = n[3] || '', q = PAR[k]; if (q) { const pn = SIDE[q] ? q + s : q; bones[pn].add(bones[n]); bones[n].position.copy(J[n]).sub(J[pn]); } else { bones[n].position.copy(J[n]); scene.add(bones[n]); } });
    scene.updateMatrixWorld(true); const order = NAMES.map(n => bones[n]), sk = new T.Skeleton(order), idx = Object.fromEntries(NAMES.map((n, i) => [n, i])); list = [];
    p.meshes.forEach(m => {
      const { id, kind, f, side } = m.userData; if (kind === 'lig' || id === 'shell' || /^d_/.test(id) || (id === 'f_head') !== (sex === 'f') && id === 'f_head') return; const pos = m.geometry.attributes.position, N = pos.count, si = new Uint8Array(N * 4), sw = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) { let e = Object.entries(weigh(id, pos.getX(i), pos.getY(i), pos.getZ(i))).sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((a, q) => a + q[1], 0) || 1; if (!e.length) e = [['pel', 1]]; e.forEach(([n, v], j) => { si[i * 4 + j] = idx[n]; sw[i * 4 + j] = v / t; }); }
      const g = new T.BufferGeometry(); for (const a in m.geometry.attributes) g.setAttribute(a, m.geometry.attributes[a]); g.setIndex(m.geometry.index); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
      const o = new T.SkinnedMesh(g, p.material(kind, f)); o.bind(sk, new T.Matrix4()); o.frustumCulled = false; o.castShadow = kind !== 'skin' || true; o.receiveShadow = kind !== 'skin'; o.userData = { id, kind, side }; scene.add(o); list.push(o);
    });
    const fl = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: .2 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl); props = new T.Group(); scene.add(props);
  }

  // ---------- poses ----------
  const qx = a => new T.Quaternion().setFromAxisAngle(V(1, 0, 0), a * D2R), qy = a => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a * D2R), qz = a => new T.Quaternion().setFromAxisAngle(V(0, 0, 1), a * D2R);
  const basis = (a, h) => { const x = a.clone().normalize(), z = x.clone().cross(h).normalize(), y = z.clone().cross(x).normalize(); return new T.Matrix4().makeBasis(x, y, z); };
  const mapQ = (a0, h0, a1, h1) => new T.Quaternion().setFromRotationMatrix(basis(a1, h1).multiply(basis(a0, h0).transpose()));
  const setW = (b, q) => { b.parent.updateWorldMatrix(true, false); const pq = b.parent.getWorldQuaternion(new T.Quaternion()); b.quaternion.copy(pq.invert().multiply(q)); b.updateWorldMatrix(false, false); };
  const wpos = n => bones[n].getWorldPosition(V(0, 0, 0)), wq = n => bones[n].getWorldQuaternion(new T.Quaternion());
  // two-bone reach: the middle joint points towards pole. flip: the way the hinge bends at rest
  function reach(a, b, c, goal, pole, bend) {
    const S = wpos(a), l1 = J[b].distanceTo(J[a]), l2 = J[c].distanceTo(J[b]), d = goal.clone().sub(S); let L = d.length(); const mx = (l1 + l2) * .9995, la = mx * (a[0] === 'h' && a[1] === 'i' ? .985 : .95); if (L > la) L = la + (mx - la) * (1 - Math.exp(-(L - la) / (mx - la))); /* ease into a straight limb */ if (L < Math.abs(l1 - l2) + .02) L = Math.abs(l1 - l2) + .02; d.normalize();
    const p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(d, -d.z); p.normalize(); const c1 = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), an = Math.acos(Math.min(1, Math.max(-1, c1)));
    const u1 = d.clone().multiplyScalar(Math.cos(an)).addScaledVector(p, Math.sin(an)), E = S.clone().addScaledVector(u1, l1), G = S.clone().addScaledVector(d, L), f1 = G.sub(E).normalize(), h1 = p.clone().cross(d).normalize();
    const u0 = J[b].clone().sub(J[a]).normalize(), f0 = J[c].clone().sub(J[b]).normalize(), h0 = u0.clone().cross(V(0, 0, bend)).normalize();
    setW(bones[a], mapQ(u0, h0, u1, h1)); setW(bones[b], mapQ(f0, h0, f1, h1));
  }
  const DEF = { p: [0, .95, -.03], r: [0, 0, 0], s: [0, 0, 0], n: [0, 0, 0], sh: 0 }, REST = { h: 0, k: 0 };
  const kind = l => l == null ? '' : Array.isArray(l) ? 'goal' : 'angles', num = v => typeof v === 'number';
  // hands that carry weight, on the floor or on a table, lie flat
const flatOf = o => S => { const a = o['w' + S]; return a ? Math.min(1, Math.max(0, 1 - (a[1] - .1) / .04, 1 - Math.abs(a[1] - .8) / .005, 1 - Math.abs(a[1] - .505) / .002)) : 0; };
  // a forearm lying on the floor: the hand follows the forearm instead of the chest
  const lowOf = o => S => { const a = o['w' + S]; return a ? Math.min(1, Math.max(0, (.085 - a[1]) / .015)) : 0; };
  // blend any number of poses with weights. A limb that is described in different ways is solved for each pose and then blended joint by joint.
  function blend(ps, ws) {
    const o = { hand: {}, low: {}, legs: {}, arms: {} }, sum = f => ps.reduce((a, q, i) => a + ws[i] * f(q), 0), arr = l => { const n = Math.max(...l.map(a => a.length)), full = l.find(a => a.length === n); return Array.from({ length: n }, (_, i) => { let v = 0, has = l.some(a => num(a[i])); l.forEach((a, k) => v += ws[k] * (num(a[i]) ? a[i] : num(full[i]) ? full[i] : 0)); return has ? v : undefined; }); };
    for (const k in DEF) o[k] = num(DEF[k]) ? sum(q => q[k] || 0) : arr(ps.map(q => DEF[k].map((d, i) => (q[k] || DEF[k])[i] ?? 0)));
    for (const S of ['L', 'R']) {
      const l = ps.map(q => q[S] ?? REST), ks = new Set(l.map(kind));
      if (ks.size > 1) o.legs[S] = l.map((x, i) => [x, ws[i]]); else if (ks.has('goal')) o[S] = padded(l, S, arr); else o[S] = Object.fromEntries('hkaefi'.split('').map(k => [k, l.reduce((a, x, i) => a + ws[i] * (x[k] || 0), 0)]));
      const a = ps.map(q => q['w' + S] ? 'w' : q['c' + S] ? 'c' : ''), t = new Set(a); o.hand[S] = sum(q => flatOf(q)(S)); o.low[S] = sum(q => lowOf(q)(S));
      if (t.size > 1 || ps.some(q => q.aj)) o.arms[S] = ps.map((q, i) => [q, ws[i]]); else if (a[0]) o[a[0] + S] = arr(ps.map(q => armPad(q[a[0] + S], S)));
    }
    return o;
  }
  const padded = (l, S, arr) => { const g = S === 'L' ? 1 : -1; return arr(l.map(a => [a[0], a[1], a[2], a[3] || 0, a[4] ?? .12 * g, a[5] ?? 0, a[6] ?? 1, a[7] ?? g * 6, a[8] ?? -Math.max(0, Math.min(55, a[3] || 0))])); };
  const TURN = 80; // relaxed hands face each other
  const armPad = (a, S) => { const g = S === 'L' ? 1 : -1; return [a[0], a[1], a[2], a[3] ?? .3 * g, a[4] ?? -1, a[5] ?? -.6, a[6] || 0, a[7] ?? TURN]; };
  const mix = (A, B, t) => blend([A, B], [1 - t, t]);
  /* pose: p pelvis position, r [pitch, roll, yaw], s spine [bend, side, twist], n neck [nod, tilt, turn]
     L R: a leg as a foot goal [x, y, z, foot pitch, knee pole x, y, z] or angles {h, k, a, e, f}
     l r2: hand goal [x, y, z, pole x, y, z] in the chest's resting coordinates; lw rw: the same in room coordinates */
  function pose(o) {
    NAMES.forEach(n => bones[n].quaternion.identity()); bones.pel.position.set(...(o.p || [0, .95, -.03])); const r = o.r || [0, 0, 0], s = o.s || [0, 0, 0], n = o.n || [0, 0, 0];
    bones.pel.quaternion.copy(qy(r[2] || 0)).multiply(qz(r[1] || 0)).multiply(qx(r[0] || 0)); const half = k => qy((s[2] || 0) * k).multiply(qz((s[1] || 0) * k)).multiply(qx((s[0] || 0) * k)); bones.lum.quaternion.copy(half(.5)); bones.che.quaternion.copy(half(.5)); const nh = k => qy((n[2] || 0) * k).multiply(qz((n[1] || 0) * k)).multiply(qx((n[0] || 0) * k)); bones.nek.quaternion.copy(nh(.5)); bones.hea.quaternion.copy(nh(.5));
    bones.pel.updateWorldMatrix(false, true);
    const legB = S => ['hip', 'kne', 'ank', 'toe'].map(k => bones[k + S]), armB = S => ['sca', 'hum', 'elb', 'wri'].map(k => bones[k + S]);
    const many = (bs, l, solve) => { const got = l.filter(x => x[1] > 1e-6).map(([x, w]) => { bs.forEach(b => b.quaternion.identity()); bs[0].updateWorldMatrix(true, true); solve(x); return [bs.map(b => b.quaternion.clone()), w]; }); let W = 0; bs.forEach(b => b.quaternion.identity()); got.forEach(([q, w]) => { W += w; bs.forEach((b, i) => W === w ? b.quaternion.copy(q[i]) : b.quaternion.slerp(q[i], w / W)); }); bs[0].updateWorldMatrix(true, true); };
    for (const S of ['L', 'R']) {
      if (o.legs && o.legs[S]) many(legB(S), o.legs[S], l => leg(S, l)); else leg(S, o[S]);
      bones['hip' + S].updateWorldMatrix(true, true);
      if (o.arms && o.arms[S]) many(armB(S), o.arms[S], q => arm(S, q)); else arm(S, o);
      bones['sca' + S].updateWorldMatrix(true, true);
    }
  }
  function leg(S, l) {
    const g = S === 'L' ? 1 : -1;
    if (Array.isArray(l)) {
      const fwd = V(l[4] ?? .12 * g, l[5] ?? 0, l[6] ?? 1); reach('hip' + S, 'kne' + S, 'ank' + S, V(l[0], l[1], l[2]), fwd, -1); const yaw = l[7] ?? g * 6; setW(bones['ank' + S], qy(yaw).multiply(qx(l[3] || 0)));
      bones['toe' + S].quaternion.copy(qx(l[8] ?? -Math.max(0, Math.min(55, l[3] || 0))));
    } else if (l) { bones['hip' + S].quaternion.copy(qx(-(l.h || 0))).multiply(qz(g * (l.a || 0))).multiply(qy(g * (l.e || 0))); bones['kne' + S].quaternion.copy(qx(l.k || 0)); bones['ank' + S].quaternion.copy(qx(l.f || 0)).multiply(qz(g * (l.i || 0))); }
  }
  function arm(S, o) {
    const g = S === 'L' ? 1 : -1, hw = o['w' + S], hc = o['c' + S], raw = hw || hc; if (!raw) { if (o.sh) bones['sca' + S].quaternion.copy(qz(g * o.sh)); return; }
    const a = armPad(raw, S), goal = V(a[0], a[1], a[2]), pl = V(a[3], a[4], a[5]); if (!hw) goal.sub(J.che).applyMatrix4(bones.che.matrixWorld);
    pl.applyQuaternion(wq('che')); for (let i = 0; i < 2; i++) { reach('hum' + S, 'elb' + S, 'wri' + S, goal, pl, 1); if (!i) { const u = wpos('elb' + S).sub(wpos('hum' + S)).normalize(), dn = V(0, -1, 0).applyQuaternion(wq('che')), el = Math.acos(Math.min(1, Math.max(-1, u.dot(dn)))) / D2R; bones['sca' + S].quaternion.copy(qz(g * Math.max(0, Math.min(38, (el - 55) * .42)) + g * (o.sh || 0))); bones['sca' + S].updateWorldMatrix(false, true); } }
    // turn of the forearm (0 palm up, 90 thumb up, 170 palm down), shared between forearm and hand, and bend of the wrist
    const ax = J['wri' + S].clone().sub(J['elb' + S]).normalize(), tw = d => new T.Quaternion().setFromAxisAngle(ax, d * g * D2R), t = a[7]; bones['elb' + S].quaternion.multiply(tw(t * .6)); bones['wri' + S].quaternion.copy(tw(-t * .6)).multiply(qx(-a[6])).multiply(tw(t));
    const flat = o.hand ? o.hand[S] : flatOf(o)(S), low = o.low ? o.low[S] : lowOf(o)(S);
    if (flat > 0) {
      const up = V(0, 1, 0).applyQuaternion(wq('che')); up.y = 0; if (up.lengthSq() < .05) up.set(0, 0, 1); up.normalize();
      if (low > 0) { const f = wpos('wri' + S).sub(wpos('elb' + S)); f.y = 0; if (f.lengthSq() > 1e-4) up.multiplyScalar(1 - Math.min(1, low)).addScaledVector(f.normalize(), Math.min(1, low)); up.y = 0; up.normalize(); }
      bones['sca' + S].updateWorldMatrix(true, true); const rest = V(g * .22, -.95, .2), now = wq('wri' + S), want = mapQ(rest, V(0, 0, 1).cross(rest), up, V(0, -1, 0).cross(up)); setW(bones['wri' + S], now.slerp(want, Math.min(1, flat)));
    }
  }

  // ---------- props ----------
  const mats = {}; const mat = (n, c, o = {}) => mats[n] ||= new T.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const box = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m || mat('box', 0xc9c9d1)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const rod = (r, m) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), m); o.castShadow = true; return o; };
  const span = (o, a, b) => { o.position.copy(a).add(b).multiplyScalar(.5); o.scale.set(1, Math.max(.001, a.distanceTo(b)), 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  const palm = S => bones['wri' + S].localToWorld(V((S === 'L' ? 1 : -1) * .012, -.085, .03));
  const at = n => n[0] === 'h' && n[1] === '.' ? palm(n[2]) : wpos(n);
  function prop(q) {
    const [k, ...a] = q, steel = mat('steel', 0x8e8e96, { metalness: .5, roughness: .4 }), dark = mat('plate', 0x3a3a40), band = mat('band', 0xff9f0a), wood = mat('box', 0xc9c9d1);
    if (k === 'box') return [box(...a), null];
    if (k === 'wall') { const o = box(a[1] || 1.6, 2, .04, 0, 1, a[0], mat('wall', 0xdcdce2, { transparent: true, opacity: .55 })); o.castShadow = false; return [o, null]; }
    if (k === 'sidewall') { const o = box(.04, 2, 1.4, a[0], 1, .1, mat('wall', 0xdcdce2, { transparent: true, opacity: .55 })); o.castShadow = false; return [o, null]; }
    if (k === 'plate') { const o = box(.5, .42, .04, 0, 0, 0); return [o, () => { const l = bones.ankL.localToWorld(V(0, -.095, .06)).add(bones.ankR.localToWorld(V(0, -.095, .06))).multiplyScalar(.5); o.position.copy(l); o.quaternion.copy(wq('ankL')).multiply(qx(90)); }]; }
    if (k === 'bar') { const g = new T.Group(), r = rod(.012, steel), p1 = rod(a[0] ?? .17, dark), p2 = p1.clone(); g.add(r, p1, p2); return [g, () => { const l = palm('L'), s = palm('R'), c = l.clone().add(s).multiplyScalar(.5), d = l.clone().sub(s).normalize(), e = c.clone().addScaledVector(d, .72), f = c.clone().addScaledVector(d, -.72); span(r, e, f); span(p1, e, e.clone().addScaledVector(d, -.05)); span(p2, f, f.clone().addScaledVector(d, .05)); }]; }
    if (k === 'db') { const g = new T.Group(), hs = a.length ? a : ['L', 'R'], it = hs.map(S => { const r = rod(.012, steel), x = rod(.04, dark), y = rod(.04, dark); g.add(r, x, y); return [S, r, x, y]; }); return [g, () => it.forEach(([S, r, x, y]) => { const c = palm(S), d = V(1, 0, 0).applyQuaternion(wq('wri' + S)).multiplyScalar(.09); if (q.up) d.set(0, .09, 0); const e = c.clone().add(d), f = c.clone().sub(d); span(r, e, f); span(x, e, c.clone().addScaledVector(d, .45)); span(y, f, c.clone().addScaledVector(d, -.45)); })]; }
    if (k === 'band' || k === 'cable') { const o = rod(k === 'band' ? .008 : .005, k === 'band' ? band : steel); return [o, () => span(o, Array.isArray(a[0]) ? V(...a[0]) : at(a[0]), Array.isArray(a[1]) ? V(...a[1]) : at(a[1]))]; }
    if (k === 'ball') { const o = new T.Mesh(new T.SphereGeometry(a[0], 24, 18), band); o.castShadow = true; return [o, () => { const l = Array.isArray(a[1]) ? V(...a[1]) : at(a[1]).add(at(a[2] || a[1])).multiplyScalar(.5); o.position.copy(l); }]; }
    if (k === 'stick') { const o = rod(.01, wood); return [o, () => { const l = palm('L'), s = palm('R'), d = l.clone().sub(s).normalize(); span(o, l.addScaledVector(d, .1), s.addScaledVector(d, -.1)); }]; }
    return [new T.Group(), null];
  }

  let tick = [], cam, fit;
  const ease = x => x * x * (3 - 2 * x);
  // walking, running and pedalling never stop between steps: one smooth curve through all positions
  function loopAt(m, t) {
    const ks = m.k, n = ks.length, d = ks.map(k => (k[1] ?? 1.4) + (k[2] ?? .5)), tot = d.reduce((a, b) => a + b, 0); let x = t % tot, i = 0; while (x >= d[(i + 1) % n] && i < n - 1) x -= d[(i + 1) % n], i++;
    const u = Math.min(1, x / d[(i + 1) % n]), u2 = u * u, u3 = u2 * u; return blend([ks[(i + n - 1) % n][0], ks[i][0], ks[(i + 1) % n][0], ks[(i + 2) % n][0]], [(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2]);
  }
  function poseAt(m, t) {
    if (m.loop) return loopAt(m, t);
    // keys with hold times: [pose, seconds to get here, seconds to stay]
    const ks = m.k, n = ks.length; let T0 = 0; const segs = ks.map((k, i) => { const go = i ? k[1] ?? 1.4 : 0, st = k[2] ?? .5; const a = [T0, T0 + go, T0 + go + st]; T0 += go + st; return a; }), back = m.loop ? 0 : 1.4; const seq = [...ks.map((k, i) => ({ p: k[0], a: segs[i] }))], total = T0 + (ks[0][1] ?? 1.4); let x = t % total;
    for (let i = 0; i < n; i++) if (x <= seq[i].a[2]) { if (x >= seq[i].a[1] || !i) return seq[i].p; return mix(seq[i - 1].p, seq[i].p, ease((x - seq[i].a[0]) / (seq[i].a[1] - seq[i].a[0]))); }
    return mix(seq[n - 1].p, seq[0].p, ease((x - T0) / (total - T0)));
  }
  function draw() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const sz = R.getSize(new T.Vector2()); if (sz.x !== w || sz.y !== h) R.setSize(w, h, false);
    tick.forEach(f => f && f()); const az = (cur.v ?? 55) * D2R + yawAdd, el = (cur.e ?? 9) * D2R, as = w / h; cam = new T.PerspectiveCamera(24, as, .1, 30); const dist = fit.r / Math.tan(12 * D2R) / Math.min(1, as) * 1.02;
    cam.position.set(fit.c.x + Math.sin(az) * Math.cos(el) * dist, fit.c.y + Math.sin(el) * dist, fit.c.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(fit.c); key.position.set(fit.c.x + Math.sin(az - .5) * 2.4, fit.c.y + 2.8, fit.c.z + Math.cos(az - .5) * 2.4); key.target.position.copy(fit.c); R.setClearColor(0, 0); R.render(scene, cam);
  }
  function frame(now) { raf = 0; if (!host || !host.isConnected) { stop(); return; } if (playing) { clock += Math.min(.1, (now - t0) / 1000) * api.speed; t0 = now; } pose(poseAt(cur, playing ? clock : cur.hold ?? clock)); scene.updateMatrixWorld(true); draw(); if (playing) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; host = null; }

  // a small still picture of the movement at its end position
  const shots = {};
  function paint(sex, muscles) {
    const { css, SURF } = root.Body3D.parts(sex), th = document.documentElement.dataset.theme, dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches, on = muscles || {}, work = css('work');
    list.forEach(m => { const { id, kind } = m.userData, mt = m.material, v = on[id] || 0, hot = v > .34; mt.color.set(kind === 'bone' || id === 'x_itb' || id === 'x_ach' || id === 'x_la' ? (dark ? 0xcfcac0 : 0xf3efe6) : kind === 'skin' ? (dark ? 0x77757a : 0xd9d6d6) : dark ? 0x6d6b72 : 0xc9c6c9); const deep = hot && kind === 'muscle' && !SURF.has(id); if (hot) { mt.color.lerp(work, .35 + .65 * v); mt.emissive.copy(work); } mt.emissiveIntensity = hot ? .12 : 0; if (mt.transparent !== deep) mt.needsUpdate = true; mt.transparent = deep; mt.opacity = deep ? .55 : 1; mt.depthTest = mt.depthWrite = !deep; m.renderOrder = deep ? 5 : 0; });
    return dark;
  }
  function setup(move) {
    props.clear(); tick = (move.q || []).map(q => { const [ob, f] = prop(q); props.add(ob); return f; });
    const b = new T.Box3(); move.k.forEach(k => { pose(k[0]); scene.updateMatrixWorld(true); NAMES.forEach(n => b.expandByPoint(wpos(n))); ['L', 'R'].forEach(S => b.expandByPoint(palm(S))); b.expandByPoint(bones.hea.localToWorld(V(0, .17, 0))); }); b.min.y = Math.min(b.min.y, 0); fit = { c: b.getCenter(V(0, 0, 0)), r: Math.max(.42, b.getSize(V(0, 0, 0)).length() / 2 * .93) }; if (move.z) { fit.r *= move.z[0]; if (move.z.length > 1) fit.c.set(move.z[1], move.z[2], move.z[3]); }
  }

  const api = {
    dbg: { build: s => build(s), sample(m, t) { cur = m; pose(poseAt(m, t)); scene.updateMatrixWorld(true); return Object.fromEntries(NAMES.map(n => [n, { p: wpos(n).toArray(), q: wq(n).toArray() }])); } },
    async snap(move, o = {}) {
      await root.Body3D.load(); if (host || !move.k) return null; const sex = o.sex === 'f' ? 'f' : 'm'; build(sex); const dark = paint(sex, o.muscles), id = move.names[0] + sex + dark; if (shots[id]) return shots[id];
      cur = move; yawAdd = 0; setup(move); pose(move.k[move.k.length > 2 && !move.loop ? move.k.length - 1 : move.loop ? 0 : 1][0]); scene.updateMatrixWorld(true); const box = document.createElement('div'); Object.defineProperties(box, { clientWidth: { value: 132 }, clientHeight: { value: 120 } }); host = box; draw(); host = null; return shots[id] = canvas.toDataURL();
    },
    async show(el, move, o = {}) {
      await root.Body3D.load(); if (!el.isConnected) return; build(o.sex === 'f' ? 'f' : 'm'); stop(); host = el; cur = move; yawAdd = 0; el.replaceChildren(canvas); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', o.label || 'Exercise');
      paint(o.sex === 'f' ? 'f' : 'm', o.muscles); setup(move);
      playing = o.play !== false && !matchMedia('(prefers-reduced-motion:reduce)').matches; t0 = performance.now(); clock = 0; delete cur.hold; frame(t0);
    },
    still(t) { playing = false; cur.hold = t; frame(0); }, speed: 1, play(v) { playing = v; delete cur.hold; t0 = performance.now(); if (v && !raf) frame(performance.now()); }, pause() { playing = false; }, pace(v) { api.speed = v; }, get playing() { return playing; }, stop,
    total: m => m.loop ? m.k.reduce((a, k) => a + (k[1] ?? 1.4) + (k[2] ?? .5), 0) : m.k.reduce((a, k, i) => a + (i ? k[1] ?? 1.4 : 0) + (k[2] ?? .5), 0) + (m.k[0][1] ?? 1.4)
  };
  root.Move3D = api;
})(self);
