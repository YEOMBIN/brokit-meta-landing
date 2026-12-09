// Figma JSON tree → static HTML/CSS. node gen.js
const fs = require('fs'), path = require('path');
const SRC = __dirname, ROOT = path.join(SRC, '..');
const IMGDIR = path.join(ROOT, 'img');
const files = () => fs.readdirSync(IMGDIR);
const TW = process.argv.includes('--tw');
const UNTR = new Set();
let ZH = null;
if (TW) { const z = require('./zh_tw.js'); const ex = fs.existsSync(path.join(__dirname, 'zh_tw_extra.js')) ? require('./zh_tw_extra.js') : {}; const nz = x => String(x).split(String.fromCharCode(8232)).join(' ').split(String.fromCharCode(10)).join(' ').split(String.fromCharCode(13)).join(' ').split(/ +/).join(' ').trim(); ZH = new Map(); for (const [k, v] of Object.entries(Object.assign({}, z.K, ex))) ZH.set(nz(k), v === '(원문 유지)' ? null : v); ZH.nz = nz; }
function tr(str) { if (!TW) return str; const k = ZH.nz(str); if (!k) return str; if (ZH.has(k)) { const v = ZH.get(k); if (v == null) return str; const s = String(str); let a = 0, b = s.length; const ws = c => c === ' ' || c === String.fromCharCode(10) || c === String.fromCharCode(8232); while (a < b && ws(s[a])) a++; while (b > a && ws(s[b - 1])) b--; const lead = s.slice(0, a), trail = s.slice(b); return (lead.indexOf(String.fromCharCode(10)) >= 0 ? lead : '') + v + (trail.indexOf(String.fromCharCode(10)) >= 0 || trail.indexOf(String.fromCharCode(8232)) >= 0 ? trail : ''); } if (/[가-힣]/.test(str)) UNTR.add(k); return str; }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f2 = v => (Math.round(v * 100) / 100).toString();
const px = v => f2(v) + 'px';

const PAGES = {
  lip: { dir: 'lip', pc: 'PCL', m: 'ML', title: 'BROKIT 입술 반영구 · 서울 강남', desc: '컬러부터 윤곽까지, 서울에서 만나는 나만의 맞춤 립 디자인.' },
  hairline: { dir: 'hairline', pc: 'PCH', m: 'MH', title: 'BROKIT 헤어라인 반영구 · 서울 강남', desc: '섬세한 결부터 부드러운 음영까지, 서울에서 만나는 맞춤 헤어라인 디자인.' },
  brow: { dir: 'brow', pc: 'PCB', m: 'MB', title: 'BROKIT 눈썹 반영구 · 서울 강남', desc: '얼굴의 비율부터 한 올의 결까지, 서울에서 디자인하는 나만의 눈썹.' }
};

// ---------- image resolution
let imgFiles = null;
function imgUrl(hash) { // original photo by figma imageHash (first 8 chars)
  imgFiles = imgFiles || files(); const f = imgFiles.find(x => x.startsWith(hash.slice(0, 8)));
  if (!f) { MISSING.add(hash); return null; } return '../img/' + f;
}
const MISSING = new Set();

// ---------- style registry (dedupe to classes)
function makeCss() { const m = new Map(); return { m, cls(decl) { if (!m.has(decl)) m.set(decl, 'c' + m.size.toString(36)); return m.get(decl); } }; }

