#!/usr/bin/env python3
# The take picked of each, cleaned, into picks/ (one still each; the moves are made from the approved one's id in its book)
import os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
def load(n):
    p=f'{H}/{n}/stand.png' if os.path.isdir(f'{H}/{n}') else f'{H}/{n}.png'
    return Image.open(p).convert('RGBA')
def trim(im): return im.crop(im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
PICK={'hauler':'hauler_b','precentor':'precentor_e','roped':'roped_b','topiary1':'topiary1_e','topiary2':'topiary2_e','topiary3':'topiary3_e','topiary4':'topiary4_d','shotfirer':'shotfirer_b','hoistman':'hoistman_c','lid':'lid_b','shiftboss':'shiftboss_b'}
for k,n in PICK.items():
    im=trim(load(n)); px=im.load()
    if k=='hauler':   # a stray yellow cross on his shoulder, and yellow flecks: the grey of his stone
        for y in range(im.height):
            for x in range(im.width):
                r,g,b,a=px[x,y]
                if a and r>220 and g>150 and b<130: px[x,y]=hx('#8b9bb4')+(a,)
    if k=='lid':      # a skin on the water, not a dome: the hump's rows halved, and the cream a wet grey-green
        ramp=[hx(c) for c in ('#181425','#193c3e','#265c42','#3a4466','#5a6988','#8b9bb4')]
        for y in range(im.height):
            for x in range(im.width):
                r,g,b,a=px[x,y]
                if a<128: px[x,y]=(0,0,0,0); continue
                L=(r*3+g*5+b*2)/2550; px[x,y]=ramp[min(5,int(L*5.4))]+(255,)
        rim=next(y for y in range(im.height) if sum(px[x,y][3]>0 for x in range(im.width))>im.width*0.94)
        keep=[y for y in range(im.height) if y>=rim or y%3==0]; o=Image.new('RGBA',(im.width,len(keep)))
        for j,y in enumerate(keep): o.paste(im.crop((0,y,im.width,y+1)),(0,j))
        im=o
    trim(im).save(f'{H}/picks/{k}.png'); print(k,im.size)
