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
function setH(box,open){box.classList.toggle('shut',!open);box.style.maxHeight=open?box.scrollHeight+'px':'0px';box.style.opacity=open?1:0}
function glyph(root,open){var t=root.querySelectorAll('.t,.t span');for(var i=0;i<t.length;i++){var s=t[i].textContent.trim();if(s==='+'||s==='−'){t[i].textContent=open?'−':'+'}}}
document.querySelectorAll('[data-faq]').forEach(function(item,i){
 var a=item.querySelector('[data-answer]');if(!a)return;var q=item.firstElementChild;
 var open=Array.prototype.indexOf.call(item.parentElement.children,item)===0;setH(a,open);glyph(q,open);
 q.setAttribute('role','button');q.setAttribute('tabindex','0');q.setAttribute('aria-expanded',open);
 function tog(){open=!open;setH(a,open);glyph(q,open);q.setAttribute('aria-expanded',open)}
 q.addEventListener('click',tog);q.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}});
});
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
 var away=m&&h?h.getBoundingClientRect().bottom>0:false;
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

// PC floating header CTA: hidden on entry and while the HERO / price sections are on screen, shown once the price
// section has scrolled past the header. Driven by real section positions (no fixed scroll values), works both directions.
(function(){
 var de=document.documentElement,cta=document.querySelector('.gnb-pc [data-role=cta]'),bar=document.querySelector('.gnb-pc');
 if(!cta||!bar)return;
 var raf=0,state=null;
 function sec(n){var l=document.querySelectorAll('.v-pc>.sec[data-sec="'+n+'"]');return l.length?l[0]:null}
 function compute(){
  raf=0;if(de.dataset.view!=='pc')return;
  var price=sec('Price'),hero=sec('Hero'),hb=bar.getBoundingClientRect().bottom,on;
  if(price){var r=price.getBoundingClientRect();on=r.bottom<=hb+1}            /* below the price section */
  else if(hero){on=hero.getBoundingClientRect().bottom<=hb}                 /* no price section: after hero */
  else on=true;
  if(on!==state){state=on;de.classList.toggle('cta-on',on);cta.setAttribute('aria-hidden',on?'false':'true');cta.tabIndex=on?0:-1}
 }
 function req(){if(!raf)raf=requestAnimationFrame(compute)}
 /* first evaluation without a transition so a reload mid-page doesn't animate/flash */
 de.classList.add('cta-init');compute();
 requestAnimationFrame(function(){requestAnimationFrame(function(){de.classList.remove('cta-init')})});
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
     ar.innerHTML=[0,4,8].map(function(x,i){return '<path class="cx cx'+i+'" d="M'+(x+1.5)+' 2L'+(x+5.5)+' 6.5L'+(x+1.5)+' 11" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'}).join('')
    }
   }else if(!c.querySelector('.cta-glyph')){
    var w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT,null),n,hit=null;
    while((n=w.nextNode())){if(/›\s*$/.test(n.nodeValue))hit=n}
    if(hit){
     hit.nodeValue=hit.nodeValue.replace(/›(\s*)$/,'$1');
     var g=document.createElement('span');g.className='cta-glyph';g.setAttribute('aria-hidden','true');g.innerHTML='<i>›</i><i>›</i><i>›</i>';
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
