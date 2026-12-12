// Bundle a self-contained HTML file. Requires only Node.js built-ins.
const fs = require('node:fs'), path = require('node:path');
const read = f=>fs.readFileSync(path.join(__dirname,f), 'utf8');
const url = (f,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,f)).toString('base64');
const target=path.join(__dirname,'dist','chengyu-energy-dashboard.html');
fs.mkdirSync(path.dirname(target),{recursive:true});
const css=read('style.css').replace('vendor/Inter.woff2',url('vendor/Inter.woff2','font/woff2'));
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
  let code=read(name).replace(/<\/script/gi,'<\\/script');
  if(name==='view.js')code=code.replace('vendor/overview.webp',url('vendor/overview.webp','image/webp'));
  return '<script>'+code+'</script>';
 }).replace('</body>',()=>'<template id="third-party-notices"><pre>'+['THREE','Inter'].map(k=>read('vendor/'+k+'-LICENSE.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')).join('\n')+'</pre></template></body>');
fs.writeFileSync(target,html);
console.log(target,fs.statSync(target).size);
