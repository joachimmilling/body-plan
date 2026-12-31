/* Language. The app is written in English. When the phone or browser is set to Norwegian, everything on the page is
   looked up in the Norwegian word list (no.js) as it is drawn, so the plan logic and saved data stay the same in both languages. */
const Lang = (() => {
  const KEY = 'bodyplan.lang';
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const device = () => /^(nb|nn|no)\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'no' : 'en';
  let cur = saved() || device();
  if (cur !== 'no') cur = 'en';

  const exact = new Map(), loose = new Map(), rules = [], cache = new Map(), miss = new Set(), mine = new Set();
  let definite = {};
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function load({ words, extra, areas }) {
    definite = areas;
    for (const [en, no] of [...extra, ...words]) {
      if (no.length > 5) mine.add(no.toLowerCase());
      if (/\{\d+\}/.test(en)) {
        const order = [], src = en.split(/\{(\d+)\}/).map((p, i) => i % 2 ? (order.push(+p), '([\\s\\S]*?)') : esc(p)).join('');
        rules.push({ one: /^\{0\} tendons?$/.test(en), first: /^\{\d/.test(en) ? order[0] : -1, re: new RegExp('^' + src.replace(/^[a-z]/i, c => `[${c.toUpperCase()}${c.toLowerCase()}]`) + '$'), order, no, weight: en.replace(/\{\d+\}/g, '').length });
      } else { if (!exact.has(en)) exact.set(en, no); const l = en.toLowerCase(); if (!loose.has(l)) loose.set(l, no); }
    }
    rules.sort((a, b) => b.weight - a.weight);
  }

  const lower = s => /^\p{Lu}(\p{Ll}| |$)/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
  const upper = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const likeCase = (src, out) => /^\p{Ll}/u.test(src) ? lower(out) : /^\p{Lu}/u.test(src) ? upper(out) : out;
  const MONTH = /^(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember) \d/;
  const UNIT = '(?:kg|km|min|s|m|cm|g|°|%)';
  const plain = new RegExp(`^[\\d\\s.,×·:/%()–→+≈-]*${UNIT}?[\\d\\s.,×·:/%()–→+≈-]*${UNIT}?[\\s.,)]*$`);
  const own = /^(?:(?:[LCTS]\d{1,2}|[A-C])(?:[ ,–-]+[LCTS]\d{1,2})*|(?:(?:man|tirs|ons|tors|fre|lør|søn)[a-zø.]* )?\d{1,2}\. (?:jan|feb|mars|apr|mai|jun|jul|aug|sep|okt|nov|des)[a-z.]*(?: \d{4})?)$/i;
  const good = (o, ok = true) => ({ o, ok });

  // the definite form of a body area, or of several
  const sure = raw => { const b = raw.trim().toLowerCase().split(/(, | and )/).map((x, i) => i % 2 ? (x === ', ' ? x : ' og ') : definite[x]); return b.every(Boolean) && b.join(''); };

  // translate one piece of text; ok says whether every part of it was found
  function look(s, depth = 0) {
    const t = s.trim();
    if (!t || !/\p{L}/u.test(t)) return good(s.replace(/(\d)\.(\d)/g, '$1,$2'));
    const hit = cache.get(t);
    if (hit) return good(s.replace(t, () => hit.o), hit.ok);
    const r = find(t, depth);
    if (depth < 9) cache.set(t, r);
    if (!r.ok && !depth) miss.add(t);
    return good(s.replace(t, () => r.o), r.ok);
  }
  function find(t, depth, whole) {
    if (exact.has(t)) return good(exact.get(t));
    const l = loose.get(t.toLowerCase());
    if (l !== undefined) return good(likeCase(t, l));
    if (plain.test(t)) return good(t.replace(/(\d)\.(\d)/g, '$1,$2'));
    if (own.test(t) || mine.has(t.toLowerCase())) return good(t);
    if (depth > 9) return good(t, false);
    const load = /^(\D*\p{L}) (\d[\d.]* (?:kg|km|min))$/u.exec(t);
    if (load) { const x = look(load[1], depth + 1); if (x.ok) return good(x.o + ' ' + load[2].replace('.', ',')); }
    if (t.includes(' → ')) return pieces(t, ' → ', depth);
    let best = null;
    for (const r of rules) {
      const m = r.re.exec(t); if (!m || (r.one && /tendon|joint|nerve|muscle|ligament|, \p{Lu}/u.test(m[1]))) continue;
      const v = {}; let ok = true;
      r.order.forEach((k, i) => { v[k] = m[i + 1]; });
      if (Object.values(v).some(x => x === t)) continue;
      const o = r.no.replace(/\{(\d+)(!?)\}/g, (_, k, def) => {
        const raw = v[k] || '', d = def && sure(raw);
        if (d) return d;
        const x = look(raw, depth + 1); ok = ok && x.ok;
        return /^Achilles/.test(raw) || (r.first === +k && !r.no.startsWith('{')) ? lower(x.o) : x.o;
      });
      const res = good(MONTH.test(o) ? o : likeCase(t, o), ok);
      if (ok) return res;
      best = best || res;
      if (r.weight < 4) break;
    }
    const s = whole ? null : split(t, depth);
    return s && s.ok ? s : best || s || good(t, false);
  }
  const glue = (parts, sep, depth) => { const x = parts.map(p => look(p, depth + 1)); return good(x.map(p => p.o).join(sep), x.every(p => p.ok)); };
  const pieces = (t, sep, depth) => glue(t.split(sep), sep, depth);
  // sentences, then lists
  function split(t, depth) {
    const p = t.split(/(?<=[?!:]) +(?=\S)|(?<=\.) +(?=[\p{Lu}“])/u), said = p.length > 1 && glue(p, ' ', depth);
    if (said && (said.ok || /[?!:] |\. \p{Lu}/u.test(t))) return said;
    let m = /^(.+?)([.:,;…]+)$/.exec(t);
    if (m) { const x = look(m[1], depth + 1); return good(x.o + m[2], x.ok); }
    if ((m = /^\((.+)\)$/.exec(t))) { const x = look(m[1], depth + 1); return good(`(${x.o})`, x.ok); }
    for (const sep of [' · ', ' – ']) if (t.includes(sep)) { const r = pieces(t, sep, depth); if (r.ok) return r; }
    // a list: join pieces back together until each item is something we know, longest first
    const bits = t.split(/(, | and )/);
    if (bits.length < 3 || bits.length > 61) return null;
    const n = (bits.length + 1) / 2, memo = new Map();
    const from = i => {
      if (i >= n) return good('');
      if (memo.has(i)) return memo.get(i);
      let r = null;
      for (let j = i ? n : n - 1; j > i; j--) {
        const a = item(bits.slice(i * 2, j * 2 - 1).join(''), depth); if (!a.ok) continue;
        const b = from(j); if (!b.ok) continue;
        r = good(a.o + (j < n ? (bits[j * 2 - 1] === ', ' ? ', ' : ' og ') + b.o : '')); break;
      }
      memo.set(i, r || good('', false)); return memo.get(i);
    };
    const all = from(0);
    if (all.ok) return all;
    const parts = bits.map((b, i) => i % 2 ? good(b === ', ' ? b : ' og ') : look(b, depth + 1));
    return good(parts.map(p => p.o).join(''), false);
  }
  const items = new Map();
  function item(s, depth) {
    if (!items.has(s)) items.set(s, find(s, depth + 1, true));
    return items.get(s);
  }
  const t = s => cur === 'no' && typeof s === 'string' ? look(s).o : s;

  /* keep the page in the chosen language. The English original of every piece of text is remembered, so switching back is instant. */
  const ATTR = ['aria-label', 'placeholder', 'title', 'alt'], text = new WeakMap(), attr = new WeakMap();
  const skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || /^(SCRIPT|STYLE)$/.test(e.tagName) || e.closest('[translate=no]'); };
  function doText(n) {
    const k = text.get(n); let en = n.data;
    if (k) { if (n.data === k.shown) en = k.en; }
    if (!/\p{L}|\d\.\d/u.test(en)) return;
    const shown = t(en); text.set(n, { en, shown });
    if (n.data !== shown) n.data = shown;
  }
  function doAttr(e) {
    for (const a of ATTR) {
      if (!e.hasAttribute(a)) continue;
      const v = e.getAttribute(a), box = attr.get(e) || attr.set(e, {}).get(e), k = box[a], en = k && k.shown === v ? k.en : v, shown = t(en);
      box[a] = { en, shown }; if (v !== shown) e.setAttribute(a, shown);
    }
  }
  function walk(n) {
    if (n.nodeType === 3) { if (!skip(n)) doText(n); return; }
    if (n.nodeType !== 1 || skip(n)) return;
    doAttr(n);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: x => x.nodeType === 1 && (/^(SCRIPT|STYLE)$/.test(x.tagName) || x.getAttribute('translate') === 'no') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let x; (x = w.nextNode());) x.nodeType === 3 ? doText(x) : doAttr(x);
  }
  let watch = null;
  function apply() {
    document.documentElement.lang = cur === 'no' ? 'nb' : 'en';
    walk(document.body);
    if (cur === 'no' && !watch) {
      watch = new MutationObserver(l => { for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') { if (!skip(m.target)) doText(m.target); } else if (!skip(m.target)) doAttr(m.target); } });
      watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    } else if (cur !== 'no' && watch) { watch.disconnect(); watch = null; }
  }
  function set(l) { cur = l === 'no' ? 'no' : 'en'; try { localStorage.setItem(KEY, cur); } catch { /* the choice lasts until the page closes */ } apply(); }
  return { load, t, set, apply, look, miss, get now() { return cur; }, get locale() { return cur === 'no' ? 'nb-NO' : 'en-GB'; } };
})();
if (typeof module !== 'undefined') module.exports = Lang;
