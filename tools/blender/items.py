from lib import *
import lib

def arc_outline(r_out, r_in, a0, a1, n=14):
    """polygon (x,z) of a crescent between two radii."""
    o = [(r_out*math.cos(a0+(a1-a0)*i/n), r_out*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
    i_ = [(r_in*math.cos(a1-(a1-a0)*i/n), r_in*math.sin(a1-(a1-a0)*i/n)) for i in range(n+1)]
    return o + i_

def grip(z0, n=6, gap=1.9, r=1.5):
    lathe('grip', [(0.01,0),(r*0.9,0.4),(r,3),(r*0.9,n*gap),(0.01,n*gap+0.4)], 'leather', seg=20, loc=(0,0,z0))
    for i in range(n): prim('torus', 'gold', (0,0,z0+1+i*gap), r=r+0.05, t=0.2, seg=24, mseg=8)

def pommel(z, mat='gold', gm='glow'):
    lathe('pommel', [(0.01,-1.5),(2.1,-0.6),(2.8,1),(2.1,3),(0.01,3.5)], mat, seg=28, loc=(0,0,z))
    gem(M(gm), (0,-2.3,z+1.4), 0.8, (1,0.5,1))

def blade_outline(w, h, tip, curve=0.0, base=0.0, n=14):
    L = []; R = []
    for i in range(n+1):
        t = i/n; z = base + h*t; half = w*(1-0.35*t)*(1 if t < 0.8 else (1-(t-0.8)/0.2*0.9)); sh = curve*t*t*h
        L.append((-half+sh, z)); R.append((half+sh, z))
    return L + [(curve*h+0.0, base+h+tip)] if False else [p for p in L] + [(curve*h, base+h+tip)] + R[::-1]

# ---------------- weapons ----------------
def schattenklinge():
    pts = [(-1.8,20),(1.8,20),(2.0,26),(1.9,50),(1.2,62),(0,70),(-1.1,64),(-1.7,50),(-1.9,26)]
    prism('blade', pts, 0.55, 'dark', bw=0.14)
    prism('edge', [(1.7,22),(1.95,24),(1.85,50),(1.1,61),(0.2,67),(1.1,50)], 0.62, 'glow', bw=0.05, seg=2)
    prism('fuller', [(-0.3,24),(0.3,24),(0.3,58),(0,63),(-0.3,58)], 0.7, 'steel2', bw=0.05)
    for i, z in enumerate((30, 38, 46)): prism('nick%d' % i, [(-2.1,z),(-1.5,z+0.8),(-1.5,z+1.6),(-2.1,z+2.4)], 0.7, 'dark', bw=0.04)
    prism('guard', [(-10,21),(-9,26),(-4,24.2),(0,25.6),(4,24.2),(9,26),(10,21),(6,19.4),(0,18.4),(-6,19.4)], 2.2, 'gold', bw=0.35)
    gem(M('gem'), (0,-1.4,21.6), 1.2, (1,0.6,1.4))
    for s in (-1,1): gem(M('glow'), (s*8,-1.3,22.4), 0.55, (1,0.6,1))
    grip(3, 8); pommel(1.0)
def frostzahn():
    pts = []
    n = 18
    for i in range(n+1):
        t = i/n; a = -0.1 + t*1.1; x = -22*(1-math.cos(a*1.3)); z = 18 + 46*math.sin(a*1.35)*t**0.5
        pts.append((x+(1.6*(1-t)+0.2)*1, z))
    inner = [(x-(8.0*(1-t)**0.8+0.2), z-0.0) for (x, z), t in zip(pts, [i/n for i in range(n+1)])]
    outline = pts + inner[::-1]
    prism('fang', outline, 1.2, 'bone', bw=0.22, seg=3, rot=(0,0,0))
    prism('vein', [(p[0]-1.4, p[1]) for p in pts[2:12]] + [(p[0]-2.4, p[1]) for p in pts[11:1:-1]], 1.35, 'glow', bw=0.05, seg=2)
    lathe('collar', [(0.01,0),(3.4,0),(3.8,2),(3.2,5),(0.01,5.4)], 'steel2', seg=24, loc=(-1,0,16), scale=(1,0.6,1))
    for i in range(8): prim('cone', 'bone', (-0.6,-0.9,17+i*0.6), (0,0,0), (1,1,1), r=0.35, d=1.1, seg=6)
    grip(2.5, 7, 1.8, 1.3); pommel(0.8, 'steel2')
def donnerfaust():
    lathe('shaft', [(0.01,0),(1.4,0),(1.6,4),(1.4,40),(1.7,48),(0.01,48.5)], 'dark', seg=20, loc=(0,0,0))
    for i in range(10): prim('torus', 'gold', (0,0,4+i*3.8), r=1.65, t=0.2, seg=24, mseg=8)
    lathe('head', [(0.01,0),(3.4,0.4),(4.6,3),(5.0,7),(4.6,11),(3.2,14),(0.01,14.8)], 'steel', seg=32, loc=(0,0,46), sub=0)
    for i in range(8):
        a = i*PI/4; prism('flange%d' % i, [(0,-0.5),(3.6,1.4),(8.2,7.0),(3.6,12.8),(0,12.0)], 0.9, 'steel2', bw=0.25, loc=(math.cos(a)*3.8, math.sin(a)*3.8, 46.6), rot=(PI/2, 0, a+PI/2), scale=(1,1,1))
    lathe('cap', [(0.01,0),(2.2,0),(1.6,2),(0.01,3.5)], 'gold', seg=20, loc=(0,0,60.4))
    prism('bolt', [(0,0),(2.6,1),(1.2,1.2),(3.4,4.2),(0.4,2.8),(1.6,2.6)], 0.6, 'glow', bw=0.06, loc=(-1.4,-5.0,51), rot=(0,0,0), scale=(1.2,1,1.4))
    pommel(-1.2, 'steel2')
def glutspeer():
    lathe('shaft', [(0.01,0),(1.0,0),(1.2,60),(1.0,84),(0.01,84.2)], 'leather', seg=16, loc=(0,0,0))
    for z in (10, 30, 60): prim('torus', 'gold', (0,0,z), r=1.3, t=0.28, seg=24, mseg=8)
    lathe('socket', [(0.01,0),(2.0,0),(2.2,3),(1.5,6),(0.01,6.4)], 'gold', seg=24, loc=(0,0,84))
    prism('blade', [(0,88),(3.4,92),(5.0,100),(4.4,110),(2.4,120),(0,132),(-2.4,120),(-4.4,110),(-5.0,100),(-3.4,92)], 0.9, 'steel', bw=0.3, seg=3)
    prism('core', [(0,95),(1.6,100),(1.4,112),(0,124),(-1.4,112),(-1.6,100)], 1.2, 'glow', bw=0.1, seg=2)
    for s in (-1,1): prism('barb', [(s*3,90),(s*8,86),(s*6.5,93),(s*4,95)], 0.8, 'steel2', bw=0.2)
    lathe('tassel', [(0.01,0),(0.9,0),(1.4,-4),(0.9,-8),(0.01,-9)], 'cloth', seg=12, loc=(0,0,1))
def nachtsichel():
    lathe('shaft', [(0.01,0),(1.1,0),(1.2,70),(1.0,100),(0.01,100.2)], 'dark', seg=16)
    for z in (6, 24, 52, 80): prim('torus', 'gold', (0,0,z), r=1.35, t=0.26, seg=24, mseg=8)
    lathe('top', [(0.01,0),(1.9,0),(2.6,3),(1.8,6),(0.01,7)], 'gold', seg=20, loc=(0,0,100))
    # blade: big crescent (x,z), attached at top, curving left
    O = []; I = []; n = 22
    for i in range(n+1):
        t = i/n; a = PI*0.5 + t*PI*0.78
        O.append((-6 + 26*math.cos(a), 104 + 26*math.sin(a)*0.9)); I.append((-6 + (26-11*(1-t)**0.6-0.3)*math.cos(a), 104 + (26-11*(1-t)**0.6-0.3)*math.sin(a)*0.9))
    prism('blade', O + I[::-1], 0.8, 'steel', bw=0.22, seg=3)
    prism('edge', [(p[0]-0.6, p[1]) for p in O[3:20]] + [(p[0]+0.6, p[1]-0.4) for p in I[19:3:-1]], 0.9, 'glow', bw=0.05, seg=2)
    gem(M('gem'), (0,-1.2,103), 1.2, (1,0.7,1))
    lathe('pommel', [(0.01,0),(1.7,0),(1.2,-3),(0.01,-4.5)], 'steel2', seg=16, loc=(0,0,0))

# ---------------- armor ----------------
def torso(mat, sh=11, w=15, d=9, flare=0.0):
    secs = [(0, w*0.86, d*0.82, 0, 0), (6, w*0.82, d*0.8, 0, 0), (14, w*0.86, d*0.85, 0, 0), (24, w*1.0, d*0.92, 0, 0), (32, w*1.05+1, d*0.9, 0, 0), (38, w*0.7, d*0.7, 0, 0), (41, w*0.34, d*0.45, 0, 0)]
    return loft('torso', [(z, rx, ry, cx, cy) for z, rx, ry, cx, cy in secs], mat, n=36, sub=1, power=2.6)
def pauldron(s, mat, r=7.5, z=33):
    prim('sphere', mat, (s*(15.5), 0, z), (0, 0, s*0.4), (1.0, 0.95, 0.62), r=r, seg=28, rings=14)
    lathe('rim%d' % s, [(0.01,0),(7.6,0),(7.8,0.8),(7.0,1.2),(0.01,1.2)], 'gold', seg=24, loc=(s*18, 0, z-3.6), rot=(0, s*0.75, 0))
def belt(z=6, w=15.6, d=9.2, mat='leather'):
    loft('belt', [(z-1.6, w*0.84, d*0.8, 0, 0), (z+1.6, w*0.84, d*0.8, 0, 0)], mat, n=36, sub=0, power=2.6)
    prism('buckle', [(-2.4,z-1.8),(2.4,z-1.8),(2.4,z+1.8),(-2.4,z+1.8)], 1.0, 'gold', bw=0.3, loc=(0,-d*0.8-0.2,0))
def aschenpanzer():
    torso('steel2'); pauldron(1, 'steel2'); pauldron(-1, 'steel2'); belt(6)
    for z in (14, 20, 26): loft('plate', [(z, 15*0.92, 9*0.9, 0, 0), (z+3.2, 15*0.94, 9*0.92, 0, 0)], 'steel', n=36, sub=0, power=2.6)
    gem(M('glow'), (0,-8.6,22), 2.6, (1,0.6,1.6))
    prism('ridge', [(-0.8,10),(0.8,10),(0.8,36),(-0.8,36)], 0.8, 'steel', bw=0.3, loc=(0,-8.0,0))
    for s in (-1, 1):
        for z in (16, 24): prim('sphere', 'gold', (s*9, -7.4, z), r=0.7, seg=10, rings=6)
    loft('burn', [(0, 12.9, 7.4, 0, 0), (3, 12.6, 7.3, 0, 0)], 'dark', n=36, sub=0, power=2.6)
def wolfsfell():
    torso('steel'); pauldron(1, 'fur'); pauldron(-1, 'fur'); belt(6)
    loft('collar', [(32, 14.5, 9.8, 0, 0), (36, 13.5, 9.8, 0, 0), (40, 9.4, 7.8, 0, 0)], 'fur', n=40, sub=1, power=2.0, disp=(0.5, 0.6))
    for i in range(14):
        a = PI*0.15 + i/13*PI*0.7; prim('cone', 'fur', (math.cos(a+PI)*13.5, math.sin(a+PI)*9.0+(-0.2), 36), (0.4, 0, 0), (1, 1, 1), r=1.5, d=4, seg=6)
    prism('plate', [(-8,14),(8,14),(7,28),(0,31),(-7,28)], 1.2, 'steel2', bw=0.3, loc=(0,-8.2,0))
    for i in range(5): prism('claw%d' % i, [(0,0),(1.2,-0.2),(0.2,6)], 0.9, 'bone', bw=0.2, loc=(-6+3*i,-9.2,16))
    gem(M('glow'), (0,-9.2,23), 1.5, (1,0.6,1))
def runenwams():
    torso('cloth'); pauldron(1, 'cloth', 6.8); pauldron(-1, 'cloth', 6.8); belt(6, mat='dark')
    prim('torus', 'glow', (0,-8.6,25), (PI/2-0.1,0,0), (1,1.0,1), r=4.5, t=0.38, seg=36, mseg=8)
    prism('rune1', [(-0.4,12),(0.4,12),(0.4,36),(-0.4,36)], 0.7, 'glow', bw=0.15, loc=(0,-8.4,0))
    prism('rune2', [(-3.4,18),(3.4,18),(3.4,18.8),(-3.4,18.8)], 0.7, 'glow', bw=0.1, loc=(0,-8.4,0))
    prism('rune3', [(-5,30),(5,30),(5,30.8),(-5,30.8)], 0.7, 'glow', bw=0.1, loc=(0,-8.2,0))
    loft('trim', [(36, 14.2, 9.6, 0, 0), (37.6, 13.6, 9.4, 0, 0)], 'gold', n=40, sub=0, power=2.4)
    loft('hem', [(-0.5, 13.4, 7.7, 0, 0), (1.5, 13.0, 7.5, 0, 0)], 'gold', n=40, sub=0, power=2.4)
def eisenhaut():
    torso('steel'); pauldron(1, 'steel', 8.5); pauldron(-1, 'steel', 8.5); belt(6, mat='dark')
    for z in (10, 16, 22, 28):
        loft('band', [(z, 15.4*(0.86+(z/50)*0.2), 9.4*0.9, 0, 0), (z+2.8, 15.5*(0.88+(z/50)*0.2), 9.4*0.9, 0, 0)], 'steel2', n=36, sub=0, power=2.6)
    for z in (11.4, 17.4, 23.4, 29.4):
        for a in (-0.9, -0.45, 0, 0.45, 0.9): prim('sphere', 'gold', (math.sin(a)*14.6, -math.cos(a)*8.6, z), r=0.6, seg=10, rings=6)
    gem(M('glow'), (0,-9.6,36), 1.6, (1,0.5,1))
def mondgewand():
    loft('robe', [(-2, 17, 11, 0, 0), (4, 15, 9.6, 0, 0), (12, 12.4, 8.0, 0, 0), (22, 13.4, 8.6, 0, 0), (32, 14.6, 9.0, 0, 0), (38, 9.6, 7.0, 0, 0), (41, 4.6, 4.6, 0, 0)], 'cloth', n=36, sub=1, power=2.2)
    pauldron(1, 'cloth', 6.2); pauldron(-1, 'cloth', 6.2)
    O = arc_outline(5.4, 3.6, -0.5, 3.64, 16); prism('moon', O, 0.7, 'glow', bw=0.15, loc=(0,-10.2,25), rot=(0,0,0), scale=(1,1,1))
    belt(11, 12.4, 8, 'gold')
    for s in (-1, 1): prism('sash%d' % s, [(0,0),(1.6,0),(2.4,-16),(0.8,-18),(-0.4,-14)], 0.8, 'gold', bw=0.2, loc=(s*3.2, -8.6, 36), rot=(0,0,0))
    loft('hemtrim', [(-2, 17.1, 11.1, 0, 0), (-0.6, 16.6, 10.9, 0, 0)], 'gold', n=40, sub=0, power=2.2)

# ---------------- helmets ----------------
def helm_dome(mat, r=13, h=15, w=1.0):
    return loft('dome', [(-12, r*0.86, r*0.9, 0, 0), (-4, r*1.0, r*1.04, 0, 0), (5, r*1.02, r*1.04, 0, 0), (13, r*0.8, r*0.85, 0, 0), (h+6, r*0.38, r*0.4, 0, 0), (h+8.5, 0.01, 0.01, 0, 0)], mat, n=36, sub=1, power=2.1, cap=False)
def falkenhelm():
    helm_dome('steel', 12.5, 14)
    prism('visor', [(-8,-4),(8,-4),(7,3),(0,6),(-7,3)], 2.0, 'dark', bw=0.4, loc=(0,-12.6,0))
    prism('eye', [(-6,-0.5),(-1,0.4),(-1,1.6),(-6,1.2)], 0.8, 'glow', bw=0.05, loc=(0,-13.9,0)); prism('eye2', [(6,-0.5),(1,0.4),(1,1.6),(6,1.2)], 0.8, 'glow', bw=0.05, loc=(0,-13.9,0))
    prism('beak', [(-1.6,6),(1.6,6),(0,-3)], 3.0, 'gold', bw=0.3, loc=(0,-14.5,4), rot=(0.2,0,0))
    for s in (-1, 1):
        for i, (dz, dx) in enumerate(((0, 0), (-2.5, 2), (-5, 3.5))):
            prism('wing%d%d' % (s, i), [(0,0),(14,3+i*-0.4),(22,-2-i*2),(8,-4-i)], 1.2, 'steel2', bw=0.25, loc=(s*12.2+s*dx, 0, 4+dz), rot=(0,0,0), scale=(s,1,1))
    prism('crest', [(0,0),(2,6),(0,16),(-2,6)], 1.0, 'gold', bw=0.2, loc=(0,0,23), rot=(0,0,0))
def schaedelreif():
    loft('skull', [(-8, 9.5, 9.5, 0, 0), (-2, 11, 11, 0, 0), (6, 13, 12.5, 0, 0), (13, 11, 11, 0, 0), (19, 6, 6, 0, 0), (21, 0.01, 0.01, 0, 0)], 'bone', n=36, sub=1, power=2.0, cap=False, disp=(0.18, 0.5))
    for s in (-1, 1):
        prim('sphere', 'dark', (s*5.2, -11.0, 2.0), (0, 0, 0), (1, 0.5, 1.1), r=3.2, seg=20, rings=12)
        gem(M('glow'), (s*5.2, -12.2, 2.2), 0.9, (1,0.6,1))
    prism('nose', [(0,0),(1.5,-4),(-1.5,-4)], 1.2, 'dark', bw=0.1, loc=(0,-11.3,-2))
    loft('jaw', [(-14, 8, 6.5, 0, -3.5), (-10, 9.6, 8, 0, -2.5), (-8, 9.6, 8.6, 0, -1.2)], 'bone', n=30, sub=1, power=2.0)
    for i in range(7): prim('box', 'bone', (-5.4+i*1.8, -9.6, -11.4), r=1, scale=(1.3, 1.0, 2.3), bw=0.2)
    loft('band', [(5, 13.4, 13, 0, 0), (7.4, 13.2, 12.8, 0, 0)], 'gold', n=40, sub=0, power=2.1)
    for i in range(5):
        a = -0.5 + i*0.25; gem(M('gem'), (math.sin(a)*13.4, -math.cos(a)*13.0, 6.2), 0.9)
def dunkelkrone():
    lathe('base', [(11.2,0),(12.0,0.5),(12.4,4),(11.6,8),(10.8,8.5),(10.8,7.5),(11.2,4),(10.6,0.8)], 'gold', seg=48)
    for i in range(7):
        a = i*2*PI/7; x, y = math.cos(a)*11.4, math.sin(a)*11.4
        tall = 12 + (i % 2) * 5
        lathe('spike%d' % i, [(0.01,0),(2.2,0),(2.0,2),(1.0,tall*0.7),(0.01,tall)], 'steel', seg=12, loc=(x, y, 7.5), rot=(0, 0, 0))
        gem(M('glow'), (x*1.03, y*1.03, 7.5+tall+0.8), 1.1)
    for i in range(7):
        a = (i+0.5)*2*PI/7; gem(M('gem'), (math.cos(a)*12.4, math.sin(a)*12.4, 3.6), 1.0, (1,1,1.5), (0,0,a))
    lathe('cap', [(0.01,0),(10,0),(9.2,-4),(6,-8),(0.01,-10)], 'cloth', seg=40, loc=(0,0,3), scale=(1,1,0.8))
def sturmhaube():
    helm_dome('steel2', 13.5, 14)
    prism('visor', [(-8.6,-3),(8.6,-3),(8,2.4),(0,4.4),(-8,2.4)], 2.0, 'dark', bw=0.4, loc=(0,-12.6,0))
    prism('slit', [(-6,-0.5),(6,-0.5),(6,0.9),(-6,0.9)], 0.7, 'glow', bw=0.06, loc=(0,-13.7,0))
    prism('fin', [(-0.2,0),(-8,6),(-14,22),(-3,16),(3,26),(5,12),(12,4)], 1.6, 'steel', bw=0.3, loc=(0,0,12), rot=(0,0,PI/2))
    for s in (-1,1): prism('wing%d'%s, [(0,0),(-4,10),(-12,20),(-6,6),(-14,4),(-4,-4)], 1.2, 'steel', bw=0.25, loc=(s*13.5, 0, -2), scale=(s,1,1))
    loft('rim', [(-13, 14.8, 12.4, 0, 0.6), (-11.2, 14.8, 12.4, 0, 0.6)], 'gold', n=40, sub=0, power=2.0)
def waechtermaske():
    pts = [(-13,14),(-10,19),(0,22),(10,19),(13,14),(12,2),(8,-7),(3,-13),(0,-14),(-3,-13),(-8,-7),(-12,2)]
    prism('mask', pts, 2.6, 'steel2', bw=0.7, seg=4, loc=(0,0,0))
    prism('brow', [(-12,10),(-2,6.6),(-2,8.6),(-12,13)], 1.4, 'dark', bw=0.3, loc=(0,-1.8,0)); prism('brow2', [(12,10),(2,6.6),(2,8.6),(12,13)], 1.4, 'dark', bw=0.3, loc=(0,-1.8,0))
    prism('eyeL', [(-10,8.2),(-3,6.2),(-3,8.0),(-9.6,9.8)], 0.8, 'glow', bw=0.05, loc=(0,-2.0,0)); prism('eyeR', [(10,8.2),(3,6.2),(3,8.0),(9.6,9.8)], 0.8, 'glow', bw=0.05, loc=(0,-2.0,0))
    prism('ridge', [(-0.9,-12),(0.9,-12),(1.6,18),(-1.6,18)], 1.2, 'steel', bw=0.35, loc=(0,-2.2,0))
    prism('cheekL', [(-11,2),(-5,-3),(-4,-9),(-9,-3)], 0.9, 'dark', bw=0.2, loc=(0,-1.9,0)); prism('cheekR', [(11,2),(5,-3),(4,-9),(9,-3)], 0.9, 'dark', bw=0.2, loc=(0,-1.9,0))
    gem(M('gem'), (0,-3.6,16.5), 1.3, (1,0.6,1.3))
    for s in (-1, 1): prim('cyl', 'leather', (s*12.8, 0.5, 8), (0, PI/2, 0), r=0.9, d=1.6, seg=12)

# ---------------- boots ----------------
def boot(mat, shaft_h=26, sole='dark'):
    # shaft along Z
    loft('shaft', [(2, 8.0, 8.6, 0, 1), (9, 7.6, 8.2, 0, 1), (18, 7.8, 8.2, 0, 1), (shaft_h, 8.6, 9.0, 0, 1), (shaft_h+1.8, 8.9, 9.3, 0, 1)], mat, n=32, sub=1, power=2.2, cap=False)
    loft('cuff', [(shaft_h, 8.8, 9.2, 0, 1), (shaft_h+2.6, 9.2, 9.6, 0, 1)], mat, n=32, sub=1, power=2.2, cap=False)
    loft('inside', [(shaft_h+1.2, 7.6, 8.0, 0, 1), (shaft_h+1.4, 7.6, 8.0, 0, 1)], 'dark', n=32, sub=0, power=2.2)
    # foot along -Y
    loft('foot', [(-8, 6.4, 3.4, 0, 0), (-2, 7.6, 5.6, 0, 0), (6, 7.8, 5.2, 0, 0), (13, 7.0, 3.8, 0, 0), (19, 5.0, 2.6, 0, 0), (22, 2.6, 1.8, 0, 0), (23, 0.01, 0.01, 0, 0)], mat, n=28, sub=1, power=2.0, loc=(0,0,4.6), rot=(PI/2,0,0), cap=False)
    loft('sole', [(-8.4, 6.8, 1.2, 0, 0), (-2, 8.0, 1.4, 0, 0), (10, 8.0, 1.4, 0, 0), (19, 5.6, 1.2, 0, 0), (23.5, 2.2, 0.9, 0, 0)], sole, n=28, sub=1, power=2.0, loc=(0,0,1.0), rot=(PI/2,0,0))
    loft('heel', [(-8, 6.9, 2.4, 0, 0), (-3, 7.2, 2.6, 0, 0)], sole, n=24, sub=0, power=2.0, loc=(0,0,-0.4), rot=(PI/2,0,0))
def windlaeufer():
    boot('steel')
    for s in (-1,1):
        for i, (l, dz) in enumerate(((20, 0), (15, -3), (10, -6))):
            prism('wing%d%d' % (s, i), [(0,0),(l*0.6, 3+l*0.14),(l, 1),(l*0.7,-1.4)], 0.9, 'gold' if i == 0 else 'steel2', bw=0.2, loc=(s*8.4, 3, 16+dz), scale=(s,1,1), rot=(0,0,0))
    prim('torus', 'gold', (0,1,27), r=9.2, t=0.4, seg=32, mseg=8, scale=(1, 1.04, 1))
    prism('glowstrip', [(-0.4,4),(0.4,4),(0.4,22),(-0.4,22)], 0.5, 'glow', bw=0.1, loc=(0,-8.4,0))
def staubtreter():
    boot('leather', 28, 'dark')
    for z in (11, 19, 26): prim('torus', 'gold', (0,1,z), r=8.3, t=0.35, seg=32, mseg=8, scale=(1,1.1,1))
    prism('buckle', [(-1.8,-1.5),(1.8,-1.5),(1.8,1.5),(-1.8,1.5)], 1.0, 'gold', bw=0.3, loc=(0,-8.4,19))
    gem(M('glow'), (0,-9.2,19), 0.6)
    prism('toecap', [(-5.4,0),(5.4,0),(4.6,3),(0,4.6),(-4.6,3)], 1.2, 'dark', bw=0.4, loc=(0,-19.4,5.4), rot=(0.9,0,0))
def schattenschritt():
    boot('dark', 27, 'cloth')
    for z in (8, 20): prim('torus', 'glow', (0,1,z), r=8.1, t=0.32, seg=32, mseg=8, scale=(1,1.08,1))
    for i in range(10):
        prim('sphere', 'glow', (math.sin(i*2.3)*4, 9.5+i*2.4, 2+i*1.6), r=0.9+(i%3)*0.35, seg=12, rings=8)
    prism('stitch', [(-0.3,6),(0.3,6),(0.3,24),(-0.3,24)], 0.5, 'steel2', bw=0.1, loc=(0,-8.3,0))
def felsstampfer():
    boot('steel2', 24, 'stone')
    for (x, y, z, r) in ((-4, -21, 5.5, 3.6), (0, -22, 5, 3.8), (4, -21, 5.5, 3.6)):
        prim('ico', 'stone', (x, y, z), (0.3, 0.5, 0.2), (1, 1, 0.8), r=r, s=2, smooth=False)
    for (x, z, r) in ((-9, 20, 3.2), (9, 22, 3.6), (-8.5, 10, 2.4)):
        prim('ico', 'stone', (x, 1, z), (0.5, 0.2, 0.3), (1, 1, 1), r=r, s=2, smooth=False)
    gem(M('glow'), (0, -8.6, 17), 1.6, (1, 0.6, 1))
    prism('band', [(-9,0),(9,0),(9,2),(-9,2)], 1.0, 'dark', bw=0.3, loc=(0, 0, 10))
def nebelsohlen():
    boot('bone', 26, 'steel2')
    for i, (r, z) in enumerate(((13, -0.5), (17, -2.5))):
        prim('torus', 'gem', (0,-6,z+1), r=r, t=0.8, seg=48, mseg=10, scale=(1,1.3,1))
    for i in range(10):
        a = i*0.65; prim('sphere', 'gem', (math.cos(a)*(9+i*0.8), -6+math.sin(a)*(11+i*0.6), -1.4+(i%3)*0.9), r=1.4+(i%3)*0.5, seg=14, rings=8)
    prim('torus', 'glow', (0,1,26.5), r=9.0, t=0.42, seg=32, mseg=8, scale=(1,1.04,1))
    prism('swirl', [(-1,6),(1,6),(0.2,22),(-1.4,22)], 0.5, 'gem', bw=0.1, loc=(0,-8.4,0))

# ---------------- rings ----------------
def band(t=1.6, mat='gold', R=9.0):
    prim('torus', mat, (0,0,0), (PI/2,0,0), (1,1,1), r=R, t=t, seg=56, mseg=16)
def ring_glut():
    band(1.7); 
    lathe('bezel', [(0.01,0),(3.6,0),(4.2,1.6),(3.4,3.2),(0.01,3.4)], 'gold', seg=8, loc=(0,0,8.8), rot=(0,0,0))
    for i in range(4):
        a = i*PI/2+PI/4; prim('cone', 'gold', (math.cos(a)*3.8, math.sin(a)*3.8, 11.4), (math.sin(a)*0.4, -math.cos(a)*0.4, 0), r=0.8, d=3.4, seg=6)
    gem(M('glow'), (0,0,13), 3.8, (1,1,1.45), (0,0.5,0))
    gem(M('gem'), (0,0,13), 4.2, (1,1,1.5), (0,0.5,0))
    for s in (-1,1): prim('sphere', 'gold', (s*7.2, 0, 5), r=0.8, seg=10, rings=6)
def ring_endure():
    band(2.6, 'steel', 9.0)
    for i in range(16):
        a = i/16*PI*2; prim('box', 'dark', (math.cos(a)*9.0, 0, math.sin(a)*9.0+0.0), (0, -a, 0), (1.0, 3.2, 1.0), bw=0.1)
    lathe('seat', [(0.01,0),(3.2,0),(3.6,1.6),(0.01,1.8)], 'gold', seg=24, loc=(0,0,10.6))
    gem(M('glow'), (0,0,13.0), 2.8, (1,1,0.9))
    prim('torus', 'gold', (0,0,12.6), (0,0,0), (1,1,1), r=3.2, t=0.45, seg=32, mseg=8)
def ring_guard():
    band(1.7, 'steel2')
    prism('seal', [(-5,-2),(5,-2),(6,2),(3,5),(-3,5),(-6,2)], 3.2, 'dark', bw=0.8, loc=(0,0,11.4), rot=(0,0,0))
    prim('sphere', 'bone', (0,-1.8,11.8), (0,0,0), (1.15,0.5,0.9), r=3.3, seg=28, rings=14)
    prim('sphere', 'glow', (0,-3.0,11.8), (0,0,0), (1,0.4,1), r=1.7, seg=20, rings=10)
    for s in (-1,1): prism('lash%d'%s, [(0,0),(3,1.6),(5.4,0)], 0.5, 'gold', bw=0.1, loc=(s*2.8,-2.4,14.2), scale=(s,1,1))
def ring_moon():
    band(1.4, 'gold', 9.0)
    prim('sphere', 'bone', (0,0,12.2), r=3.8, seg=32, rings=16)
    prism('crescent', arc_outline(2.6, 1.7, -0.6, 3.74, 12), 0.5, 'glow', bw=0.1, loc=(0,-3.7,12.2), rot=(0,0,0))
    for i in range(4):
        a = i*PI/2; prim('cone', 'gold', (math.cos(a)*4.2, math.sin(a)*4.2, 9.8), (math.sin(a)*0.35, -math.cos(a)*0.35, 0), r=0.55, d=3.0, seg=8)
    for s in (-1,1): prim('sphere', 'gold', (s*3.9, 0, 9.6), r=0.7, seg=10, rings=6)
def runenband():
    prim('torus', 'dark', (0,0,0), (PI/2,0,0), (1,1,0.55), r=8.8, t=3.2, seg=56, mseg=18)
    prim('torus', 'steel2', (0,0,0), (PI/2,0,0), (1,1,0.5), r=8.8, t=3.5, seg=56, mseg=18)
    for i in range(12):
        a = i/12*PI*2; prism('rune%d' % i, [(-0.4,-1.0),(0.4,-1.0),(0.4,1.0),(-0.4,1.0)] if i % 2 else [(-1.2,-0.3),(1.2,-0.3),(1.2,0.3),(-1.2,0.3)], 0.6, 'glow', bw=0.08, loc=(math.cos(a)*8.8, -2.0, math.sin(a)*8.8), rot=(0, -a, 0), scale=(1,1,1))
    prim('torus', 'glow', (0,-1.9,0), (PI/2,0,0), (1,1,1), r=8.8, t=0.3, seg=56, mseg=8)
    prim('torus', 'gold', (0,2.0,0), (PI/2,0,0), (1,1,1), r=8.8, t=0.4, seg=56, mseg=8)

# ---------------- market ----------------
def crate(level):
    prim('box', 'leather', (0,0,6), scale=(24,16,12), bw=0.9)
    prim('box', 'leather', (0,0,13.6), scale=(25,17,3.4), bw=1.0)
    for x in (-8, 8):
        prim('box', 'gold' if level > 1 else 'steel2', (x,0,7.6), scale=(2.6,17.2,15.6), bw=0.35)
    for x in (-8, 8):
        for y in (-8.2, 8.2):
            for z in (2.5, 11.5): prim('sphere', 'gold', (x, y*1.0, z), r=0.7, seg=10, rings=6)
    prim('box', 'gold', (0,-8.9,10.8), scale=(6,1.2,5), bw=0.3)
    prim('sphere', 'glow', (0,-9.5,10.8), (0,0,0), (1,0.5,1), r=1.4, seg=16, rings=8)
    if level >= 2:
        for x in (-10, 10): prim('cone', 'gold', (x,-6,16.4), r=1.1, d=3.6, seg=8)
        prim('torus', 'glow', (0,0,15.6), (0,0,0), (1.0,0.7,1), r=6.0, t=0.3, seg=36, mseg=8)
    if level >= 3:
        for x in (-6, 0, 6): prim('cone', 'glow', (x, 5, 17.5), r=1.2, d=5.0, seg=8)
        gem(M('gem'), (0,-9.7,14.6), 1.6, (1,0.5,1.2))
def scroll_item():
    lathe('roll', [(0.01,-17),(6.4,-17),(7,-15),(7,15),(6.4,17),(0.01,17)], 'bone', seg=32, loc=(0,0,0), rot=(0,PI/2,0))
    for s in (-1,1):
        lathe('cap%d'%s, [(0.01,0),(8.4,0),(8.4,1.4),(7,3),(0.01,3)], 'gold', seg=32, loc=(s*17.4,0,0), rot=(0,s*PI/2,0))
        prim('torus', 'gold', (s*14.4,0,0), (0,PI/2,0), (1,1,1), r=7.1, t=0.4, seg=32, mseg=8)
    prim('torus', 'glow', (0,-7.8,0), (PI/2,0,0), (1,1,1), r=4.6, t=0.5, seg=36, mseg=8)
    prism('plus1', [(-0.9,-3.4),(0.9,-3.4),(0.9,3.4),(-0.9,3.4)], 0.6, 'glow', bw=0.2, loc=(0,-8.5,0)); prism('plus2', [(-3.4,-0.9),(3.4,-0.9),(3.4,0.9),(-3.4,0.9)], 0.6, 'glow', bw=0.2, loc=(0,-8.5,0))
    prim('cyl', 'steel2', (0,-7.2,0), (0,PI/2,0), r=0.8, d=34, seg=12)

REG = {
 'Schattenklinge': ('weapon', schattenklinge), 'Frostzahn': ('weapon', frostzahn), 'Donnerfaust': ('weapon', donnerfaust), 'Glutspeer': ('weapon', glutspeer), 'Nachtsichel': ('weapon', nachtsichel),
 'Aschenpanzer': ('armor', aschenpanzer), 'Wolfsfell-Harnisch': ('armor', wolfsfell), 'Runenwams': ('armor', runenwams), 'Eisenhaut': ('armor', eisenhaut), 'Mondgewand': ('armor', mondgewand),
 'Falkenhelm': ('helmet', falkenhelm), 'Schaedelreif': ('helmet', schaedelreif), 'Dunkelkrone': ('helmet', dunkelkrone), 'Sturmhaube': ('helmet', sturmhaube), 'Waechtermaske': ('helmet', waechtermaske),
 'Windlaeufer': ('boots', windlaeufer), 'Staubtreter': ('boots', staubtreter), 'Schattenschritt': ('boots', schattenschritt), 'Felsstampfer': ('boots', felsstampfer), 'Nebelsohlen': ('boots', nebelsohlen),
 'Siegel der Glut': ('ring', ring_glut), 'Band der Ausdauer': ('ring', ring_endure), 'Ring des Waechters': ('ring', ring_guard), 'Mondstein-Reif': ('ring', ring_moon), 'Runenband': ('ring', runenband),
 'crate_e': (None, lambda: crate(1)), 'crate_d': (None, lambda: crate(2)), 'crate_c': (None, lambda: crate(3)), 'point': (None, scroll_item),
}
