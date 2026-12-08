// Compare DOM rects at design width vs Figma tree geometry. node diff.js <page> <pc|m> [tol]
const puppeteer=require('C:/Users/user/Downloads/_dq_work/node_modules/puppeteer-core');const fs=require('fs'),path=require('path');
const EDGE=fs.existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Microsoft/Edge/Application/msedge.exe';
const MAP={lip:['PCL','ML'],hairline:['PCH','MH'],brow:['PCB','MB']};
const [page,view,tol]=[process.argv[2],process.argv[3]||'pc',+process.argv[4]||2];
const key=MAP[page][view==='pc'?0:1],W=view==='pc'?1920:390;
const tree=JSON.parse(fs.readFileSync(path.join(__dirname,'trees',key+'.json')));
const exp={};
let SEC=null;(function walk(n,ox,oy,top,depth,hidden){if(depth===1)SEC=n.id;const flip=n.x&&(n.x[0]<0||n.x[3]<0||Math.abs(n.x[1])>1e-3);
 const ax=top?0:ox+(n.x?n.x[4]:0),ay=top?0:oy+(n.x?n.x[5]:0);
 exp[n.id]={x:ax,y:ay,w:n.w,h:n.h,n:n.n,skip:flip||hidden||!n.v,depth,abs:n.abs,sec:SEC};
 (n.ch||[]).forEach(c=>walk(c,ax,ay,false,depth+1,hidden||!n.v||flip||!!n.baked||!!n.svg))})(tree,0,0,true,0,false);
(async()=>{const b=await puppeteer.launch({executablePath:EDGE,headless:'new'});const pg=await b.newPage();await pg.setViewport({width:W,height:900});
await pg.goto('http://localhost:8765/'+page+'/index.html',{waitUntil:'networkidle0'});await pg.evaluate(()=>document.fonts.ready);
const got=await pg.evaluate(()=>{const vis=[...document.querySelectorAll('.view')].find(e=>getComputedStyle(e).display!=='none');const o={};
 const sx=window.scrollX,sy=window.scrollY;
 for(const e of vis.querySelectorAll('[data-id]')){const r=e.getBoundingClientRect();if(e.offsetParent===null&&!e.closest('.ovl'))continue;o[e.dataset.id]=[r.left+sx,r.top+sy,r.width,r.height]}return o});
// sections: figure out section offset: DOM position of each section vs expected handled by absolute comparison
const bad=[];for(const id in exp){const e=exp[id],g=got[id];if(!g||e.skip)continue;
 const sy=e.sec&&got[e.sec]&&exp[e.sec]?got[e.sec][1]-exp[e.sec].y:0;const d=[g[0]-e.x,g[1]-e.y-sy,g[2]-e.w,g[3]-e.h];if(d.some(v=>Math.abs(v)>tol))bad.push({id,n:e.n,depth:e.depth,d:d.map(v=>Math.round(v)),exp:[e.x,e.y,e.w,e.h].map(Math.round),got:g.map(Math.round)})}
// report only first (shallowest/earliest) offenders: drop nodes whose ancestor-shift fully explains it
console.log(page,view,'nodes',Object.keys(exp).length,'bad',bad.length);
const seen=new Set();for(const b2 of bad.slice(0,+process.argv[5]||40))console.log(JSON.stringify(b2));
await b.close()})();
