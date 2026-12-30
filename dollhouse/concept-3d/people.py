from kit import *
reset(); light(2.6,'#efe6ff',.95,(.7,.25,-.5))
box(0,0,-.3,60,60,.3,'#cdbfff',bev=0,rough=.9)
P=[dict(skin='#f0c39a',hair='#6b3b21',style='short',top='#ffffff',legs='#2d2350',hat='chef',apron='#ff9d4d',arms='wave',mouth='open'),
dict(skin='#8a5636',hair='#1fae9b',style='hijab',top='#ffd75e',legs='#7b61e0',arms='hold'),
dict(skin='#c98a5b',num='7',arms='up',mouth='open'),
dict(skin='#e0a272',hair='#c25b2d',style='bun',top='#ff9d2e',legs='#3a55b8',hat='hard',arms='hip'),
dict(skin='#e0a272',hair='#4b3a86',style='short',top='#7b61e0',legs='#2d2350',hat='top',arms='hold',mouth='open'),
dict(skin='#f0c39a',hair='#e8e4ee',style='bob',top='#3fae7a',legs='#4b3a86',arms='wave')]
for i,p in enumerate(P): person(-3.5+i*1.4,0,rz=(.25-.1*i),**p)
tube(-2.05,-.38,.6,.17,.26,'#3b9de8'); box(2.0,-.38,.5,.4,.34,.36,'#ff7da0',bev=.04,rz=-.1); box(2.0,-.38,.5,.09,.36,.375,'#ffffff',bev=.01,rz=-.1); 
W,H,S=(int(a) for a in sys.argv[-3:]); shoot(sys.argv[-4],(0,-9.5,1.9),(0,0,.92),42,W,H,S)