// ---------- paints
function inv(T) { const [[a, b, c], [d, e, f]] = T; const det = a * e - b * d; return (gx, gy) => [(e * (gx - c) - b * (gy - f)) / det, (-d * (gx - c) + a * (gy - f)) / det]; }
function linGrad(p, w, h) {
  const I = inv(p.T); const s = I(0, .5), e = I(1, .5);
  const S = [s[0] * w, s[1] * h], E = [e[0] * w, e[1] * h]; const dx = E[0] - S[0], dy = E[1] - S[1]; const len = Math.hypot(dx, dy) || 1; const dir = [dx / len, dy / len];
  const ang = Math.atan2(dir[0], -dir[1]) * 180 / Math.PI; const L = Math.abs(w * Math.sin(ang * Math.PI / 180)) + Math.abs(h * Math.cos(ang * Math.PI / 180));
  const C = [w / 2, h / 2], st0 = [C[0] - dir[0] * L / 2, C[1] - dir[1] * L / 2];
  const stops = p.st.map(([c, pos]) => { const P = [S[0] + pos * dx, S[1] + pos * dy]; const t = ((P[0] - st0[0]) * dir[0] + (P[1] - st0[1]) * dir[1]) / L * 100; return `${c} ${f2(t)}%`; });
  return `linear-gradient(${f2(ang)}deg,${stops.join(',')})`;
}
function radGrad(p, w, h) {
  const I = inv(p.T); const c = I(.5, .5), ex = I(1, .5), ey = I(.5, 1);
  const rx = Math.hypot((ex[0] - c[0]) * w, (ex[1] - c[1]) * h), ry = Math.hypot((ey[0] - c[0]) * w, (ey[1] - c[1]) * h);
  return `radial-gradient(${f2(rx)}px ${f2(ry)}px at ${f2(c[0] * w)}px ${f2(c[1] * h)}px,${p.st.map(([cc, pos]) => `${cc} ${f2(pos * 100)}%`).join(',')})`;
}
function bgLayers(fl, n, tag, opts2 = {}) { // returns {layers:[...top→bottom], color}
  const layers = [];
  for (const p of fl.slice().reverse()) {
    if (p.k === 'S') layers.push(`linear-gradient(${p.c},${p.c})`);
    else if (p.k === 'L') layers.push(linGrad(p, n.w, n.h));
    else if (p.k === 'R') layers.push(radGrad(p, n.w, n.h));
    else if (p.k === 'B') layers.push(`url(${tag.bake(p.f)}) 0 0/100% 100% no-repeat`);
    else if (p.k === 'I') {
      if (p.op != null && p.op < 1 && !opts2.keepTrans) continue;
      const u = imgUrl(p.h); if (!u) continue; const U = `url(${u})`;
      if (p.m === 'FILL') layers.push(`${U} center/cover no-repeat`);
      else if (p.m === 'FIT') layers.push(`${U} center/contain no-repeat`);
      else if (p.m === 'CROP' && p.t) { const sx = p.t[0][0], sy = p.t[1][1], tx = p.t[0][2], ty = p.t[1][2]; layers.push(`${U} ${f2(-tx * n.w / sx)}px ${f2(-ty * n.h / sy)}px/${f2(n.w / sx)}px ${f2(n.h / sy)}px no-repeat`); }
      else layers.push(`${U} center/cover no-repeat`);
    }
  }
  return layers;
}
const FF = { 'Noto Sans KR': "'Noto Sans KR',sans-serif", 'Noto Serif KR': "'Noto Serif KR',serif", 'Noto Serif TC': "'Noto Serif TC',serif", 'Playfair Display': "'Playfair Display',serif", 'Tenor Sans': "'Tenor Sans',sans-serif" };

