const fs=require('fs'),path=require('path');
function read(f){const b=fs.readFileSync(f);let p=8;while(p<b.length){const len=b.readUInt32BE(p),type=b.toString('latin1',p+4,p+8);if(type==='tEXt'){const d=b.slice(p+8,p+8+len);const i=d.indexOf(0);return d.slice(i+1).toString('utf8')}p+=12+len}throw new Error('no tEXt '+f)}
fs.mkdirSync('trees',{recursive:true});fs.mkdirSync('bakes',{recursive:true});
for(const k of ['PCH','PCL','PCB','MH','ML','MB']){const tree=read(`raw/${k}_t.png`);fs.writeFileSync(`trees/${k}.json`,tree);
 const bk=JSON.parse(read(`raw/${k}_b.png`));for(const [n,b] of Object.entries(bk))fs.writeFileSync(`bakes/${k}_${n}`,Buffer.from(b,'base64'));
 console.log(k,'tree KB',(tree.length/1024)|0,'bakes',Object.keys(bk).join(','))}
