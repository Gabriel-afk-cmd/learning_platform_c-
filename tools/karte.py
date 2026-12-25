# Zeichnet die Inselkarte nach public/karte. Aufruf: python3 tools/karte.py (braucht pillow und numpy)
# basis.png: alle Inseln hell. nebel-<Welt>.png: liegt darüber, solange die Welt zu ist.
# kino-klein.png: das Kino, das auf jeder Insel stehen kann.
# kino.png: die kleine Kinoinsel, ein eigenes Bild, weil man sie anklicken kann. Ihr Platz steht in src/lib/worlds.ts.
import math, os, random, re
import numpy as np
from PIL import Image
W,H=320,186
rnd=random.Random(7); rs=np.random.RandomState(3)
hexc=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],np.uint8)
img=np.zeros((H,W,3),np.uint8); img[:]=hexc('#1f6fa8')
yy,xx=np.mgrid[0:H,0:W]
isl=[(44,140,38,26,'beach'),(98,66,39,26,'meadow'),(158,136,43,29,'hill'),(206,60,36,25,'arena'),(258,132,36,26,'city'),(289,50,27,22,'castle')]
def shape(cx,cy,rx,ry,seed,grow=0):
    r=random.Random(seed); ph=[r.random()*6.28 for _ in range(4)]
    a=np.arctan2((yy-cy)/ry,(xx-cx)/rx); d=np.hypot((xx-cx)/(rx+grow),(yy-cy)/(ry+grow))
    lim=1+.07*np.sin(3*a+ph[0])+.05*np.sin(5*a+ph[1])+.03*np.sin(9*a+ph[2])
    return d<lim
pal={'beach':('#f4d58a','#e9bf68','#6cbf5a','#c98a45'),'meadow':('#7ed063','#67bb52','#f4d58a','#8a5a3a'),
'hill':('#58b87a','#469f6a','#f4d58a','#6d5142'),'arena':('#ef9a62','#df8450','#f4d58a','#8f4a3a'),
'city':('#a98be0','#9476cf','#d9c7ff','#5b4391'),'castle':('#dfe9f5','#c5d5e8','#ffffff','#7a8dad')}
deep=np.zeros((H,W),bool)
for i,(cx,cy,rx,ry,k) in enumerate(isl):
    m=shape(cx,cy,rx,ry,i,11); img[m]=hexc('#2f8fc4')
for i,(cx,cy,rx,ry,k) in enumerate(isl):
    m=shape(cx,cy,rx,ry,i,6); img[m]=hexc('#4fb4d8')
# Wellen
for _ in range(330):
    x,y=rnd.randrange(2,W-6),rnd.randrange(2,H-2)
    base=img[y,x].copy()
    c={tuple(hexc('#1f6fa8')):'#2f83bd',tuple(hexc('#2f8fc4')):'#4aa5d6',tuple(hexc('#4fb4d8')):'#86d6ea'}.get(tuple(base))
    if c is None: continue
    img[y,x:x+rnd.choice((2,3,4))]=hexc(c)
