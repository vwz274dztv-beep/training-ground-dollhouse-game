from kit import *
reset(); light(2.7,st=.8)
# ground: an island block with roads
box(0,0,-1.0,26,20,.9,'#74c566',bev=.5,rough=.9); box(0,0,-1.6,25.6,19.6,.8,'#c98d5a',bev=.4,rough=.9)
box(0,-.6,-.12,26,2.0,.06,'#6d6a86',bev=.01,rough=.9); box(1.2,0,-.12,2.0,20,.061,'#6d6a86',bev=.01,rough=.9)
for i in range(-12,13,2):
    if abs(i-1.2)>1.6: box(i,-.6,-.055,.8,.1,.012,'#ffffff',bev=0)
for i in range(-9,10,2):
    if abs(i+.6)>1.6: box(1.2,i,-.055,.1,.8,.012,'#ffffff',bev=0)
for sx in(-1,1):
    for k in range(6): box(1.2+sx*1.35,-1.4+k*.32,-.053,.5,.17,.012,'#ffffff',bev=0)
for x,w in((-6.45,12.9),(7.75,10.5)):
    for y in(.75,-1.95): box(x-.1 if x<0 else x-.05,y,-.1,w-.4,.6,.1,'#efe6d8',bev=.03)
# back row
shop(-10.4,3.2,3.2,2.8,3.3,'#ffd1dc','#ff7da0','CLINIC','#ff5d7d'); box(-10.4,1.72,2.28,.5,.1,.16,'#ff4d5e'); box(-10.4,1.72,2.11,.16,.1,.5,'#ff4d5e')
shop(-6.5,3.2,3.4,2.8,2.4,'#fff1cf','#ff9d4d','CAFE','#1fae9b',awn='#ff6b4a')
shop(-2.7,3.2,3.2,2.8,3.3,'#cfe3ff','#5b7fe8','BANK','#3a55b8')
for k in(-1.3,1.3): tube(-2.7+k,1.6,0,.13,2.3,'#ffffff')
shop(5.0,3.2,3.6,2.8,2.5,'#d9f5d2','#3fae7a','MARKET','#ff8a3d',awn='#3fae7a')
shop(9.4,3.4,3.4,2.8,3.3,'#e6dbff','#7b61e0','TOWN HALL','#ffc83d'); box(9.4,3.4,3.5,1.1,1.1,1.0,'#e6dbff'); tube(9.4,3.4,4.5,.95,.8,'#7b61e0',r2=.02,v=4,rot=(0,0,math.pi/4)); tube(9.4,2.82,3.95,.33,.06,'#ffffff',rot=(math.pi/2,0,0)); link((9.4,2.76,3.98),(9.4,2.76,4.2),.025,'#2d2350'); link((9.4,2.76,3.98),(9.55,2.76,3.98),.025,'#2d2350')
# back scenery
for x,y,s in((-12,7.5,1.3),(-9,8,1.5),(-4.5,7.3,1.4),(-1.2,8,1.2),(3.6,7.8,1.5),(7,7.6,1.3),(11.6,7.4,1.5),(-6.8,6.6,1.1)): tree(x,y,s,R.choice(['#4fb65a','#62c76b','#3fa65a','#8ccf58']))
# FRONT LEFT: my house being built (timber frame, half finished)
e=empty(-8.6,-5.4); box(0,0,-.09,5.2,4.0,.16,'#cfc7dc',e); box(0,0,.07,4.8,3.6,.08,'#e8b77e',e)
for i in range(9): box(-2.2+i*.55,0,.151,.5,3.5,.012,'#dca468' if i%2 else '#eec088',e,.005)
box(0,1.75,.12,4.8,.14,2.2,'#9fdcf2',e); box(-2.33,.9,.12,.14,1.8,2.2,'#7fcdea',e); window(-.9,1.66,.9,1.0,.9,e)
for x in(-2.33,-1.2,0,1.2,2.33): box(x,-1.7,.12,.13,.13,2.2,'#e3a45e',e,.02) if x in(-2.33,2.33) else None
box(2.33,1.7,.12,.13,.13,2.2,'#e3a45e',e,.02)
for y in(.9,.1,-.8): box(2.33,y,.12,.11,.11,2.2,'#e3a45e',e,.02)
box(2.33,0,2.3,.15,3.6,.13,'#d28f48',e); box(-2.33,0,2.3,.15,3.6,.13,'#d28f48',e); box(0,1.75,2.3,4.8,.15,.13,'#d28f48',e)
for x in(-2.3,-1.15,0,1.15,2.3):
    link((x,1.75,2.4),(x,0.05,3.5),.06,'#e3a45e',e); link((x,-1.65,2.4),(x,.05,3.5),.06,'#e3a45e',e) if x<0.1 or x>2 else None
