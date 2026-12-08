const fs=require('fs');
// 1170 content: BRAND 300 | gap 30 | VISIT 560 | gap 30 | CONSULT 250 (starts x=920 -> right-aligned block, wide gap from VISIT)
const W={Brand:330,VISIT:470,Consult:310};
for(const k of ['PCL','PCH','PCB']){const f='_src/trees/'+k+'.json';const t=JSON.parse(fs.readFileSync(f,'utf8'));
 (function w(n){if(n.n==='Footer top'){let x=0;n.ch.forEach(c=>{const nw=W[c.n];c.w=nw;c.sh='FIXED';c.x[4]=x;x+=nw+30;(c.ch||[]).forEach(g=>{if(g.t==='TEXT'){g.w=nw;if(g.h>=46)g.h=23}})});console.log(k,n.ch.map(c=>c.id+':'+c.x[4]+'/'+c.w).join(' '))}(n.ch||[]).forEach(w)})(t);
 fs.writeFileSync(f,JSON.stringify(t))}
