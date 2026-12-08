// Measure line breaks at design width (PC 1920 / mobile 390, zoom=1) and save innerHTML with <br> → _src/breaks/<page>.json
const puppeteer=require('C:/Users/user/Downloads/_dq_work/node_modules/puppeteer-core');const fs=require('fs'),path=require('path');
const EDGE=fs.existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Microsoft/Edge/Application/msedge.exe';
(async()=>{const b=await puppeteer.launch({executablePath:EDGE,headless:'new'});fs.mkdirSync(path.join(__dirname,'breaks'),{recursive:true});
for(const p of ['lip','hairline','brow']){const out={};
 for(const w of [1920,390]){const pg=await b.newPage();await pg.setViewport({width:w,height:900});
  await pg.goto('http://localhost:8765/'+p+'/index.html?nobreaks',{waitUntil:'networkidle0'});await pg.evaluate(()=>document.fonts.ready);
  const r=await pg.evaluate(()=>{const o={};const vis=[...document.querySelectorAll('.view')].find(e=>getComputedStyle(e).display!=='none');
   for(const t of vis.querySelectorAll('.t[data-wrap]')){if(!t.offsetParent)continue;
    const walker=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    const breaks=[];let prev=null;
    nodes.forEach((n,ni)=>{for(let i=0;i<n.data.length;i++){const ch=n.data[i];if(/\s/.test(ch))continue;const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);const q=r.getClientRects()[0];if(!q)continue;const top=q.top;const afterBr=i===0&&(()=>{let x=n;while(x&&x!==t&&!x.previousSibling)x=x.parentNode;if(!x||x===t)return false;x=x.previousSibling;while(x&&x.lastChild)x=x.lastChild;return x&&x.nodeName==="BR"})();if(prev!==null&&top>prev+q.height*0.5&&!afterBr)breaks.push([ni,i]);prev=prev===null||top>prev+q.height*0.5?top:prev}});
    if(!breaks.length)continue;
    for(let k=breaks.length-1;k>=0;k--){const [ni,i]=breaks[k];let n=nodes[ni];let j=i;while(j>0&&/[ \t]/.test(n.data[j-1]))j--;
     const rest=n.splitText(i);if(j<i){n.data=n.data.slice(0,j)}rest.parentNode.insertBefore(document.createElement('br'),rest)}
    o[t.dataset.id]=t.innerHTML}
   return o});
  Object.assign(out,r);await pg.close()}
 fs.writeFileSync(path.join(__dirname,'breaks',p+'.json'),JSON.stringify(out));console.log(p,Object.keys(out).length)}
await b.close()})();
