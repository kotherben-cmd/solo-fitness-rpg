import sys, os; sys.path.insert(0,'/tmp/bl')
import lib; from lib import *; import items
names = sys.argv[1].split('|') if len(sys.argv) > 1 and sys.argv[1] != 'all' else list(items.REG)
os.makedirs('/tmp/bl/out', exist_ok=True)
for n in names:
    reset(); std_mats()
    try:
        items.REG[n][1](); t = tris()
        fn = n.replace(' ', '_').replace('-', '_')
        export('/tmp/bl/out/%s.glb' % fn); render('/tmp/bl/out/%s.png' % fn, 256, 20)
        print('OK', n, t, os.path.getsize('/tmp/bl/out/%s.glb' % fn)//1024, 'KB', flush=True)
    except Exception as e:
        import traceback; print('FAIL', n, repr(e)); traceback.print_exc(limit=3)