box(0,.05,3.44,4.8,.14,.14,'#d28f48',e)
for i in range(5): box(-1.72,1.62-i*.36,2.52+i*.235,1.35,.42,.07,'#ff7a59' if i%2 else '#ff9270',e,.02,rx=-.575)
# furniture in it
box(-1.3,.95,.16,1.5,.75,.34,'#7b61e0',e,.12); box(-1.3,1.3,.3,1.5,.24,.62,'#6a50d0',e,.1); [box(-1.3+k*.72,.95,.2,.22,.75,.48,'#6a50d0',e,.09) for k in(-1,1)]; box(-1.6,1.1,.5,.36,.14,.34,'#ffc83d',e,.07,rx=-.3)
tube(-1.2,-.35,.165,.85,.03,'#ffc4d6',e); tube(-1.2,-.35,.18,.55,.03,'#ffe3ec',e); tube(-1.2,-.35,.18,.3,.34,'#fff8ec',e)
box(1.0,1.3,.16,1.5,.6,.6,'#fff8ec',e); box(1.0,1.3,.76,1.6,.68,.07,'#e3a45e',e,.02); box(1.1,1.45,.83,.62,.06,.42,'#2d2350',e); box(1.1,1.41,.87,.55,.04,.34,'#8fd8f7',e,.01,emit=.6)
tube(-2.0,.0,.16,.16,.26,'#ff8a5c',e); [ball(-2.0+math.cos(a)*.13,math.sin(a)*.13,.62,.17,'#4fb65a',e,(.6,.6,1.5)) for a in(0,2,4)]
# building site
for i in range(4): box(-4.9,-7.0+i*.02,-.07+i*.12,1.5,.5-.03*i,.11,'#e3a45e' if i%2 else '#d28f48',bev=.02)
for i in range(3):
    for j in range(3-i): box(-4.9+j*.4+i*.2-.4,-6.1,-.08+i*.21,.37,.24,.19,'#e0654a',bev=.03)
person(-6.9,-7.0,rz=.35,skin='#e0a272',hair='#c25b2d',style='bun',top='#ff9d2e',legs='#3a55b8',hat='hard',arms='wave',mouth='open')
person(-9.6,-6.4,.16,rz=-.2,skin='#c98a5b',num='7',arms='up',mouth='open')
# crane
box(-12.0,-4.4,-.1,1.0,1.0,.3,'#ffb81f'); 
for a in(-.2,.2):
    for b in(-.2,.2): box(-12+a,-4.4+b,.1,.08,.08,5.2,'#ffc83d',bev=.01)
for i in range(10):
    z=.3+i*.5; s=1 if i%2 else -1
    link((-12-.2*s,-4.6,z),(-12+.2*s,-4.6,z+.5),.028,'#ffb000'); link((-12-.2*s,-4.2,z),(-12+.2*s,-4.2,z+.5),.028,'#ffb000')
box(-10.6,-4.4,5.25,5.2,.3,.3,'#ffc83d'); box(-12.7,-4.4,4.85,.7,.6,.5,'#6d6a86'); box(-12,-4.4,5.2,.6,.6,.6,'#ff7a59')
link((-8.7,-4.4,5.3),(-8.7,-4.4,4.45),.018,'#2d2350'); box(-8.7,-4.4,4.0,1.4,.5,.42,'#ff9270',bev=.05)
# MIDDLE FRONT: community garden and noticeboard
box(-2.1,-4.0,-.09,3.6,2.6,.05,'#a6e08c',bev=.02)
for r in range(3):
    box(-2.1,-3.2-r*.8,-.06,3.0,.42,.2,'#8a5a3a',bev=.06)
    for i in range(6): ball(-3.3+i*.48,-3.2-r*.8,.24,.15,['#ff8a3d','#e6475c','#62c76b'][r]); ball(-3.3+i*.48,-3.2-r*.8,.36,.08,'#3fa65a')
