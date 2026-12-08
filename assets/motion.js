/* BROKIT section-specific motion: mask reveals, scroll-linked parallax, staggers. No libraries. */
(function(){
'use strict';
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var de=document.documentElement,done={},P=[],L=[],used=new Set(),raf=0;
function A(l){return Array.prototype.slice.call(l)}
function Q(s,c){return A((c||document).querySelectorAll(s))}
function N(n,c){return Q('[data-n="'+n+'"]',c)}
function clamp(v){return v<0?0:v>1?1:v}
function T(c){return Q('.t',c).filter(function(t){return !t.closest('[data-role=cta],[data-answer],[data-acclist],.sticky')})}
function vis(el){return el.getClientRects().length>0}
function rv(el,cls,d,cb){
 if(!el||used.has(el)||!vis(el))return;used.add(el);
 if(cls){el.classList.add('mo',cls);el.style.setProperty('--d',(d||0)+'ms');el._mc=cls}
 el._cb=cb;P.push(el)
}
function lines(c,start,step,cap){T(c).forEach(function(t,i){rv(t,'mk-up',start+Math.min(i*step,cap))})}
function link(el,kind,o){if(!el||!vis(el))return;o=o||{};o.el=el;o.kind=kind;o.ty=0;el.classList.add('lk-'+kind);L.push(o)}
function hasBg(el){var b=getComputedStyle(el).backgroundImage;return b&&b.indexOf('url(')>-1}
function imgIn(f){return Q('*',f).filter(hasBg)[0]||(f.tagName==='IMG'?f:null)}
function fire(el){
 if(el._mc)requestAnimationFrame(function(){el.classList.add('in')});
 if(el._cb)el._cb(el);
 if(el._mc){var d=parseFloat(el.style.getPropertyValue('--d'))||0;
  setTimeout(function(){el.classList.remove('mo','in',el._mc);el.style.removeProperty('--d')},1700+d)}
}
function countUp(t){
 var w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode())){var m=n.nodeValue.match(/\d{1,3}(,\d{3})+/);if(!m)continue;
  var to=parseInt(m[0].replace(/,/g,''),10),src=n.nodeValue,t0=performance.now();
  (function f(now){var q=clamp((now-t0)/1200),e=1-Math.pow(1-q,3),v=Math.round((to*.55+to*.45*e)/1000)*1000;
   if(q>=1)v=to;n.nodeValue=src.replace(m[0],v.toLocaleString('en-US'));if(q<1)requestAnimationFrame(f)})(t0);
  break}
}
function S(view,re){return Q(':scope>.sec',view).filter(function(s){return re.test(s.dataset.sec||'')&&vis(s)})}

