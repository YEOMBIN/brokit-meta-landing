// Force Figma's line counts: measure Chrome wrapping at design width, tighten tracking minimally until it matches Figma's line count,
// then bake <br> breaks. Output _src/breaks/<page>.json {id:{h:innerHTML, ls:px|null}}
const puppeteer=require('C:/Users/user/Downloads/_dq_work/node_modules/puppeteer-core');const fs=require('fs'),path=require('path');
const EDGE=fs.existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Microsoft/Edge/Application/msedge.exe';
const MAP={lip:['PCL','ML'],hairline:['PCH','MH'],brow:['PCB','MB']};
function figmaLines(keys){const o={};for(const k of keys){const t=JSON.parse(fs.readFileSync(path.join(__dirname,'trees',k+'.json')));(function p(n){if(n.t==='TEXT'&&n.v&&n.tar!=='WIDTH_AND_HEIGHT'){const s=n.segs[0];const lh=s.lh?(s.lh.e!=null?s.lh.e*s.fs:s.lh.p):null;if(lh)o[n.id]=Math.max(1,Math.round(n.h/lh))}(n.ch||[]).forEach(p)})(t)}return o}
(async()=>{const b=await puppeteer.launch({executablePath:EDGE,headless:'new'});fs.mkdirSync(path.join(__dirname,'breaks'),{recursive:true});
for(const p of Object.keys(MAP)){const out={};const exp=figmaLines(MAP[p]);let fixed=0,unfixed=[];
 for(const w of [1920,390]){const pg=await b.newPage();await pg.setViewport({width:w,height:900});
  await pg.goto('http://localhost:8765/'+p+'/index.html',{waitUntil:'networkidle0'});await pg.evaluate(()=>document.fonts.ready);
  const r=await pg.evaluate((exp)=>{const o={};const bad=[];const vis=[...document.querySelectorAll('.view')].find(e=>getComputedStyle(e).display!=='none');
   const lines=(t)=>{const walker=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);let prev=null,c=0,any=false;while(walker.nextNode()){const n=walker.currentNode;for(let i=0;i<n.data.length;i++){if(/\s/.test(n.data[i]))continue;const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);const q=r.getClientRects()[0];if(!q)continue;if(prev===null){c=1}else if(q.top>prev+q.height*0.5){c++;prev=q.top;any=true;continue}if(prev===null)prev=q.top}}return c};
   const setLs=(t,d)=>{const els=[t,...t.querySelectorAll('span')];for(const e of els){if(e._ls===undefined)e._ls=parseFloat(getComputedStyle(e).letterSpacing)||0;e.style.letterSpacing=(e._ls+d)+'px'}};
   for(const t of vis.querySelectorAll('.t[data-wrap]')){if(!t.offsetParent)continue;const id=t.dataset.id;t.style.whiteSpace='pre-wrap';
    // existing hard breaks count as lines already
    let d=0;const want=exp[id];let got=lines(t);
    if(want&&got>want){const fs=parseFloat(getComputedStyle(t).fontSize)||16;for(let k=1;k<=24&&got>want;k++){d=-0.002*fs*k;setLs(t,d);got=lines(t)}if(got>want)bad.push([id,got,want])}
    else if(want&&got<want)bad.push([id,got,want,'fewer']);
    // bake breaks
    const walker=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    const breaks=[];let prev=null;
    nodes.forEach((n,ni)=>{for(let i=0;i<n.data.length;i++){if(/\s/.test(n.data[i]))continue;const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);const q=r.getClientRects()[0];if(!q)continue;const top=q.top;
      const afterBr=i===0&&(()=>{let x=n;while(x&&x!==t&&!x.previousSibling)x=x.parentNode;if(!x||x===t)return false;x=x.previousSibling;while(x&&x.lastChild)x=x.lastChild;return x&&x.nodeName==='BR'})();
      if(prev!==null&&top>prev+q.height*0.5&&!afterBr)breaks.push([ni,i]);prev=prev===null||top>prev+q.height*0.5?top:prev}});
    for(let k=breaks.length-1;k>=0;k--){const [ni,i]=breaks[k];const n=nodes[ni];let j=i;while(j>0&&/[ \t]/.test(n.data[j-1]))j--;const rest=n.splitText(i);if(j<i)n.data=n.data.slice(0,j);rest.parentNode.insertBefore(document.createElement('br'),rest)}
    if(breaks.length||d)o[id]={h:t.innerHTML,ls:d?parseFloat(getComputedStyle(t).letterSpacing):null}}
   return {o,bad}},exp);
  Object.assign(out,r.o);unfixed.push(...r.bad.map(x=>x.join(':')));await pg.close()}
 fs.writeFileSync(path.join(__dirname,'breaks',p+'.json'),JSON.stringify(out));console.log(p,Object.keys(out).length,'unmatched',unfixed.length,unfixed.slice(0,8).join(' '))}
await b.close()})();
