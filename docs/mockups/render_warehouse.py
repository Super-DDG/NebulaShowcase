import bpy, math
from mathutils import Vector
# clear
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
# materials
def mat(name,color,metal=0.0,rough=.45,emit=None):
 m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1); bs.inputs['Metallic'].default_value=metal; bs.inputs['Roughness'].default_value=rough
 if emit: bs.inputs['Emission Color'].default_value=(*emit,1); bs.inputs['Emission Strength'].default_value=3
 return m
floor=mat('polished concrete',(0.08,.11,.14),.15,.28); steel=mat('rack steel',(.12,.16,.2),.65,.28); orange=mat('safety orange',(.85,.22,.035),.25,.3); blue=mat('robot blue',(.02,.25,.62),.6,.2); cyan=mat('led cyan',(0,.65,1),.1,.2,(0,.65,1)); green=mat('status green',(0.02,.7,.25),.1,.25,(0.02,.7,.25)); yellow=mat('warning',(1,.55,.03),.1,.3,(1,.35,.01)); white=mat('wall',(.35,.42,.48),.1,.55); box=mat('packages',(.5,.25,.08),.0,.7); glass=mat('glass',(.08,.35,.5),.2,.15)
def cube(n,loc,scale,ma,bev=0.0):
 bpy.ops.mesh.primitive_cube_add(location=loc); o=bpy.context.object; o.name=n; o.scale=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if ma:o.data.materials.append(ma)
 if bev:
  mod=o.modifiers.new('soft edges','BEVEL'); mod.width=bev; mod.segments=3
 return o
def cyl(n,loc,r,depth,ma,verts=32):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=n;o.data.materials.append(ma);return o
# floor and walls
cube('floor',(0,0,0),(15,10,.15),floor,.1)
cube('back wall',(0,10,5),(15,.15,5),white,.05); cube('left wall',(-15,0,5),(.15,10,5),white,.05)
# ceiling beams
for x in range(-14,15,4): cube('ceiling beam',(x,0,9.8),(.12,10,.15),steel,.03)
for y in range(-9,10,4): cube('ceiling beam',(0,y,9.8),(15,.12,.15),steel,.03)
# rack function
def rack(x,y,z=4.3):
 for px in (-1.9,1.9):
  for pz in (1.1,3.1,5.1,7.1): cube('rack upright',(x+px,y,pz),(.11,.16,1.0),steel,.03)
 for pz in (1.1,3.1,5.1,7.1): cube('rack beam',(x,y,pz),(2.1,.2,.1),orange,.03)
 for pz in (1.8,3.8,5.8,7.8): cube('rack deck',(x,y,pz),(2.05,1.2,.08),steel,.02)
 for pz in (2.0,4.0,6.0,8.0):
  for yy in (-.7,.0,.7): cube('package',(x-.7,y+yy,pz+.18),(.42,.28,.23),box,.06)
for x in (-10,-5,0,5,10):
 for y in (2,7): rack(x,y)
# aisle markings
for x in (-7.5,-2.5,2.5,7.5):
 for y in range(-8,9,2): cube('floor mark',(x,y,.17),(1.0,.035,.01),yellow,.01)
# loading dock and conveyor
cube('loading dock',(11,-6,1.0),(3,1.5,1),steel,.12); cube('conveyor',(8,-6,1.2),(2.2,.65,.12),steel,.06)
for x in (6.5,7.5,8.5,9.5): cyl('roller',(x,-6,1.4),.18,1.2,steel); bpy.context.object.rotation_euler[0]=math.pi/2
# robot detailed
def robot(x,y,rot,tag,status):
 o=cube(tag,(x,y,.58),(.62,.48,.28),blue,.14); o.rotation_euler[2]=rot
 cube(tag+' top',(x,y,.98),(.45,.35,.12),steel,.12).rotation_euler[2]=rot
 # wheels
 for dx in (-.4,.4):
  for dy in (-.45,.45):
   w=cyl(tag+' wheel',(x+dx*math.cos(rot)-dy*math.sin(rot),y+dx*math.sin(rot)+dy*math.cos(rot),.32),.16,.12,steel);w.rotation_euler[1]=math.pi/2
 cyl(tag+' lidar',(x,y,1.22),.17,.08,cyan)
 # status lamp
 cyl(tag+' status',(x,y,1.42),.08,.04,status,verts=24)
 # path
 curve=bpy.data.curves.new(tag+' path','CURVE');curve.dimensions='3D';curve.bevel_depth=.025;curve.materials.append(status)
 spl=curve.splines.new('POLY');spl.points.add(2)
 for p,co in zip(spl.points,[(x,y,.2,1),(x+2,y+1,.2,1),(x+3,y+3,.2,1)]):p.co=co
 obj=bpy.data.objects.new(tag+' route',curve);bpy.context.collection.objects.link(obj)
robot(-7,-3,.2,'R-03',cyan); robot(2,-4,-.4,'R-01',green); robot(8,3,1.0,'R-07',yellow)
# charging station
cube('charging station',(-11,-5,1.3),(1.3,1.0,1.3),steel,.18); cube('charging panel',(-11,-3.97,1.8),(.7,.03,.5),cyan,.03)
# elevator platform
cube('elevator platform',(12,5,.45),(1.8,1.8,.18),steel,.08);cube('elevator frame',(12,5,4),(2,.15,3.5),orange,.05);cube('elevator frame',(12,6.85,4),(2,.15,3.5),orange,.05)
# lights
for x in (-10,-5,0,5,10):
 for y in (-6,0,6):
  bpy.ops.object.light_add(type='AREA',location=(x,y,9.2));l=bpy.context.object;l.data.energy=700;l.data.shape='RECTANGLE';l.data.size=4
# led strips
for x in (-10,-5,0,5,10): cube('ceiling light',(x,0,9.4),(.08,8,.04),cyan,.02)
# camera
bpy.ops.object.camera_add(location=(23,-25,17));cam=bpy.context.object; bpy.context.scene.camera=cam
def track(obj,pt): obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()
track(cam,(0,2,2.5)); cam.data.lens= thirty=32
# world
world=bpy.context.scene.world;world.color=(.015,.025,.045); world.use_nodes=True; world.node_tree.nodes['Background'].inputs['Color'].default_value=(.008,.015,.03,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.25
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE_NEXT';scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath='docs/mockups/warehouse-3d-render.png'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.wm.save_as_mainfile(filepath='docs/mockups/warehouse-3d-scene.blend');bpy.ops.render.render(write_still=True)
