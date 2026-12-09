// builds assets/tw-hero.css for the zh-TW HERO title: unified size, crisp (no blur/glass), solid colours.
// 1st clause = deep wine, accent clause = saturated solid rose.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const T='.sec[data-sec="Hero"] .t>span';
const css='/* zh-TW HERO title: unified size, no blur/shadow effects, solid colours */\n'
+T+'{font-family:\'Noto Serif TC\',\'Noto Serif KR\',serif;font-weight:900;letter-spacing:-.03em;color:#4a1626;text-shadow:none;filter:none}\n'
+T+':last-child{color:#d12a64}\n'
+'html[data-view="pc"] '+T+'{font-size:68px}\n';
fs.writeFileSync(path.join(root,'assets','tw-hero.css'),css);
fs.writeFileSync(path.join(__dirname,'tw_hero_defs.html'),'');
