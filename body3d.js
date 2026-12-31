// 3D anatomy viewer. Geometry: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0 (simplified).
// One canvas is kept alive and moved into whichever placeholder is on screen. It only draws when something changes.
(function (root) {
  const LIB = 'three.min.js';
  // muscles taken away in the deep layer
  const SURF = new Set('gmax gmed tfl sart rf vl vm addl grac bfl st gasm gasl sol per tiba eo io rect lat tru trm trl da dm dp pecc pecs bicl bics trlo trla brr fext scm fflex x_itb x_ach x_thumb'.split(' '));
  // also taken away in the deepest layer, so that what lies under them can be seen
  const OVER = new Set('tva es serr x_ic sol fdl rho spl lev x_neck'.split(' '));
  const OVERPART = new Set(['flexor digitorum brevis']), FORE = new Set('fext fflex'.split(' ')), FOREDEEP = new Set(['flexor digitorum profundus', 'flexor pollicis longus', 'pronator quadratus', 'extensor pollicis longus', 'extensor indicis']);
  // the first layer where something is easy to see
  const HIDDEN = new Set('subs mult ql tibp x_sup'.split(' '));
  const layerOf = (id, part) => part && FOREDEEP.has(part) ? 'x' : HIDDEN.has(id) ? 'x' : SURF.has(id) || id === 'x_neck' && part && !/semispinalis/.test(part) ? 's' : 'd';
  const isBone = id => /^(b_|d_|[tls]\d)/.test(id);

  // point on the right side of the body: [part, across (0 inner, 1 outer), height (0 bottom, 1 top), depth (0 back, 1 front), outward direction (outer, up, front)]
  const SPOT = {
    knee: { cap: ['b_pat', .5, .5, 1, 0, 0, 1], below: ['b_pat', .5, 0, .8, 0, -.5, 1], above: ['b_pat', .5, 1, .9, 0, .5, 1], in: ['b_tib', 0, .99, .6, -1, .1, .5], inlow: ['b_tib', .1, .87, .7, -1, 0, .8], out: ['b_tib', 1, .99, .6, 1, .1, .4], back: ['b_tib', .5, .97, 0, 0, 0, -1] },
    back: { mid: ['l4', .5, .5, 0, 0, 0, -1], side: ['l3', 1, .5, .1, .25, 0, -1], flank: ['ql', .9, .6, 0, .3, 0, -1], dimple: ['b_hip', 0, .72, 0, .1, 0, -1], butt: ['piri', .5, .5, 0, .1, 0, -1] },
    shoulder: { outer: ['dm', 1, .3, .5, 1, 0, .3], top: ['b_clav', 1, .8, .5, .2, 1, .3], front: ['b_hum', .5, .92, 1, .2, 0, 1], rear: ['b_scap', .9, .72, 0, .3, 0, -1], deep: ['b_hum', 0, .93, 0, -.1, .1, -1] },
    achilles: { mid: ['x_ach', .5, .42, 0, 0, 0, -1], ins: ['x_ach', .5, .04, 0, 0, 0, -1], incalf: ['gasm', .5, .6, 0, -.3, 0, -1], outcalf: ['gasl', .5, .6, 0, .3, 0, -1], deep: ['sol', .5, .3, 0, 0, 0, -1] },
    hip: { groin: ['b_fem', 0, .96, 1, -.1, 0, 1], crease: ['b_hip', 1, .72, 1, .1, 0, 1], inner: ['addl', .3, .8, 1, -.3, 0, 1], outer: ['b_fem', 1, .92, .5, 1, 0, 0], butt: ['piri', .5, .5, 0, .1, 0, -1], sit: ['b_hip', .5, .04, 0, 0, -.2, -1] },
    hamstring: { high: ['b_hip', .5, .04, 0, 0, -.2, -1], outm: ['bfl', .5, .5, 0, .3, 0, -1], inm: ['sm', .4, .5, 0, -.3, 0, -1], low: ['bfs', .6, .12, 0, .4, 0, -1] },
    shin: { inlow: ['b_tib', 0, .32, .6, -1, 0, .8], point: ['b_tib', .3, .5, 1, -.3, 0, 1], outer: ['tiba', .7, .72, 1, .5, 0, 1] },
    foot: { heel: ['b_calc', .4, 0, .4, -.2, -1, 0], arch: ['b_tal', 0, .1, .5, -1, -.4, .1], ball: ['b_mt', .4, 0, .95, 0, -1, .3], outa: ['b_fib', 1, .02, .5, 1, 0, .3], ina: ['b_tib', 0, .02, .1, -1, 0, -.5], top: ['b_mt', .5, .9, .4, 0, 1, .4] },
    elbow: { out: ['b_hum', 1, .04, .5, 1, 0, .2], in: ['b_hum', 0, .05, .5, -1, 0, 0], front: ['b_hum', .5, .04, 1, 0, 0, 1], tip: ['b_uln', .5, .98, 0, 0, 0, -1] },
    wrist: { thumb: ['b_rad', 1, .03, .5, 1, 0, .3], little: ['b_uln', 0, .02, .5, -1, 0, 0], palm: ['b_mc', .5, .4, 1, 0, 0, 1], dorsal: ['b_carp', .5, .5, 0, 0, 0, -1] },
    neck: { mid: ['b_cerv', .5, .25, 0, 0, 0, -1], side: ['b_cerv', 1, .4, .1, .4, 0, -1], blade: ['b_scap', .1, .96, 0, 0, .2, -1], top: ['b_clav', .55, 1, .2, .2, .8, -.8], head: ['b_cerv', .8, .95, 0, .2, .2, -1] }
  };
  const VIEW = { knee: [.17, 0], back: [.21, 1], shoulder: [.2, 0], achilles: [.25, 1], hip: [.21, 0], hamstring: [.27, 1], shin: [.25, 0], foot: [.15, -.3], elbow: [.17, 0], wrist: [.15, 0], neck: [.19, 1] };
  // structures without a muscle of their own: names of parts to colour, or lines between points
  // best angle for each ligament on the right side: turn, tilt
  const LOOK = { n_acl: [.15], n_pcl: [Math.PI], n_mcl: [1.1], n_lcl: [-1.2], n_medm: [.35, .35], n_latm: [-.35, .35], n_qt: [-.2], b_pt: [-.2], n_atfl: [-.9], n_cfl: [-1.6], n_ptfl: [-2.5], n_delt: [1.5], n_synd: [-.5], n_pf: [.9, -.75], n_lpl: [.9, -.75], n_hlab: [-.6], n_ilf: [-.3], n_slab: [-1], n_ac: [-.3, .5], n_cc: [-.2], n_ca: [-.7, .3], n_ucl: [.7], n_rcl: [-1.2], n_ret: [0], n_sil: [Math.PI], n_ill: [Math.PI], n_ssp: [Math.PI], subs: [.1], tibp: [Math.PI - .3], x_foot: [.9, -.75], pmin: [-.2] };
  // where a break is drawn: position across, up and front to back, direction of the bone, size
  const FXAT = { b_rib: [.93, .42, .55, 'z', .035], b_mt: [.9, .5, .5, 'z', .028], b_mc: [.6, .5, .5, 'y', .022], b_fing: [.5, .6, .5, 'y', .016], b_toe: [.5, .5, .5, 'z', .016], b_clav: [.5, .5, .5, 'x', .035], b_hip: [.8, .82, .6, 'z', .045], b_scap: [.55, .5, .3, 'y', .04], b_calc: [.8, .5, .45, 'z', .03], b_tal: [.6, .85, .6, 'z', .025], b_pat: [.5, .5, 1, 'y', .026], b_b_carp: [.5, .5, 0, 'y', .016], b_cerv: [.5, .35, 0, 'y', .025] }, LONGB = new Set(['b_fem', 'b_tib', 'b_fib', 'b_hum', 'b_rad', 'b_uln']);
  const P = (...a) => a, EPM = P('b_hum', 0, .04, .4), HEAD = P('b_fem', .05, .96, .6);
  const STR = {
    pfp: ['b_pat'], patt: ['b_pt'], quadt: ['n_qt'], medm: ['n_medm'], latm: ['n_latm'], pcl: ['n_pcl'], lcl: ['n_lcl'], delt: ['n_delt'], synd: ['n_synd'], ucl: ['n_ucl'], itb: ['x_itb'],
    mcl: ['n_mcl'], pes: [[P('b_tib', 0, .97, .3), P('b_tib', .25, .86, .95), .005]], koa: [[P('b_tib', .05, .99, .5), P('b_tib', .95, .99, .5), .007]], acl: ['n_acl'],
    disc: ['d_l4', 'd_l5'], root: [[P('l5', .85, .4, .5), P('piri', .55, .45, .2), .005], [P('piri', .55, .45, .2), P('bfl', .4, .6, .6), .005]], facet: [[P('l4', .85, .2, .15), P('l4', .85, .2, .15), .008], [P('l5', .85, .2, .15), P('l5', .85, .2, .15), .008]], sij: ['n_sil'], sten: [[P('l2', .5, .5, .45), P('l5', .5, .5, .45), .008]],
    acj: ['n_ac'], frozen: [[P('b_hum', .1, .95, .5), P('b_hum', .4, .97, .5), .024]], insta: ['n_slab'], ref: [[P('b_cerv', .9, .2, .4), P('b_clav', .8, 1, .4), .005]],
    mida: ['x_ach'], insa: ['x_ach'], rupt: ['x_ach'], fai: ['n_hlab'], hoa: [[HEAD, HEAD, .027]], refh: [[P('piri', .55, .3, .2), P('b_fem', .5, .06, 0), .005]], avul: [[P('b_hip', .5, .06, .2), P('st', .5, .8, .5), .008]],
    mtss: [[P('b_tib', .05, .5, .5), P('b_tib', .05, .15, .5), .006]], cecs: ['tiba', 'edl'],
    pf: ['n_pf'], atfl: ['n_atfl'], mort: [[P('b_mt', .6, .2, .85), P('b_mt', .6, .2, 1), .005]], meta: ['b_mt'], ext: ['edl'],
    ulnar: [[P('trla', .1, .3, .4), EPM, .004], [EPM, P('b_uln', .2, .5, .7), .004]], burs: [[P('b_uln', .5, .99, .1), P('b_uln', .5, .99, .1), .013]], dq: ['x_thumb'], cts: [[P('b_rad', .3, .1, 1), P('b_mc', .5, .6, 1), .005]], tfcc: [[P('b_uln', .5, .01, .5), P('b_uln', .5, .01, .5), .009]], scaph: ['b_scaph'], gang: [[P('b_carp', .5, .7, 0), P('b_carp', .5, .7, 0), .009]],
    nfac: [[P('b_cerv', .95, .35, .3), P('b_cerv', .95, .2, .3), .006]], nroot: [[P('b_cerv', .9, .2, .5), P('b_clav', .9, .9, .5), .005]], ndisc: ['d_c'], myel: [[P('b_cerv', .5, .8, .4), P('b_cerv', .5, .1, .4), .007]]
  };

  let T, R, scene, key, canvas, ready = null, state = null, meshes = [], byId = {}, extras, yaw = 0, pitch = 0, zoomF = 1, host = null, onPick = null, pend = false, focusKey = '', reveal = null, free = false, aim = null, pan = null, onZoom = null;
  // free: the whole body seen closer, around the point aim. pan: how far a close-up has been moved.
  const css = n => { const e = document.createElement('i'); e.style.color = `var(--${n})`; document.body.append(e); const m = getComputedStyle(e).color.match(/[\d.]+/g).map(Number); e.remove(); return new T.Color(m[0] / 255, m[1] / 255, m[2] / 255).convertSRGBToLinear(); };
  const dec = (s, C) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new C(u.buffer); };

  // length and width coordinates per vertex, so that fibres run along the muscle and gather at the tendons
  function fibres(pos, n) {
    const c = [0, 0, 0]; for (let i = 0; i < n * 3; i++) c[i % 3] += pos[i] / n;
    const m = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const x = pos[i * 3] - c[0], y = pos[i * 3 + 1] - c[1], z = pos[i * 3 + 2] - c[2]; m[0] += x * x; m[1] += x * y; m[2] += x * z; m[3] += y * y; m[4] += y * z; m[5] += z * z; }
    const mul = v => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[1] * v[0] + m[3] * v[1] + m[4] * v[2], m[2] * v[0] + m[4] * v[1] + m[5] * v[2]], nr = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let a = [.3, 1, .2]; for (let k = 0; k < 40; k++) a = nr(mul(a));
    let b = [1, .1, .6]; for (let k = 0; k < 40; k++) { b = mul(b); const d = dot(a, b); b = nr(b.map((x, i) => x - d * a[i])); }
    const t = new Float32Array(n), u = new Float32Array(n); let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { const p = [pos[i * 3] - c[0], pos[i * 3 + 1] - c[1], pos[i * 3 + 2] - c[2]]; t[i] = dot(p, a); u[i] = dot(p, b); lo = Math.min(lo, t[i]); hi = Math.max(hi, t[i]); }
    const B = 14, mn = Array(B + 1).fill(1e9), mx = Array(B + 1).fill(-1e9); let wid = 0;
    for (let i = 0; i < n; i++) { t[i] = (t[i] - lo) / (hi - lo || 1); const k = Math.round(t[i] * B); for (const j of [k - 1, k, k + 1]) if (j >= 0 && j <= B) { mn[j] = Math.min(mn[j], u[i]); mx[j] = Math.max(mx[j], u[i]); } }
    for (let k = 0; k <= B; k++) wid = Math.max(wid, mx[k] - mn[k]);
    const tu = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const f = t[i] * B, k = Math.min(B - 1, Math.floor(f)), w = f - k, l = mn[k] * (1 - w) + mn[k + 1] * w, h = mx[k] * (1 - w) + mx[k + 1] * w; tu[i * 2] = t[i]; tu[i * 2 + 1] = (u[i] - l) / Math.max(.004, h - l); }
    let ya = 0, yb = 0, na = 0, nb = 0; for (let i = 0; i < n; i++) { if (t[i] < .2) { ya += pos[i * 3 + 1]; na++; } else if (t[i] > .8) { yb += pos[i * 3 + 1]; nb++; } }
    return { up: yb / (nb || 1) >= ya / (na || 1), tu, lines: Math.max(5, Math.min(60, wid / .0034)), slim: (hi - lo) / Math.max(.01, wid) };
  }
  function material(kind, f) {
    const m = new T.MeshStandardMaterial({ roughness: kind === 'bone' ? .55 : kind === 'skin' ? .75 : .5, metalness: 0, side: T.DoubleSide });
    if (kind === 'muscle' || kind === 'lig') {
      const ten = kind === 'lig' ? .001 : f.slim > 4.5 ? .15 : f.slim > 2.4 ? .08 : .025;
      m.userData.u = { lines: { value: f.lines }, ten: { value: ten }, tcol: { value: new T.Color(.8, .77, .72) },
        // sore patches: centre and radius, outward direction, strength
        uP: { value: [0, 1, 2].map(() => new T.Vector4()) }, uN: { value: [0, 1, 2].map(() => new T.Vector3()) }, uK: { value: [0, 0, 0] }, uTint: { value: 0 }, uX: { value: 0 }, uPain: { value: new T.Color() }, uGap: { value: new T.Vector2() }, uHide: { value: 0 } };
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, m.userData.u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 tu; attribute float pt; varying float vPt; varying vec2 vTu; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTu = tu; vPt = pt; vP = position;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
          varying vec2 vTu; varying vec3 vP; uniform float lines, ten, uTint, uX, uK[3]; uniform vec3 tcol, uPain, uN[3]; uniform vec4 uP[3]; uniform vec2 uGap; uniform float uHide; varying float vPt;
          float sorePart(int i, vec4 p, vec3 n, float k){ if (k <= 0.) return 0.; float a = k*(1.-smoothstep(p.w*.45, p.w, distance(vP, p.xyz))); return uX > .5 ? a*smoothstep(-.4,-.05,dot(n, normalize(cameraPosition-p.xyz))) : a; }
          float soreAll(){ return max(uTint, max(sorePart(0,uP[0],uN[0],uK[0]), max(sorePart(1,uP[1],uN[1],uK[1]), sorePart(2,uP[2],uN[2],uK[2])))); }
          float fib(float x){ return .55*sin(x*6.2832)+.25*sin(x*13.7+1.3)+.3*sin(x*3.1+.7); }
          float dfib(float x){ return 3.456*cos(x*6.2832)+3.425*cos(x*13.7+1.3)+.93*cos(x*3.1+.7); }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
          float fx = vTu.y*lines, fw = fwidth(fx), fade = 1.-smoothstep(.18,.6,fw), hh = fib(fx+.35*sin(vTu.x*9.))*fade;
          if (uHide > 0. && mod(floor(uHide/exp2(floor(vPt+.5))+.001), 2.) > .5) discard;
          if (uGap.y > 0. && abs(vTu.x-uGap.x+uGap.y*.55*fib(vTu.y*4.+1.)) < uGap.y) discard;
          float broad = .5+.5*sin(vTu.y*lines*.9+2.*sin(vTu.x*5.));
          float te = 1.-smoothstep(ten*.45,ten,min(vTu.x,1.-vTu.x)+.03*sin(vTu.y*22.));
          diffuseColor.rgb = mix(diffuseColor.rgb*(1.+.10*hh)*(.93+.10*broad), tcol*(1.+.05*hh), te*.9);
          float sk = soreAll(); diffuseColor.rgb = mix(diffuseColor.rgb, uPain*(1.+.06*hh), sk); if (uX > .5) { diffuseColor.a *= sk; if (diffuseColor.a < .02) discard; }`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uPain*.16*sk;')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float sl = dfib(fx+.35*sin(vTu.x*9.))*fade*.00012*(1.-te*.6); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(sl*dFdx(fx)*r1+sl*dFdy(fx)*r2); normal=normalize(abs(dt)*normal-gr); }`);
      };
    }
    if (kind === 'skin' && f === 'cut') m.onBeforeCompile = s => { // clean cuts at the neck, wrists and ankles
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uF;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (!(vP.y > 1.487 - vP.z*.55 + .0 || (abs(vP.x) > .2 + .028*uF && vP.y + (abs(vP.x)-.27)*-.35 < .815) || vP.y < .085) || (uF > .5 && vP.y > 1.2)) discard;');
      s.uniforms.uF = UF;
    };
    if (kind === 'skin' && f === 'head') m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vP.y < 1.492 - vP.z*.55) discard;');
    };
    if (kind === 'skin' && f === 'shell') m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (abs(vP.x) < .075 && vP.y > .7 && vP.y < .93 && vP.z > -.02) discard;');
    };
    return m;
  }

  // Female proportions, from cross-sections of a male and a female body scan at the same height: [height, width, depth]
  const UF = { value: 0 }, FEM = [[0, 1, .96], [.45, .99, .95], [.7, 1.05, .97], [.8, 1.11, 1], [.93, 1.12, .99], [1.04, .89, .93], [1.16, .9, .92], [1.35, .88, .91], [1.46, .9, .93], [1.6, .97, .97], [1.8, .97, .97]];
  let sexNow = 'm';
  function female(x, y, z, out, i) {
    let k = 1; while (k < FEM.length - 1 && FEM[k][0] < y) k++; const a = FEM[k - 1], b = FEM[k], t0 = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), t = t0 * t0 * (3 - 2 * t0), rx = a[1] + (b[1] - a[1]) * t, rz = a[2] + (b[2] - a[2]) * t, ax = Math.abs(x), sg = x < 0 ? -1 : 1;
    const S = (e0, e1, v) => { const q = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return q * q * (3 - 2 * q); }, arm = y > .72 ? (y > 1 ? S(.15, .185, ax) : S(.172, .2, ax)) : 0, ax2 = ax * .99 + .014 - .036 * S(.75, 1.4, y);
    let nx = rx * ax * (1 - arm) + ax2 * arm; if (y < .72 && ax < .2) { const c = .08, f = 1 - .06 * Math.min(1, (.72 - y) / .1); nx = c * rx + (ax - c) * rx * f; }
    out[i] = sg * nx; out[i + 1] = y; out[i + 2] = z * rz;
  }
  function shape(sex) {
    if (sex === sexNow) return; sexNow = sex; UF.value = sex === 'f' ? 1 : 0; Object.keys(cache).forEach(k => delete cache[k]);
    meshes.forEach(m => { if (m.userData.id === 'f_head' || m.userData.id === 'b_pt') return; const g = m.geometry, p = g.attributes.position, b = m.userData.base || (m.userData.base = p.array.slice()), o = p.array; if (sex === 'f') for (let i = 0; i < b.length; i += 3) female(b[i], b[i + 1], b[i + 2], o, i); else o.set(b); p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); });
    ligaments();
  }
  function ligaments() { // the patellar tendon has no mesh of its own in the source
    for (const l of [false, true]) {
      const a = at(['b_pat', .5, .1, .75], l), b = at(['b_tib', .42, .88, 1], l), k = 'b_pt' + (l ? 'l' : 'r'); let m = byId[k];
      if (!m) { m = new T.Mesh(new T.BufferGeometry(), material('lig', { lines: 9, slim: 1 })); m.userData = { id: 'b_pt', side: l ? 'l' : 'r', kind: 'lig' }; m.castShadow = m.receiveShadow = true; scene.add(m); meshes.push(m); byId[k] = m; }
      m.geometry.dispose(); m.geometry = new T.CapsuleGeometry(.0062, a.distanceTo(b), 6, 16); m.geometry.scale(1.5, 1, .5); { const f = fibres(m.geometry.attributes.position.array, m.geometry.attributes.position.count); m.geometry.setAttribute('tu', new T.BufferAttribute(f.tu, 2)); } m.geometry.computeBoundingBox(); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), b.clone().sub(a).normalize());
    }
  }

  async function boot(progress) {
    if (!root.THREE) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => no(new Error('lib')); document.head.append(s); });
    T = root.THREE; canvas = document.createElement('canvas');
    R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = false;
    const res = await fetch('body3d.json'); if (!res.ok) throw new Error('data');
    let txt; if (res.body && res.body.getReader) { const rd = res.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; progress && progress(n); } txt = await new Blob(parts).text(); } else txt = await res.text();
    const data = JSON.parse(txt); scene = new T.Scene(); extras = new T.Group(); scene.add(extras);
    scene.add(new T.HemisphereLight(0xffffff, 0x8d8a92, 1.15)); key = new T.DirectionalLight(0xffffff, 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .0016; key.shadow.radius = 5; scene.add(key, key.target);
    scene.userData.rim = new T.DirectionalLight(0xffffff, .9); scene.add(scene.userData.rim, scene.userData.rim.target);
    for (const d of data) {
      const q = dec(d.p, Uint16Array), ix = dec(d.i, Uint16Array), pos = new Float32Array(q.length); for (let i = 0; i < q.length; i++) pos[i] = d.o[i % 3] + q[i] * d.k;
      const kind = d.id.startsWith('n_') ? 'lig' : d.id === 'skin' || d.id === 'f_head' ? 'skin' : isBone(d.id) ? 'bone' : 'muscle', add = (index, id, k) => {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(index, 1)); g.computeVertexNormals(); let f = null;
        if (k === 'muscle' || k === 'lig') {
          // every small muscle in a group gets its own fibres
          const N = pos.length / 3, u = d.u && d.u.length > 1 ? d.u : [0], tu = new Float32Array(N * 2), pt = new Float32Array(N), fs = u.map((a, j) => fibres(pos.subarray(a * 3, (u[j + 1] ?? N) * 3), (u[j + 1] ?? N) - a)), mx = Math.max(...fs.map(x => x.lines));
          fs.forEach((x, j) => { for (let i = 0; i < x.tu.length / 2; i++) { const n = u[j] + i; tu[n * 2] = x.up ? x.tu[i * 2] : 1 - x.tu[i * 2]; tu[n * 2 + 1] = x.tu[i * 2 + 1] * x.lines / mx; pt[n] = j; } });
          f = { lines: mx, slim: fs.reduce((a, x) => a + x.slim, 0) / fs.length }; g.setAttribute('tu', new T.BufferAttribute(tu, 2)); g.setAttribute('pt', new T.BufferAttribute(pt, 1));
        }
        const m = new T.Mesh(g, material(k, id === 'x_skin' ? 'cut' : id === 'shell' ? 'shell' : id === 'f_head' ? 'head' : f)); m.userData = { id, side: d.s, kind: k, n: d.n, r: d.r, u: d.u, f: id === 'x_skin' ? 'cut' : id === 'shell' ? 'shell' : id === 'f_head' ? 'head' : f }; m.castShadow = m.receiveShadow = k !== 'skin'; m.frustumCulled = true; scene.add(m); meshes.push(m); (byId[id + d.s] = m).geometry.computeBoundingBox();
      };
      if (d.id === 'skin') { // the head, hands and feet keep their skin; the rest becomes a faint outline
        add(ix, 'x_skin', 'skin'); add(ix, 'shell', 'skin');
      } else add(ix, d.id, kind);
    }
    ligaments();
    listen(); return true;
  }

  // ---------- points ----------
  const cache = {};
  function at([id, fx, fy, fz], left) {
    const k = id + fx + fy + fz + left; if (cache[k]) return cache[k].clone();
    const m = byId[id + 'r'] || byId[id], p = m.geometry.attributes.position, b = m.geometry.boundingBox, y = b.min.y + (b.max.y - b.min.y) * fy, h = Math.max(.012, (b.max.y - b.min.y) * .05), lo = [1e9, 1e9], hi = [-1e9, -1e9];
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - Math.min(b.max.y - h * .5, Math.max(b.min.y + h * .5, y))) < h) { lo[0] = Math.min(lo[0], p.getX(i)); hi[0] = Math.max(hi[0], p.getX(i)); lo[1] = Math.min(lo[1], p.getZ(i)); hi[1] = Math.max(hi[1], p.getZ(i)); }
    if (lo[0] > 1) { lo[0] = b.min.x; hi[0] = b.max.x; lo[1] = b.min.z; hi[1] = b.max.z; }
    const v = new T.Vector3(hi[0] - fx * (hi[0] - lo[0]), y, lo[1] + fz * (hi[1] - lo[1])); if (left) v.x *= -1; cache[k] = v; return v.clone();
  }
  const spotAt = (area, id, left) => { const s = SPOT[area][id], v = at(s, left), d = new T.Vector3(-s[4] * (left ? -1 : 1), s[5], s[6]).normalize(); return { p: v.addScaledVector(d, state && state.layer === 's' ? .012 : .008), d }; };

  // ---------- what to show ----------
  function paint() {
    const s = state, dark = matchMedia('(prefers-color-scheme:dark)').matches ? document.documentElement.dataset.theme !== 'light' : document.documentElement.dataset.theme === 'dark';
    const plaster = new T.Color(dark ? 0x5d8a67 : 0xa3cfab), bone = new T.Color(dark ? 0xcfcac0 : 0xf3efe6), cord = new T.Color(dark ? 0xb9a67f : 0xdcc69a), skin = new T.Color(dark ? 0x77757a : 0xd9d6d6), load = css('load'), work = css('work'), pain = css('pain'), sel = s.sel, focus = s.area;
    const patch = {};
    (s.spots || []).forEach(z => {
      const a = at(SPOT[z.area][z.spot], z.left), sp = SPOT[z.area][z.spot]; if (z.vert && byId[z.vert]) a.y = byId[z.vert].geometry.boundingBox.getCenter(new T.Vector3()).y;
      // the patch sits where the sore muscles come closest to the spot
      let best = 1e9, bt = .5; const c = new T.Vector3(), sd = z.left ? 'l' : 'r', ms = z.ids.map(i => byId[i + sd] || byId[i]).filter(Boolean);
      // when the person has said which end it is, look only there
      const end = z.zone && { top: [1, .07], mid: [.5, .1], low: [0, .07] }[z.zone];
      const own = ms.map(m => {
        if (!end) return null; const p = m.geometry.attributes.position, tu = m.geometry.attributes.tu; let hi = 0, n = 0, lo = 0, k = 0;
        for (let i = 0; i < p.count; i++) { const t = tu.getX(i); if (t < .15) { lo += p.getY(i); k++; } else if (t > .85) { hi += p.getY(i); n++; } }
        const flip = lo / k > hi / n, want = flip ? 1 - end[0] : end[0], q = new T.Vector3(), all = []; for (let i = 0; i < p.count; i++) if (Math.abs(tu.getX(i) - want) < end[1]) { const v = new T.Vector3().fromBufferAttribute(p, i); q.add(v); all.push([v, tu.getX(i)]); }
        if (!all.length) return null; q.divideScalar(all.length); const w = all.sort((x, y) => x[0].distanceTo(q) - y[0].distanceTo(q))[0]; return { c: w[0], t: w[1] };
      });
      ms.forEach(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const d = (p.getX(i) - a.x) ** 2 + (p.getY(i) - a.y) ** 2 + (p.getZ(i) - a.z) ** 2; if (d < best) { best = d; c.fromBufferAttribute(p, i); bt = m.geometry.attributes.tu.getX(i); } } });
      const n = new T.Vector3(-sp[4] * (z.left ? -1 : 1), sp[5], sp[6]).normalize();
      ms.forEach((m, j) => (patch[m.userData.id + m.userData.side] ||= []).push({ c: own[j] ? own[j].c : c, n, gap: z.torn ? (own[j] ? own[j].t : bt) : null, k: z.strong ? .92 : .4, r: (z.strong ? .055 : .042) * (z.zone === 'mid' ? 1.35 : 1), tint: z.whole && z.strong ? .3 : 0, strong: z.strong }));
    });
    meshes.forEach(m => {
      const pt = patch[m.userData.id + m.userData.side], hurt = !!pt && pt.some(x => x.strong);
      const { id, side, kind } = m.userData, mt = m.material, sore = (s.sore && (s.sore[id + side] || s.sore[id])) || 0, surf = SURF.has(id);
      let vis = true, op = 1, xray = false;
      if (id === 'shell') { vis = s.layer !== 's'; op = .07; }
      else if (id === 'f_head') vis = sexNow === 'f' && s.layer === 's' && focus !== 'neck';
      else if (id === 'x_skin') { vis = s.layer === 's' && !(focus === 'foot' || focus === 'wrist' || focus === 'neck' || focus === 'achilles'); }
      else if (kind === 'muscle') {
        if (s.layer === 'b') { vis = !!sore || !!pt; if (vis) xray = true; } else if (s.layer === 'd' || s.layer === 'x') { const gone = surf || (s.layer === 'x' && OVER.has(id)); vis = !gone || !!sore || !!pt; if (gone && vis) xray = true; /* only the sore spot of a muscle that has been taken away */ }
        if (s.layer === 's' && (sore || pt) && !surf) xray = true;
        if (sel) { if (id === sel) { vis = true; xray = false; } else if (vis && s.layer !== 'b') { op = surf || s.layer === 's' ? .12 : .25; } }
        if (focus === 'back' && s.layer === 'd' && !sore && !pt && (id === 'es' || id === 'mult')) op = id === 'es' ? .1 : .3;
        if ((focus === 'foot') && id === 'x_foot') vis = s.layer !== 'b';
      }
      if (kind === 'lig') { const on = !!sore || id === sel; op = sore && sore < .6 ? .55 : 1; if (on) xray = true; if (s.layer === 's' && id === 'n_ssp' && !on) vis = false; }
      if (focus === 'foot' && side && side !== (s.left ? 'l' : 'r')) vis = false;
      if (focus === 'foot' && id === 'shell') vis = false;
      if (s.layer === 'x' && id === 'b_rib') op = .13;
      const names = m.userData.n, only = names && id === sel && s.part ? names.indexOf(s.part) : -1; let hide = 0;
      if (names) names.forEach((n, j) => { if (only >= 0 ? j !== only : s.layer === 'x' && (OVERPART.has(n) || (FORE.has(id) && !FOREDEEP.has(n)))) hide += 2 ** j; }); m.userData.hide = hide;
      m.visible = vis; const see = op < 1 || xray; if (see !== mt.transparent) mt.needsUpdate = true; mt.transparent = see; mt.opacity = kind === 'lig' ? op : xray ? .8 : op; mt.depthWrite = op >= 1 && !xray; mt.depthTest = !xray; m.renderOrder = xray ? 5 : op < 1 ? 3 : 0; m.castShadow = kind !== 'skin' && op >= 1 && !xray; mt.side = op < 1 ? T.FrontSide : T.DoubleSide;
      const base = kind === 'bone' ? bone : kind === 'skin' ? skin : kind === 'lig' ? cord : id === 'x_ach' || id === 'x_itb' || id === 'x_la' ? bone : plaster; mt.color.copy(base);
      if (kind === 'muscle' && s.load && s.load[id] > .02) mt.color.lerp(work, .04 + .9 * Math.pow(Math.min(1, s.load[id]), .85));
      if (id === sel && !sore) mt.color.copy(load);
      if (sore && !(kind === 'muscle' || kind === 'lig')) mt.color.copy(base).lerp(pain, sore);
      const u = mt.userData.u; if (u && u.uP) {
        [0, 1, 2].forEach(i => { const x = pt && [...pt].sort((a, b) => b.k - a.k)[i]; u.uK.value[i] = x ? x.k : 0; if (x) { u.uP.value[i].set(x.c.x, x.c.y, x.c.z, x.r); u.uN.value[i].copy(x.n); } });
        u.uHide.value = hide; u.uTint.value = Math.max(sore, ...(pt || []).map(x => s.layer === 'b' && id !== sel ? 0 : x.tint)); u.uX.value = xray && kind === 'muscle' ? 1 : 0; const cut = pt && pt.find(x => x.gap != null); if (s.torn && s.torn[id + side]) u.uGap.value.set(.5, .075); else if (cut) u.uGap.value.set(Math.min(.9, Math.max(.1, cut.gap)), Math.min(.03, .008 / Math.max(.05, m.geometry.boundingBox.getSize(new T.Vector3()).length()) + .006)); else u.uGap.value.set(0, 0); u.uPain.value.copy(pain);
      }
      if (mt.userData.u) mt.userData.u.tcol.value.set(dark ? 0xb9b2a8 : 0xefe9df);
      const glow = sore && !(kind === 'muscle' || kind === 'lig'); mt.emissive.copy(glow ? pain : new T.Color(0)); mt.emissiveIntensity = glow ? .16 : 0;
    });
    extras.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); extras.clear();
    const tube = (a, b, r, sideL, strong) => { const p = at(a, sideL), q = at(b, sideL), same = p.distanceTo(q) < .002, g = same ? new T.SphereGeometry(r, 24, 18) : new T.TubeGeometry(new T.LineCurve3(p, q), 8, r, 14, false), m = new T.Mesh(g, new T.MeshStandardMaterial({ color: pain, emissive: pain, emissiveIntensity: .25, roughness: .4, transparent: true, opacity: strong ? .92 : .38, depthTest: false })); if (same) m.position.copy(p); else for (const e of [p, q]) { const c = new T.Mesh(new T.SphereGeometry(r, 16, 12), m.material); c.position.copy(e); c.renderOrder = 6; extras.add(c); } m.renderOrder = 6; extras.add(m); };
    (s.fx || []).forEach(z => { // a broken bone: a red area with a crack, seen through the muscles
      const m = byId[z.id + (z.left ? 'l' : 'r')] || byId[z.id]; if (!m) return; const f = FXAT[z.id] || [.5, .5, .5], q = at([z.id, f[0], z.zone ? { top: .93, mid: .5, low: .06 }[z.zone] : f[1], f[2]], z.left), p = m.geometry.attributes.position, c = new T.Vector3(), v = new T.Vector3(); let best = 1e9;
      if (LONGB.has(z.id)) c.copy(q); else for (let i = 0; i < p.count; i++) { const d = v.fromBufferAttribute(p, i).distanceToSquared(q); if (d < best) { best = d; c.copy(v); } }
      const r = z.zone ? .05 : f[4] || .03, ax = new T.Vector3(...({ x: [1, 0, 0], z: [0, 0, 1] }[f[3]] || [0, 1, 0])), mt = new T.MeshStandardMaterial({ color: pain, emissive: pain, emissiveIntensity: .2, roughness: .5, transparent: true, depthTest: false });
      mt.onBeforeCompile = h => { h.uniforms.uC = { value: new T.Vector4(c.x, c.y, c.z, r) }; h.uniforms.uA = { value: ax }; h.uniforms.uS = { value: z.strong ? 1 : .45 };
        h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
        h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec4 uC; uniform vec3 uA; uniform float uS;').replace('#include <color_fragment>', `#include <color_fragment>
          vec3 dq = vP-uC.xyz; float al = uS*(1.-smoothstep(uC.w*.35, uC.w, length(dq))); vec3 sd = dq-uA*dot(dq,uA); float zz = (sd.x+sd.y+sd.z)/uC.w, crk = abs(dot(dq,uA)+uC.w*.14*(abs(fract(zz*2.3)-.5)*2.-.5)+uC.w*.1*zz);
          float ln = 1.-smoothstep(uC.w*.03, uC.w*.05, crk); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06,0.,0.), ln); diffuseColor.a *= max(al, ln*step(length(dq), uC.w*.9)); if (diffuseColor.a < .02) discard;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.-ln;'); };
      const o = new T.Mesh(m.geometry.clone(), mt); o.renderOrder = 7; extras.add(o);
      if (!s.area && !sel && z.strong) { const sp = sprite('ring', dark); sp.position.copy(c); sp.userData = { d: new T.Vector3() }; sp.renderOrder = 9; extras.add(sp); }
    });
    (s.lines || []).forEach(l => tube(l.a, l.b, l.r, l.left, l.strong));
    if (s.area) {
      Object.keys(SPOT[s.area]).forEach(id => { const { p, d } = spotAt(s.area, id, s.left), on = (s.on || []).includes(id), sp = sprite(on ? 'on' : 'off', dark); sp.position.copy(p); sp.userData = { spot: id, d }; sp.renderOrder = 9; extras.add(sp); });
      if (s.area === 'back') ['t11', 't12', 'l1', 'l2', 'l3', 'l4', 'l5', 's1'].forEach(v => { const c = byId[v].geometry.boundingBox.getCenter(new T.Vector3()), sp = sprite(v.toUpperCase(), dark, (s.vert || []).includes(v)); sp.position.set(.05, c.y + (v === 's1' ? .04 : 0), c.z - .05); sp.userData = { vert: v, d: new T.Vector3(0, 0, -1) }; sp.renderOrder = 8; extras.add(sp); });
    }
    // the vertebra the person pointed at, named on the back view
    if (!s.area && !sel) (s.vert || []).forEach(v => { if (!byId[v]) return; const c = byId[v].geometry.boundingBox.getCenter(new T.Vector3()), sp = sprite(v.toUpperCase(), dark, true); sp.position.set(.07, c.y, c.z - .05); sp.userData = { d: new T.Vector3(0, 0, -1) }; sp.renderOrder = 9; extras.add(sp); });
    // a small ring so that a sore ligament is easy to find on the whole body
    if (!s.area && !sel) Object.keys(s.sore || {}).filter(k => s.sore[k] > .6 && byId[k] && byId[k].userData.kind === 'lig').forEach(k => { const sp = sprite('ring', dark); byId[k].geometry.boundingBox.getCenter(sp.position); if (byId[k].userData.id === 'b_pt') sp.position.add(byId[k].position); sp.userData = { d: new T.Vector3() }; sp.renderOrder = 9; extras.add(sp); });
    (s.pins || []).forEach(p => { const e = spotAt(p.area, Object.keys(SPOT[p.area])[0], p.left), sp = sprite(p.off ? 'off' : 'pin', dark); sp.position.copy(e.p); sp.userData = { d: e.d, pin: p.area, left: ['back', 'neck'].includes(p.area) ? null : !!p.left }; sp.renderOrder = 9; extras.add(sp); });
  }
  function sprite(kind, dark, hot) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 96; const ink = dark ? '#f5f5f7' : '#1d1d1f', bg = dark ? '#000' : '#fff', red = getComputedStyle(document.documentElement).getPropertyValue('--pain') && dark ? '#ff5a52' : '#d70015'; let k = 1;
    if (kind === 'ring') { x.beginPath(); x.arc(48, 48, 40, 0, 7); x.lineWidth = 7; x.strokeStyle = red; x.stroke(); }
    else if (kind === 'on' || kind === 'off' || kind === 'pin') { x.beginPath(); x.arc(48, 48, 30, 0, 7); x.fillStyle = kind === 'on' ? ink : kind === 'pin' ? red : bg; x.fill(); x.lineWidth = 9; x.strokeStyle = kind === 'on' ? bg : kind === 'pin' ? bg : ink; x.stroke(); }
    else { k = 1.35; x.beginPath(); x.roundRect ? x.roundRect(6, 22, 84, 52, 24) : x.rect(6, 22, 84, 52); x.fillStyle = hot ? red : bg; x.fill(); x.font = '600 34px -apple-system,Inter,Arial'; x.textAlign = 'center'; x.fillStyle = hot ? '#fff' : ink; x.fillText(kind, 48, 60); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); s.userData.k = k; s.scale.setScalar(k); s.kk = k; return s;
  }

  // ---------- camera ----------
  function frame() {
    if (free) return { c: aim.clone(), h: .9 / zoomF, exact: true };
    const f = focused(); if (f && pan) f.c.add(pan); return f;
  }
  function focused() {
    const s = state;
    if (s.area) { const l = Object.keys(SPOT[s.area]).map(i => spotAt(s.area, i, s.left).p), c = l.reduce((a, p) => a.add(p), new T.Vector3()).divideScalar(l.length); if (s.area === 'back') c.x = s.left ? .015 : -.015; return { c, h: VIEW[s.area][0] / zoomF }; }
    if (s.sel) { const m = byId[s.sel + (s.left ? 'l' : 'r')] || byId[s.sel]; const j = s.part && m.userData.n ? m.userData.n.indexOf(s.part) : -1; let b = m.geometry.boundingBox; if (j >= 0) { b = new T.Box3(); const p = m.geometry.attributes.position, e = m.userData.u[j + 1] ?? p.count, v = new T.Vector3(); for (let i = m.userData.u[j]; i < e; i++) b.expandByPoint(v.fromBufferAttribute(p, i)); } const c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()); return { c, h: Math.max(.14, Math.max(d.y, d.x * .9, d.z * .9) * .5 + .07) / zoomF }; }
    return null;
  }
  function draw() {
    pend = false; if (!host || !host.isConnected || !state) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const sz = R.getSize(new T.Vector2()); if (sz.x !== w || sz.y !== h) R.setSize(w, h, false);
    R.setScissorTest(false); R.setClearColor(0, 0); R.clear(); R.setScissorTest(true); const f = frame(), views = f ? [[0, w, yaw]] : [[0, w / 2, yaw], [w / 2, w / 2, yaw + Math.PI]];
    canvas._v = views.map(([x, vw, y]) => {
      const c = f ? f.c : new T.Vector3(0, .862, -.005), hh = f ? f.exact ? f.h : Math.max(f.h, f.h * h / vw * .75) : Math.max(.9, .36 * h / vw), cam = new T.PerspectiveCamera(18, vw / h, .1, 30), dist = hh / Math.tan(9 * Math.PI / 180), pi = f ? pitch + (state.area === 'foot' ? .28 : 0) : 0, dir = new T.Vector3(Math.sin(y) * Math.cos(pi), Math.sin(pi), Math.cos(y) * Math.cos(pi));
      cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c); cam.updateMatrixWorld();
      const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3(0, 1, 0), ext = f ? hh * 1.7 : 1.05;
      key.position.copy(c).addScaledVector(dir, 2).addScaledVector(right, -1.5).addScaledVector(up, 1.9); key.target.position.copy(c); const sc = key.shadow.camera; sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = .1; sc.far = 6; sc.updateProjectionMatrix();
      const rim = scene.userData.rim; rim.position.copy(c).addScaledVector(dir, -1).addScaledVector(right, 2.2).addScaledVector(up, .8); rim.target.position.copy(c);
      const px = hh * 2 / h; extras.children.forEach(o => { if (o.isSprite) { o.scale.setScalar(px * 25 * (o.kk || 1)); o.visible = o.userData.d.dot(dir) > -.12 || state.area === 'foot'; } });
      R.setViewport(x, 0, vw, h); R.setScissor(x, 0, vw, h); R.render(scene, cam); return { x, vw, cam, y, hh, c };
    });
  }
  const viewAt = x => { const l = canvas._v || []; return l.find(v => x >= v.x && x < v.x + v.vw) || l[0]; };
  const axes = v => [new T.Vector3().setFromMatrixColumn(v.cam.matrixWorld, 0), new T.Vector3().setFromMatrixColumn(v.cam.matrixWorld, 1)];
  const told = () => { canvas.style.touchAction = free ? 'none' : 'pan-y'; if (onZoom) onZoom(free, free || zoomF > 1.02); };
  function reset() { if (free) yaw = 0; free = false; pan = null; pitch = 0; zoomF = 1; told(); ask(); }
  // move the picture by dx, dy pixels
  function slide(dx, dy) {
    const v = (canvas._v || [])[0]; if (!v || !(free || state.area || state.sel)) return; const [r, u] = axes(v), k = v.hh * 2 / host.clientHeight, m = r.multiplyScalar(-dx * k).addScaledVector(u, dy * k);
    if (free) { aim.add(m); aim.set(Math.min(.8, Math.max(-.8, aim.x)), Math.min(1.75, Math.max(0, aim.y)), Math.min(.3, Math.max(-.3, aim.z))); } else pan = (pan || new T.Vector3()).add(m).clampLength(0, .5); ask();
  }
  // zoom so that the point under x, y stays where it is
  function zoomAt(x, y, f) {
    if (pend) draw(); const v = viewAt(x); if (!v) return; const h = host.clientHeight, w = host.clientWidth, whole = !state.area && !state.sel; if (whole && !free && f <= 1) return;
    const [r, u] = axes(v), k = v.hh * 2 / h, p = v.c.clone().addScaledVector(r, (x - v.x - v.vw / 2) * k).addScaledVector(u, (h / 2 - y) * k), base = v.hh * zoomF, was = zoomF;
    if (whole && !free) { free = true; yaw = v.y; pitch = 0; }
    zoomF = Math.min(base / (free ? .06 : .035), Math.max(free ? .5 : .5, zoomF * f)); if (free && f < 1 && zoomF <= 1.03) return reset();
    const k2 = (free ? .9 / zoomF : base / zoomF) * 2 / h, c = p.addScaledVector(r, -(x - w / 2) * k2).addScaledVector(u, -(h / 2 - y) * k2);
    if (free) aim = c; else pan = (pan || new T.Vector3()).add(c.sub(v.c)).clampLength(0, .5);
    told(); ask();
  }
  const ask = () => { if (!pend) { pend = true; requestAnimationFrame(draw); } };
  function spin(to) { const from = yaw, z0 = performance.now(), slow = matchMedia('(prefers-reduced-motion:reduce)').matches; let d = ((to - from + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; if (slow) { yaw = to; return ask(); } const st = t => { const k = Math.min(1, (t - z0) / 420), e = 1 - Math.pow(1 - k, 3); yaw = from + d * e; draw(); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  function pick(ev) {
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, v = (canvas._v || []).find(v => x >= v.x && x < v.x + v.vw); if (!v) return;
    const near = extras.children.filter(o => o.isSprite && o.visible && (o.userData.spot || o.userData.vert || o.userData.pin)).map(o => { const p = o.position.clone().project(v.cam); return { o, d: Math.hypot(v.x + (p.x + 1) / 2 * v.vw - x, (1 - p.y) / 2 * r.height - y) }; }).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 24) return onPick && onPick(near.o.userData);
    const rc = new T.Raycaster(), cast = (dx, dy) => { rc.setFromCamera(new T.Vector2(((x + dx - v.x) / v.vw) * 2 - 1, 1 - (y + dy) / r.height * 2), v.cam);
    return rc.intersectObjects(meshes.filter(m => m.visible && m.material.opacity > .2 && m.userData.kind !== 'skin')).map(h => { const z = h.object.userData; let j = -1; if (z.r) z.r.forEach((a, k) => { if (h.faceIndex * 3 >= a) j = k; }); return { h, j, z }; }).filter(x => !(x.z.hide && x.j >= 0 && Math.floor(x.z.hide / 2 ** x.j) % 2) && !(x.z.kind === 'muscle' && x.h.object.material.userData.u.uX.value > .5)).map(x => ({ object: x.h.object, point: x.h.point, part: x.j >= 0 ? x.z.n[x.j] : null }))[0]; };
    let hit = cast(0, 0);
    // small muscles and ligaments are hard to hit, so a near miss counts
    const soft = h => h && ['muscle', 'lig'].includes(h.object.userData.kind);
    if (!soft(hit) && !state.area && !state.sel) out: for (const d of ev.pointerType === 'touch' ? [6, 12, 18] : [4, 8]) for (let a = 0; a < 8; a++) { const h = cast(Math.cos(a * .785) * d, Math.sin(a * .785) * d); if (soft(h)) { hit = h; break out; } }
    // a tap beside the body undoes any pinch zoom, and lets the page leave a close-up
    if (!hit) { if (free && !state.sel) return reset(); if (!free && (zoomF !== 1 || pitch || pan)) reset(); return onPick && onPick({ none: true }); }
    if (onPick) onPick({ mesh: hit.object.userData.id, part: hit.part, left: hit.point.x > 0 });
  }
  function listen() {
    let d = null; const pts = new Map(); let pinch = 0, mid = null; canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;outline-offset:-3px';
    canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
    canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); d = { x: e.clientX, y: e.clientY, m: 0, move: e.button > 0 || e.shiftKey }; if (pts.size === 2) d.m = 99; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()], l = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); const q = canvas.getBoundingClientRect(), n = { x: (a.clientX + b.clientX) / 2 - q.left, y: (a.clientY + b.clientY) / 2 - q.top }; if (pinch) { slide(n.x - mid.x, n.y - mid.y); zoomAt(n.x, n.y, l / pinch); } pinch = l; mid = n; if (d) d.m = 99; return; } if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m += Math.abs(dx) + Math.abs(dy); if (d.m > 5 && d.move) slide(dx, dy); else if (d.m > 5) { yaw -= dx * .009 / (free ? Math.min(3, Math.sqrt(zoomF)) : 1); if (free) slide(0, dy); else if (e.pointerType === 'mouse') pitch = Math.min(1.1, Math.max(-1.1, pitch + dy * .006)); ask(); } d.x = e.clientX; d.y = e.clientY; });
    const up = e => { const was = d; pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; d = null; canvas.style.cursor = 'grab'; if (e.type === 'pointerup' && was && was.m <= 5) pick(e); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    // a finger lost while the page redraws must not count as half of a pinch later
    canvas.addEventListener('lostpointercapture', e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; });
    // two fingers on the model zoom it, not the page
    ['touchstart', 'touchmove'].forEach(n => canvas.addEventListener(n, e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false }));
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    const spot = e => { const q = canvas.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    // a pinch on a trackpad arrives as a wheel with ctrl, and in Safari as a gesture
    canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomAt(...spot(e), Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))) * .01)); }, { passive: false });
    let gs = 1; canvas.addEventListener('gesturestart', e => { e.preventDefault(); gs = e.scale || 1; }); canvas.addEventListener('gesturechange', e => { e.preventDefault(); if (!pts.size && e.scale) { zoomAt(...spot(e), e.scale / gs); gs = e.scale; } });
    canvas.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=' || e.key === '-') { api.zoom(e.key === '-' ? 1 / 1.5 : 1.5); e.preventDefault(); return; } if (free && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { slide(0, e.key === 'ArrowUp' ? 50 : -50); e.preventDefault(); return; } const k = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (k) { yaw += k; ask(); e.preventDefault(); } });
    new ResizeObserver(ask).observe(canvas); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (state) { paint(); ask(); } }); new MutationObserver(() => { if (state) { paint(); ask(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  const api = {
    SPOT, STR, SURF, layerOf, names: () => meshes.filter(m => m.userData.side !== 'l' && m.userData.n).flatMap(m => m.userData.n.map(n => ({ id: m.userData.id, part: n }))), load: p => ready || (ready = boot(p)),
    async mount(el, st, pickFn, zoomFn) {
      await api.load(); if (!el.isConnected) return; host = el; onPick = pickFn; onZoom = zoomFn; el.replaceChildren(canvas); canvas.setAttribute('aria-label', st.label || 'Anatomical model'); state = st; shape(st.sex === 'f' ? 'f' : 'm');
      const k = (st.area || '') + (st.sel || '') + (st.part || '') + (st.left ? 'l' : 'r'); if (k !== focusKey && free && st.keep) focusKey = k; else if (k !== focusKey) { focusKey = k; free = false; pan = null; pitch = 0; zoomF = 1; if (st.area) yaw = VIEW[st.area][1] * Math.PI * (st.left ? -1 : 1); else if (LOOK[st.sel]) { yaw = LOOK[st.sel][0] * (st.left ? -1 : 1); pitch = LOOK[st.sel][1] || 0; } else if (st.sel) { const m = byId[st.sel + 'r'] || byId[st.sel], c = m.geometry.boundingBox.getCenter(new T.Vector3()); yaw = st.yaw != null ? st.yaw : (c.z < -.012 ? Math.PI - (st.left ? -.35 : .35) * -1 : (st.left ? .3 : -.3)); } else yaw = 0; }
      paint(); draw(); told();
    },
    turn: a => spin(a), zoom: f => { // glide, around the middle of the front figure or of the close-up
      if (!host || !canvas._v) return; if (!free && !state.area && !state.sel) { if (f <= 1) return; free = true; aim = new T.Vector3(0, .95, -.005); zoomF = 1; draw(); } const v = canvas._v[0], x = v.x + v.vw / 2, y = host.clientHeight / 2; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return zoomAt(x, y, f);
      let done = 0; const z0 = performance.now(), full = () => { const q = canvas._v[0]; return q.x + q.vw / 2; }, st = t => { const k = Math.min(1, Math.max(0, (t - z0) / 260)); zoomAt(full(), y, Math.pow(f, k - done)); done = k; if (k < 1 && (free || state.area || state.sel || f > 1)) requestAnimationFrame(st); }; requestAnimationFrame(st);
    }, reset, isFree: () => free, parts: sex => { shape(sex === 'f' ? 'f' : 'm'); return { T, meshes, material, css, SURF }; }, has: id => !!(byId[id + 'r'] || byId[id])
  };
  root.Body3D = api;
})(self);