person(-3.6,-5.8,rz=.5,skin='#8a5636',hair='#1fae9b',style='hijab',top='#ffd75e',legs='#7b61e0',arms='hold'); tube(-3.45,-6.17,.62,.16,.24,'#3b9de8')
person(-.7,-5.9,rz=-.4,skin='#f0c39a',hair='#e8e4ee',style='bob',top='#3fae7a',legs='#4b3a86',arms='wave')
for k in(-.75,.75): box(-2.1+k,-7.55,-.1,.1,.1,1.75,'#9a6238',bev=.02)
box(-2.1,-7.6,.6,1.9,.1,1.05,'#d28f48',bev=.05); 
for a,b,c in((-.55,1.25,'#fff8ec'),(.05,1.2,'#ffe27a'),(.6,1.27,'#c9f0ff'),(-.5,.78,'#ffc4d6'),(.12,.76,'#d9f5d2'),(.62,.8,'#fff8ec')): box(-2.1+a,-7.67,b-.02-.1,.42,.03,.36,c,bev=.01,rz=0,ry=R.uniform(-.1,.1))
# RIGHT FRONT: football pitch
box(8.0,-7.3,-.09,8.4,4.0,.04,'#58bd52',bev=.02)
for i in range(4): box(4.85+i*2.1,-7.3,-.05,1.05,3.98,.012,'#69cb5f',bev=0)
for a in((8,-5.4,8.1,.07),(8,-9.2,8.1,.07),(3.95,-7.3,.07,3.86),(12.05,-7.3,.07,3.86),(8,-7.3,.07,3.86)): box(a[0],a[1],-.035,a[2],a[3],.012,'#ffffff',bev=0)
ring(8,-7.3,-.03,.8,.035,'#ffffff')
for y in(-8.2,-6.4): link((11.95,y,0),(11.95,y,1.35),.06,'#ffffff')
link((11.95,-8.2,1.35),(11.95,-6.4,1.35),.06,'#ffffff')
for i in range(8): link((12.4,-8.2+i*.257,0),(11.95,-8.2+i*.257,1.35),.012,'#eef6ff')
for i in range(5): link((11.95+.45*(1-i/4),-8.2,i*.33),(11.95+.45*(1-i/4),-6.4,i*.33),.012,'#eef6ff')
person(9.4,-7.9,rz=1.2,skin='#e0a272',hair='#2d1b3d',style='short',top='#ff5d5d',legs='#ffffff',arms='up',mouth='open')
person(6.6,-7.0,rz=.6,skin='#8a5636',hair='#2d1b3d',style='bun',top='#3b82f6',legs='#2d2350',arms='hip')
fb=ball(8.3,-8.4,.16,.22,'#ffffff',rough=.35)
for v in((0,0,1),(.89,0,.45),(-.72,-.53,.45),(.28,-.85,.45),(-.28,-.85,-.3),(.6,-.7,-.2)): 
    d=Vector(v).normalized()*.2; ball(8.3+d.x,-8.4+d.y,.16+d.z,.075,'#2d2350')
# RIGHT MIDDLE: workshop / my workspace and a stall
box(5.2,-3.6,-.08,3.6,1.9,.05,'#efe0c8',bev=.02)
for k in(-1.5,1.5):
    for y in(-.6,.6): box(5.2+k,-3.6+y,-.05,.1,.1,1.9 if y<0 else 2.15,'#9a6238',bev=.02)
