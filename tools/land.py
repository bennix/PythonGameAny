"""Run with Blender 5 in background mode. Generates original voxel scenery."""
import bpy, sys, os, random, math
from mathutils import Vector
from math import sin,cos
from functools import lru_cache
from random import choice, random as rand

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=4
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'METAL' in prefs.get_device_types(bpy.context).__str__():
    prefs.compute_device_type='METAL'
    prefs.get_devices()
    for dev in prefs.devices: dev.use=dev.type=='METAL'
    scene.cycles.device='GPU'
scene.view_settings.view_transform='Standard'
scene.view_settings.exposure=.39
scene.world=bpy.data.worlds.new('Sky')
scene.world.color=(1.06,1.13,1.39)
scene.render.film_transparent=True
sun=bpy.data.lights.new('Day','SUN')
sun.energy=2.25
sun.angle=.14
lamp=bpy.data.objects.new('Light',sun)
scene.collection.objects.link(lamp)
lamp.rotation_euler=Vector((.55,.48,-1)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('View',bpy.data.cameras.new('Lens'))
scene.collection.objects.link(cam)
cam.data.type='ORTHO'
scene.camera=cam
verts=[]; faces=[]; mats=[]
@lru_cache(None)
def mat(c):
    m=bpy.data.materials.new(c)
    m.diffuse_color=(*[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)],1)
    m.use_nodes=True; inputs=m.node_tree.nodes.get("Principled BSDF").inputs
    inputs["Base Color"].default_value=m.diffuse_color;inputs["Roughness"].default_value=.88;inputs["Specular IOR Level"].default_value=.13
    materials.append(m)
    return len(materials)-1
def group(x=0,y=0,z=0,r=0,k=1):
    global transform
    transform=x,y,z,cos(r)*k,sin(r)*k,k
def b(x,y,z,w,d,h,c):
    # box, positioned at the centre of its base
    X,Y,Z,a,t,k=transform
    i=len(verts)
    for u in (z,z+h):
        for l,m in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            p=x+w*l/2; q=y+d*m/2
            verts.append((X+a*p-t*q,Y+t*p+a*q,Z+k*u))
    for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        faces.append(tuple(i+j for j in f))
        mats.append(mat(c))
green=['8ccc42','98d94b','85c938','a3db4b','8ed544']
dirt=['96532f','a65a32','87452e','b2683d']
wood='774022'; bark='572e22'; white='fff6dd'; ink='221b2b'; gold='ffb520'
def block(x,y,z,g=green,depth=1):
    b(x,y,z-depth,1,1,depth-.22,choice(dirt))
    b(x,y,z-.24,1.008,1.008,.25,choice(g))
    for i in range(4):
        b(x-.375+.25*i,y-.502,z-.24-.125*(i%2),.251,.012,.13,choice(g))
        b(x-.375+.25*i,y-.503,z-.5-.125*random.randrange(4),.25,.01,.125,choice(dirt))
        b(x+random.randrange(-3,4)*.125,y+random.randrange(-3,4)*.125,z+.012,.124,.125,.007,choice(g))
def plant(x,y,z,f=None):
    b(x,y,z,.055,.05,.43,'529334')
    for s in [-1,1]:
        b(x+s*.09,y,z+.075,.14,.075,.11,'67ad27')
        b(x+s*.15,y,z+.15,.06,.075,.1,'80bd30')
    if f:
        b(x,y,z+.36,.28,.1,.10,f); b(x,y,z+.27,.1,.1,.28,f); b(x,y-.06,z+.36,.1,.05,.105,gold)
def shroom(x,y,z,s):
    b(x,y,z,.19*s,.19*s,.4*s,white)
    b(x,y,z+.32*s,.56*s,.5*s,.22*s,'eb3721'); b(x,y,z+.54*s,.35*s,.32*s,.1*s,'ff5e28')
    for i in [-.14,.08]:b(x+i*s,y-.251*s,z+.42*s,.09*s,.008,.08*s,white)
