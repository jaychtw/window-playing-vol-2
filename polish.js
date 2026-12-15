// Apply evaluated Blender mesh changes to the existing rigid hierarchy.
// Keep the live camera and timeline, and share identical replacement meshes.
function preparePolish(T,root,[changes,shapes]){
 const nodes=[],meshes=new Map(),finishes=new Map(),states=[]
 root.traverse(o=>nodes.push(o))
 if(nodes.length!==881)throw Error('Polish data requires the Revision 3 rig')
 for(const [id,d] of Object.entries(changes)){
  const o=nodes[id],before=[o.position.clone(),o.scale.clone(),o.geometry,o.material],after=before.slice()
  for(const i of [0,1])if(d[i])after[i]=new T.Vector3().fromArray(d[i])
  if(d[2]){
   if(!meshes.has(d[2])){
    const [v,f]=shapes[d[2]],geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(v.map(n=>n/100000),3))
    geom.setIndex(f)
    const flat=geom.toNonIndexed()
    flat.computeVertexNormals()
    meshes.set(d[2],flat)
   }
   after[2]=meshes.get(d[2])
  }
  if(d[3]){
   const [metalness,roughness,clearcoat,clearcoatRoughness,emissiveIntensity,r,g,b]=d[3]
   const key=o.material.uuid+'|'+d[3].join(',')
   if(!finishes.has(key)){
    const M=clearcoat?T.MeshPhysicalMaterial:T.MeshStandardMaterial
    finishes.set(key,new M({color:o.material.color,metalness,roughness,
     ...(clearcoat?{clearcoat,clearcoatRoughness}:{}),
     emissive:new T.Color(r,g,b),emissiveIntensity}))
   }
   after[3]=finishes.get(key)
  }
  states.push([o,before,after])
 }
 return enabled=>{
  for(const [o,base,modified] of states){
   const [position,scale,geometry,material]=enabled?modified:base
   o.position.copy(position);o.scale.copy(scale)
   if(o.isMesh){o.geometry=geometry;o.material=material}
  }
 }
}
