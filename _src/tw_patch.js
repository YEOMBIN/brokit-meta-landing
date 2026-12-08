const fs=require('fs');let s=fs.readFileSync('_src/gen.js','utf8').replace(/\r\n/g,'\n');
function rep(a,b){if(!s.includes(a))throw new Error('missing: '+a.slice(0,60));s=s.replace(a,b)}
// flag + translator
rep("const esc = s =>",`const TW = process.argv.includes('--tw');
const UNTR = new Set();
let ZH = null;
if (TW) { const z = require('./zh_tw.js'); const ex = fs.existsSync(path.join(__dirname, 'zh_tw_extra.js')) ? require('./zh_tw_extra.js') : {}; const nz = x => String(x).split(String.fromCharCode(8232)).join(' ').split(String.fromCharCode(10)).join(' ').split(String.fromCharCode(13)).join(' ').split(/ +/).join(' ').trim(); ZH = new Map(); for (const [k, v] of Object.entries(Object.assign({}, z.K, ex))) ZH.set(nz(k), v === '(원문 유지)' ? null : v); ZH.nz = nz; }
function tr(str) { if (!TW) return str; const k = ZH.nz(str); if (!k) return str; if (ZH.has(k)) { const v = ZH.get(k); return v == null ? str : v; } if (/[가-힣]/.test(str)) UNTR.add(k); return str; }
const esc = s =>`);
// text bodies
rep("const body = s => esc(s.s)","const body = s => esc(TW && segs.length === 1 ? tr(s.s) : s.s)");
// multi-seg: translate per seg when TW and seg itself known
rep("return { decl: [], html: segs.map(s => `<span class=\"${css.cls(sd(s).join(';'))}\">${body(s)}</span>`).join('') };","return { decl: [], html: segs.map(s => `<span class=\"${css.cls(sd(s).join(';'))}\">${TW ? esc(tr(s.s)).split(String.fromCharCode(10)).join('<br>') : body(s)}</span>`).join('') };");
// bug fix: ensure body for same-style multi seg joins (TW): translate joined text if present
rep("if (same) return { decl: sd(segs[0]), html: body(segs[0]) };","if (same) { if (TW && segs.length > 1) { const j = segs.map(x => x.s).join(''); return { decl: sd(segs[0]), html: esc(tr(j)).split(String.fromCharCode(8232)).join('<br>').split(String.fromCharCode(10)).join('<br>') }; } return { decl: sd(segs[0]), html: body(segs[0]) }; }");
// breaks off, auto heights, flexible hug widths
rep("BR = (!process.argv.includes('--nobr')","BR = (!TW && !process.argv.includes('--nobr')");
rep("if (hug && n.v) dd.push(`width:${px(n.w)}`);","if (hug && n.v && !TW) dd.push(`width:${px(n.w)}`);");
rep("!n.abs && !n.hh) dd.push(`height:","!n.abs && !n.hh && !TW) dd.push(`height:");
fs.writeFileSync('_src/gen.js',s);
