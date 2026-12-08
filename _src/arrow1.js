const fs=require('fs');let s=fs.readFileSync('assets/app.js','utf8');
s=s.replace("'<i>▶</i><i>▶</i><i>▶</i>'","'<i>▶</i>'");
s=s.replace(/ar\.innerHTML=\[0,4\.6,9\.2\]\.map\([^\n]*\n/,"ar.innerHTML='<path class=\"cx cx0\" d=\"M3.5 2.2L11.5 6.5L3.5 10.8Z\" fill=\"'+col+'\" stroke=\"'+col+'\" stroke-width=\"1\" stroke-linejoin=\"round\"/>'\n");
fs.writeFileSync('assets/app.js',s);