def tree(x,y,z,k=1,colors=None,pine=False):
    colors=colors or ['368338','469f2e','76c631','87d638','5ab029']
    b(x,y,z,.54*k,.57*k,2.5*k,wood)
    b(x-.12*k,y-.29*k,z,.1*k,.02,1.1*k,bark)
    if pine:
        for i in range(4):
            w=(2.3-.46*i)*k
            b(x,y,z+(.86+i*.72)*k,w,w,k,colors[i])
        return
    for i,j,h,w,c in [(0,0,1.3,2,0),(-.86,.16,1.67,1.48,1),(.79,.22,1.62,1.66,1),(0,-.62,1.9,1.4,4),(.13,0,2.54,1.82,2),(-.19,.09,3.17,1.4,3)]:
        b(x+i*k,y+j*k,z+h*k,w*k,w*k,1*k,colors[c])
        for l in range(4):
            b(x+(i+(rand()-.5)*w*.8)*k,y+(j-w/2)*k,z+(h+.2+rand()*.65)*k,.14*k,.012,.14*k,choice(colors))
def fox():
    sway=sin(frame*math.pi/14)
    blink=frame in (18,19)
    breath=.085*sway
    orange='ff791b'; side='e65413'; sock='52262a'
    # tail
    for i,(x,z,w) in enumerate([(1,.32,.63),(1.4,.35,.89),(1.91,.53,.97),(2.3,.91,.9),(2.62,1.35,.76),(2.77,1.93,.43)]):
        b(x,.54+.13*i*sway,z+.06*i*sway,w,.85,w,white if i>3 else orange)
    for s in [-1,1]:
        b(.41*s,0,0,.52,.64,.75,side)
        b(.41*s,-.095,0,.53,.82,.34,sock)
    b(0,0,.61,1.42,1,1.28,orange)
    b(0,-.505,.61,.9,.045,1.04,white)
    b(0,.68,.83,1.75,.61,1.4,wood);b(0,.68,1.92,1.79,.66,.34,'ba5721')
    b(.92,.63,.99,.29,.57,.59,'d58232');b(.92,.61,1.49,.32,.6,.15,'ffab32')
    for s in [-1,1]:
        b(.61*s,-.53,.76,.15,.1,.92,wood)
        b(.88*s,0,.86,.39,.75,.86,side)
        b(.88*s,-.04,.8,.4,.79,.34,sock)
    b(0,-.03,1.59,1.79,1.32,.4,'028b8a'); b(0,-.05,1.83,1.88,1.4,.23,'12c9b2')
    b(.55,-.65,1.06,.4,.17,.7,'04ad9f')
    b(.55,-.65,1.17,.41,.18,.10,'ffc32f')
    global transform
    transform=(*transform[:2],transform[2]+breath,*transform[3:])
    b(-.08,0,2.0,2.65,1.86,1.76,orange)
    for s in [-1,1]:
        x=-.08+s*.965
        b(x,.05,3.67,.7,.64,.75,orange);b(x+s*.09,.05,4.4+max(0,sway)*.05,.52,.64,.2,sock)
        b(x+s*.065,-.28,3.77,.4,.04,.46,'ffb07b')
        b(x+s*.31,-.15,2.04,.39,1.64,.61,white)
        b(x+s*.31,.06,2.55,.39,1.28,.32,orange)
        b(-.08+s*.92,-.946,2.06,.83,.08,.53,white)
        b(-.08+s*.72,-1,2.58+(.16 if blink else 0),.32,.14,.075 if blink else .51,ink)
        if not blink:b(-.08+s*.72-.059,-1.076,2.915,.118,.03,.134,'ffffff')
        b(-.08+s*1.065,-.99,2.64,.26,.055,.11,'fc5743')
        b(-.08+s*.73,-.94,3.24,.35,.04,.108,'ffcb81')
    b(-.08,-.96,2,1.23,.54,.56,white);b(-.08,-1.235,2.36,.48,.27,.27,ink)
    b(-.08,-1.233,2.125,.35,.015,.058,'7d3826')
def chest():
    b(0,0,0,1.55,1.1,1.1,bark)
    for z in [.09,.365,.81]: b(0,0,z,1.61,1.13,.24,'df7724')
    for s in [-1,1]: b(.62*s,0,0,.13,1.18,1.11,'733916')
    b(0,0,.64,1.65,1.17,.11,gold)
    b(0,-.61,.45,.36,.13,.42,'ffdb45'); b(0,-.69,.55,.12,.05,.21,wood)
