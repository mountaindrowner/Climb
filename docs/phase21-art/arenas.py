#!/usr/bin/env python3
# The eleven arenas, sketched to scale (docs/phase21-sheet.md, "Each its own arena"): 8 pixels to a tile, as in the game,
# with each miniboss and the hero stood in them. A plan of the space, not how it will be painted.
import os
from PIL import Image, ImageDraw
H=os.path.dirname(os.path.abspath(__file__)); P=H+'/picks/'; T=8
def spr(n,flip=False):
    im=Image.open(P+n+'.png' if n!='hero' else H+'/../../assets/side/mask_tall_c/stand.png').convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
    return im.transpose(0) if flip else im
class R:
    def __init__(s,w,h,rock,air):
        s.w,s.h=w,h; s.im=Image.new('RGBA',(w*T,h*T),rock); s.d=ImageDraw.Draw(s.im); s.rock,s.air_=rock,air
    def y(s,v): return (s.h-v)*T
    def box(s,x0,y0,x1,y1,c): s.d.rectangle((x0*T,s.y(y1+1),(x1+1)*T-1,s.y(y0)-1),fill=c)
    def air(s,*a): s.box(*a,s.air_)
    def solid(s,*a): s.box(*a,s.rock)
    def poly(s,p,c): s.d.polygon([(x*T,s.y(y)) for x,y in p],fill=c)
    def line(s,x0,y0,x1,y1,c,w=2): s.d.line((x0*T,s.y(y0),x1*T,s.y(y1)),fill=c,width=w)
    def ball(s,x,y,r,c,o=None): s.d.ellipse(((x-r)*T,s.y(y+r),(x+r)*T,s.y(y-r)),fill=c,outline=o,width=2)
    def put(s,n,x,y,flip=False):   # stood with its feet at row y, its middle at x
        i=spr(n,flip); s.im.alpha_composite(i,(max(0,int(x*T-i.width/2)),int(s.y(y)-i.height)))
W,D,I,LT,RD,GR,FI,WA='#733e39','#181425','#8b9bb4','#c0cbdc','#e43b44','#3e8948','#feae34','#0099db'
def hauler():
    r=R(80,23,'#3a4466','#262b44'); r.air(4,8,75,19); r.poly([(4,8),(76,8),(44,4),(36,4)],r.air_); r.air(36,3,43,8); r.box(36,3,43,3,WA)
    for x in (8,68): r.box(x,7,x+3,7,WA); r.box(x,8,x+3,8,W)
    r.put('hauler',26,5.4); r.line(23,12.4,31,12.4,W,3)
    for x in (22.5,31.5): r.line(x,12.4,x,8.6,LT,1); r.box(int(x)-1,7,int(x)+1,8,W)
    r.put('hero',52,5.2,True); r.air(0,8,3,14); return r
def precentor():
    r=R(80,23,'#3f2832','#262b44'); r.air(2,3,77,20); r.air(0,3,2,9)
    for k in range(3): r.box(6+k*2,3,14,3+k*2,W); r.box(65,3,73-k*2,3+k*2,W)
    r.box(74,3,76,7,'#b86f50'); r.put('precentor',58,3,True); r.line(55,3,55,13,I,2)
    for x in (24,31,38,45):
        i=Image.open(H+'/../../assets/side/px_acolyte/stand.png').convert('RGBA'); r.im.alpha_composite(i,(int(x*T-24),int(r.y(3)-i.getbbox()[3])))
    r.put('hero',11,8); return r
def roped():
    r=R(40,34,'#8b9bb4','#2a4a7a'); r.air(0,0,39,33); r.solid(0,0,3,9); r.solid(36,0,39,9)
    for a,b in ((4,12),(17,23),(28,35)): r.box(a,9,b,9,W)
    r.line(0,17,39,17,LT,1)
    for x,f in ((8,1),(20,0),(32,0)): r.put('roped',x,10,True)
    r.line(10,13,18,12.4,LT,2); r.line(22,13,30,12.4,LT,2); r.put('hero',2.2,10)
    for y in (24,27,30): r.line(4,y,16,y,'#c0cbdc',1); r.line(20,y-1,34,y-1,'#c0cbdc',1)
    return r
