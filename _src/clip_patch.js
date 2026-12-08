const fs=require('fs');
const ids={PCH:['234:1377','234:1383','234:1425'],PCB:['234:1719','234:1725','234:1767']};
for(const k in ids){const f='trees/'+k+'.json';const t=JSON.parse(fs.readFileSync(f,'utf8'));
 (function w(n,p){if(ids[k].includes(n.id)){delete n.clip;if(p)delete p.clip;console.log(k,n.id,p&&p.n)}(n.ch||[]).forEach(c=>w(c,n))})(t,null);
 fs.writeFileSync(f,JSON.stringify(t))}
