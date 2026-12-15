"""Blender -b -Y --python studio/extract.py -- /path/to/polished.blend"""
import bpy as b,sys,os,json,hashlib
from pathlib import Path
base=Path(__file__).resolve().parent
# Regenerate object names in traversal order before opening either saved scene.
src=(base/'assemble.py').read_text().split('s.world=')[0]
exec(compile(src,'assemble.py','exec'))
names=[obj.name for obj in obs]
def snapshot(path):
 b.ops.wm.open_mainfile(filepath=str(path),use_scripts=False)
 scene=b.context.scene;scene.frame_set(1)
 graph=b.context.evaluated_depsgraph_get()
 meshes={};parts=[]
 for name in names:
  o=b.data.objects[name];rec=[list(o.location),list(o.scale)]
  if o.type=='MESH':
   ob=o.evaluated_get(graph);me=ob.data;me.calc_loop_triangles()
   verts=[round(x*100000) for v in me.vertices for x in v.co]
   tris=[x for t in me.loop_triangles for x in t.vertices]
   digest=hashlib.sha256(str([verts,tris]).encode()).hexdigest()[:16]
   meshes[digest]=[verts,tris]
   pin=o.active_material.node_tree.nodes['Principled BSDF'].inputs
   mat=[round(pin[k].default_value,4) for k in ['Metallic','Roughness','Coat Weight','Coat Roughness','Emission Strength']]
   mat.extend(round(x,5) for x in pin['Emission Color'].default_value[:3])
   rec.extend([digest,mat])
  parts.append(rec)
 return parts,meshes
old,_=snapshot(base/'MRX-009.blend')
new,meshes=snapshot(Path(sys.argv[-1]).resolve())
delta={};used={}
for i,(a,c) in enumerate(zip(old,new)):
 if a==c:continue
 diff={k:v for k,v in enumerate(c) if v!=a[k]}
 if 2 in diff:used[diff[2]]=meshes[diff[2]]
 delta[i]=diff
print('Differences',len(delta),len(used),[sum(k in r for r in delta.values()) for k in range(4)])
(base/'polish.json').write_text(json.dumps([delta,used],separators=(',',':')))
