/* BROKIT motion — scroll-linked and bidirectional.
   Every effect is a pure function of scroll position: progress p (0..1) is computed from where the element sits in the
   viewport and written to the CSS variable --p. Scrolling down plays it forward, up plays it backward, stopping holds it.
   No per-direction animations, nothing is queued, nothing replays twice.
   Safety: content is fully visible by default. Motion classes (.mo) are only added after init succeeds;
   any error removes them again so the page falls back to a plain static page. */
(function(){
'use strict';
var de=document.documentElement;
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('requestAnimationFrame' in window))return;
var items=[],used=new Set(),raf=0,last=0,vh=innerHeight,maxScroll=0,view=null,dead=false,heroDone=false;
function A(l){return Array.prototype.slice.call(l)}
function Q(s,c){return A((c||document).querySelectorAll(s))}
function N(n,c){return Q('[data-n="'+n+'"]',c)}
function vis(el){return el&&el.getClientRects().length>0}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function amp(){return de.dataset.view==='m'?.6:1}

/* kind: fd fade-up · wp mask rise · wl mask wipe (left→right) · sc scale-in (extra = fade distance multiplier; the artist copy travels twice as far as its photo for a parallax feel)
   d = start delay as a fraction of the reveal range (staggers neighbours without timers) */
function add(el,kind,d,extra){
 if(!vis(el)||used.has(el))return;used.add(el);
 var it={el:el,kind:kind,d:d||0,cur:0,tgt:0,top:0,h:0,x:extra||1,e:0};el.style.setProperty('--dy',(24*(extra||1))+'px');
 el.classList.add('mo','mo-'+kind);el.style.setProperty('--p',0);items.push(it)
}
function S(re){return Q(':scope>.sec',view).filter(function(s){return re.test(s.dataset.sec||'')&&vis(s)})}
function heading(s,d){var h=N('Section heading',s)[0]||N('FAQ heading',s)[0];add(h,'fd',d||0)}


/* Treatment band. Wrapper separation: the animation wrapper (Option media / Image row) only moves + fades, never masks; the arch
   mask lives on the photo element itself (border-radius), so card and back layer are never clipped while moving.
   One timeline u (0..1, 1.3s) per band; every part starts at its own offset d and runs for 70% of it (~0.9s), so card → back layer →
   number → title → copy are staggered ~0.1s apart. u runs forward/backward in real time from the band's position (hysteresis). */
function bez(x1,y1,x2,y2){return function(x){if(x<=0)return 0;if(x>=1)return 1;var t=x,i,cx,d;for(i=0;i<6;i++){cx=3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t-x;d=3*(1-t)*(1-t)*x1+6*(1-t)*t*(x2-x1)+3*t*t*(1-x2);if(Math.abs(d)<1e-5)break;t-=cx/d}t=clamp(t,0,1);return 3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t}}
var soft=bez(.22,.61,.36,1);
function bgOf(root){var c=[root].concat(Q('*',root));for(var i=0;i<c.length;i++){var cs=getComputedStyle(c[i]);if(cs.backgroundImage.indexOf("url(")>=0&&cs.backgroundImage.indexOf(',')<0){var sz=cs.backgroundSize.split(' '),ps=cs.backgroundPosition.split(' ');if(sz.length===2&&/px$/.test(sz[0])&&/px$/.test(sz[1])&&/px$/.test(ps[0])&&/px$/.test(ps[1]))return{el:c[i],w:parseFloat(sz[0]),h:parseFloat(sz[1]),x:parseFloat(ps[0]),y:parseFloat(ps[1])}}}return null}
function part(it,el,d,dy){if(!el||!vis(el))return;el.style.setProperty('--dy',(dy)+'px');el.classList.add('mo','mo-fd');el.style.setProperty('--p',0);it.parts.push({el:el,d:d})}
function band(s){
 var it={kind:'pt',el:s,band:s,parts:[],u:0,on:false,cur:0,tgt:0,top:0,h:0,x:1,e:0,bg:null};
 var md=N('Option media',s)[0]||N('Image row',s)[0];
 if(md){
  part(it,md,0,34);
  var bk=N('Arch image (block)',md)[0];if(bk)part(it,bk,.1,52);
  var ph=N('Arch image',md)[0];if(ph)it.bg=bgOf(ph)
 }
 var ot=N('Option text',s)[0];
 if(ot){
  var hd=N('Head',ot)[0],n=0,ds=[.16,.24,.32,.38,.42];
  if(hd){var kids=A(hd.children);kids.forEach(function(k,i){part(it,k,i?.2:.14,26)});n=0}
  A(ot.children).forEach(function(c){if(c===hd)return;part(it,c,ds[Math.min(n+1,ds.length-1)]-.0+ (n>2?.0:0),28);n++})
 }else{N('Top',s).forEach(function(e){part(it,e,.14,26)});N('Bottom',s).forEach(function(e){part(it,e,.26,26)})}
 if(it.parts.length||it.bg){it.el.style.setProperty('--band','1');items.push(it)}
}
function stepPt(it,sy,dt){
 var bt=it.band.getBoundingClientRect().top;
 if(it.on){if(bt>vh*.88)it.on=false}else if(bt<vh*.74)it.on=true;
 if(maxScroll-sy<6&&bt<vh)it.on=true;
 it.tgt=it.on?1:0;var m=amp();
 if(bt+it.h<0)it.u=it.tgt;else if(it.u!==it.tgt){var k=dt/1300;it.u=it.tgt>it.u?Math.min(it.tgt,it.u+k):Math.max(it.tgt,it.u-k)}
 it.parts.forEach(function(p){var e=soft(clamp((it.u-p.d)/.7,0,1));p.el.style.setProperty('--p',e.toFixed(4))});
 if(it.bg){ /* inner photo: 8% oversize, drifts with scroll position and settles as the card lands */
  var b=it.bg,e0=soft(clamp(it.u/.7,0,1)),par=clamp((bt+it.h/2-vh/2)/vh,-1,1),H=b.h,W=b.w;
  b.el.style.backgroundSize=(W*1.08)+'px '+(H*1.08)+'px';
  b.el.style.backgroundPosition=(b.x-W*.04)+'px '+(b.y-H*.04+(par*.03+(1-e0)*.025)*H*m)+'px'}
 return it.u!==it.tgt
}

function build(){
 /* PRICE — intentionally NO entrance motion: it sits in the first screen right under the hero and must be fully opaque/sharp
    from the very first paint (no fade, no stagger, nothing scroll-linked). Hero + price are excluded from every reveal. */
 /* CUSTOMER CONCERNS — heading, then each card scales in with a staggered start */
 S(/^Reasons$/).forEach(function(s){heading(s);N('Reason card',s).forEach(function(e,i){add(e,'sc',i*.14)})});
 /* TREATMENT INTRO — time-based, bidirectional: image card + back layer + inner photo + number → title → copy (see band()) */
 S(/band$|^Point /).forEach(function(s){band(s);items.forEach(function(it){if(!it.band&&it.kind!=='pt'&&s.contains(it.el))it.band=s})});
 /* POINT SUMMARY */
 S(/Summary$/).forEach(function(s){N('Keywords',s).concat(N('Who',s).filter(function(w){return w.parentElement&&w.parentElement.dataset.n!=='Who cards'})).forEach(function(e,i){add(e,'fd',i*.15)})});
 /* BEFORE & AFTER — heading fades; each before/after card (photos + caption) rises in as one unit; photos are never scaled or masked */
 S(/After$/).forEach(function(s){
  heading(s);
  var cs=N('Case',s);if(!cs.length)cs=Q('[data-n^="CASE "]',s);
  cs.forEach(function(c,i){add(c,'fd',(i%2)*.12)})
 });
 /* JOURNEY — steps appear in sequence */
 S(/^Journey/).forEach(function(s){heading(s);Q('[data-n^="Step "]',s).filter(function(e){return /^Step \d\d$/.test(e.dataset.n)}).forEach(function(e,i){add(e,'fd',i*.1)})});
 /* ARTIST — portrait masks in and drifts against the text (parallax), text fades */
 S(/^Artist$/).forEach(function(s){
  var f=N('Artist photo (arch)',s)[0]||N('Arch image',s)[0];add(f,'wp',0);
  var t=N('Artist text',s)[0]||N('Head',s)[0];add(t,'fd',.2,2)
 });
 /* INTERIOR — gallery photos scale in, carts reveal with a mask */
 S(/^Interior$/).forEach(function(s){
  heading(s);Q('[data-n^="Photo "]',s).filter(function(e){return /^Photo \d\d$/.test(e.dataset.n)}).forEach(function(e,i){add(e,'sc',(i%2)*.12)});
  N('Cart main',s).concat(N('Cart sub 1',s),N('Cart sub 2',s)).forEach(function(e,i){add(e,'wp',i*.1)})
 });
 /* FINAL CTA — headline fades in; the button carries a soft glow (CSS), ancestors un-clipped */
 S(/^Final CTA$/).forEach(function(s){
  add(N('Section heading',s)[0]||N('Final content',s)[0],'fd',0);
  Q('[data-role=cta]',s).forEach(function(c){for(var p=c.parentElement;p&&p!==s;p=p.parentElement)p.style.overflow='visible'})
 })
}

/* HERO — plays once on load (not scroll-linked: the hero is pinned and later covered by the price section) */
function hero(){
 if(heroDone)return;heroDone=true;
 S(/^Hero$/).forEach(function(h){
  var a=[]; /* no entrance motion on the shape/portrait behind the hero text */
  var tx=Q('.t',h).filter(function(t){return vis(t)&&!t.closest('[data-n="Header"],[data-n="Nav"],[data-role=cta],.ovl,[data-n="Brand EN"]')});
  tx.forEach(function(t,i){t.classList.add('ld','ld-tx');t.style.setProperty('--ld',(300+Math.min(i*110,550))+'ms')});
  var all=a.concat(tx);
  requestAnimationFrame(function(){requestAnimationFrame(function(){all.forEach(function(e){e.classList.add('in')})})});
  setTimeout(function(){all.forEach(function(e){e.classList.remove('ld','ld-img','ld-tx','in');e.style.removeProperty('--ld')})},2600)
 })
}

/* sticky stacking: each treatment band sticks (bottom edge, if taller than the screen) and the next one slides over it */
function stack(){
 var bands=S(/band$|^Point /);
 bands.forEach(function(b,i){
  if(i===bands.length-1){b.classList.remove('stk');return}
  b.classList.add('stk');b.style.setProperty('--stk-top',Math.min(0,innerHeight-b.offsetHeight)+'px')
 })
}

/* geometry is cached; recomputed only when layout can have changed */
function measure(){
 vh=innerHeight;var sy=scrollY;maxScroll=Math.max(0,de.scrollHeight-vh);
 items.forEach(function(it){
  var r=it.el.getBoundingClientRect();
  it.h=r.height;it.top=r.top+sy-it.ty0(it);
 })
}
function ty0(it){return it.kind==='fd'?(1-(it.e||0))*24*it.x*amp():0}
function prep(){items.forEach(function(it){it.ty0=ty0})}

function ease(p){return p*p*(3-2*p)}
function target(it,sy){
 if(it.band){var bt=it.band.getBoundingClientRect().top,t2=(vh*.98-bt)/(vh*.3)-it.d*.4;
  if(maxScroll-sy<6&&bt<vh)t2=1;return clamp(t2,0,1)}
 var R=clamp(vh*.3,150,280),top=it.top-sy,t=(vh*.94-top)/R-it.d;
 if(maxScroll-sy<6&&top<vh)t=1;           /* page bottom reached: never leave anything hidden */
 return clamp(t,0,1)
}
function paint(it,p){
 var e=ease(p);it.e=e;it.el.style.setProperty('--p',e.toFixed(4));
}
function frame(now){
 raf=0;if(dead)return;
 try{
  var sy=scrollY,dt=Math.min(64,last?now-last:16);last=now;
  var k=1-Math.exp(-dt/85),moving=false;
  for(var i=0;i<items.length;i++){
   var it=items[i];if(it.kind==='pt'){if(stepPt(it,sy,dt))moving=true;continue}it.tgt=target(it,sy);
   if(it.top-sy+it.h<0)it.cur=it.tgt;      /* fully above the screen: snap */
   else{var d=it.tgt-it.cur;if(Math.abs(d)<.004)it.cur=it.tgt;else{it.cur+=d*k;moving=true}}
   paint(it,it.cur)
  }
  if(moving)raf=requestAnimationFrame(frame);else last=0
 }catch(err){fail(err)}
}
function req(){if(!raf&&!dead)raf=requestAnimationFrame(frame)}
function fail(err){
 dead=true;try{console.warn('[motion] disabled:',err)}catch(e){}
 items.forEach(function(it){if(it.kind==='pt'){it.parts.forEach(function(p){p.el.classList.remove('mo','mo-fd');p.el.style.removeProperty('--p')});if(it.bg){it.bg.el.style.backgroundSize='';it.bg.el.style.backgroundPosition=''}return}it.el.classList.remove('mo','mo-'+it.kind);it.el.style.removeProperty('--p')});
 Q('.stk').forEach(function(b){b.classList.remove('stk')});
 Q('.ld').forEach(function(b){b.classList.remove('ld','ld-img','ld-tx','in')})
}
function relayout(){if(dead)return;try{stack();measure();req()}catch(err){fail(err)}}

function init(){
 if(view)return;
 var v=de.dataset.view;if(!v)return;
 try{
  view=document.querySelector('.view.v-'+(v==='m'?'m':'pc'));
  prep();build();prep();hero();stack();measure();
  items.forEach(function(it){if(it.kind==='pt'){stepPt(it,scrollY,0);return}var t=target(it,scrollY);it.cur=it.top-scrollY+it.h<0?t:0;it.tgt=t;paint(it,it.cur)});
  de.classList.add('motion-on');req()
 }catch(err){fail(err)}
}
var rt=0;function later(){clearTimeout(rt);rt=setTimeout(relayout,120)}
init();
addEventListener('scroll',req,{passive:true});
addEventListener('resize',function(){if(!view)init();later()});
addEventListener('orientationchange',later);
addEventListener('load',relayout);
addEventListener('pageshow',function(e){if(e.persisted)relayout()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
if(window.ResizeObserver){new ResizeObserver(later).observe(document.body)}
Q('img').forEach(function(im){if(!im.complete)im.addEventListener('load',later,{once:true})});
document.addEventListener('visibilitychange',function(){if(!document.hidden)relayout()});
})();
