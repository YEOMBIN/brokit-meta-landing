(function(){
var URL_=window.BROKIT_LINE_URL;
function go(){window.open(URL_,'_blank','noopener')}
document.querySelectorAll('[data-role=cta]').forEach(function(el){
 el.setAttribute('role','link');el.setAttribute('tabindex','0');
 el.addEventListener('click',go);
 el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
});
// map buttons (Google / Naver), same links as the main BROKIT site
(function(){var M=window.BROKIT_MAP_URLS||{};
 document.querySelectorAll('[data-n^="Button / "]').forEach(function(el){
  var t=(el.textContent||'').trim().toUpperCase(),k=t.indexOf('GOOGLE')===0?'GOOGLE':t.indexOf('NAVER')===0?'NAVER':null;if(!k||!M[k])return;
  el.setAttribute('role','link');el.setAttribute('tabindex','0');el.setAttribute('aria-label',(k==='GOOGLE'?'Google 지도':'네이버 지도')+'에서 열기');el.style.cursor='pointer';
  function open(){window.open(M[k],'_blank','noopener')}
  el.addEventListener('click',open);el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 })})();
// QR hover (desktop pointers only)
var qr=document.querySelector('.qr');
if(qr&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.querySelectorAll('.v-pc [data-role=cta],.gnb-pc [data-role=cta]').forEach(function(el){
  el.addEventListener('mouseenter',function(){var r=el.getBoundingClientRect();var w=188,h=212;
   var x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8);var y=r.bottom+10;if(y+h>innerHeight)y=Math.max(8,r.top-h-10);
   qr.style.left=x+'px';qr.style.top=y+'px';qr.hidden=false});
  el.addEventListener('mouseleave',function(){qr.hidden=true});
 });
}
// accordions
function setH(box,open,instant){
 var tr=box.style.transition;
 if(open){
  /* measure the fully opened height with padding already restored (padding is transitioned, so it can't be read mid-way) */
  box.style.transition='none';box.classList.remove('shut');var h=box.scrollHeight;
  if(!instant){box.classList.add('shut');box.style.maxHeight='0px';box.style.opacity=0;void box.offsetHeight;box.style.transition=tr;box.classList.remove('shut')}
  box.style.maxHeight=h+'px';box.style.opacity=1;
  if(instant){void box.offsetHeight;box.style.transition=tr}
 }else{
  if(instant){box.style.transition='none'}
  box.classList.add('shut');box.style.maxHeight='0px';box.style.opacity=0;
  if(instant){void box.offsetHeight;box.style.transition=tr}
 }
}
function glyph(root,open){var t=root.querySelectorAll('.t,.t span');for(var i=0;i<t.length;i++){var s=t[i].textContent.trim();if(s==='+'||s==='−'){t[i].textContent=open?'−':'+'}}}
/* FAQ: single accordion (one answer open at a time) + auto-centre scroll, chevron rotation, fade/slide answer */
(function(){
 var de=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 var items=[].slice.call(document.querySelectorAll('[data-faq]')).filter(function(i){return i.querySelector('[data-answer]')});
 var groups=new Map(),timer=0,tw=null;
 items.forEach(function(it){var p=it.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(it)});
 function stopTween(){if(tw){cancelAnimationFrame(tw.id);tw=null}}
 ['wheel','touchstart','mousedown','keydown'].forEach(function(e){addEventListener(e,stopTween,{passive:true})});
 function setOpen(it,open,instant){var a=it.querySelector('[data-answer]'),q=it.firstElementChild;it._open=open;setH(a,open,instant);it.classList.toggle('faq-open',open);q.setAttribute('aria-expanded',open)}
 function phone(){return matchMedia('(max-width:767px)').matches}
 function topInset(){var b=0;[].forEach.call(document.querySelectorAll('.gnb'),function(h){var cs=getComputedStyle(h);if(cs.display==='none'||cs.visibility==='hidden')return;var r=h.getBoundingClientRect();if(r.height>0)b=Math.max(b,r.bottom)});return Math.max(0,b)}
 function botInset(){var s=document.querySelector('.sticky');if(!s||s.classList.contains('away'))return 0;var r=s.getBoundingClientRect(),cs=getComputedStyle(s);return(cs.display!=='none'&&r.height>0&&r.top<innerHeight)?Math.max(0,innerHeight-r.top):0}
 function tween(from,to){
  if(rm){scrollTo({top:to,behavior:'instant'});return}
  var d=Math.min(900,Math.max(420,Math.abs(to-from)*.8)),t0=performance.now();tw={id:0};
  (function step(n){if(!tw)return;var p=Math.min(1,(n-t0)/d),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
   scrollTo({top:from+(to-from)*e,behavior:'instant'});if(p<1)tw.id=requestAnimationFrame(step);else tw=null})(t0)
 }
 function center(it){
  var r=it.getBoundingClientRect(),t=topInset(),b=innerHeight-botInset(),avail=b-t,h=r.height,y0=scrollY,delta;
  if(h>avail-32)delta=r.top-(t+16);            /* taller than the screen: question sits at the top */
  else delta=r.top-(t+(avail-h)/2);            /* otherwise question + answer centred between header and bottom */
  if(Math.abs(delta)<40)return;                /* already well placed */
  var dest=Math.max(0,Math.min(de.scrollHeight-innerHeight,y0+delta));
  if(Math.abs(dest-y0)<2)return;tween(y0,dest)
 }
 function tog(it){
  var was=it._open;stopTween();clearTimeout(timer);
  (groups.get(it.parentElement)||[]).forEach(function(o){if(o!==it&&o._open)setOpen(o,false)});
  setOpen(it,!was);
  if(!was&&phone())timer=setTimeout(function(){if(phone())center(it)},rm?30:420)   /* mobile only: PC/tablet keep the scroll position */   /* after both height transitions settled */
 }
 items.forEach(function(it){
  var q=it.firstElementChild,g=q.lastElementChild;
  if(g&&/^[+−-]$/.test(g.textContent.trim())){g.innerHTML='<svg class="faq-chev" viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true"><path d="M2.5 5 7 9.5 11.5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
  var first=groups.get(it.parentElement)[0]===it;setOpen(it,first,true);
  q.setAttribute('role','button');q.setAttribute('tabindex','0');
  q.addEventListener('click',function(){tog(it)});
  q.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(it)}})
 })
 var rt=0;function refit(){items.forEach(function(it){var x=it.querySelector('[data-answer]');if(it._open&&x.offsetParent!==null){x.style.maxHeight=x.scrollHeight+'px'}})}
 addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(refit,120)});
 if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(rt);rt=setTimeout(refit,120)}).observe(document.body)
})();
document.querySelectorAll('[data-acc]').forEach(function(t){
 var l=t.parentElement.querySelector('[data-acclist]');if(!l)return;var open=false;setH(l,open);glyph(t,open);
 t.setAttribute('role','button');t.setAttribute('tabindex','0');t.setAttribute('aria-expanded',open);
 function tog(){open=!open;setH(l,open);glyph(t,open);t.setAttribute('aria-expanded',open)}
 t.addEventListener('click',tog);t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}});
});
window.addEventListener('resize',function(){document.querySelectorAll('[data-answer],[data-acclist]').forEach(function(b){if(b.style.maxHeight!=='0px')b.style.maxHeight=b.scrollHeight+'px'})});
// mobile: show sticky CTA only after hero CTA leaves the screen
var stk=document.querySelector('.sticky');
function heroCta(){var l=document.querySelectorAll('.v-m [data-role=cta]');for(var i=0;i<l.length;i++){if(!l[i].closest('.sticky'))return l[i]}return null}
function stickyState(){
 if(!stk)return;var m=document.documentElement.dataset.view==='m';var h=heroCta();
 var away=false;if(m&&h){var hs=h.closest('.sec'),nx=hs&&hs.nextElementSibling;/* hero is pinned (sticky) and the next section slides over it: the hero CTA is gone once that section reaches the CTA's bottom edge, not when the CTA scrolls off */ away=nx?nx.getBoundingClientRect().top>h.getBoundingClientRect().bottom:h.getBoundingClientRect().bottom>0}
 if(stk.classList.contains('away')!==away){stk.classList.toggle('away',away);if(window.__tt)window.__tt()}
}
addEventListener('scroll',stickyState,{passive:true});addEventListener('resize',stickyState);stickyState();
// hero sticky offset: if hero is taller than the viewport, stick its bottom edge
function heroTop(){document.querySelectorAll('.view>.sec[data-sec=Hero]').forEach(function(h){if(!h.offsetHeight)return;h.style.setProperty('--hero-top',Math.min(0,innerHeight-h.offsetHeight)+'px')})}
heroTop();addEventListener('resize',heroTop);
// single header: transparent over hero, solid after a little scroll
var gnbs=Q2('.gnb');
function Q2(s){return Array.prototype.slice.call(document.querySelectorAll(s))}
if(gnbs.length){
 gnbs.forEach(function(h){var lg=h.querySelector('[data-n="Logo / BROKIT"]');if(lg){lg.setAttribute('role','link');lg.setAttribute('aria-label','BROKIT 맨 위로');lg.addEventListener('click',function(){var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;scrollTo({top:0,behavior:rm?'auto':'smooth'})})}});
 function gs(){var on=scrollY>40;gnbs.forEach(function(h){h.classList.toggle('scrolled',on)})}addEventListener('scroll',gs,{passive:true});gs()}