def vane():
    r=R(80,23,'#262b44','#193c5e'); r.air(0,0,79,22); r.box(3,5,76,6,W)
    for x in (9,28,50,69): r.box(x,0,x+1,18,'#5a6988'); r.line(x+1,18,x+(5 if x==28 else 1.2),10,LT,2); r.ball(x+(5 if x==28 else 1.2),9.6,.7,LT)
    r.box(39,7,40,13,I); r.line(31,15,49,14.4,LT,4); r.poly([(49,17),(54,14.4),(49,12)],RD); r.poly([(31,18),(26,19),(28,15),(26,12),(31,13)],LT)
    r.d.line([(70*T,0),(68.6*T,3*T),(70.6*T,5*T),(69.6*T,r.y(18))],fill='#fee761',width=3); r.put('hero',20,7); return r
def garden():
    r=R(80,46,'#5a3a3a','#e8b796'); r.air(4,4,75,45); r.box(3,3,76,3,GR)
    for x in (20,56): r.box(x,4,x+3,20,'#733e39'); r.box(x-1,21,x+4,21,'#b86f50')
    r.box(4,28,14,28,'#b86f50'); r.box(65,28,75,28,'#b86f50')
    r.poly([(27,4),(33,4),(31,9),(34,14),(26,14),(29,9)],'#265c42'); r.ball(39,8,3.4,'#265c42'); r.poly([(40,10),(45,13),(41,6)],'#265c42'); r.poly([(65,4),(73,4),(73,8),(68,8),(68,14),(65,14)],'#265c42'); r.poly([(48,4),(53,4),(51,16),(50,16)],'#265c42')
    r.put('topiary4',12.5,4); r.put('topiary1',34,22.1); r.put('hero',22,22,True); r.solid(33,0,33,0); return r
def powder():
    r=R(40,23,'#3e2731','#181425'); r.air(2,5,37,20)
    for x in (6,17,28): r.air(x,2,x+5,4)
    for x in (3,14.6,26): r.box(int(x),5,int(x)+1,20,W); r.box(int(x)-1,19,int(x)+3,20,W)
    r.put('shotfirer',35,5,True); r.box(24,5,25,6,RD); r.line(31,5.2,26,5.4,FI,2); r.ball(30.6,5.5,.5,'#fee761'); r.put('hero',9,2); return r
def winding():
    r=R(40,46,'#3a2f2f','#181425'); r.air(8,0,31,44); r.box(8,0,31,2,WA); r.air(0,3,8,9); r.ball(20,41.5,2.6,None,I)
    r.box(23,28,31,28,W); r.put('hoistman',27.5,29,True)
    for x,y in ((8,8),(27,14),(8,20)): r.box(x,y,x+4,y,'#5a6988')
    r.line(17.6,41.5,17.6,19,LT,2); r.poly([(14.4,19),(20.8,19),(20,14),(15.2,14)],'#5a6988'); r.put('hero',17.6,15.4); r.poly([(14.6,17.4),(20.6,17.4),(20,14),(15.2,14)],'#5a6988'); return r
def ring():
    r=R(80,46,'#262b44','#0b1020')
    for b in ((4,3,75,9),(4,36,75,42),(4,3,10,42),(69,3,75,42),(22,19,57,26),(22,3,27,26),(52,19,57,42)): r.air(*b)
    for x,y,l in ((7,9,1),(72,9,0),(7,42,1),(72,42,1),(24.5,26,0),(54.5,26,1)):
        if l: r.ball(x,y-1.5,3.4,'#5a4a2a')
        r.ball(x,y-1.5,1,FI if l else '#5a6988')
    r.ball(63,6.2,3,'#5a6988')
    for a,b in ((61.5,7),(64,8),(63,5),(65,5.6)): r.poly([(a,b),(a+.8,b+1.6),(a+1.4,b)],'#2ce8f5')
    r.put('hero',36,3); return r