def hero():
    group(0,0,0,-.305)
    for x in range(-6,7):
        for y in range(-4,5):
            if (x/6.4)**2+(y/4.6)**2>1+rand()*.12 or (x<-4 and y<-1): continue
            h=1 if (y>1 and x>1 or x>=5) else 0
            block(x,y,h,depth=2+rand()*1.25)
            if (abs(x)>3 or abs(y)>=3) and rand()<.47:plant(x+.1,y,h,choice([None,None,'fffce3','ffdf19','ff4025']))
    tree(3.8,2,1,1.09)
    tree(-4,2,0,.74,['0c6551','148258','30aa66','51bd69'],True)
    tree(-5.32,1.32,0,.54,['145e57','10815a','22a565','40b164'],True)
    for p in [(-2,-3,0,'fffdf1'),(-1.6,-2.8,0,'ffca12'),(2.6,-2.6,0,'f94929'),(3.15,-2.5,0,'fffdf0'),(-4.5,0,0,'ffd11f'),(1.72,-2.15,0,None)]:plant(*p)
    for p in [(3.8,-1.7,0,1.28),(4.41,-1.46,0,.86),(-3.62,-2,0,.8),(-3.18,-2.19,0,.62)]:shroom(*p)
    group(-.22,-.7,0,-.45,1.08);fox()
    group(-3.32,-.82,0,.39,1.12);chest()
def render(i):
    global materials
    random.seed(122+i);materials=[];mat.cache_clear()
    verts.clear();mats.clear();faces.clear()
    w,h,scale,pitch,z=(1600,960,15,.305,2.1) if not i else (900,396,15,.31,1.44)
    if not i:hero()
    else:level(i)
    mesh=bpy.data.meshes.new('Cubes')
    mesh.from_pydata(verts,[],faces)
    for m in materials:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',mats)
    obj=bpy.data.objects.new('World',mesh);scene.collection.objects.link(obj)
    cam.location=(0,-40,z+40*math.tan(pitch))
    cam.rotation_euler=(math.pi/2-pitch,0,0)
    cam.data.ortho_scale=scale
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.filepath=os.path.abspath(f'assets/world{i}.png')
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(obj,do_unlink=True)
pink=['aa4878','e36a96','f898b7','ffb5cc','f278a3']
fall=['c35516','eb8519','ffbd26','ffdc53','ff9b1a']
teal=['18547a','126891','2999a8','4dbdc6','56c5c2']
purple=['503780','77539d','9f78ce','bf8dea','9875ca']
def home(i):
    roof=['c63a23','fa5c25'] if i==1 else ['225695','2887bc']
    for x in [-1.48,1.48]:
        for y in [-1.25,1.25]:b(x,y,0,.32,.32,2,bark)
    for j in range(7):b(0,0,j*.32,2.98,2.55,.30,'f4c06e')
    for j in range(6):
        b(0,0,2+j*.32,3.15-j*.54,2.66,.38,white)
        for s in [-1,1]:
            b(s*(1.75-j*.32),0,1.93+j*.32,.61,3.47,.32,roof[0])
            b(s*(1.75-j*.32),0,2.2+j*.32,.59,3.49,.17,roof[1])
    b(-.47,-1.315,0,.83,.18,1.66,wood);b(-.22,-1.43,.8,.14,.08,.14,gold)
    for x,y,z in [(.75,-1.32,.9),(0,-1.36,2.43),(1.53,0,.91)]:
        b(x,y,z,.74,.72,.77,bark)
        for a in [-.15,.15]:
            for t in [.105,.412]: b(x+a,y+a,z+t,.353,.321,.25,'ffcc44')
    b(.98,.54,2.84,.58,.57,1.47,'775048');b(.98,.54,4.25,.76,.73,.25,'a48063')
def mill():
    for j in range(6):
        w=2.3-j*.15
        b(0,0,j*.55,w,w,.55,white if j!=2 else wood)
    for j in range(4):b(0,0,3.25+j*.32,2-j*.49,2-j*.49,.36,'de4220')
    b(0,-1.16,0,.66,.12,1.08,wood)
    for s in [-1,1]:
        for t in [-1,1]:
            for j in range(8):
                b(s*j*.214,-1.24,2.68+t*j*.214,.32,.16,.32,bark)
                if j>1:b(s*j*.214+t*.31,-1.24,2.68+t*j*.214,.48,.14,.42,'fff4c3')
    b(0,-1.29,2.6,.5,.4,.5,gold)
def bot(bug):
    c='ff4334' if bug else 'eeeaff'
    for s in [-1,1]:
        b(s*.56,0,0,.57,.76,1,'475381');b(s*.56,-.12,0,.67,.94,.42,c)
        b(s*1.1,0,1,.46,.65,.73,c)
        b(s*1.47,0,2.08,.34,.65,.68,'7059e4')
    b(0,0,.62,1.7,1.15,1.24,c);b(0,-.59,1,.61,.18,.34,'19cee1')
    b(0,0,1.76,2.74,1.63,1.73,c)
    b(0,-.85,2,2.32,.16,1.21,'1e1d46')
    for s in [-1,1]:
        b(.59*s,-.94,2.48,.28,.06,.44,'58ffff')
        b(.73*s,-.95,2.29,.32,.04,.09,'ef869d')
    b(0,-.95,2.28,.34,.05,.085,'80faff')
    b(0,0,3.48,.14,.14,.61,'482962')
    b(0,0,4.04,.36,.36,.37,'ff547e')
