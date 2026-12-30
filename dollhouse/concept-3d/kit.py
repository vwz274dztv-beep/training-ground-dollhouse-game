# Original 3D kit: every shape here is made in code from rounded boxes, balls and tubes.
import bpy, math, random
from mathutils import Vector
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
M={}
def mat(c,rough=.55,emit=0,alpha=1,metal=0):
    k=(c,rough,emit,alpha,metal)
    if k in M: return M[k]
    m=bpy.data.materials.new(c); m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    rgb=[int(c[i:i+2],16)/255 for i in (1,3,5)]; lin=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in rgb]+[1]
    b.inputs['Base Color'].default_value=lin; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin; b.inputs['Emission Strength'].default_value=emit
    if alpha<1: b.inputs['Alpha'].default_value=alpha
    M[k]=m; return m
def fin(o,c,par,bev=0,smooth=True,**k):
    o.data.materials.append(c if not isinstance(c,str) else mat(c,**k))
    if bev:
        m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3; m.limit_method='ANGLE'
    if smooth: 
        for p in o.data.polygons: p.use_smooth=True
        if bev: o.modifiers.new('w','WEIGHTED_NORMAL')
    if par: o.parent=par
    return o
def box(x,y,z,w,d,h,c,par=None,bev=.04,rz=0,rx=0,ry=0,**k):
    "z is the bottom"
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2)); o=bpy.context.object
    o.data.transform(__import__('mathutils').Matrix.Diagonal((w,d,h,1))); o.rotation_euler=(rx,ry,rz)
    return fin(o,c,par,min(bev,w*.45,d*.45,h*.45),**k)
def ball(x,y,z,r,c,par=None,s=(1,1,1),rot=(0,0,0),**k):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=32,ring_count=18,location=(x,y,z)); o=bpy.context.object; o.scale=s; o.rotation_euler=rot
    return fin(o,c,par,**k)
def tube(x,y,z,r,h,c,par=None,r2=None,bev=.02,rot=(0,0,0),v=28,**k):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=v,location=(x,y,z+h/2)); o=bpy.context.object; o.rotation_euler=rot
    return fin(o,c,par,bev,**k)
def link(a,b,r,c,par=None):
    a,b=Vector(a),Vector(b); d=b-a; m=(a+b)/2
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=16,location=m); o=bpy.context.object
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); fin(o,c,par)
    for p in (a,b): ball(*p,r,c,par)
    return o
def ring(x,y,z,R1,r,c,par=None,rot=(0,0,0),s=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,location=(x,y,z),rotation=rot,major_segments=36); o=bpy.context.object; o.scale=s; return fin(o,c,par)
def text(t,x,y,z,size,c,par=None,rot=(math.pi/2,0,0),ex=.02,**k):
    bpy.ops.object.text_add(location=(x,y,z),rotation=rot); o=bpy.context.object; o.data.body=t; o.data.size=size; o.data.align_x='CENTER'; o.data.align_y='CENTER'; o.data.extrude=ex
    o.data.font=FONT(); o.data.materials.append(mat(c,**k))
    if par:o.parent=par
    return o
_f=[None]
def FONT():
    if not _f[0]:
        import glob
        g=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in f and 'Oblique' not in f and 'Italic' not in f and 'Mono' not in f]
        _f[0]=bpy.data.fonts.load(sorted(g,key=lambda f:('Poppins' not in f,'Nunito' not in f,'Sans' not in f))[0]) if g else bpy.data.fonts[0]
    return _f[0]
def empty(x,y,z=0,rz=0,s=1):
    bpy.ops.object.empty_add(location=(x,y,z)); o=bpy.context.object; o.rotation_euler=(0,0,rz); o.scale=(s,s,s); return o