for i,(cx,cy,rx,ry,k) in enumerate(isl):
    g,g2,edge,cliff=map(hexc,pal[k])
    m=shape(cx,cy,rx,ry,i)
    for d in range(6,0,-1):
        s=np.roll(m,d,0); img[s]=cliff if d>1 else (cliff*0.8).astype(np.uint8)
    foam=np.roll(m,7,0)&~np.roll(m,6,0); img[foam&(rs.rand(H,W)<.8)]=hexc('#d8f3fa')
    img[m]=edge
    inner=shape(cx,cy,rx,ry,i,-3); img[inner]=g
    img[inner&(rs.rand(H,W)<.07)]=g2
    img[inner&(((xx//3+yy//3)%7)==0)&(rs.rand(H,W)<.5)]=g2
def px(x,y,c):
    if 0<=x<W and 0<=y<H: img[int(y),int(x)]=hexc(c)
def spr(s,x,y,p):
    rows=s.strip('\n').split('\n')
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in p: px(x+i,y+j,p[ch])
def rect(x,y,w,h,c): img[y:y+h,x:x+w]=hexc(c)
tree="""
..ooo..
.oaabo.
oaaabbo
oaabbbo
obbbbbo
.obbbo.
..oto..
...t...
"""
T={'o':'#235c3c','a':'#5fd07a','b':'#349a58','t':'#6b432c'}
palm="""
.gg.gg..
ggggggg.
g..tgg.g
g..t...g
...t....
..tt....
..t.....
"""
P={'g':'#2f9a55','t':'#96623a'}
snow={'o':'#2f5a78','a':'#ffffff','b':'#9cc4de','t':'#5c4a55'}
for x,y in((22,126),(68,142),(12,150)): spr(palm,x,y,P)
# Zelt + Feuer
spr("""
.....r.....
....rwr....
...rrwrr...
..rrrwrrr..
.rrrwkwrrr.
rrrwkkkwrrr
""",38,121,{'r':'#e4483f','w':'#fff3d8','k':'#5b1f2b'})
for x,y in((66,56),(124,60),(127,72),(86,42),(118,82)): spr(tree,x,y,T)
# Spielfeld auf der Wiese
rect(94,43,26,15,'#12324a'); rect(95,44,24,13,'#1d5273')
for y in range(44,57,3): rect(107,y,1,2,'#bfe9f5')
rect(97,48,1,5,'#ffffff'); rect(117,46,1,5,'#ffffff')
# Hügel + Windmühle
def mount(x,y,h,c1,c2,c3):
    for j in range(h):
        for i in range(-j,j+1):
            px(x+i,y+j,c3 if j<h*.3 else (c1 if i<j*.2 else c2))
mount(140,122,13,'#8a7f8f','#6a6072','#ffffff'); mount(153,117,15,'#9a8f9f','#766b80','#ffffff')
rect(169,128,7,13,'#fff3d8'); rect(171,136,3,5,'#7a4a34'); rect(168,126,9,3,'#d9433f')
for d in range(1,10):
    for s in((1,1),(1,-1),(-1,1),(-1,-1)):
        px(172+s[0]*d,128+s[1]*d,'#ffffff'); 
        if d>3: px(173+s[0]*d,128+s[1]*d,'#b9d4e6')
for x,y in((142,140),(192,146),(156,140)): spr(tree,x,y,T)
# Arena
for a in np.linspace(0,6.28,260):
    for r,c in((1,'#7c2f3a'),(.9,'#ffd98f'),(.8,'#c9524a')): px(206+15*r*math.cos(a),46+8*r*math.sin(a),c)
rect(198,43,17,7,'#1746a8'); rect(206,43,1,7,'#ffffff')
for x in(190,221): rect(x,31,1,12,'#5b2a30'); rect(x+1,31,5,4,'#ffd23f' if x==190 else '#3fd0c9')
# Stadt
for x,h,c in((244,17,'#4a2f86'),(251,25,'#5a3a9c'),(258,15,'#3f2874'),(264,20,'#5a3a9c')):
    rect(x,127-h,7,h,c); rect(x,127-h,7,1,'#c9b2ff')
    for wy in range(130-h,125,3):
        for wx in(1,3,5):
            if rnd.random()<.7: px(x+wx,wy,rnd.choice(('#ffd23f','#ff7ab8','#6ff0e0')))
# Schloss
rect(277,33,24,13,'#8fa3c4'); 
for x in(274,286,298): rect(x,27,6,19,'#a9bbd8'); rect(x,27,6,1,'#e9f2ff'); 
for x in(274,286,298):
    for j in range(5): rect(x+j//2,26-j,6-2*(j//2),1,'#3d58c9')
    rect(x+3,17,1,5,'#5a4a6a'); rect(x+4,17,4,3,'#ffd23f')
rect(287,38,4,8,'#3a2f52')
for x,y in((266,44),(305,48)): spr(tree,x,y,snow)
# Brücken
def bridge(a,b):
    n=int(math.hypot(b[0]-a[0],b[1]-a[1]))
    for t in range(n+1):
        x=a[0]+(b[0]-a[0])*t/n; y=a[1]+(b[1]-a[1])*t/n+4*math.sin(math.pi*t/n)
        for o in range(-2,3): px(x,y+o,'#6b432c' if o in(-2,2) else('#c88d50' if t%3 else '#96623a'))
bridge((66,117),(80,90)); bridge((116,90),(136,110)); bridge((180,108),(194,86)); bridge((226,84),(240,107)); bridge((271,104),(281,74))
# Wege durch die Welten: die Punkte stehen in src/lib/worlds.ts, dort viermal so gross
def way(points):
    for a,b in zip(points,points[1:]):
        n=int(math.hypot(b[0]-a[0],b[1]-a[1]))
        for t in range(n):
            if t%4<2:
                x,y=a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n
                for o in (0,1): px(x,y+o,'#a8743f'); px(x+1,y+o,'#a8743f')
worlds=open(os.path.join(os.path.dirname(__file__),'..','src','lib','worlds.ts'),encoding='utf-8').read()
spots=[[(int(x)/4,int(y)/4) for x,y in re.findall(r'\[(\d+), (\d+)\]',s)] for s in re.findall(r'spots: \[(.+?)\], label',worlds)]
ends=[((66,117),(80,90)),((116,90),(136,110)),((180,108),(194,86)),((226,84),(240,107)),((271,104),(281,74))]
for i,s in enumerate(spots):
    way(([ends[i-1][1]] if i>0 else [])+s+([ends[i][0]] if i<len(ends) else []))
OUT=os.path.join(os.path.dirname(__file__),'..','public','karte')
save=lambda a,name: Image.fromarray(a).save(os.path.join(OUT,name),optimize=True)
def cloud(a,x,y,s=1):
    """Wolke auf ein RGBA-Bild"""
    def blob(parts,c,low=False):
        m=np.zeros((H,W),bool)
        for cx,cy,r in parts: m|=np.hypot(xx-(x+cx*s),(yy-(y+cy*s))*1.35)<r*s
        if low: m&=yy>y+5*s
        a[m]=[*hexc(c),255]
    blob(((0,0,6),(8,-3,8),(18,0,7),(9,3,7)),'#ffffff'); blob(((0,3,5),(9,5,7),(18,3,6)),'#c9dcec',True)
save(img,'basis.png')
SKY={2:((70,72,1),(104,48,.9),(96,80,.8)),3:((124,122,1),(160,146,1),(172,118,.8)),4:((176,76,1),(222,36,.9),(196,30,.8)),5:((228,150,1),(276,118,.9),(248,120,.8)),6:((268,66,.9),(292,34,.8))}
for w,clouds in SKY.items():
    cx,cy,rx,ry,k=isl[w-1]; m=shape(cx,cy,rx+6,ry+8,w-1,6)
    a=np.zeros((H,W,4),np.uint8); a[m]=[96,128,168,150]
    for x,y,s in clouds: cloud(a,x,y,s)
    save(a,f'nebel-{w}.png')
sky=np.zeros((H,W,4),np.uint8)
for x,y,s in ((14,24,.8),(150,26,.6),(100,176,.7)): cloud(sky,x,y,s)
save(sky,'wolken.png')
# Kinoinsel
KW,KH=52,50
kino=np.zeros((KH,KW,4),np.uint8)
ky,kx=np.mgrid[0:KH,0:KW]
def kshape(rx,ry,dy=0): return np.hypot((kx-26)/rx,(ky-37-dy)/ry)<1+.06*np.sin(3*np.arctan2(ky-37,kx-26)+1)
def fill(m,c): kino[m]=[*hexc(c),255]
def box(x,y,w,h,c): kino[y:y+h,x:x+w]=[*hexc(c),255]
fill(kshape(24,11.5),'#4fb4d8'); fill(kshape(20,8.5,3),'#d8f3fa')
for d in (3,2,1): fill(kshape(20,8.5,d),'#c98a45')
fill(kshape(20,8.5),'#e9bf68'); fill(kshape(18,7),'#f4d58a')
box(9,19,34,20,'#14233f'); box(10,20,32,18,'#a8323f'); box(10,20,32,1,'#d9534f')
for x in (12,38): box(x,23,2,15,'#7c2230')
box(16,23,20,10,'#14233f'); box(17,24,18,8,'#eaf6ff')
for i in range(4): box(24+i,25+i,1,7-2*i,'#1f6fa8')
box(22,34,8,4,'#14233f'); box(23,35,6,3,'#ffd23f'); box(24,38,4,4,'#d9534f')
box(6,5,40,13,'#14233f'); box(7,6,38,11,'#ffd23f'); box(9,8,34,7,'#14233f')
FONT={'K':('#..#','#.#.','##..','#.#.','#..#'),'I':('###','.#.','.#.','.#.','###'),'N':('#..#','##.#','#.##','#..#','#..#'),'O':('.##.','#..#','#..#','#..#','.##.')}
x=16
for ch in 'KINO':
    for j,row in enumerate(FONT[ch]):
        for i,c in enumerate(row):
            if c=='#': box(x+i,9+j,1,1,'#ffffff')
    x+=len(FONT[ch][0])+1+(ch!='O')
for i in range(8,45,3): box(i,6,1,1,'#fff7d9'); box(i,16,1,1,'#fff7d9')
box(12,18,2,1,'#14233f'); box(38,18,2,1,'#14233f')
save(kino,'kino.png')
# Kleines Kino für die Inseln
kino=np.zeros((20,22,4),np.uint8)
box(2,10,18,10,'#14233f'); box(3,10,16,9,'#a8323f'); box(3,10,2,9,'#7c2230'); box(17,10,2,9,'#7c2230')
box(6,12,10,6,'#14233f'); box(7,13,8,4,'#eaf6ff'); box(10,13,1,4,'#1f6fa8'); box(11,14,1,2,'#1f6fa8')
box(0,0,22,11,'#14233f'); box(1,1,20,9,'#ffd23f'); box(1,2,20,7,'#14233f')
x=2
for ch in 'KINO':
    for j,row in enumerate(FONT[ch]):
        for i,c in enumerate(row):
            if c=='#': box(x+i,3+j,1,1,'#ffffff')
    x+=len(FONT[ch][0])+1
save(kino,'kino-klein.png')