function build(view){
 var m=view.classList.contains('v-m');
 /* HERO — arch mask rises, copy wipes in line by line, content eases away as the price section covers it */
 S(view,/^Hero$/).forEach(function(h){
  var x=0;
  N('Hero image (arch)',h).concat(N('Arch image',h)).forEach(function(el,i){rv(el,'wp-b',60+i*160)});
  T(h).filter(function(t){return !t.closest('[data-n="Header"],[data-n="Nav"]')}).forEach(function(t,i){rv(t,'mk-up',280+Math.min(i*100,600))});
  link(h.querySelector('.zoom'),'hero',{h:h})
 });
 /* PRICE — cards pop in sequence, key figure counts up */
 S(view,/^Price$/).forEach(function(s){
  N('Price card 1',s).concat(N('Price card 2',s),N('Price card 3',s)).forEach(function(el,i){rv(el,'pop',i*140)});
  N('Product row',s).forEach(function(el,i){rv(el,'wp-l',i*170)});
  T(s).forEach(function(t){var fs=parseFloat(getComputedStyle(t).fontSize);if(fs>=26&&/\d{1,3}(,\d{3})+/.test(t.textContent))rv(t,null,0,countUp)})
 });
 /* REASONS — heading brightens with scroll; cards climb at different speeds */
 S(view,/^Reasons$/).forEach(function(s){
  T(N('Section heading',s)[0]||s).slice(0,3).forEach(function(t){link(t,'hl')});
  N('Reason card',s).forEach(function(el,j){link(el,'y',{off:m?46:[50,100,150][j%3]})})
 });
 /* OPTION / POINT BANDS — arch mask expands, photo drifts inside, deco block slides, copy enters from alternating sides */
 S(view,/band$/).forEach(function(s,i){
  N('Option text',s).forEach(function(el){rv(el,i%2?'sl-r':'sl-l',0)});
  N('Arch image',s).forEach(function(f){link(f,'mask');var im=imgIn(f);if(im&&im!==f)link(im,'img',{a:f})});
  N('Arch image (block)',s).forEach(function(b){link(b,'x',{off:i%2?-140:140})})
 });
 /* POINT SUMMARY — chips light up in sequence, who-cards slide in */
 S(view,/Summary$/).forEach(function(s){
  N('Chip',s).forEach(function(el,i){rv(el,'pop',i*90)});
  N('Who',s).filter(function(w){return w.parentElement&&w.parentElement.dataset.n==='Who cards'}).forEach(function(el,i){rv(el,'sl-l',i*130)});
  lines(N('Section heading',s)[0],0,100,300)
 });
 /* BEFORE & AFTER — before wipes in from the left, after from the right (no scaling of the photos) */
 S(view,/After$/).forEach(function(s){
  lines(N('Section heading',s)[0],0,110,330);
  var cases=N('Case',s);
  if(cases.length){cases.forEach(function(c,i){rv(c,i%2?'wp-r':'wp-l',i*120)})}
  else Q('[data-n^="CASE"]',s).forEach(function(c){N('Before',c).forEach(function(b){rv(b,'wp-l',0)});N('After',c).forEach(function(b){rv(b,'wp-r',160)});N('Caption',c).forEach(function(b){lines(b,380,0,0)})})
 });
 /* JOURNEY — steps unveil one after another */
 S(view,/^Journey/).forEach(function(s){
  lines(N('Section heading',s)[0],0,110,330);
  Q('[data-n^="Step "]',s).filter(function(e){return /^Step \d\d$/.test(e.dataset.n)}).forEach(function(e,i){rv(e,'wp-l',i*240)})
 });
 /* ARTIST — portrait rises through its arch, credentials write on */
 S(view,/^Artist$/).forEach(function(s){
  var f=N('Artist photo (arch)',s)[0]||N('Arch image',s)[0];
  if(f){rv(f,'wp-b',0);var im=imgIn(f);if(im&&im!==f)link(im,'img',{a:f})}
  lines(s,120,70,760)
 });
 /* FAQ — items slide in with a light stagger */
 S(view,/^FAQ$/).forEach(function(s){
  lines(N('Section heading',s)[0]||N('FAQ heading',s)[0],0,110,330);
  N('FAQ item',s).forEach(function(el,i){rv(el,'sl-l',100+i*90)})
 });
 /* INTERIOR — photos drift at alternating rates, carts unveil */
 S(view,/^Interior$/).forEach(function(s){
  lines(N('Section heading',s)[0],0,110,330);
  Q('[data-n^="Photo "]',s).filter(function(e){return /^Photo \d\d$/.test(e.dataset.n)}).forEach(function(e,i){rv(e,'wp-b',i*90);link(e,'par',{off:i%2?-44:44})});
  N('Cart main',s).forEach(function(e){rv(e,'wp-b',0)});
  N('Cart sub 1',s).concat(N('Cart sub 2',s)).forEach(function(e,i){rv(e,'wp-l',180+i*160)});
  lines(N('Hygiene text',s)[0],200,110,330)
 });
 /* LOCATION — map wipes in, details write on */
 S(view,/^Location$/).forEach(function(s){
  N('Map',s).forEach(function(e){rv(e,m?'wp-b':'wp-r',0)});
  lines(N('Location info',s)[0]||N('Panel',s)[0],120,80,640)
 });
 /* FINAL CTA — headline wipes in; button glows and glints (CSS) */
 S(view,/^Final CTA$/).forEach(function(s){lines(s,0,130,520)});
}

function frame(){
 raf=0;var vh=innerHeight,sy=scrollY;
 P=P.filter(function(el){
  var r=el.getBoundingClientRect();if(!r.width&&!r.height)return true;
  if(r.top<vh*.9||r.bottom<0){fire(el);return false}return true});
 for(var i=0;i<L.length;i++){var o=L[i],el=o.el,r=(o.a||el).getBoundingClientRect();
  if(r.bottom<-400||r.top>vh+400)continue;
  var top=r.top-(o.kind==='y'||o.kind==='par'?o.ty:0),amp=de.dataset.view==='m'?.55:1;
  if(o.kind==='hero'){var hh=o.h.offsetHeight||vh;el.style.setProperty('--hp',clamp(sy/hh).toFixed(3));continue}
  var p=clamp((vh-top)/(vh+r.height)),k=clamp((vh*.92-top)/(vh*.55));
  if(o.kind==='y')o.ty=(1-k)*o.off*amp;else if(o.kind==='par')o.ty=(p-.5)*o.off*amp;
  el.style.setProperty('--p',p.toFixed(3));el.style.setProperty('--k',k.toFixed(3));
  if(o.off!=null)el.style.setProperty('--off',o.off+'px')}
}
function req(){if(!raf)raf=requestAnimationFrame(frame)}
function init(){
 var v=de.dataset.view;if(!v||done[v])return;done[v]=1;
 build(document.querySelector('.view.v-'+(v==='m'?'m':'pc')));req()
}
init();addEventListener('scroll',req,{passive:true});addEventListener('resize',function(){init();req()});
addEventListener('load',req);
})();