def person(x,y,z=0,rz=0,s=1,skin='#c98a5b',hair='#4a2c1d',style='curly',top='#ffffff',legs='#3b82f6',num=None,shoes='#ff6b4a',arms='down',mouth='smile',hat=None,apron=None,skirt=False,mask=False,sit=False):
    "Faces -y. About 1.75 high."
    e=empty(x,y,z,rz,s)
    for i in(-1,1):
        if sit:
            link((i*.13,-.02,.48),(i*.14,-.36,.46),.095,legs,e); link((i*.14,-.36,.44),(i*.14,-.38,.14),.08,skin,e); ball(i*.14,-.44,.08,.1,shoes,e,(1,1.4,.75))
        else:
            link((i*.13,0,.16),(i*.12,0,.34),.075,skin,e); link((i*.12,0,.34),(i*.12,0,.5),.105,legs,e); ball(i*.13,-.05,.08,.115,shoes,e,(1,1.45,.75)); box(i*.13,-.05,0,.2,.32,.05,'#fff8ec',e,.03)
    tube(0,0,.42,.26,.46,top,e,r2=.17,bev=.07)
    if skirt: tube(0,0,.36,.34,.28,legs,e,r2=.2,bev=.04)
    if apron: box(0,-.225,.46,.3,.05,.34,apron,e,.05,rx=-.14)
    if num: text(num,0,-.243,.66,.27,'#2d2350',e,rot=(math.pi/2-.19,0,0),ex=.012)
    A={'down':((.21,0,.8),(.34,-.03,.5)),'up':((.21,0,.8),(.43,-.05,1.1)),'hold':((.21,0,.78),(.2,-.36,.66)),'hip':((.21,0,.8),(.4,.0,.62)),'wave':None}
    for i in(-1,1):
        a=A['up' if arms=='wave' and i==1 else 'down' if arms=='wave' else arms]
        p,q=[(i*v[0],v[1],v[2]) for v in a]; mid=tuple(p[j]+(q[j]-p[j])*.45 for j in range(3))
        link(p,mid,.085,top,e); link(mid,q,.06,skin,e); ball(*q,.085,skin,e)
    H=1.24
    ball(0,0,H,.4,skin,e,(1.04,.95,.96))
    for i in(-1,1):
        ball(i*.41,.02,H-.03,.09,skin,e,(.6,1,1))
        ball(i*.15,-.345,H+.01,.078,'#ffffff',e,(1,.5,1.12),rough=.2); ball(i*.145,-.38,H+.01,.047,'#2d1b3d',e,(1,.42,1.1),rough=.15); ball(i*.145+.015,-.4,H+.03,.014,'#ffffff',e,rough=.1)
        ball(i*.25,-.3,H-.12,.06,'#f08a7a',e,(1,.4,.65))
        if mask: pass
        bc='#8f8799' if style=='bob' and hair=='#e8e4ee' else '#2d1b3d' if style=='hijab' else hair; [link(a,b,.014,bc,e) for a,b in(((i*.095,-.375,H+.172),(i*.155,-.365,H+.188)),((i*.155,-.365,H+.188),(i*.22,-.33,H+.16)))]
    ball(0,-.39,H-.06,.035,skin,e)
    if mouth in('smile','open'):
        if mouth=='open': grin(e,H)
        else:
            pts=[(math.cos(t)*.085,-.372+abs(math.cos(t))*.012,H-.13+math.sin(t)*.055) for t in[math.pi+ k*math.pi/6 for k in range(7)]]
            for a,b in zip(pts,pts[1:]): link(a,b,.011,'#5a2338',e)
    elif mouth=='sly': link((-.06,-.37,H-.17),(.09,-.36,H-.13),.012,'#5a2338',e)
    elif mouth=='o': ball(0,-.362,H-.17,.035,'#7a1f34',e,(1,.5,1.2))
    if style=='curly':
        for k in range(46):
            t=k*2.4; v=1-k/46*1.02; r=math.sqrt(max(0,1-v*v)); px,py=math.cos(t)*r,math.sin(t)*r
            if py<-.55 and v<.62: continue
            ball(px*.4,py*.38+.03,H+.05+v*.38,.125,hair,e,rough=.7)
    elif style=='short': ball(0,.05,H+.07,.42,hair,e,(1.03,.94,.93)) if 0 else cap(e,H,hair,.0)
    elif style=='long':
        cap(e,H,hair,0); 
        for i in(-1,1): link((i*.36,.08,H+.05),(i*.35,.1,H-.42),.12,hair,e)
        link((0,.3,H),(0,.28,H-.45),.2,hair,e)
    elif style=='bun': cap(e,H,hair,0); ball(0,.1,H+.5,.17,hair,e)
    elif style=='bob':
        cap(e,H,hair,0)
        for i in(-1,1): ball(i*.34,.08,H-.12,.17,hair,e,(.8,1.2,1.5))
        ball(0,.22,H-.1,.3,hair,e,(1.1,.8,1.1))
    elif style=='hijab':
        ball(0,.06,H+.03,.45,hair,e,(1.03,.93,1.02)); ring(0,-.2,H,.34,.075,hair,e,rot=(math.pi/2,0,0),s=(1,1.05,1)); ball(0,.02,.88,.27,hair,e,(1.1,1,.7))
    if hat=='hard': tube(0,0,H+.2,.45,.05,'#ffc83d',e); ball(0,0,H+.21,.41,'#ffc83d',e,(1,1,.8)); box(0,0,H+.3,.09,.74,.26,'#ffb000',e,.04)
    if hat=='cap': ball(0,.0,H+.16,.42,'#ff5d5d',e,(1,1,.75)); box(0,-.46,H+.17,.5,.34,.05,'#e14545',e,.024)
    if hat=='top': tube(0,0,H+.33,.4,.05,'#4b3a86',e); tube(0,0,H+.36,.27,.36,'#4b3a86',e); tube(0,0,H+.4,.28,.08,'#ffc83d',e)
    if hat=='chef': tube(0,0,H+.3,.26,.2,'#ffffff',e); [ball(math.cos(a)*.17,math.sin(a)*.17,H+.56,.17,'#ffffff',e) for a in range(6)]
    if hat=='nurse': pass
    return e
