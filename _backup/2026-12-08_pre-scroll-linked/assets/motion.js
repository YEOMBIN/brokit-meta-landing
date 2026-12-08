/* BROKIT motion — restrained and uniform.
   One easing, one duration family, one-shot reveals triggered when content enters the viewport.
   Only two effects: fade-up (text/cards) and mask-rise (key photos). Scroll-linked effects: none. */
(function(){
'use strict';
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var de=document.documentElement,done={},P=[],used=new Set(),raf=0;
function A(l){return Array.prototype.slice.call(l)}
function Q(s,c){return A((c||document).querySelectorAll(s))}
function N(n,c){return Q('[data-n="'+n+'"]',c)}
function vis(el){return el&&el.getClientRects().length>0}
function add(el,cls,d){
 if(!vis(el)||used.has(el))return;used.add(el);
 el.classList.add('mo',cls);el.style.setProperty('--d',(d||0)+'ms');el._mc=cls;P.push(el)
}
function fire(el){
 requestAnimationFrame(function(){el.classList.add('in')});
 var d=parseFloat(el.style.getPropertyValue('--d'))||0;
 setTimeout(function(){el.classList.remove('mo','in',el._mc);el.style.removeProperty('--d')},1900+d)
}
function S(view,re){return Q(':scope>.sec',view).filter(function(s){return re.test(s.dataset.sec||'')&&vis(s)})}
function heading(s,d){var h=N('Section heading',s)[0]||N('FAQ heading',s)[0];add(h,'fd',d||0)}

function build(view){
 /* HERO — arch photo rises through its mask, copy settles in one after another */
 S(view,/^Hero$/).forEach(function(h){
  N('Hero image (arch)',h).concat(N('Arch image',h)).forEach(function(el,i){add(el,'wp',60+i*160)});
  Q('.t',h).filter(function(t){return !t.closest('[data-n="Header"],[data-n="Nav"],[data-role=cta]')}).forEach(function(t,i){add(t,'fd',300+Math.min(i*110,550))})
 });
 /* PRICE — no inner motion; the section simply covers the hero (CSS sticky) */
 /* REASONS — heading and cards fade in softly */
 S(view,/^Reasons$/).forEach(function(s){
  heading(s);N('Reason card',s).forEach(function(el,i){add(el,'fd',120+i*110)})
 });
 /* OPTION / POINT — photo reveals through its mask, copy fades in */
 S(view,/band$/).forEach(function(s){
  var md=N('Option media',s);
  if(md.length)md.forEach(function(f){add(f,'wp',0)});
  else N('Arch image',s).concat(N('Arch image (block)',s)).forEach(function(f){add(f,'wp',0)});
  N('Option text',s).forEach(function(el){add(el,'fd',160)})
 });
 /* MOBILE POINT — photo and its block reveal together, copy fades in */
 S(view,/^Point dd/).forEach(function(s){
  N('Image row',s).forEach(function(e){add(e,'wp',0)});
  N('Top',s).forEach(function(e){add(e,'fd',0)});N('Bottom',s).forEach(function(e){add(e,'fd',160)})
 });
 /* POINT SUMMARY — keyword and audience blocks fade in once (no per-chip motion) */
 S(view,/Summary$/).forEach(function(s){N('Keywords',s).concat(N('Who',s).filter(function(w){return w.parentElement&&w.parentElement.dataset.n!=='Who cards'})).forEach(function(el,i){add(el,'fd',i*140)})});
 /* BEFORE & AFTER — plain fade, photos untouched */
 S(view,/After$/).forEach(function(s){
  heading(s);var c=N('Case',s);
  if(c.length)c.forEach(function(e,i){add(e,'fd',120+i*120)});
  else Q('[data-n^="CASE"]',s).forEach(function(e,i){add(e,'fd',80)})
 });
 /* JOURNEY — minimal sequence */
 S(view,/^Journey/).forEach(function(s){
  heading(s);Q('[data-n^="Step "]',s).filter(function(e){return /^Step \d\d$/.test(e.dataset.n)}).forEach(function(e,i){add(e,'fd',120+i*120)})
 });
 /* ARTIST — portrait masks in, text block fades */
 S(view,/^Artist$/).forEach(function(s){
  var f=N('Artist photo (arch)',s)[0]||N('Arch image',s)[0];add(f,'wp',0);
  add(N('Artist text',s)[0]||N('Head',s)[0],'fd',180)
 });
 /* FAQ — none (accordion only) · LOCATION — none */
 /* INTERIOR — gallery and carts reveal through a soft mask, in order */
 S(view,/^Interior$/).forEach(function(s){
  heading(s);
  Q('[data-n^="Photo "]',s).filter(function(e){return /^Photo \d\d$/.test(e.dataset.n)}).forEach(function(e,i){add(e,'fd',i*90)});
  N('Cart main',s).concat(N('Cart sub 1',s),N('Cart sub 2',s)).forEach(function(e,i){add(e,'wp',i*120)})
 });
 /* FINAL CTA — headline fades in; the button gets one soft glow (CSS) */
 S(view,/^Final CTA$/).forEach(function(s){
  var h=N('Section heading',s)[0]||N('Final content',s)[0];add(h,'fd',0);
  /* let the glow breathe outside any clipping ancestors */
  Q('[data-role=cta]',s).forEach(function(c){for(var p=c.parentElement;p&&p!==s;p=p.parentElement)p.style.overflow='visible'})
 })
}

function frame(){
 raf=0;var vh=innerHeight;
 P=P.filter(function(el){var r=el.getBoundingClientRect();if(!r.width&&!r.height)return true;
  if(r.top<vh*.88||r.bottom<0){fire(el);return false}return true})
}
function req(){if(!raf)raf=requestAnimationFrame(frame)}
function init(){var v=de.dataset.view;if(!v||done[v])return;done[v]=1;build(document.querySelector('.view.v-'+(v==='m'?'m':'pc')));req()}
init();addEventListener('scroll',req,{passive:true});addEventListener('resize',function(){init();req()});addEventListener('load',req);
})();