// ---------- node rendering
function gen(tree, tag, css, opts = {}) {
  let uid = 0;
  const pxs = v => px(v);
  function posStyle(n, parent, d) {
    // returns declarations for position/size
    const flow = parent && parent.lm && !n.abs;
    const out = [];
    const rot = n.x && (Math.abs(n.x[1]) > 1e-4 || Math.abs(n.x[2]) > 1e-4 || n.x[0] < 0 || n.x[3] < 0);
    if (!flow && parent) {
      out.push('position:absolute');
      if (rot) { out.push('left:0', 'top:0', 'transform-origin:0 0', `transform:matrix(${n.x[0]},${n.x[1]},${n.x[2]},${n.x[3]},${n.x[4]},${n.x[5]})`); }
      else out.push(`left:${px(n.x[4])}`, `top:${px(n.x[5])}`);
      out.push(`width:${px(n.w)}`, `height:${px(n.h)}`);
    } else if (flow) {
      out.push('position:relative');
      const H = parent.lm === 'H';
      const prim = H ? n.sh : n.sv, cnt = H ? n.sv : n.sh;
      if (prim === 'FILL') out.push('flex:1 1 0', H ? 'min-width:0' : 'min-height:0'); else out.push('flex:none');
      if (cnt === 'FILL') out.push('align-self:stretch');
      if (n.sh === 'FIXED' || (n.sh === undefined)) out.push(`width:${px(n.w)}`);
      if (n.sv === 'FIXED' || (n.sv === undefined)) out.push(`height:${px(n.h)}`);
      if (prim === 'FILL' && n.lg === 0) { }
      if (rot) { if (Math.abs(n.x[1]) < 1e-4 && Math.abs(n.x[2]) < 1e-4) out.push(`transform:scale(${n.x[0] < 0 ? -1 : 1},${n.x[3] < 0 ? -1 : 1})`); else out.push(`transform-origin:0 0;transform:matrix(${n.x[0]},${n.x[1]},${n.x[2]},${n.x[3]},0,0)`); }
    } else { out.push('position:relative', `width:${px(n.w)}`); }
    if (n.minW != null && n.minW > 0) out.push(`min-width:${px(n.minW)}`); if (n.maxW != null) out.push(`max-width:${px(n.maxW)}`);
    if (n.minH != null && n.minH > 0) out.push(`min-height:${px(n.minH)}`); if (n.maxH != null) out.push(`max-height:${px(n.maxH)}`);
    return out;
  }
  function visual(n, noFill) {
    const o = [];
    if (n.op != null) o.push(`opacity:${n.op}`);
    if (n.bm) o.push(`mix-blend-mode:${n.bm.toLowerCase().replace('_', '-')}`);
    if (n.r) o.push(`border-radius:${Array.isArray(n.r) ? n.r.map(px).join(' ') : px(n.r)}`);
    if (n.ell) o.push('border-radius:50%');
    if (!noFill && n.fl) { const L = bgLayers(n.fl, n, tag); if (L.length) o.push(`background:${L.join(',')}`); }
    const sh = [];
    if (n.st && n.sw) {
      const w = Array.isArray(n.sw) ? n.sw : [n.sw, n.sw, n.sw, n.sw]; const al = n.sa;
      const k = al === 'CENTER' ? .5 : 1; const inside = al !== 'OUTSIDE';
      const side = (t, r, b, l, ins) => { const parts = []; if (t) parts.push(`${ins ? 'inset ' : ''}0 ${ins ? t : -t}px 0 0 ${n.st}`); if (r) parts.push(`${ins ? 'inset ' : ''}${ins ? -r : r}px 0 0 0 ${n.st}`); if (b) parts.push(`${ins ? 'inset ' : ''}0 ${ins ? -b : b}px 0 0 ${n.st}`); if (l) parts.push(`${ins ? 'inset ' : ''}${ins ? l : -l}px 0 0 0 ${n.st}`); return parts; };
      if (w.every(v => v === w[0])) { const t = w[0]; if (al === 'CENTER') { sh.push(`inset 0 0 0 ${f2(t / 2)}px ${n.st}`, `0 0 0 ${f2(t / 2)}px ${n.st}`); } else if (inside) o.push(`border:${f2(t)}px solid ${n.st}`); else sh.push(`0 0 0 ${f2(t)}px ${n.st}`); }
      else if (inside) o.push(`border-style:solid;border-color:${n.st};border-width:${w.map(v => f2(v) + 'px').join(' ')}`); else sh.push(...side(w[0], w[1], w[2], w[3], true));
    }
    if (n.ef) for (const e of n.ef) {
      if (e.t === 'DROP_SHADOW') sh.push(`${f2(e.x)}px ${f2(e.y)}px ${f2(e.r)}px ${f2(e.s)}px ${e.c}`);
      else if (e.t === 'INNER_SHADOW') sh.push(`inset ${f2(e.x)}px ${f2(e.y)}px ${f2(e.r)}px ${f2(e.s)}px ${e.c}`);
      else if (e.t === 'LAYER_BLUR') o.push(`filter:blur(${f2(e.r / 2)}px)`);
      else if (e.t === 'BACKGROUND_BLUR') o.push(`backdrop-filter:blur(${f2(e.r / 2)}px)`);
    }
    if (sh.length) o.push(`box-shadow:${sh.join(',')}`);
    if (n.clip) o.push('overflow:hidden');
    return o;
  }
  function layoutDecl(n) {
    if (!n.lm) return [];
    const o = ['display:flex', `flex-direction:${n.lm === 'H' ? 'row' : 'column'}`];
    const pa = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', SPACE_BETWEEN: 'space-between' }[n.pa] || 'flex-start';
    const ca = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', BASELINE: 'baseline' }[n.ca] || 'flex-start';
    o.push(`justify-content:${pa}`, `align-items:${ca}`);
    if (n.gap) o.push(`gap:${px(n.gap)}`);
    if (n.wrap) { o.push('flex-wrap:wrap'); if (n.cgap) o.push(`row-gap:${px(n.cgap)}`); o.push('align-content:flex-start'); }
    if (n.pad && n.pad.some(v => v)) o.push(`padding:${n.pad.map(px).join(' ')}`);
    return o;
  }
  function textHtml(n) {
    const segs = n.segs; const same = segs.every(s => JSON.stringify([s.f, s.y, s.fw, s.fs, s.ls, s.lh, s.c, s.d, s.tc]) === JSON.stringify([segs[0].f, segs[0].y, segs[0].fw, segs[0].fs, segs[0].ls, segs[0].lh, segs[0].c, segs[0].d, segs[0].tc]));
    const sd = s => { const o = [`font-family:${FF[s.f] || `'${s.f}',sans-serif`}`, `font-weight:${s.fw}`, `font-size:${px(s.fs)}`]; if (/Italic/.test(s.y)) o.push('font-style:italic'); o.push(`letter-spacing:${s.ls.e != null ? f2(s.ls.e) + 'em' : px(s.ls.p)}`); o.push(`line-height:${s.lh ? (s.lh.e != null ? f2(s.lh.e) : px(s.lh.p)) : 'normal'}`); if (s.c) o.push(`color:${s.c}`); if (s.d) o.push(`text-decoration:${s.d === 'STRIKETHROUGH' ? 'line-through' : 'underline'}`); if (s.tc) o.push(`text-transform:${{ UPPER: 'uppercase', LOWER: 'lowercase', TITLE: 'capitalize' }[s.tc] || 'none'}`); return o; };
    const body = s => esc(TW && segs.length === 1 ? tr(s.s) : s.s).split(String.fromCharCode(8232)).join("<br>").split(String.fromCharCode(10)).join("<br>");
    if (same) { if (TW && segs.length > 1) { const j = segs.map(x => x.s).join(''); return { decl: sd(segs[0]), html: esc(tr(j)).split(String.fromCharCode(8232)).join('<br>').split(String.fromCharCode(10)).join('<br>') }; } return { decl: sd(segs[0]), html: body(segs[0]) }; }
    return { decl: [], html: segs.map(s => `<span class="${css.cls(sd(s).join(';'))}">${TW ? esc(tr(s.s)).split(String.fromCharCode(10)).join('<br>') : body(s)}</span>`).join('') };
  }
  function render(n, parent, d, topLevel) {
    const isMemo = n.t === 'TEXT' && /^내부 메모/.test(n.segs.map(x => x.s).join(''));
    const hid = (n.v && !isMemo) ? '' : ' hidden-fig';
    const dd = []; // declarations
    dd.push(...posStyle(n, parent, d));
    if (n.baked) {
      dd.push(`background:url(${tag.bake(n.baked)}) 0 0/100% 100% no-repeat`); if (n.op != null) dd.push(`opacity:${n.op}`);
      return `<div class="${css.cls(dd.join(';'))}${hid}" data-n="${esc(n.n)}" data-id="${n.id}"></div>`;
    }
    if (n.svg) { const svg = n.svg.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ').replace(/\swidth="[^"]*"/, '').replace(/\sheight="[^"]*"/, ''); if (n.op != null) dd.push(`opacity:${n.op}`); return `<div class="${css.cls(dd.join(';'))}${hid}" data-n="${esc(n.n)}" data-id="${n.id}">${svg}</div>`; }
    if (n.t === 'TEXT') {
      const th = textHtml(n); dd.push(...th.decl);
      const tsh = (n.ef || []).filter(e => e.t === 'DROP_SHADOW').map(e => `${f2(e.x)}px ${f2(e.y)}px ${f2(e.r)}px ${e.c}`); if (tsh.length) dd.push(`text-shadow:${tsh.join(',')}`); if (n.op != null) dd.push(`opacity:${n.op}`);
      dd.push(`text-align:${{ LEFT: 'left', CENTER: 'center', RIGHT: 'right', JUSTIFIED: 'justify' }[n.ah] || 'left'}`);
      const hug = n.tar === 'WIDTH_AND_HEIGHT';
      dd.push(`white-space:${hug ? 'pre' : 'pre-wrap'}`, 'word-break:keep-all', 'overflow-wrap:normal');
      if (n.tar === 'NONE' && n.av && n.av !== 'TOP') { dd.push('display:flex', 'flex-direction:column', `justify-content:${n.av === 'CENTER' ? 'center' : 'flex-end'}`); }
      if (hug && parent && parent.lm && !n.abs) { /* hug width in flow */ }
      const bh = BR[n.id]; if (bh) { th.html = bh.h; dd.push('white-space:pre'); if (bh.ls != null) dd.push(`letter-spacing:${f2(bh.ls)}px`); }
      if (hug && n.v && !TW) dd.push(`width:${px(n.w)}`);
      if (n.v && parent && parent.lm && !n.abs && !n.hh && !TW) dd.push(`height:${px(n.h)}`);
      if (hug && !n.segs[0].lh && n.segs.length === 1 && n.h < 60) dd.push(`line-height:${px(n.h)}`);
      return `<div class="t ${css.cls(dd.join(';'))}${hid}"${hug ? '' : ' data-wrap="1"'} data-id="${n.id}">${th.html}</div>`;
    }
    dd.push(...visual(n, topLevel && opts.secBg)); dd.push(...layoutDecl(n));
    const ovl = (n.fl || []).filter(p => p.k === 'I' && p.op != null && p.op < 1).map(p => {
      const L = bgLayers([p], n, tag, { keepTrans: true });
      return L.length ? `<div class="${css.cls('position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;background:' + L[0] + ';opacity:' + p.op)}"></div>` : '';
    }).join('');
    let kids = ovl + (n.ch || []).map(c => render(c, n, d + 1)).join('');
    if (DETAIL_ROWS && n.n.startsWith('Detail accordion') && !(n.ch || []).some(c => c.n === 'Detail list')) kids += `<div class="dl" data-acclist>${DETAIL_ROWS}</div>`;
    const role = (n.n.startsWith("CTA / LINE") || n.n.startsWith("CTAButton")) ? ' data-role="cta"' : n.n === "FAQ item" ? ' data-faq data-auto' : n.n === "Answer" ? ' data-answer' : n.n === "Toggle" ? ' data-acc' : n.n.startsWith("Detail accordion") ? ' data-auto' : n.n === "Detail list" ? ' data-acclist' : '';
    return `<div class="${css.cls(dd.join(';'))}${hid}" data-n="${esc(n.n)}" data-id="${n.id}"${role}>${kids}</div>`;
  }
  return { render };
}

// ---------- page build
const baked = {}; // key → file
function buildTree(key, css) {
  const tree = JSON.parse(fs.readFileSync(path.join(SRC, 'trees', key + '.json'), 'utf8'));
  const tag = { bake(name) { const src = path.join(SRC, 'bakes', key + '_' + name); const out = `img/${key}_${name}`; fs.copyFileSync(src, path.join(ROOT, out)); return '../' + out; } };
  const g = gen(tree, tag, css, {});
  const isPC = key[0] === 'P';
  const ovls = [];
  const secs = tree.ch.map(sec => {
    if (sec.abs) { ovls.push(g.render(sec, { }, 1)); return ''; }
    if (sec.n === 'StickyCTABar') { return `<div class="sticky" data-sticky="1"><div class="zoom" style="width:${sec.w}px">${g.render({ ...sec, abs: 0 }, { lm: 'V' }, 1, true)}</div></div>`; }
    // section-level background → wrapper
    let bg = '';
    const okFill = sec.fl && sec.fl.every(p => p.k !== 'I' || p.m === 'FILL' || (p.op != null && p.op < 1));
    let secNode = sec; let bgDecl = '';
    if (okFill) { const L = bgLayers(sec.fl, sec, tag); if (L.length) bgDecl = `background:${L.join(',')}`; secNode = { ...sec, fl: sec.fl.filter(p => p.k === 'I' && p.op != null && p.op < 1) }; }
    const inner = g.render({ ...secNode, abs: 0 }, { lm: 'V' }, 1, true);
    const cls = css.cls(bgDecl);
    return `<section class="sec ${bgDecl ? cls : ''}${sec.v ? '' : ' hidden-fig'}" data-sec="${esc(sec.n)}"><div class="zoom" style="width:${sec.w}px">${inner}</div></section>`;
  });
  const ov = ovls.length ? `<div class="ovl"><div class="zoom" style="width:${tree.w}px;height:0">${ovls.join('')}</div></div>` : '';
  let gnb = '';
  const hero = tree.ch.find(n => n.n === 'Hero');
  if (hero && isPC) {
    const hd = (hero.ch || []).find(c => c.n === 'Header / Nav');
    if (hd) gnb = `<header class="gnb gnb-pc" style="--gh:${hd.h};--gs:72;--gd:-14" aria-label="상단 메뉴"><div class="zoom" style="width:${tree.w}px">${g.render({ ...hd, abs: 0 }, { lm: 'V' }, 1, true)}</div></header>`;
  } else if (hero) {
    const lg = (hero.ch || []).find(c => c.n === 'Logo / BROKIT');
    if (lg) { const cy = lg.x[5] + lg.h / 2, gh = Math.round(cy * 2); gnb = `<header class="gnb gnb-m" style="--gh:${gh};--gs:52;--gd:${(26 - cy).toFixed(1)}" aria-label="상단 메뉴"><div class="zoom" style="width:${tree.w}px"><div style="position:relative;width:${tree.w}px;height:${gh}px"><div style="position:absolute;left:${lg.x[4]}px;top:${lg.x[5]}px">${g.render({ ...lg, abs: 0 }, { lm: 'V' }, 1, true)}</div></div></div></header>`; }
  }
  const hi = secs.findIndex(s => s.includes('data-sec="Hero"'));
  if (ov && hi >= 0) secs[hi] = secs[hi].replace(/<\/section>$/, ov + '</section>');
  return { html: secs.join('\n') + (ov && hi < 0 ? ov : ''), w: tree.w, h: tree.h, gnb };
}
let BR = {};
let DETAIL_ROWS = '';
function buildPage(p) {
  DETAIL_ROWS = (() => { const t = JSON.parse(fs.readFileSync(path.join(SRC, 'trees', p.pc + '.json'), 'utf8')); let out = ''; (function w(n) { if (n.n === 'Detail list') (n.ch || []).forEach(r => { const tx = (r.ch || []).map(c => (c.segs || []).map(s => s.s).join('')); if (tx.length >= 2) out += `<div class="dl-row"><b>${esc(tr(tx[0]))}</b><p>${esc(tr(tx[1]))}</p></div>`; }); (n.ch || []).forEach(w); })(t); return out; })();
  const bf = path.join(SRC, 'breaks', p.dir + '.json'); BR = (!TW && !process.argv.includes('--nobr') && fs.existsSync(bf)) ? JSON.parse(fs.readFileSync(bf, 'utf8')) : {};
  const css = makeCss();
  const pc = buildTree(p.pc, css), m = buildTree(p.m, css);
  let cssText = [...css.m].map(([d, c]) => `.${c}{${d}}`).join('\n');
  const OUTD = TW ? path.join('tw', p.dir) : p.dir; fs.mkdirSync(path.join(ROOT, OUTD), { recursive: true });
  /* arch back-plate: its square top corner poked out above the photo's curved corner -> start the plate where the curve ends (x=280) / give the mirrored plate a matching 340px radius */
  cssText = cssText.split('left:250px;top:0px;width:380px;height:560px;border-radius:0px 0px 280px 0px').join('left:280px;top:0px;width:350px;height:560px;border-radius:0px 0px 280px 0px').split('transform:matrix(1,0,0,-1,-60,560);width:380px;height:560px;border-radius:0px 0px 0px 280px').join('transform:matrix(1,0,0,-1,-60,560);width:380px;height:560px;border-radius:0px 0px 0px 340px');
  const cssOut = TW ? cssText.replace(/.[a-z0-9]+{[^}]*align-self:stretch[^}]*text-align:right[^}]*}/g, r => (/font-weight:(600|400);/.test(r) && !/font-size:1[0-5]px/.test(r)) ? r.replace(/}$/, ';margin-right:-.5em}') : r) : cssText; /* full-width punctuation sits in the left half of its em box: pull right-aligned zh text half an em right so its visible edge lines up with the label above */
  fs.writeFileSync(path.join(ROOT, OUTD, 'page.css'), TW ? cssOut.split('../img/').join('../../img/') : cssOut);
  const logoOf = key => { const t = JSON.parse(fs.readFileSync(path.join(SRC, 'trees', key + '.json'), 'utf8')); let f = null; (function w(n) { if (!f && n.n === 'Logo / BROKIT' && n.baked) f = n.baked; (n.ch || []).forEach(w); })(t); return f ? '../img/' + key + '_' + f : ''; };
  const logoPc = logoOf(p.pc), logoM = logoOf(p.m);
  let html = `<!doctype html>
<html lang="${TW ? 'zh-Hant-TW' : 'ko'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="BROKIT"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:image" content="https://yeombin.github.io/brokit-meta-landing/img/og-brokit.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://yeombin.github.io/brokit-meta-landing/img/og-brokit.png">
<script>(function(){var d=document.documentElement;function f(){var w=window.innerWidth||d.clientWidth;var pc=w>=1280;d.setAttribute('data-view',pc?'pc':'m');d.style.setProperty('--z',pc?Math.min(w,2560)/1920:Math.min(w,560)/390)}f();window.addEventListener('resize',f)})()</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&family=Noto+Serif+KR:wght@400;600&family=Noto+Serif+TC:wght@400&family=Playfair+Display:ital,wght@0,400;1,400&family=Tenor+Sans&display=swap" rel="stylesheet">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../assets/base.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
${pc.gnb}${m.gnb}
<div class="view v-pc">
${pc.html}
</div>
<div class="view v-m">
${m.html}
</div>
<footer class="biz-m">© 2026 BROKIT · 강남눈썹문신&amp;입술문신 브로킷 강남본점 · 대표 유진영 · 사업자등록번호 821-12-01369</footer>
<button type="button" class="totop" aria-label="맨 위로 이동"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 8.5 7 3.5l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>TOP</span></button>
<div class="qr" hidden><img src="../img/line-qr.png" alt="LINE QR" width="160" height="160"><p>LINE 친구 추가 QR</p></div>
<script src="../assets/config.js"></script>
<script src="../assets/app.js"></script>
<script src="../assets/motion.js"></script>
</body>
</html>`;
  if (TW) {
    html = html.split('../img/').join('../../img/').split('../assets/').join('../../assets/').replace('href="page.css"', 'href="page.css"><link rel="stylesheet" href="../../assets/tw-hero.css"><link rel="stylesheet" href="../../assets/tw-fix.css"').replace('<body>', () => '<body>' + fs.readFileSync(path.join(SRC, 'tw_hero_defs.html'), 'utf8')).split('就算把頭髮綁起來，髮際線依然<br></span>').join('就算把頭髮綁起來，<br>髮際線依然</span>').split('就算把頭髮綁起來，髮際線依然</span>').join('就算把頭髮綁起來，<br>髮際線依然</span>').split('只靠紋理仍覺得有空缺、在意').join('只靠紋理仍覺得有空缺、<br class="pc-br">在意').split('即使把頭髮綁起來，也希望').join('即使把頭髮綁起來，<br class="pc-br">也希望');
    for (const t of require('./tw_breaks.js')) { const [x, y] = t.split('|'); html = html.split(x + y).join(x + '<br class="pc-br">' + y); }
    html = html
      .replace('<meta name="robots" content="noindex,nofollow">', '<meta name="robots" content="noindex,nofollow"><link rel="alternate" hreflang="ko" href="../../' + p.dir + '/">')
      .replace('family=Noto+Sans+KR:wght@300;400;500;700', 'family=Noto+Sans+TC:wght@300;400;500;700&family=Noto+Sans+KR:wght@300;400;500;700')
      .replace('family=Noto+Serif+TC:wght@400', 'family=Noto+Serif+TC:wght@400;600;900')
      .replace(new RegExp('<title>.*?<' + '/title>'), () => '<title>' + esc(TW_META[p.dir].title) + '</title>')
      .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(TW_META[p.dir].desc) + '">')
      .replace('aria-label="상단 메뉴"', 'aria-label="頂部選單"').replace('aria-label="상단 메뉴"', 'aria-label="頂部選單"')
      .replace('© 2026 BROKIT · 강남눈썹문신&amp;입술문신 브로킷 강남본점 · 대표 유진영 · 사업자등록번호 821-12-01369', '© 2026 BROKIT · 江南眉毛紋繡&amp;唇部紋繡 BROKIT 江南本店 · 代表 Yoo Jin-young · 營業登記號碼 821-12-01369')
      .replace('aria-label="맨 위로 이동"', 'aria-label="回到頂端"').replace('LINE 친구 추가 QR', '加入 LINE 好友 QR Code').replace('aria-label="BROKIT 맨 위로"', 'aria-label="BROKIT 回到頂端"');
  }
  fs.writeFileSync(path.join(ROOT, OUTD, 'index.html'), html);
  console.log(p.dir, 'css rules', css.m.size, 'html KB', (html.length / 1024) | 0);
}
const TW_META = { lip: { title: 'BROKIT 唇部半永久 · 首爾江南', desc: '從唇色到唇形輪廓，在首爾遇見專屬於你的客製化唇部設計。' }, hairline: { title: 'BROKIT 髮際線半永久 · 首爾江南', desc: '從細緻的髮絲紋理到柔和的陰影，在首爾遇見客製化髮際線設計。' }, brow: { title: 'BROKIT 眉毛半永久 · 首爾江南', desc: '從臉部比例到每一根眉毛的紋理，在首爾設計專屬於你的眉形。' } };
const only = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2] : null;
for (const k of Object.keys(PAGES)) if (!only || only === k) buildPage(PAGES[k]);
if (TW) { fs.writeFileSync(path.join(SRC, 'tw_untranslated.json'), JSON.stringify([...UNTR], null, 1)); console.log('UNTRANSLATED', UNTR.size); }
if (MISSING.size) console.log('MISSING imgs', [...MISSING].join(','));