def grin(e,H):
    import bmesh
    o=ball(0,-.335,H-.115,.125,'#7a1f34',e,(1,.42,.95)); bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(0,0,1),clear_outer=True)
    bmesh.ops.holes_fill(bm,edges=[x for x in bm.edges if x.is_boundary]); bm.to_mesh(o.data); bm.free()
    box(0,-.383,H-.146,.16,.03,.03,'#ffffff',e,.008); ball(0,-.362,H-.2,.05,'#ff7d92',e,(1.1,.4,.5))
def cap(e,H,c,_):
    # hair cap: a ball cut by the hair line
    o=ball(0,.035,H+.035,.43,c,e,(1.03,.98,1),rough=.6)
    bpy.context.view_layer.objects.active=o
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,-.17,.13),plane_no=(0,-.75,-.62),clear_outer=True); bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.05
    for i in range(5): ball(-.2+i*.1,-.27+abs(i-2)*.02,H+.27,.09,c,e,(1.1,.7,.8),rough=.6)
def tree(x,y,s=1,c='#4fb65a'):
    e=empty(x,y,0,R.random()*6,s); tube(0,0,0,.13,.9,'#9a6238',e,r2=.09)
    for a,b,z,r in((0,0,1.45,.62),(.42,.1,1.2,.42),(-.4,.15,1.22,.44),(.05,-.4,1.15,.4),(0,.35,1.75,.4)): ball(a,b,z,r,c,e,rough=.8)
def bush(x,y,s=1,c='#5cc267'):
    for a,r in((-.22,.24),(.05,.32),(.32,.22)): ball(x+a*s,y,r*s*.7,r*s,c,rough=.8)
def lamp(x,y): tube(x,y,0,.05,1.9,'#4b3a86'); ball(x,y,2,.17,'#fff0b8',emit=2.5); tube(x,y,0,.13,.12,'#4b3a86')
def coin(x,y,z,r=.16,rz=0,rx=math.pi/2):
    e=empty(x,y,z,rz); tube(0,0,-.03,r,.06,'#ffb81f',e,rot=(rx,0,0),metal=.35,rough=.3); tube(0,0,-.036,r*.72,.072,'#ffd75e',e,rot=(rx,0,0),metal=.35,rough=.3)
def window(x,y,z,w,h,par,frame='#ffffff'):
    box(x,y,z,w,.1,h,frame,par,.03); box(x,y-.03,z+.07,w-.14,.1,h-.14,'#8fd8f7',par,.02,rough=.12); box(x,y-.06,z,.05,.08,h,frame,par,.01); box(x,y-.09,z-.06,w+.14,.18,.07,frame,par,.02)
def door(x,y,w,h,c,par): box(x,y,0,w+.16,.1,h+.08,'#ffffff',par,.03); box(x,y-.04,0,w,.1,h,c,par,.03); ball(x+w*.33,y-.11,h*.48,.045,'#ffc83d',par)
def shop(x,y,w,d,h,wall,roof,name,door_c,rz=0,awn=None,flat=True):
    e=empty(x,y,0,rz); f=-d/2
    box(0,0,0,w+.2,d+.2,.12,'#d9d3e6',e); box(0,0,.05,w,d,h,wall,e,.06)
    if flat: box(0,0,h,w+.22,d+.22,.22,roof,e,.07)
    door(-w*.26,f,.62,1.25,door_c,e); window(w*.2,f,.55,w*.42,.8,e)
    for k in(-1,1): window(k*w*.23,f,h-1.0,.62,.66,e) if h>2.7 else None
    if awn:
        n=8
        for i in range(n): box(-w/2+w/n*(i+.5),f-.28,1.5,w/n,.66,.07,awn if i%2 else '#ffffff',e,.02,rx=.42)
    box(0,f-.08,h-.02,w*.82,.14,.44,'#4b3a86',e,.08); text(name,0,f-.17,h+.2,.3,'#ffffff',e)
    return e
def light(sun=3.2,sky='#bfe6ff',st=.85,rot=(.75,.15,-.6)):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND')
    rgb=[int(sky[i:i+2],16)/255 for i in(1,3,5)]; b.inputs[0].default_value=[*[x**2.2 for x in rgb],1]; b.inputs[1].default_value=st
    bpy.ops.object.light_add(type='SUN',rotation=rot); l=bpy.context.object.data; l.energy=sun; l.angle=.06; l.color=(1,.93,.82)
def shoot(path,pos,look,lens,w,h,samples=64,ortho=None):
    bpy.ops.object.camera_add(location=pos); c=bpy.context.object; c.rotation_euler=(Vector(look)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); c.data.lens=lens
    if ortho: c.data.type='ORTHO'; c.data.ortho_scale=ortho
    s=bpy.context.scene; s.camera=c; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.04
    try: s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as x: print('denoise',x)
    s.cycles.max_bounces=5; s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