def level(i):
    palette=[None,None,fall,pink,teal,None,fall,pink,teal,None,purple,fall,pink][i]
    grass=green
    if i in [3,4,10]:grass=['9674d2','8265b7','ae84e1','9775d5']
    if i in [2,6,11]:grass=['eda335','ffbc39','ffd75c','ffdf74']
    if i==8:grass=['cce9fa','dbfaff','e2ffff']
    group(0,0,0,.205)
    for x in range(-10,11):
        for y in range(-7,11):
            h=(1 if abs(x)>=5 and y>=1 else 0)+(1 if y>=5 else 0)
            if y>=7:h+=random.randrange(3)
            if i in (5,8) and y< -1:
                b(x,y,-1,1,1,.76,choice(['31bced','53ccff','3ec0ff']))
                continue
            block(x,y,h,grass,2)
            if abs(x)>2 or y< -1:
                if rand()<.33:plant(x,y,h,choice(['fff3cb','ff5930','ffdd16',None]))
                if rand()<.05:shroom(x,y,h,1)
    for x,y,k in [(-6.7,2,1),(-4.6,1,.78),(-3.1,3,.62),(.77,5,.61),(3.35,3,.8),(4.5,.14,.6),(6.5,1,1.17),(7,-3,.97),(-7,-3,.76)]:
        tree(x,y,int(abs(x)>=5 and y>=1)+int(y>=5),k,palette,i in [2,4,6,8,10] or abs(x)==3.1)
    group(.5,0,0,-.46)
    if i in (1,11):home(i)
    if i==2:mill()
    if i in (3,4):bot(i==4)
    if i==5:
        for j in range(5):b(0,0,j*.83,1.5,1.5,.83,white if j%2==0 else 'ef4235')
        b(0,0,4.15,1.68,1.68,.28,bark);b(0,0,4.43,1.1,1.1,.79,gold);b(0,0,5.18,1.7,1.7,.34,'f84128')
    if i==6:
        for j in range(4):
            b(0,0,j*.73,2.78,1.94,.72,['d34d27','398dc0','33976f','d64830'][j])
            b(.1,0,j*.73+.13,2.65,2,.44,white)
        b(0,0,2.92,.85,.85,.88,'ef3215');b(0,0,3.8,.11,.11,.32,wood)
        b(.2,0,4,.33,.28,.14,'84c832')
    if i==7:
        group(0,0,0,-.3,2.57);chest()
    if i==8:
        for j in range(3):
            w=2.23-.46*j;b(0,0,j*1.33,w,w,1.4,white)
        b(0,0,3.9,1.82,1.82,.27,ink);b(0,0,4,1.26,1.26,.64,ink)
        for s in [-1,1]:b(.33*s,-.68,3.51,.14,.1,.14,ink)
        b(0,-.93,3.16,.26,.56,.21,'ff751f');b(0,0,2.57,2,2,.39,'ec271e')
    if i==9:
        group(0,0,0,-.52,.89);fox()
    if i==10:
        for s in [-1,1]:
            b(1.64*s,0,0,1,1.47,3.28,'9b8dc4')
            for j in range(3): b(1.64*s,0,3.22+j*.43,1.61-j*.52,1.61-j*.52,.5,'4e3acb')
        b(0,0,0,2.38,1.55,2.56,'cabbeb');b(0,-.81,0,1.24,.16,1.79,bark)
    if i==12:
        for j in range(5):
            w=[2,.84,.5,2.13,2.65][j]
            b(0,0,.78*j,w,w,.79,gold if j else wood)
        for s in [-1,1]:
            b(1.7*s,0,2.79,1,.3,.3,gold);b(2.1*s,0,2.95,.32,.3,1,gold);b(1.7*s,0,3.75,1,.32,.3,gold)
frame=0
for arg in sys.argv[sys.argv.index('--')+1:]:
    if arg=='motion':
        for frame in range(28):
            render(0)
            os.replace('assets/world0.png',f'assets/pose{frame:02}.png')
    else: render(int(arg))
