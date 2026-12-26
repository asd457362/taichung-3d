# Smaller downloads for the loading screen. Run again after changing any file listed here (python3 scripts/load_pack.py).
# 1. public/**/x_h.webp (light map: x_h.jpg): small copies (a quarter of the width and height) of the large pictures. Phones load these (HALF in src/core/setup.js) instead of the full picture, which they halve twice before it goes to the graphics card.
# 2. models/ns_facades.glb: pictures that also exist in public/tex are taken out of the file and referred to by address, so they are downloaded once.
import io,json,os,struct
from PIL import Image
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public')
HALF=['tex/ph/asphalt_02_c.webp','tex/ph/white_plaster_02_c.webp','tex/ph/roof_slates_02_c.webp','tex/ph/red_brick_c.webp','tex/ph/large_grey_tiles_c.webp',
 'bake/station_hall_lm.jpg','tex/tc_conc_n.jpg','tex/tc_pave_n.jpg','tex/zone_win.png','tex/zone_tile_n.jpg','tex/zone_mosaic_n.jpg','models/people.webp']
for f in HALF:
    # the light map keeps a different light in each of red, green and blue: webp stores colour at half detail, which mixes them (bright lines along the walls), so it stays a jpg with full colour detail
    p=os.path.join(PUB,f);im=Image.open(p);lm='_lm.' in f;n=os.path.splitext(p)[0]+('_h.jpg' if lm else '_h.webp')
    im=im.resize((im.width//4,im.height//4),Image.BOX if lm or im.mode!='RGB' else Image.LANCZOS)
    if lm:im.save(n,quality=90,subsampling=0,optimize=True)
    else:im.save(n,quality=92 if '_n.' in f else 88,method=6,exact=True)
    print(f'{f} {os.path.getsize(p)//1000}K -> {os.path.getsize(n)//1000}K')
p=os.path.join(PUB,'models/ns_facades.glb');b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:];V=j['bufferViews'];drop=set()
for i in j['images']:
    if 'bufferView' not in i:continue
    v=V[i['bufferView']];o=v.get('byteOffset',0);f=os.path.join(PUB,'tex',i['name']+'.jpg')
    if os.path.exists(f) and open(f,'rb').read()==bn[o:o+v['byteLength']]:
        drop.add(i.pop('bufferView'));i.pop('mimeType',None);i['uri']='../tex/'+i['name']+'.jpg'
    else:print('kept inside the model:',i['name'])
if drop:
    out=bytearray();new={};L=[]
    for k,v in enumerate(V):
        if k in drop:continue
        o=v.get('byteOffset',0);out+=b'\0'*(-len(out)%4);new[k]=len(L);L.append({**v,'byteOffset':len(out)});out+=bn[o:o+v['byteLength']]
    out+=b'\0'*(-len(out)%4);j['bufferViews']=L;j['buffers'][0]['byteLength']=len(out)
    for a in j['accessors']:a['bufferView']=new[a['bufferView']]
    for i in j['images']:
        if 'bufferView' in i:i['bufferView']=new[i['bufferView']]
    s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
    open(p,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(out))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out));print('ns_facades.glb',len(b)//1000,'K ->',os.path.getsize(p)//1000,'K')
