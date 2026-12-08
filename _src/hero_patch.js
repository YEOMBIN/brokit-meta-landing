// Sync PC hero with the Figma comps (2026-12-08): art = baked from Figma, texts/CTA sizes per Figma dump.
const fs=require('fs');
function find(n,id){if(n.id===id)return n;for(const c of n.ch||[]){const r=find(c,id);if(r)return r}}
const C={
 PCL:{dec:'215:1578',img:'211:1244',imgBox:[998,0,625,600],be:['215:1589',405,966,-0.02],label:['I218:1232;7:32','립 디자인 상담하기',133],cta:'218:1232',nav:'211:1249'},
 PCH:{dec:'234:1301',img:'235:2362',imgBox:[960,0,767,600],be:['234:1307',405,966,-0.02],label:['I234:1299;7:32','헤어라인 상담하기',129],cta:'234:1299',nav:'234:1305',title:'234:1296'},
 PCB:{dec:'234:1643',img:'235:2366',imgBox:[1047,0,569,600],be:['234:1649',417,1043,-0.07],label:['I234:1641;7:32','눈썹 디자인 상담하기',149],cta:'234:1641',nav:'234:1647'}};
for(const [f,c] of Object.entries(C)){
 const p='_src/trees/'+f+'.json';const t=JSON.parse(fs.readFileSync(p,'utf8'));
 const dec=find(t,c.dec),img=find(t,c.img);
 Object.assign(dec,{w:960,h:393,x:[1,0,0,1,960,207],fl:[{k:'B',f:'bk_hero_dec.png'}]});delete dec.r;
 Object.assign(img,{w:c.imgBox[2],h:c.imgBox[3],x:[1,0,0,1,c.imgBox[0],c.imgBox[1]],fl:[{k:'B',f:'bk_hero_img.png'}]});delete img.r;
 const be=find(t,c.be[0]);Object.assign(be,{w:c.be[2],h:224,op:0.05});delete be.bm;be.x=[1,0,0,1,-6,c.be[1]];
 be.fl=[{k:'S',c:'rgba(197,81,110,1)'}];const s=be.segs[0];s.fs=200;s.ls={e:c.be[3]};s.c='rgba(197,81,110,1)';
 const lb=find(t,c.label[0]);lb.segs[0].s=c.label[1];lb.w=c.label[2];
 find(t,c.cta).minH=69.2;find(t,c.nav).minH=52;
 if(c.title){const tt=find(t,c.title);tt.w=721;tt.h=140;tt.sh='FIXED';delete tt.la;tt.tar='HEIGHT';
  const base=tt.segs[0];tt.segs=[{...base,s:'머리를 묶는 날에도,\n자연스럽게 이어지는 ',ls:{e:-0.07}},{...tt.segs[tt.segs.length-1],s:'헤어라인.',ls:{e:-0.07}}]}
 fs.writeFileSync(p,JSON.stringify(t));console.log(f,'ok');
}
