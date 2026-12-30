import kit; from kit import *
REAL=sys.argv[-5]=='real'
reset(); light(3.0 if not REAL else 3.6,'#efe6ff' if not REAL else '#dfe6ee',.95 if not REAL else .6,(.75,.35,-.35) if not REAL else (.95,.45,-.3))
if REAL:
    # the same room with true-to-life colours, wood grain and woven cloth
    SW={'#e3a45e':('#8a5a33','wood'),'#d28f48':('#744a29','wood'),'#eec088':('#a87b4f','wood'),'#dca468':('#99693f','wood'),'#9fdcf2':('#cfd3cf','wall'),'#8ad0ea':('#c3c8c5','wall'),'#7b61e0':('#56606e','cloth'),'#6a50d0':('#4b5461','cloth'),'#ffc83d':('#b98a3a','cloth'),'#ff7da0':('#a8685c','cloth'),'#ffc4d6':('#b9ab98','cloth'),'#ffe3ec':('#cdc2b1','cloth'),'#fff8ec':('#e6e0d6','cloth'),'#ffffff':('#eeeae4',''),'#4fb65a':('#3f5f35',''),'#ff8a5c':('#a65f41',''),'#2d2350':('#26282c',''),'#1fae9b':('#4f7169','cloth'),'#ff7a59':('#9c4f3b','cloth'),'#3b82f6':('#42586e','cloth'),'#cfc7dc':('#8f8c88','')}
    base=kit.mat
    def mat(c,rough=.55,**k):
        if k.get('emit') or c not in SW: return base(c,rough,**k)
        n,t=SW[c]; m=base(n,{'wood':.42,'cloth':.95,'wall':.92}.get(t,.5),**k)
        nt=m.node_tree
        if t and not any(x.type=='TEX_NOISE' for x in nt.nodes):
            b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); no=nt.nodes.new('ShaderNodeTexNoise'); bu=nt.nodes.new('ShaderNodeBump')
            mp.inputs['Scale'].default_value={'wood':(9,1.1,9),'cloth':(60,60,60),'wall':(25,25,25)}[t]; no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=8
            nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],no.inputs['Vector']); nt.links.new(no.outputs[0],bu.inputs['Height']); bu.inputs['Strength'].default_value={'wood':.12,'cloth':.35,'wall':.06}[t]; nt.links.new(bu.outputs[0],b.inputs['Normal'])
            if t=='wood':
                r=nt.nodes.new('ShaderNodeValToRGB'); c0=b.inputs['Base Color'].default_value[:]; r.color_ramp.elements[0].position=.34; r.color_ramp.elements[1].position=.68
                r.color_ramp.elements[0].color=[x*.42 for x in c0[:3]]+[1]; r.color_ramp.elements[1].color=[min(1,x*1.35) for x in c0[:3]]+[1]; nt.links.new(no.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
        return m
    kit.mat=mat
box(0,0,-.2,7.4,5.2,.2,'#cfc7dc')
for i in range(12): box(-3.3+i*.6,0,0,.585,5.0,.04,'#dca468' if i%2 else '#eec088',bev=.008)
box(0,2.55,0,7.4,.14,3.3,'#9fdcf2'); box(-3.65,0,0,.14,5.2,3.3,'#8ad0ea')
box(0,2.46,.04,7.2,.05,.16,'#ffffff'); box(-3.56,0,.04,.05,5,.16,'#ffffff')
window(.1,2.46,1.35,1.7,1.35,None)
for k in(-1,1):
    for j in range(4): tube(.1+k*(1.0+j*.1),2.3,1.05,.075,1.85,'#ff7a59',r2=.055)
link((-1.4,2.3,2.92),(1.6,2.3,2.92),.03,'#d28f48')
# bed
box(-2.5,1.1,.18,1.7,2.6,.3,'#e3a45e',bev=.06); box(-2.5,1.1,.45,1.6,2.5,.32,'#fff8ec',bev=.12); box(-2.5,.65,.62,1.68,1.7,.24,'#3b82f6',bev=.11); box(-2.5,1.45,.68,1.7,.3,.2,'#ffffff',bev=.08); box(-2.5,2.36,.0,1.8,.14,1.35,'#d28f48',bev=.06); box(-2.5,1.95,.72,1.15,.5,.26,'#ffffff',bev=.12,rx=.25)
# desk and shelf: the work space
box(2.35,2.0,.78,2.2,.85,.09,'#e3a45e',bev=.03); [box(2.35+a,2.0+b,.04,.09,.09,.76,'#d28f48',bev=.02) for a in(-1,1) for b in(-.33,.33)]
box(2.3,2.15,.87,.4,.24,.04,'#2d2350',bev=.015); box(2.3,2.2,.9,.08,.06,.2,'#2d2350',bev=.02); box(2.3,2.18,1.06,1.05,.06,.64,'#2d2350',bev=.03); box(2.3,2.14,1.1,.95,.04,.56,'#8fd8f7',bev=.01,emit=.55); box(2.25,1.8,.87,.7,.22,.03,'#ffffff',bev=.012)
tube(3.1,2.1,.87,.13,.04,'#ffc83d'); link((3.1,2.1,.9),(3.25,2.15,1.35),.025,'#ffc83d'); link((3.25,2.15,1.35),(3.05,2.0,1.6),.025,'#ffc83d'); tube(3.0,1.96,1.45,.17,.2,'#ffc83d',r2=.07)
tube(2.3,1.05,.48,.33,.1,'#1fae9b',bev=.04); tube(2.3,1.05,.12,.04,.4,'#2d2350'); tube(2.3,1.05,.05,.3,.06,'#2d2350'); box(2.3,.75,.66,.62,.1,.62,'#1fae9b',bev=.05)
box(2.4,2.35,2.15,2.0,.32,.07,'#d28f48',bev=.02)
for i,(c,h) in enumerate((('#ff7da0',.42),('#1fae9b',.36),('#ffc83d',.45),('#3b82f6',.38),('#ff7a59',.42),('#7b61e0',.34))): box(1.6+i*.13,2.35,2.22,.11,.24,h,c,bev=.012)
tube(2.75,2.35,2.22,.1,.06,'#d28f48'); tube(2.75,2.35,2.28,.04,.12,'#ffc83d'); tube(2.75,2.35,2.38,.08,.2,'#ffc83d',r2=.15); ball(3.15,2.35,2.36,.14,'#ffffff')
# sofa corner, rug, plant, table
tube(.1,-.55,.045,1.45,.035,'#ffc4d6',v=64); tube(.1,-.55,.06,1.05,.035,'#ffe3ec',v=64)
box(-.15,1.05,.12,1.9,.85,.36,'#7b61e0',bev=.12); box(-.15,1.42,.25,1.9,.28,.72,'#6a50d0',bev=.12); [box(-.15+k*.95,1.05,.12,.26,.9,.62,'#6a50d0',bev=.11) for k in(-1,1)]; box(-.65,1.2,.5,.42,.16,.4,'#ffc83d',bev=.08,rx=-.3,ry=.2); box(.3,1.2,.5,.42,.16,.4,'#ff7da0',bev=.08,rx=-.3,ry=-.15)
tube(3.1,-.9,.04,.24,.4,'#ff8a5c',r2=.3); [ball(3.1+math.cos(a)*.2,-.9+math.sin(a)*.2,.85+.1*(k%2),.24,'#4fb65a',s=(.45,.45,1.5),rot=(math.sin(a)*-.4,math.cos(a)*.4,0)) for k,a in enumerate((0,1.05,2.1,3.15,4.2,5.2))]
box(-3.52,-.9,1.35,.06,1.1,.8,'#d28f48',bev=.02); box(-3.49,-.9,1.42,.05,.96,.66,'#ffffff',bev=.01); ball(-3.47,-.9,1.75,.2,'#2d2350',s=(.1,1,1))
box(-2.9,-1.2,.04,.8,1.3,.7,'#fff8ec',bev=.05); [box(-2.48,-1.5+j*.6,.12,.05,.52,.5,'#ff7da0' if j else '#ffc83d',bev=.02) for j in range(2)]
tube(.15,-.5,.5,.55,.07,'#e3a45e',v=48); tube(.15,-.5,.08,.07,.44,'#d28f48'); tube(.3,-.4,.57,.09,.14,'#1fae9b'); 
if not REAL:
    person(-1.15,-1.35,.05,rz=.35,s=1,skin='#c98a5b',num='7',arms='up',mouth='open')
    person(1.65,-1.2,.05,rz=-.35,s=1,skin='#f0c39a',hair='#e2466e',style='long',top='#ffc83d',legs='#1fae9b',arms='hold'); box(1.52,-1.56,.62,.5,.4,.4,'#d6a06a',bev=.03,rz=-.35)
W,H,S=(int(a) for a in sys.argv[-3:]); shoot(sys.argv[-4],(4.6,-11.5,6.6),(-.05,.25,1.0),50,W,H,S)
