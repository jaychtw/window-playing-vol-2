// Bake the same independent rigid parts as the offline viewer. No network dependencies.
const fs=require('node:fs'),T=require('../three.min.js')
process.chdir(__dirname+'/..')
const read=p=>fs.readFileSync(p,'utf8')
const app=read('viewer.html').split('<script>')[1]
const {build,seq,steps}=new Function(read('model.js')+'\n'+read('sequence.mjs').replace('export ','')+'\n'+app.slice(0,app.indexOf('const $'))+';return {build,seq,steps}')()
const scene=new T.Scene(),pose=build(T,scene),parts=[],geos=[],ids=new Map(),objects=[]
pose(seq.seek(0).channels)
scene.traverse(o=>{
 if(o===scene)return
 const d={name:o.name,parent:objects.indexOf(o.parent),keys:[]}
 if(o.geometry){
 const g=o.geometry
 if(!ids.has(g)){
 ids.set(g,geos.length)
 geos.push({v:Array.from(g.attributes.position.array),f:g.index?Array.from(g.index.array):null})
 }
 d.geo=ids.get(g);d.color=o.material.color.toArray();d.pbr=[o.material.metalness,o.material.roughness,o.material.emissiveIntensity]
 }
 parts.push(d);objects.push(o)
})
const fps=24,marks=seq.marks.map(t=>Math.round(t*fps)+1)
for(let frame=1;frame<=marks.at(-1);frame++){
 const i=marks.findIndex(m=>m>=frame),a=seq.marks
 pose(seq.seek(i===0?0:a[i-1]+(a[i]-a[i-1])*(frame-marks[i-1])/(marks[i]-marks[i-1])).channels)
 objects.forEach((o,k)=>{
 const keys=parts[k].keys,values=[...o.position.toArray(),...o.rotation.toArray().slice(0,3),...o.scale.toArray()].map(x=>+x.toFixed(6))
 if(!keys.length||values.some((v,j)=>v!==keys.at(-1)[j+1])){
 if(keys.length&&keys.at(-1)[0]<frame-1)keys.push([frame-1,...keys.at(-1).slice(1)])
 keys.push([frame,...values])
 }
 })
}
fs.writeFileSync('studio/rig.json',JSON.stringify({parts,geos,fps,marks,labels:['Mobile Suit',...steps.map(s=>s[2])]}))
console.log(parts.length,marks)
