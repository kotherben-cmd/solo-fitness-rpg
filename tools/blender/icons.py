import sys, os; sys.path.insert(0,'/tmp/bl')
import lib; from lib import *; import items
C={'common':'8A94A6','uncommon':'2EE6A6','rare':'4DA3FF','epic':'B26BFF','legendary':'FFC857','mythic':'FF4FD8'}
def rgb(h): 
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x**2.2 for x in c)
os.makedirs('/tmp/bl/icons', exist_ok=True)
names = list(items.REG)
for n in names:
    for r,h in C.items():
        reset(); std_mats(); items.REG[n][1]()
        a = rgb(h)
        for mn in ('glow','gem'):
            b = lib.MATS[mn].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*a,1)
            if mn=='gem': b.inputs['Base Color'].default_value=(*[min(1,x*0.6+0.1) for x in a],1)
            else: b.inputs['Base Color'].default_value=(*[x*0.6 for x in a],1)
        fn = n.replace(' ','_').replace('-','_')
        render('/tmp/bl/icons/%s__%s.png' % (fn, r), 176, 24, accent=a)
    print('done', n, flush=True)