for i in range(8): box(5.2-1.6+i*.457,-3.6,1.95,.457,1.75,.08,'#7b61e0' if i%2 else '#fff8ec',bev=.02,rx=.14)
box(5.2,-3.95,-.05,3.0,.55,.85,'#e3a45e',bev=.05); box(5.2,-3.95,.8,3.2,.7,.08,'#d28f48',bev=.03)
for i,c in enumerate(['#ff8a3d','#e6475c','#ffd75e','#62c76b']):
    box(4.1+i*.72,-3.98,.88,.6,.45,.12,'#c98d5a',bev=.03); [ball(4.1+i*.72+a,-3.98+b,1.05,.11,c) for a,b in((-.15,-.08),(.05,-.1),(.2,.05),(-.05,.1),(.0,0))]
text('MY SHOP',5.2,-4.24,.38,.32,'#4b3a86')
person(5.0,-3.15,rz=0,skin='#f0c39a',hair='#e2466e',style='long',top='#ffffff',legs='#3a55b8',apron='#1fae9b',arms='wave')
person(3.5,-5.0,rz=2.5,skin='#a86b43',hair='#3b2418',style='short',top='#ffc83d',legs='#1fae9b',arms='hold')
# RIGHT: recycling and solar bench
for i,c in enumerate(['#3b82f6','#3fae7a','#ffc83d']): box(9.6+i*.72,-3.2,-.08,.6,.6,.85,c,bev=.07); box(9.6+i*.72,-3.2,.77,.66,.66,.12,'#ffffff',bev=.04)
person(9.1,-4.0,rz=2.7,skin='#c98a5b',hair='#7b4a2a',style='bob',top='#8ccf58',legs='#3a55b8',arms='hold'); box(8.95,-3.6,.62,.34,.3,.3,'#d6a06a',bev=.02)
# street people
person(-4.7,1.1,rz=-.3,skin='#f0c39a',hair='#6b3b21',style='short',top='#ffffff',legs='#2d2350',hat='chef',apron='#ffffff',arms='wave')
person(-9.2,.95,rz=.2,skin='#8a5636',hair='#2d1b3d',style='bun',top='#bff0ea',legs='#bff0ea',arms='hip')
person(6.9,1.0,rz=-.2,skin='#e0a272',hair='#4b3a86',style='short',top='#7b61e0',legs='#2d2350',hat='top',arms='hip')
person(3.2,1.0,rz=.5,skin='#c98a5b',hair='#f0b429',style='curly',top='#ff7da0',legs='#3b82f6',arms='down',mouth='o')
# bus
b=empty(-7.0,-.95); box(0,0,.16,3.0,1.15,1.35,'#ffc83d',b,.2); box(0,0,.62,2.86,1.18,.52,'#8fd8f7',b,.08,rough=.12); [box(-1.0+i*.66,0,.6,.1,1.2,.56,'#ffc83d',b,.02) for i in range(4)]; box(0,-.58,.34,2.9,.05,.1,'#ff7a59',b,.01)
for x in(-.95,.95): [tube(x,y,.22-.09,.27,.18,'#2d2350',b,rot=(math.pi/2,0,0)) for y in(-.55,.55)]; tube(x,-.66,.17,.12,.1,'#ffffff',b,rot=(math.pi/2,0,0))
tube(-7.0,-.95,1.45,.02,.02,'#ffc83d')
for x,y in((-8.6,1.0),(-.5,1.0),(11.9,1.0),(-.3,-2.1),(2.9,-2.1),(-11.6,-2.1)): lamp(x,y)
for x,y in((12.2,-2.6),(3.0,-9.3),(-12.3,-8.9),(.0,-9.2)): tree(x,y,.95,R.choice(['#4fb65a','#8ccf58']))
for x,y in((-11.6,1.0),(-4.6,-8.9),(2.7,-3.4),(-10.6,-8.6),(11.4,-4.6),(-7.6,-8.8)): bush(x,y)
for i,(x,y,z) in enumerate(((-9.6,-6.5,2.35),(-9.2,-6.6,2.75),(5.9,-4.2,2.75),(5.5,-4.3,2.45),(8.5,-8.0,1.2))): coin(x,y,z,.2,rz=.3)
W,H,S=(int(a) for a in sys.argv[-3:]) 
shoot(sys.argv[-4],(0,-33,23),(0,-1.3,.2),46,W,H,S)
