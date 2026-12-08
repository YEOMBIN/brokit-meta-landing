const fs=require('fs');let s=fs.readFileSync('assets/app.js','utf8');
const i0=s.indexOf("ar.innerHTML=[0,4.3,8.6]");const i1=s.indexOf("\n",i0);
if(i0<0)throw 'no';
s=s.slice(0,i0)+`ar.innerHTML=[0,4.6,9.2].map(function(x,i){return '<path class="cx cx'+i+'" d="M'+(x+1)+' 2.2L'+(x+4.6)+' 6.5L'+(x+1)+' 10.8Z" fill="'+col+'" stroke="'+col+'" stroke-width="1" stroke-linejoin="round"/>'}).join('')`+s.slice(i1);
s=s.replace("'<i>›</i><i>›</i><i>›</i>'","'<i>▶</i><i>▶</i><i>▶</i>'");
fs.writeFileSync('assets/app.js',s);
