// builds assets/tw-hero.css and _src/tw_hero_defs.html
// zh-TW HERO title = same 3D glass recipe as the HERO ad creatives (Figma 423:1544 "HERO / accent hook"):
// wine gradient fill + champagne gloss gradient + 4 inner shadows + outer shadows + light outside edge.
const fs=require('fs'),path=require('path');
const grad=(a,ang)=>'linear-gradient('+(ang||'180deg')+','+a.map(([p,c])=>'rgb('+c+') '+(p*100).toFixed(1)+'%').join(',')+')';
const wine=[[0,'160,99,109'],[.045,'204,150,153'],[.09,'124,62,79'],[.18,'87,36,51'],[.31,'101,43,60'],[.415,'152,85,97'],[.455,'186,124,131'],[.49,'98,38,56'],[.5,'104,47,63'],[.545,'194,139,145'],[.59,'130,66,81'],[.68,'87,36,51'],[.81,'102,42,58'],[.915,'149,80,92'],[.955,'182,123,131'],[1,'100,40,58']];
const gloss='linear-gradient(110deg,rgba(255,242,230,0) 0%,rgba(255,242,230,0) 15%,rgba(255,232,217,.18) 25%,rgba(255,244,229,.39) 30.5%,rgba(255,230,213,.1) 35%,rgba(255,230,213,0) 48%,rgba(255,230,213,0) 70%,rgba(255,243,227,.26) 79%,rgba(255,242,230,0) 85%,rgba(255,242,230,0) 100%)';
function filt(id,k){const f=n=>+(n*k).toFixed(2);
 const is=(i,sd,dx,dy,col,a)=>'<feComponentTransfer in="SourceAlpha" result="v'+i+'"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer><feOffset in="v'+i+'" dx="'+f(dx)+'" dy="'+f(dy)+'" result="o'+i+'"/><feGaussianBlur in="o'+i+'" stdDeviation="'+f(sd/2)+'" result="b'+i+'"/><feFlood flood-color="rgb('+col+')" flood-opacity="'+a+'"/><feComposite in2="b'+i+'" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="s'+i+'"/>';
 return '<filter id="'+id+'" x="-4%" y="-8%" width="108%" height="124%" color-interpolation-filters="sRGB">'
 +'<feMorphology in="SourceAlpha" operator="dilate" radius="'+f(.9)+'" result="dil"/><feComposite in="dil" in2="SourceAlpha" operator="out" result="ringA"/><feFlood flood-color="rgb(222,170,166)" flood-opacity=".95"/><feComposite in2="ringA" operator="in" result="ring"/>'
 +'<feGaussianBlur in="dil" stdDeviation="'+f(2.5)+'" result="d0"/><feOffset in="d0" dx="'+f(1)+'" dy="'+f(3)+'" result="d1"/><feFlood flood-color="rgb(90,35,49)" flood-opacity=".27"/><feComposite in2="d1" operator="in" result="dsh"/>'
 +'<feGaussianBlur in="dil" stdDeviation="'+f(1.5)+'" result="e0"/><feOffset in="e0" dx="0" dy="'+f(2)+'" result="e1"/><feFlood flood-color="rgb(75,25,40)" flood-opacity=".14"/><feComposite in2="e1" operator="in" result="dsh2"/>'
 +is(1,1.15,1.25,1.25,'255,244,230',.85)+is(2,4.4,2.2,2.7,'237,184,173',.5)+is(3,4.8,-2.2,-2.8,'47,16,29',.75)+is(4,1.7,-.8,-1.4,'255,217,203',.61)
 +'<feMerge><feMergeNode in="dsh"/><feMergeNode in="dsh2"/><feMergeNode in="ring"/><feMergeNode in="SourceGraphic"/><feMergeNode in="s1"/><feMergeNode in="s2"/><feMergeNode in="s3"/><feMergeNode in="s4"/></feMerge></filter>';}
const T='.sec[data-sec="Hero"] .t:has(>span)';
const css='/* zh-TW HERO title: unified size + 3D glass text, same recipe as the HERO ad creatives (gradient is painted on the whole 2-line block like the ad) */\n:root{--bk-gl:'+gloss+';--bk-wine:'+grad(wine)+'}\n'
+T+'{color:transparent;-webkit-text-fill-color:transparent;background-image:var(--bk-gl),var(--bk-wine);background-size:min(560px,100%) 100%,100% 100%;background-repeat:no-repeat;-webkit-background-clip:text;background-clip:text;filter:url(#bk-glass)}\n'
+T+'>span{font-family:\'Noto Serif TC\',\'Noto Serif KR\',serif;font-weight:900;letter-spacing:-.03em;color:transparent;-webkit-text-fill-color:transparent}\n'
+'html[data-view="pc"] '+T+'>span{font-size:68px}\n'
+'html[data-view="m"] '+T+'{filter:url(#bk-glass-m)}\n';
const root=path.join(__dirname,'..');
fs.writeFileSync(path.join(root,'assets','tw-hero.css'),css);
fs.writeFileSync(path.join(__dirname,'tw_hero_defs.html'),'<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+filt('bk-glass',68/112)+filt('bk-glass-m',32/112)+'</defs></svg>\n');
