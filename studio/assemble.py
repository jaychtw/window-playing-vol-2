"""Run in Blender after node studio/sample.cjs. Builds an editable rigid hierarchy."""
import bpy as b,json,os,math
from mathutils import Vector
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('rig.json'))
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.fps=d['fps'];s.frame_end=d['marks'][-1]
for i,(t,label) in enumerate(zip(d['marks'],d['labels'])):
 s.timeline_markers.new('%02d  %s'%(i,label),frame=t)
rig=b.data.collections.new('MRX-009 | Transformation')
s.collection.children.link(rig)
def empty(name,parent=None):
 o=b.data.objects.new(name,None);rig.objects.link(o);o.parent=parent;o.empty_display_size=.09;return o
axis=empty('Y up to Z up');axis.rotation_euler.x=math.pi/2;axis.scale=(.4,)*3;s.unit_settings.system="METRIC"
obs=[];meshes={};mats={}
for part in d['parts']:
 parent=obs[part['parent']] if part['parent']>=0 else axis
 if 'geo' in part:
  col=tuple(part['color']);key=(part['geo'],col)
  if col not in mats:
   m=b.data.materials.new('Enamel %02d'%len(mats));m.diffuse_color=(*col,1);m.use_nodes=True
   a=m.node_tree.nodes.get('Principled BSDF').inputs;a['Base Color'].default_value=(*col,1);metal,rough,glow=part['pbr']
   a['Metallic'].default_value=metal;a['Roughness'].default_value=rough
   if glow:
    a['Emission Color'].default_value=(*col,1);a['Emission Strength'].default_value=glow
   mats[col]=m
  if key not in meshes:
   g=d['geos'][part['geo']];p=g['v'];idx=g['f'] or range(len(p)//3)
   lookup={};vs=[];faces=[]
   for n in range(0,len(idx),3):
    face=[]
    for j in idx[n:n+3]:
     pt=tuple(round(x,6) for x in p[j*3:j*3+3])
     if pt not in lookup:lookup[pt]=len(vs);vs.append(pt)
     face.append(lookup[pt])
    if len(set(face))==3:faces.append(face)
   me=b.data.meshes.new('Panel');me.from_pydata(vs,[],faces);me.update();me.materials.append(mats[col]);meshes[key]=me
  o=b.data.objects.new(parent.name+' • shell',meshes[key]);rig.objects.link(o);o.parent=parent
 else:o=empty(part['name'] or 'Detail',parent)
 obs.append(o);o.rotation_mode='ZYX'
 for prop,start in [('location',1),('rotation_euler',4),('scale',7)]:
  track=[(k[0],k[start:start+3]) for k in part['keys']]
  setattr(o,prop,track[0][1])
  if any(v!=track[0][1] for _,v in track):
   for t,val in track:
    setattr(o,prop,val);o.keyframe_insert(data_path=prop,frame=t)
s.world=b.data.worlds.new('Softbox');s.world.color=(.47,.52,.61)
s.render.engine='CYCLES';s.cycles.samples=8;s.cycles.use_denoising=True
s.render.resolution_x=1250;s.render.resolution_y=1080;s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
def aim(o,pos):
 o.location=Vector(pos)*.4;o.rotation_euler=(Vector((0,0,2.06))-o.location).to_track_quat('-Z','Y').to_euler()
for pos,power,size,color in [((-6,-8,13),1550,6,(1,.95,.86)),((5,-5,7),630,5,(.8,.88,1)),((1,4,10),1900,4,(.76,.85,1))]:
 l=b.data.lights.new('Studio','AREA');l.energy=power*.16;l.shape='DISK';l.size=size*.4;l.color=color
 o=b.data.objects.new('Softbox',l);s.collection.objects.link(o);aim(o,pos)
cam=b.data.cameras.new('Inspection');cam.type='ORTHO';cam.ortho_scale=6.78
s.camera=b.data.objects.new('Inspection',cam);s.collection.objects.link(s.camera);aim(s.camera,(9,-20,9))
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.overlay.show_overlays=False;v.shading.color_type='MATERIAL';v.region_3d.view_perspective='CAMERA'
s.frame_set(1)
hero=s.camera;s.render.filepath="//MRX-009-"
for name,loc in [('Front',(0,-22,5.15)),('Rear',(0,22,5.15)),('Profile',(-22,0,5.15))]:
 c=b.data.cameras.new(name);c.type='ORTHO';c.ortho_scale=5.55
 v=b.data.objects.new(name,c);s.collection.objects.link(v);aim(v,loc)
 s.camera=v;s.render.filepath=os.path.abspath(name+'.jpg');b.ops.render.render(write_still=True)
s.camera=hero;s.render.filepath="//MRX-009-"
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('MRX-009.blend'),compress=True)
for n in (0,11,7):
 s.frame_set(d['marks'][n])
 cam.ortho_scale=6.78 if n==7 else 5.736
 s.render.filepath=os.path.abspath('pose-%02d.jpg'%n);b.ops.render.render(write_still=True)
