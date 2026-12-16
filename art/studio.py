from pathlib import Path
p=Path(__file__).with_name('cast.py')
exec(p.read_text().split('for name in sys.argv')[0])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
root=None
scene.render.resolution_x=1456;scene.render.resolution_y=604
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.23
scene.cycles.samples=56
scene.cycles.adaptive_threshold=.05
random.seed(185)
ink='18141f';cab='251d29';edge='403840';slate='28232b'
def glow(col,gain):
 m=mat(col);s=m.node_tree.nodes['Principled BSDF']
 s.inputs['Emission Color'].default_value=linear(col);s.inputs['Emission Strength'].default_value=gain
 return col
amber=glow('ff6527',3.2);violet=glow('7844ff',2);ice=glow('ffcca5',3)
cube((0,4,3),(12,.15,5),ink)
for k in range(40):
 cube(((k-19.5)*.5,3.8,3),(.218,.094,4.3),random.choice([ink,cab]),.032)
for k in range(36):
 cube(((k-17.5)*.59,0,-.107),(.293,8,.1),random.choice(['6d4032','593937','6e4536','6a4030','533331']),.014)
cube((0,3.36,.225),(10,.4,.225),ink,.055)
cube((0,2.946,.34),(10,.024,.025),amber,.02)
# Tracks of light curve around the acoustic panelling.
for d in [-1,1]:
 for j in range(2):
  x=5.72-j*.26
  cord([(d*x,3.11,.1),(d*x,3.11,4.58),(d*x,3.11,5.58),(d*(x-.28),3.11,6.02),(d*(x-.72),3.11,6.13+j*-.22),(0,3.11,6.13+j*-.22)],.035,amber if not j else violet)
 for j in range(8):
  x=d*(6.2+j*.43)
  cube((x,3.09,3.15),(.045,.04,1.95 if j%2==0 else 1.31),violet,.034)
 # studio monitors
 def driver(x,z,r,c,y=1.10):
  bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=.055,location=(x,y,z),rotation=(pi/2,0,0))
  o=bpy.context.object
  m=o.modifiers.new('Round','BEVEL');m.width=.024;m.segments=4
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
  finish(o,c)
 for k in range(2):
  x=d*(5.98+k*2.04);h=3.4-.85*k
  cube((x,1.75,h/2),(1,.6,h/2),cab,.118)
  cube((x,1.16,h/2),(.925,.065,h/2-.087),slate,.064)
  for z,r in [(1.05,.802),(2.54-k*.52,.486-.169*k)]:
   for j,(w,c) in enumerate([(1,ink),(.93,edge),(.88,'120f1a'),(.71,'363039'),(.36,ink),(.302,'2f2937')]):driver(x,z,r*w,c,1.065-.046*j)
   if not k:
    cord([(x+.998*r*cos(u*pi/36),1.02,z+.998*r*sin(u*pi/36)) for u in range(73)],.012,amber)
  for n in range(3):ball((x+.572+n*.083,1.065,h-.25),.021,amber if n else ice)
 # amber footlights
 for j in range(5):
  x=d*(3.27+j*.41)
  cube((x,2.8,.554),(.172,.125,.067),ice,.044)
 light((d*6,-1,4.67),510,(.46,.27,1),2,(d*6,1,1.1))
 light((d*4.32,2.33,4.86),640,(1,.19,.05),2.36,(d*4.32,3.9,2))
 light((d*3.4,2.3,4.7),550,(1,.31,.11),2.8,(d*3.6,-.73,0))
for i,h in enumerate([.16,.36,.67,.42,.23]):
 x=(i-2)*.355
 cord([(x,3.22,4.68-h),(x,3.22,4.68+h)],.092,amber)
 for d in [-1,1]:ball((x,3.22,4.68+h*d),.092,amber)
light((0,2.42,4.3),210,(1,.24,.08),1.86,(0,3.75,4.75))
light((0,-1,4.86),550,(1,.58,.31),5,(0,.4,0))
bpy.ops.object.camera_add(location=(0,-12,3.96))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,2.38))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=31.6
scene.camera=cam
scene.render.filepath=out+'studio.png'
bpy.ops.render.render(write_still=True)
