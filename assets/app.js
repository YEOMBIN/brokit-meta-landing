(function(){
var URL_=window.BROKIT_LINE_URL;
function go(){window.open(URL_,'_blank','noopener')}
document.querySelectorAll('[data-role=cta]').forEach(function(el){
 el.setAttribute('role','link');el.setAttribute('tabindex','0');
 el.addEventListener('click',go);
 el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
});
// QR hover (desktop pointers only)
var qr=document.querySelector('.qr');
if(qr&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.querySelectorAll('.v-pc [data-role=cta]').forEach(function(el){
  el.addEventListener('mouseenter',function(){var r=el.getBoundingClientRect();var w=188,h=212;
   var x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8);var y=r.bottom+10;if(y+h>innerHeight)y=Math.max(8,r.top-h-10);
   qr.style.left=x+'px';qr.style.top=y+'px';qr.hidden=false});
  el.addEventListener('mouseleave',function(){qr.hidden=true});
 });
}
// accordions
function setH(box,open){box.classList.toggle('shut',!open);box.style.maxHeight=open?box.scrollHeight+'px':'0px';box.style.opacity=open?1:0}
function glyph(root,open){var t=root.querySelectorAll('.t');for(var i=0;i<t.length;i++){var s=t[i].textContent.trim();if(s==='+'||s==='−'){t[i].textContent=open?'−':'+'}}}
document.querySelectorAll('[data-faq]').forEach(function(item,i){
 var a=item.querySelector('[data-answer]');if(!a)return;var q=item.firstElementChild;
 var open=i%5===0;setH(a,open);glyph(q,open);
 q.setAttribute('role','button');q.setAttribute('tabindex','0');q.setAttribute('aria-expanded',open);
 function tog(){open=!open;setH(a,open);glyph(q,open);q.setAttribute('aria-expanded',open)}
 q.addEventListener('click',tog);q.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}});
});
document.querySelectorAll('[data-acc]').forEach(function(t){
 var l=t.parentElement.querySelector('[data-acclist]');if(!l)return;var open=true;setH(l,true);glyph(t,true);
 t.setAttribute('role','button');t.setAttribute('tabindex','0');t.setAttribute('aria-expanded','true');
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
// TOP button
var tt=document.querySelector('.totop');
if(tt){
 var st=document.querySelector('.sticky');
 function place(){var h=0;if(st&&document.documentElement.dataset.view==='m'&&!st.classList.contains('away')){h=st.offsetHeight*(parseFloat(getComputedStyle(st).zoom)||1)||st.getBoundingClientRect().height}tt.style.bottom=(h+16)+'px'}
 function vis(){tt.classList.toggle('on',window.scrollY>innerHeight*0.8)}
 tt.addEventListener('click',function(){var rm=window.matchMedia('(prefers-reduced-motion:reduce)').matches;window.scrollTo({top:0,behavior:rm?'auto':'smooth'})});
 window.__tt=place;window.addEventListener('scroll',vis,{passive:true});window.addEventListener('resize',function(){place();vis()});place();vis();
}
// scroll reveal (text + images)
(function(){
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 var done={};
 function init(){
  var v=document.documentElement.dataset.view;if(!v||done[v])return;done[v]=1;
  var root=document.querySelector('.view.v-'+(v==='m'?'m':'pc'));if(!root)return;
  var vw=root.getBoundingClientRect().width;var list=[];
  root.querySelectorAll('.t,*').forEach(function(el){
   if(el.closest('.ovl,[data-answer],[data-acclist]'))return;
   var isT=el.classList.contains('t'),img=false;
   if(!isT){
    if(el.tagName==='IMG')img=true;
    else{var bg=getComputedStyle(el).backgroundImage;if(bg&&bg.indexOf('url(')>-1&&!el.querySelector('.t'))img=true}
    if(!img)return;
    var r=el.getBoundingClientRect();if(r.width>vw*.8&&r.height>400)return;
   }
   if(list.indexOf(el)>-1)return;
   el.classList.add('rv');if(img)el.classList.add('rv-img');list.push(el);
  });
  var map=new Map();
  function proxy(el){var p=el.parentElement,k=0;while(p&&p!==root&&k<4){var o=getComputedStyle(p).overflowY;if(o!=='visible'&&p.getBoundingClientRect().height<160)return p;p=p.parentElement;k++}return el}
  var io=new IntersectionObserver(function(es){
   var n=0;es.forEach(function(e){
    if(!e.isIntersecting)return;io.unobserve(e.target);
    (map.get(e.target)||[]).forEach(function(el){
     el.style.transitionDelay=Math.min(n++,6)*90+'ms';
     requestAnimationFrame(function(){el.classList.add('rv-in')});
     setTimeout(function(){el.classList.remove('rv','rv-img','rv-in');el.style.transitionDelay='';el.style.willChange=''},1700+n*90);
    });
   });
  },{threshold:.05,rootMargin:'0px'});
  var pend=list.slice(),tk=0;
  function sweep(){tk=0;pend=pend.filter(function(el){if(!el.classList.contains('rv')||el.classList.contains('rv-in'))return false;var r=el.getBoundingClientRect();if(r.width&&(r.bottom<=0||r.top<innerHeight*.97)){var q=proxy(el);var pr=q.getBoundingClientRect();if(pr.top<innerHeight*.97||pr.bottom<=0){el.style.transitionDelay='0ms';el.classList.add('rv-in');setTimeout(function(){el.classList.remove('rv','rv-img','rv-in');el.style.transitionDelay=''},1500);return false}}return true})}
  addEventListener('scroll',function(){if(!tk)tk=setTimeout(sweep,350)},{passive:true});
  list.forEach(function(el){var p=proxy(el);if(!map.has(p)){map.set(p,[]);io.observe(p)}map.get(p).push(el)});
 }
 init();window.addEventListener('resize',init);
})();
})();