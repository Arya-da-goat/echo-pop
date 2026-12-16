# Echo Pop • procedural 3D cast. Blender 4.3, cycles.
import bpy,math,os,sys,random
from mathutils import Vector
from math import sin,cos,radians,pi
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.environ.get('SAMPLES',6))
scene.cycles.use_denoising=False
scene.cycles.max_bounces=3
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.032
scene.cycles.adaptive_min_samples=16
scene.cycles.transparent_max_bounces=2
scene.render.film_transparent=True
scene.render.resolution_percentage=int(os.environ.get('SIZE',100))
scene.render.resolution_x=456
scene.render.resolution_y=648
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.27,.21,.31,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.94
out=os.path.dirname(os.path.abspath(__file__))+'/sprites/'
os.makedirs(out,exist_ok=True)
cache={}
def linear(hex):
 return tuple(((int(hex[k:k+2],16)/255+.055)/1.055)**2.4 for k in [0,2,4])+(1,)
def mat(col):
 if col in cache:return cache[col]
 m=bpy.data.materials.new(col);m.use_nodes=True
 s=m.node_tree.nodes['Principled BSDF']
 s.inputs['Base Color'].default_value=linear(col)
 s.inputs['Roughness'].default_value=.20 if col in ['120d1c','181229','42251b','316362','699ade','4668af'] else .48
 if col=='fffffa':
  s.inputs['Emission Color'].default_value=(1,1,1,1);s.inputs['Emission Strength'].default_value=3
 cache[col]=m
 return m
def finish(o,c):
 o.data.materials.append(mat(c))
 if o.type=='MESH':
  for p in o.data.polygons:p.use_smooth=True
 o.parent=root
 return o
def ball(pos,size,col,angle=0,rot=0):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=pos)
 o=bpy.context.object
 o.scale=size if type(size) in (tuple,list) else (size,)*3
 o.rotation_euler=(0,radians(angle),radians(rot))
 return finish(o,col)
def cube(pos,size,col,r=.08,rot=0):
 bpy.ops.mesh.primitive_cube_add(size=2,location=pos)
 o=bpy.context.object;o.scale=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 m=o.modifiers.new('Round','BEVEL');m.width=r;m.segments=6
 o.modifiers.new('Normals','WEIGHTED_NORMAL');o.rotation_euler.z=radians(rot)
 return finish(o,col)
def cord(pts,r,c):
 cr=bpy.data.curves.new('Line','CURVE');cr.dimensions='3D';cr.resolution_u=12
 cr.bevel_depth=r;cr.bevel_resolution=4;cr.use_fill_caps=True
 sp=cr.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for p,a in zip(sp.bezier_points,pts):
  p.co=a[:3];p.handle_left_type=p.handle_right_type='AUTO';p.radius=a[3] if len(a)==4 else 1
 o=bpy.data.objects.new('Line',cr);scene.collection.objects.link(o);return finish(o,c)
def light(pos,power,color,r,at=(0,0,1.8)):
 bpy.ops.object.light_add(type='AREA',location=pos)
 o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=r
 o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
