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

function build(){
 /* PRICE — restrained: cards fade in one after another */
 S(/^Price$/).forEach(function(s){N('Price card 1',s).concat(N('Price card 2',s),N('Price card 3',s)).forEach(function(e,i){add(e,'fd',i*.12)});add(N('Product row',s)[0],'fd',0)});
 /* CUSTOMER CONCERNS — heading, then each card scales in with a staggered start */
 S(/^Reasons$/).forEach(function(s){heading(s);N('Reason card',s).forEach(function(e,i){add(e,'sc',i*.14)})});
 /* TREATMENT INTRO — photo rises through its arch mask, copy fades in slightly later */
 S(/band$|^Point /).forEach(function(s){
  var md=N('Option media',s);
  if(md.length)md.forEach(function(f){add(f,'wp',0)});
  else N('Arch image (block)',s).concat(N('Arch image',s)).slice(0,1).forEach(function(f){add(f,'wp',0)});
  N('Image row',s).forEach(function(e){add(e,'wp',0)});
  N('Option text',s).concat(N('Top',s)).forEach(function(e){add(e,'fd',.15)});N('Bottom',s).forEach(function(e){add(e,'fd',.3)});
 items.forEach(function(it){if(!it.band&&s.contains(it.el))it.band=s})
 });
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
  var a=N('Hero image (arch)',h).concat(N('Arch image',h)).filter(vis).slice(0,1);
  a.forEach(function(el){el.classList.add('ld','ld-img')});
  var tx=Q('.t',h).filter(function(t){return vis(t)&&!t.closest('[data-n="Header"],[data-n="Nav"],[data-role=cta]')});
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
   var it=items[i];it.tgt=target(it,sy);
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
 items.forEach(function(it){it.el.classList.remove('mo','mo-'+it.kind);it.el.style.removeProperty('--p')});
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
  items.forEach(function(it){var t=target(it,scrollY);it.cur=it.top-scrollY+it.h<0?t:0;it.tgt=t;paint(it,it.cur)});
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
