const fs=require('fs');let s=fs.readFileSync('_src/gen.js','utf8').replace(/\r\n/g,'\n');
function rep(a,b){if(!s.includes(a))throw new Error('missing: '+a.slice(0,60));s=s.replace(a,b)}
rep("fs.mkdirSync(path.join(ROOT, p.dir), { recursive: true });\n  fs.writeFileSync(path.join(ROOT, p.dir, 'page.css'), cssText);",
"const OUTD = TW ? path.join('tw', p.dir) : p.dir; fs.mkdirSync(path.join(ROOT, OUTD), { recursive: true });\n  fs.writeFileSync(path.join(ROOT, OUTD, 'page.css'), TW ? cssText.split('../img/').join('../../img/') : cssText);");
rep("const html = `<!doctype html>\n<html lang=\"ko\">","let html = `<!doctype html>\n<html lang=\"${TW ? 'zh-Hant-TW' : 'ko'}\">");
rep("fs.writeFileSync(path.join(ROOT, p.dir, 'index.html'), html);",
`if (TW) {
    html = html.split('../img/').join('../../img/').split('../assets/').join('../../assets/').replace('href="page.css"', 'href="page.css"')
      .replace('<meta name="robots" content="noindex,nofollow">', '<meta name="robots" content="noindex,nofollow"><link rel="alternate" hreflang="ko" href="../../' + p.dir + '/">')
      .replace('family=Noto+Sans+KR:wght@300;400;500;700', 'family=Noto+Sans+TC:wght@300;400;500;700&family=Noto+Sans+KR:wght@300;400;500;700')
      .replace('family=Noto+Serif+TC:wght@400', 'family=Noto+Serif+TC:wght@400;600')
      .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(TW_META[p.dir].title) + '</title>')
      .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(TW_META[p.dir].desc) + '">')
      .replace('aria-label="상단 메뉴"', 'aria-label="頂部選單"').replace('aria-label="상단 메뉴"', 'aria-label="頂部選單"')
      .replace('© 2026 BROKIT · 강남눈썹문신&amp;입술문신 브로킷 강남본점 · 대표 유진영 · 사업자등록번호 821-12-01369', '© 2026 BROKIT · 江南眉毛紋繡&amp;唇部紋繡 BROKIT 江南本店 · 代表 Yoo Jin-young · 營業登記號碼 821-12-01369')
      .replace('aria-label="맨 위로 이동"', 'aria-label="回到頂端"').replace('LINE 친구 추가 QR', '加入 LINE 好友 QR Code').replace('aria-label="BROKIT 맨 위로"', 'aria-label="BROKIT 回到頂端"');
  }
  fs.writeFileSync(path.join(ROOT, OUTD, 'index.html'), html);`);
rep("const only =",`const TW_META = { lip: { title: 'BROKIT 唇部半永久 · 首爾江南', desc: '從唇色到唇形輪廓，在首爾遇見專屬於你的客製化唇部設計。' }, hairline: { title: 'BROKIT 髮際線半永久 · 首爾江南', desc: '從細緻的髮絲紋理到柔和的陰影，在首爾遇見客製化髮際線設計。' }, brow: { title: 'BROKIT 眉毛半永久 · 首爾江南', desc: '從臉部比例到每一根眉毛的紋理，在首爾設計專屬於你的眉形。' } };
const only =`);
s=s.replace("if (MISSING.size)","if (TW) { fs.writeFileSync(path.join(SRC, 'tw_untranslated.json'), JSON.stringify([...UNTR], null, 1)); console.log('UNTRANSLATED', UNTR.size); }\nif (MISSING.size)");
fs.writeFileSync('_src/gen.js',s);