white='fff7ee';black='181229';dark='212035';gold='ffb231';pink='fb3675'
def make(i,sing):
 global root
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 def pivot(at,parent=None):
  bpy.ops.object.empty_add(type='PLAIN_AXES',location=at)
  o=bpy.context.object;o.parent=parent;return o
 random.seed(i*82+1)
 root=body=pivot((0,0,0));root.rotation_euler.z=radians([-13,6,9,14,-12,7][i])
 skin,hair,coat,accent,pants,iris=[
 ('b96d43','2b1926','8b54f5','6bffcb','28223a','42251b'),
 ('f79b62','422434','ff5314','ffca32','282448','316362'),
 ('ffb581','1b2432','a4e539','2c3b49','35455e','4668af'),
 ('fac08e','116491','1ca7ea','fff7ee','213669','316362'),
 ('85432e','381e33','f93274','ffc44d','562450','42251b'),
 ('fcc697','ca4b24','ff9812','fb4147','3e2e44','699ade')][i]
 for sign in (-1,1):
  x=sign*.25;step=-.10 if (i%2 and sign==1) else 0
  cord([(sign*.179,0,1.01),(x,.02,.65),(sign*.285,step,.23)],.202,pants)
  ball((sign*.276,step,.32),(.205,.203,.116),dark)
  cube((sign*.3,step-.117,.113),(.241,.347,.08),white,.075,sign*15)
  cube((sign*.3,step-.10,.201),(.231,.335,.115),coat,.106,sign*15)
  ball((sign*.365,step-.346,.188),(.213,.143,.092),white,0,sign*15)
  for n in range(2):
   cube((sign*.33,step-.231+n*.082,.305),(.126,.022,.015),white,.014,sign*15)
 ball((0,.02,.92),(.397,.312,.196),pants)
 # sweatshirt, hood and cords
 ball((0,.045,1.36),(.508,.378,.548),coat)
 ball((0,.018,1.014),(.458,.35,.135),coat)
 ball((0,.113,1.75),(.544,.399,.215),coat)
 ball((0,0,1.879),(.262,.233,.223),skin)
 for sign in (-1,1):
  cord([(sign*.46,-.037,1.805),(sign*.38,-.241,1.74),(0,-.289,1.584)],.074,coat)
  cord([(sign*.118,-.332,1.636),(sign*.128,-.36,1.48),(sign*.152,-.372,1.411+sign*.04)],.015,white)
  ball((sign*.152,-.372,1.411+sign*.04),(.02,.02,.031),accent)
 for n,h in enumerate([.038,.078,.105,.063,.032]):
  cube(((n-2)*.056,-.328,1.26),(.018,.012,h),accent,.011)
 for sign in (-1,1):
  # Distinct relaxed and on-mic poses
  waving=sign==(-1 if i in (1,3,5) else 1) and (sing or i in [0,3])
  start=(sign*.401,.026,1.577)
  mid=(sign*(.69 if waving else .63),-.015,1.335)
  end=(sign*.9,-.18,1.59) if waving else (sign*.72,-.085,1.015)
  ball(start,.187,coat)
  cord([start,mid,end],.181,coat)
  ball(end,(.183,.177,.14),accent)
  x,y,z=end
  if waving:
   x+=sign*.06;z+=.195
   ball((x,y,z),(.19,.16,.222),white)
   ball((x-sign*.126,y-.074,z-.033),(.098,.112,.139),white,-sign*36)
   for k in [-1,1]:
    ball((x+k*.085,y,z+.175),(.082,.087,.192),white,k*17)
  else:
   x+=sign*.033;z-=.166
   ball((x,y,z),(.187,.18,.217),white)
   ball((x-sign*.124,y-.10,z+.024),(.097,.105,.145),white,sign*26)
   for k in [-1,0,1]:
    ball((x+k*.088,y-.053,z-.091+.01*k),(.086,.114,.127),white,sign*4)
 # Head, in local coordinates.
 root=head=pivot((0,-.078,2.429),body)
 root.rotation_euler=(radians(-4 if sing else 0),radians(([5,-4,2,-5,-5,6][i])*(-.8 if sing else 1)),radians([5,-3,-4,-5,5,-3][i]))
 ball((0,0,0),(.645,.575,.664),skin)
 ball((0,-.05,-.156),(.607,.566,.499),skin)
 for d in [-1,1]:
  ball((d*.617,.003,-.068),(.127,.089,.179),skin,d*8)
  ball((d*.644,-.065,-.067),(.067,.034,.108),'bb6049' if i!=4 else '572335')
  if i in [0,3,4,5]:ball((d*.644,-.07,-.219),.047,gold)
  x=d*.238
  ball((x,-.513,.008),(.175,.118,.209),white)
  xx=x-d*.017+[.014,0,-.016,-.014,.017,0][i]
  ball((xx,-.607,.008),(.111,.047,.142),iris)
  ball((xx,-.631,.018),(.079,.034,.103),'120d1c')
  ball((xx-.035,-.663,.074),.031,'fffffa')
  ball((xx+.036,-.663,-.009),.013,'fffffa')
  offset=(.058 if i in (1,2,4) and d==-1 else 0)+(.024 if sing else 0)
  angry=i in (1,2,4)
  cord([(d*.078,-.534,(.199 if angry else .249)+offset,.64),(d*.22,-.513,.283+offset,1.12),(d*.338,-.455,.293+offset*.8,.85),(d*.445,-.373,.246+offset*.6,.13)],.058,hair)
  if i in [0,3,4]:
   cord([(d*.082,-.539,.087,.3),(d*.255,-.559,.209),(d*.403,-.528,.129),(d*.482,-.517,.16,.03)],.024,hair)
  if i in [1,3,5]:
   for a,b in [(0,0),(.046,.026),(.075,-.014)]:ball((d*(.35+a),-.53+a,-.185+b),.014,'b2573a')
 ball((0,-.58,-.136),(.093,.107,.079),skin)
 if sing==1:
  ball((0,-.548,-.362),(.154,.062,.143),'49172b')
  ball((0,-.587,-.413),(.11,.027,.058),'ff5773')
  ball((0,-.60,-.275),(.113,.025,.035),white)
 elif sing==2:
  ball((0,-.562,-.35),(.084,.043,.077),'471623')
  ball((0,-.596,-.382),(.05,.012,.025),'fb6688')
 elif i in [0,2,4]:
  cord([(-.191,-.543,-.293,.25),(-.075,-.578,-.352),(.059,-.576,-.348),(.187,-.55,-.279,.4)],.026,'581c23' if i!=4 else '310f23')
 else:
  # grin
  ball((0,-.535,-.339),(.214,.066,.101),'4d1b28')
  ball((0,-.58,-.308),(.177,.036,.054),white)
  ball((0,-.576,-.392),(.095,.021,.031),'ec5262')
 # Hair silhouettes
 ball((0,.106,.218),(.688,.558,.559),hair)
 for d in (-1,1):
  ball((d*.56,-.137,.219),(.09,.179,.264),hair,d*17)
 if i in [0,4]:
  for d in [-1,1]:
   p=Vector((d*(.513 if i==0 else .42),.111,.624))
   ball(p,.331,hair)
   for j in range(20):
    q=Vector([random.uniform(-1,1) for k in range(3)]).normalized()
    ball(p+q*.238,random.uniform(.128,.161),hair)
  ball((0,-.075,.463),(.675,.479,.294),hair)
  for j in range(10):
   a=j*.32
   ball((.576*cos(a),-.46*sin(a),.47+.058*sin(a*3)),.138,hair)
  if i==4:
   for d in (-1,1):
    cord([(d*.493,-.3,.42),(d*.567,-.299,.122),(d*.548,-.316,-.207),(d*.467,-.302,-.37,.2)],.067,hair)
 if i==1:
  for x in [-.46,-.31,-.152,.02,.23,.386,.467]:
   ball((x,-.285+.101*abs(x),.496-.28*x*x),(.194,.253,.223+.087*cos(x*6)),hair,-38 if i!=5 else 42)
 if i==3:
  for d in [-1,1]:
   ball((d*.522,.216,-.034),(.231,.329,.728),hair,-d*9)
   ball((d*.525,-.201,.033),(.109,.192,.419),hair,d*4)

 if i in [1,4]:
  # over-ear studio set
  cord([(.726*cos(j*pi/14),.0,.828*sin(j*pi/14)) for j in range(15)],.088,dark)
  cord([(.76*cos(j*pi/14),.0,.875*sin(j*pi/14)) for j in range(15)],.053,coat)
  for d in (-1,1):
   ball((d*.698,-.004,-.029),(.138,.244,.263),dark)
   ball((d*.782,-.017,-.025),(.116,.209,.226),coat)
   ball((d*.873,-.02,-.03),(.033,.107,.124),accent)
 if i in [2,3]:
  ball((0,.044,.496),(.691,.64,.45),coat if i==2 else 'eff2ff')
  ball((0,.027,.505),(.726,.66,.161),coat if i==2 else 'eff2ff')
  cube((0,-.64,.517),(.121,.019,.073),pants,.018)
  for k in range(-1,2):cube((k*.04,-.664,.517),(.012,.01,.047-abs(k)*.023),accent,.009)
  if i==3:ball((0,.068,.916),.144,'eff2ff')
 if i==2:
  for d in (-1,1):
   cord([(d*.248+.223*cos(j*pi/12),-.662+.04*cos(j*pi/12)**2,.02+.226*sin(j*pi/12)) for j in range(25)],.021,dark)
   cord([(d*.47,-.618,.049),(d*.619,-.287,.06),(d*.666,.01,.078)],.018,dark)
  cord([(-.039,-.62,.02),(0,-.631,.05),(.039,-.62,.02)],.021,dark)
 if i==5:
  ball((0,.038,.509),(.701,.597,.393),coat)
  ball((-.12,-.505,.479),(.671,.513,.075),coat,-6,-16)
  ball((-.11,-.553,.702),(.114,.041,.114),white)
  ball((-.11,-.593,.702),.05,accent)
 if i==0:
  for d in [-1,1]:
   for j in range(2):
    ball((d*(.46+j*.055),-.421+j*.042,.405+j*.075),(.114,.031,.029),accent,28*d)
 light((-3.8,-4.5,6.2),550,(1,.83,.71),4.0)
 light((3.4,-3.8,3.7),300,(.66,.8,1),3.6)
 light((2.3,2,4.5),780,(1,.375,.1),2.5)
 light((-2,1,4.2),420,(.68,.6,1),2.25)
 bpy.ops.object.camera_add(location=(0,-10.5,3.24))
 cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.78))-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.type='ORTHO';cam.data.ortho_scale=3.69
 scene.camera=cam
 scene.render.filepath=out+str(i)+str(sing)+'.png'
 bpy.ops.render.render(write_still=True)
for name in sys.argv[sys.argv.index('--')+1:]:make(*map(int,name))
