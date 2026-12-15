const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./three.min.js'),html=fs.readFileSync('index.html','utf8')
const [vendor,app]=html.split('<script>').slice(1).map(s=>s.split('</script>')[0])
const nodes={},get=id=>nodes[id]??={closest:()=>get('head'),getBoundingClientRect:()=>({bottom:91,top:701}),setAttribute(){}}
let frames=0,callback
T.WebGLRenderer=class{domElement={};setPixelRatio(){}setSize(){}render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld();frames++}}
const doc={getElementById:get,body:{append(){}},documentElement:{},createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
const env={THREE:T,document:doc,navigator:{language:'en'},devicePixelRatio:1,innerWidth:1100,innerHeight:800,requestAnimationFrame:f=>callback=f,location:{hash:''}}
const {seq,draw,scene,camera}=new Function(...Object.keys(env),vendor.slice(vendor.indexOf('// Window Playing · Vol. II'))+'\n'+app+'\nreturn {seq,draw,scene,camera}')( ...Object.values(env))
function sample(t){
 seq.seek(t);draw()
 const result=[]
 scene.traverse(o=>{if(o.isMesh)result.push(...o.matrixWorld.elements)})
 assert.ok(result.length>300*16&&result.every(Number.isFinite))
 return result
}
test('all steps and intermediate transforms survive arbitrary scrubbing',()=>{
 const samples=seq.marks.flatMap((t,i)=>i?[t,(t+seq.marks[i-1])/2]:[0])
 const poses=samples.map(sample)
 assert.equal(new Set(poses.map(JSON.stringify)).size,samples.length)
 for(let i=samples.length-1;i>=0;i--)assert.deepEqual(sample(samples[i]),poses[i])
})
test('transport buttons, stage labels, speed, reset and locale',()=>{
 get('reset').onclick();callback(0);get('next').onclick()
 for(let i=1;i<60;i++)callback(i*80)
 assert.equal(seq.time,seq.marks[1]);assert.equal(get('number').textContent,'01 / 11')
 get('locale').onclick();get('speed').onclick();draw()
 assert.match(get('label').textContent,/盾/);assert.equal(seq.speed,.5)
 get('go').onclick();callback(5000);get('go').onclick();assert.equal(seq.direction,0)
 get('rev').onclick();assert.equal(seq.direction,-1)
 get('track').oninput({target:{value:seq.duration}});draw()
 assert.equal(get('label').textContent,'機動堡壘')
 get('reset').onclick();assert.equal(seq.time,0)
})
test('shield seam, fixed lengths, wrist closure and mount alignment',()=>{
 const part=n=>scene.getObjectByName(n)
 const pos=n=>part(n).getWorldPosition(new T.Vector3())
 sample(0)
 const a=pos('module.R'),b=pos('module.L')
 assert.ok(a.x>2.8 && Math.abs(a.x-b.x)<1e-6 && Math.abs(a.z-b.z)<1e-6)
 assert.ok(Math.abs(a.y-b.y-.438)<1e-6)
 for(let n=0;n<=80;n++){
  sample(n*seq.duration/80)
  for(const side of ['.L','.R']){
   assert.ok(Math.abs(pos('foot'+side).distanceTo(pos('rail'+side))-1.594)<1e-6)
   assert.ok(Math.abs(pos('knee'+side).distanceTo(pos('thigh'+side))-2.1)<1e-6)
  }
 }
 for(const side of ['.L','.R']){
  assert.ok(Math.abs(part('fist'+side).rotation.x-Math.PI)<1e-6)
  assert.ok(Math.abs(pos('module'+side).distanceTo(pos('mount'+side))-.259)<1e-6)
  assert.ok(Math.abs(pos('foot'+side).y-.85)<1e-6)
 }
})
test('blueprint landmarks and bilateral alignment at all manual stops',()=>{
 const pos=name=>scene.getObjectByName(name).getWorldPosition(new T.Vector3())
 sample(0)
 for(const [id,z] of [['thigh.L',2.02],['knee.R',1.18],['foot.L',.34],['arm.R',3.22],['Bezel 1.325',2.95],['Bezel 0.65',2.68],['Bezel 0.975',2.41]]){
  assert.ok(Math.abs(pos(id).y*.4-z)<.002,id)
 }
 for(const t of seq.marks){
  sample(t)
  for(const id of ['foot','knee','horn','fore','fist','collar','arm','shin']){
    const a=pos(id+'.L'),b=pos(id+'.R')
    b.x=-b.x
    assert.ok(a.distanceTo(b)<1e-6,id)
  }
  const tip=s=>scene.getObjectByName('collar.'+s).localToWorld(new T.Vector3(1.88,0,0))
  assert.ok(Math.abs(tip('L').y-tip('R').y)<1e-6)
 }
})
test('polish comparison preserves the timeline and reverses exactly',()=>{
 const arm=scene.getObjectByName('arm.L').children[0]
 const tip=scene.getObjectByName('horn.L')
 const height=()=>tip.getWorldPosition(new T.Vector3()).y
 for(const t of [0,...seq.marks,seq.duration*.54]){
  get('original').onclick()
  const base=sample(t),h=height(),mesh=arm.geometry
  get('polished').onclick()
  assert.equal(seq.time,t);draw()
  assert.ok(height()<h)
  assert.notEqual(arm.geometry,mesh)
  assert.ok(Math.abs(arm.scale.x-1.06)<1e-5)
  get('original').onclick()
  assert.equal(seq.time,t);assert.equal(arm.geometry,mesh)
  assert.deepEqual(sample(t),base)
 }
})
