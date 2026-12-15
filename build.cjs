// Rebuild the standalone page with Node.js and the bundled Three.js r128.
const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const runtime=read('three.min.js')+'\n'+read('sequence.mjs').replace('export class Sequence','class Sequence')+'\n'+read('model.js')+'\n'+read('polish.js')+'\nconst polishData='+read('studio/polish.json')+';'
fs.writeFileSync('index.html',read('viewer.html').replace('<script src="runtime.js"></script>',()=>'<script>'+runtime+'</script>'))