def dome():
    r=R(80,23,'#193c3e','#0b1a24'); r.air(3,1,76,21); r.box(3,1,76,11,'#124e5c'); r.box(3,1,11,12,r.rock); r.box(68,1,76,12,r.rock)
    for x in (24,40,56): r.ball(x,1.8,3.2,'#1f6f5f'); r.ball(x,1.8,.7,'#63c74d')
    i=spr('lid'); r.im.alpha_composite(i,(int(40*T-i.width/2),int(r.y(12.6)))); r.put('hero',7,13); r.put('hero',29,3.4); return r
def yard():
    r=R(80,23,'#3a2f2f','#181425'); r.air(2,3,77,20); r.air(0,12,3,18); r.box(2,11,44,11,r.rock); r.poly([(45,12),(45,11),(62,3),(65,3)],r.rock); r.air(66,0,74,3)
    r.line(2,12.1,45,12.1,I,3); r.line(45,12.1,64,3.1,I,3); r.line(4,3.1,65,3.1,I,3); r.line(24,3.1,8,5.4,I,3); r.box(5,3,7,8,RD)
    for x,y in ((44,12),(25,3)): r.line(x,y,x+1.6,y+3.4,LT,3); r.ball(x+1.6,y+3.6,.6,RD)
    r.put('shiftboss',34,5.4,True); r.box(30,4,37,7,W); r.ball(31.5,3.8,.9,I); r.ball(35.6,3.8,.9,I); r.put('hero',16,3); return r
def dark():
    r=R(80,46,'#1b1b3a','#07070f'); r.d.pieslice((4*T,r.y(42),76*T,r.y(42)+78*T),180,360,fill=r.air_); r.air(4,3,75,6); r.air(76,8,79,14)
    for x,y in ((6,10),(12,18),(20,25),(62,18),(70,9),(53,25)): r.box(x,y,x+6,y,'#3a4466')
    r.poly([(40,30),(20,3),(31,3)],'#16162c'); r.line(40,42,40,33,I,2)
    for x,y in ((8,3.3),(14,3.3),(37,3.3),(44,3.3),(51,3.3),(58,3.3),(66,3.3),(9,11.3),(15,19.3),(64,19.3),(72,10.3),(56,26.3)): r.line(40,30,x,y,'#6b5a1e',1); r.ball(x,y,.8,'#fee761')
    r.ball(40,30,3.6,'#b86f50',FI); r.box(37,27,38,28,'#fee761'); r.put('hero',26,3); return r
A=[('The Draw-house: the Hauler (Roots)',hauler),('The Chapter-house: the Precentor (Cloister)',precentor),('The rope bridge: the Roped (Spires)',roped),('The powder-room: the Shot-firer (Hollow)',powder),('The Vane deck: the Weathercock (Tempest)',vane),('The great dome: the Lid (Flooded Levels)',dome),('The walled garden: the Topiary (Gardens)',garden),('The shunting yard: the Shift-boss (Workings)',yard),('The ring: the Geode (Vein)',ring),('The winding-shaft: the Hoistman (Great Shaft)',winding),('The dark room: the Night-Lantern (Firmament)',dark)]
# in rows that fit
ROWS=[[0,1],[4,5],[7,2,3],[6,8],[10,9]]; g=16; cap=26
ims=[(n,f()) for n,f in A]; w=max(sum(ims[i][1].im.width+g for i in r)+g for r in ROWS); h=sum(max(ims[i][1].im.height for i in r)+cap+g for r in ROWS)+g
o=Image.new('RGBA',(w,h),(13,11,18,255)); d=ImageDraw.Draw(o); y=g
for r in ROWS:
    x=g; m=max(ims[i][1].im.height for i in r)
    for i in r: n,q=ims[i]; d.text((x,y),n,fill='white',font_size=17); o.paste(q.im,(x,y+cap)); x+=q.im.width+g
    y+=m+cap+g
o.convert('RGB').save(H+'/the-arenas.png',optimize=True); print(o.size)