// TOP button
var tt=document.querySelector('.totop');
if(tt){
 var st=document.querySelector('.sticky');
 function place(){var h=0;if(st&&document.documentElement.dataset.view==='m'&&!st.classList.contains('away')){h=st.offsetHeight*(parseFloat(getComputedStyle(st).zoom)||1)||st.getBoundingClientRect().height}tt.style.bottom=(h+16)+'px'}
 function vis(){tt.classList.toggle('on',window.scrollY>innerHeight*0.8)}
 tt.addEventListener('click',function(){var rm=window.matchMedia('(prefers-reduced-motion:reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'})});
 window.__tt=place;window.addEventListener('scroll',vis,{passive:true});window.addEventListener('resize',function(){place();vis()});place();vis();
}
})();

// CTA shadows must not be clipped: release overflow on the ancestors of in-page CTAs (up to their section)
document.querySelectorAll('.view [data-role=cta]').forEach(function(c){for(var p=c.parentElement;p&&!p.classList.contains('sec');p=p.parentElement)p.style.overflow='visible'});

(function(){
 /* PC header: hidden from the first entry through Hero and Price; slides in once the section after Price reaches the top of the viewport.
    Driven by that section's real position (no fixed scroll values), so it reverses on the way back up. */
 var de=document.documentElement,bar=document.querySelector('.gnb-pc');
 if(!bar)return;
 var raf=0,state=null;
 function after(){var s=document.querySelector('.v-pc>.sec[data-sec="Price"]');var n=s&&s.nextElementSibling;while(n&&!(n.classList&&n.classList.contains('sec')))n=n.nextElementSibling;return n}
 function compute(){raf=0;if(de.dataset.view!=='pc')return;
  var n=after(),on=n?n.getBoundingClientRect().top<=1:scrollY>600;
  if(on!==state){state=on;de.classList.toggle('hdr-on',on);bar.setAttribute('aria-hidden',on?'false':'true');
   [].forEach.call(bar.querySelectorAll('a,button,[data-role=cta]'),function(e){e.tabIndex=on?0:-1})}}
 function req(){if(!raf)raf=requestAnimationFrame(compute)}
 de.classList.add('hdr-init');compute();
 requestAnimationFrame(function(){requestAnimationFrame(function(){de.classList.remove('hdr-init')})});
 addEventListener('scroll',req,{passive:true});addEventListener('resize',function(){state=null;req()});addEventListener('load',req);
 addEventListener('pageshow',function(){state=null;req()});
 if(window.ResizeObserver)new ResizeObserver(req).observe(document.body);
})();
/* CTA emphasis (shared component): light sweep + 3-chevron arrow flow on every in-content LINE CTA (not the header). Runs only while the button is on screen. */
(function(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 var list=[].slice.call(document.querySelectorAll('[data-role=cta]')).filter(function(c){return !c.closest('.gnb')&&!/\(nav\)/.test(c.dataset.n||'')&&!c.closest('[data-n="Header / Nav"]')});
 if(!list.length)return;
 list.forEach(function(c){
  try{
   if(!c.querySelector('.cta-sweep')){var sw=document.createElement('span');sw.className='cta-sweep';sw.setAttribute('aria-hidden','true');c.appendChild(sw)}
   var ar=c.querySelector('[data-n="icon / arrow"] svg');
   if(ar){
    if(!ar.classList.contains('cta-arrows')){
     var p0=ar.querySelector('path'),col=(p0&&p0.getAttribute('stroke'))||'#FFFAF7';
     ar.setAttribute('class','cta-arrows');ar.setAttribute('viewBox','0 0 15 13');
     ar.innerHTML=[0,4.6,9.2].map(function(x,i){return '<path class="cx cx'+i+'" d="M'+(x+1)+' 2.2L'+(x+4.6)+' 6.5L'+(x+1)+' 10.8Z" fill="'+col+'" stroke="'+col+'" stroke-width="1" stroke-linejoin="round"/>'}).join('')
    }
   }else if(!c.querySelector('.cta-glyph')){
    var w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT,null),n,hit=null;
    while((n=w.nextNode())){if(/›\s*$/.test(n.nodeValue))hit=n}
    if(hit){
     hit.nodeValue=hit.nodeValue.replace(/›(\s*)$/,'$1');
     var g=document.createElement('span');g.className='cta-glyph';g.setAttribute('aria-hidden','true');g.innerHTML='<i>▶</i><i>▶</i><i>▶</i>';
     hit.parentNode.insertBefore(g,hit.nextSibling)
    }
   }
  }catch(e){}
 });
 if(!('IntersectionObserver' in window))return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('fx-on',e.isIntersecting&&e.intersectionRatio>=.6)})},{threshold:[0,.6,1]});
 list.forEach(function(c){io.observe(c)});
 document.addEventListener('visibilitychange',function(){if(document.hidden)list.forEach(function(c){c.classList.remove('fx-on')})});
})();
