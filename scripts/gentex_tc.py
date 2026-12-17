# Procedural PBR textures for the 臺中轉運中心 (colour / normal / roughness), 1024 px, tileable.
# tc_conc: fair-faced concrete, 2.4 m tile (formwork panels 1.2 x 0.6 m, tie holes)
# tc_roof: standing-seam metal roof, 4 m tile (seams every 0.5 m)
# tc_pave: 600 x 300 stone pavers, 2.4 m tile
import numpy as np, cv2, os
N=1024; OUT=os.path.join(os.path.dirname(__file__),'..','public','tex'); rng=np.random.default_rng(7)
def noise(octs=((8,1),(32,.5),(128,.25),(512,.12))):
    a=np.zeros((N,N),np.float32)
    for f,w in octs:
        s=rng.random((f,f)).astype(np.float32); s=np.tile(s,(3,3))
        b=cv2.resize(s,(N*3,N*3),interpolation=cv2.INTER_CUBIC)[N:2*N,N:2*N]; a+=w*b
    a-=a.min(); return a/a.max()
def nrm(h,k):
    h=h.astype(np.float32); gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k*2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k*2
    n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return ((n*.5+.5)*255).astype(np.uint8)
def save(name,col,h,k,rough):
    cv2.imwrite(f'{OUT}/{name}_c.jpg',cv2.cvtColor((np.clip(col,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,88])
    n=nrm(h,k); cv2.imwrite(f'{OUT}/{name}_n.jpg',cv2.cvtColor(n,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,92])
    r=(np.clip(rough,0,1)*255).astype(np.uint8); cv2.imwrite(f'{OUT}/{name}_r.jpg',np.dstack([r,r,r]),[cv2.IMWRITE_JPEG_QUALITY,90])
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in (1,3,5)],np.float32)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
# --- concrete
n1=noise();n2=noise(((64,1),(256,.6),(1024,.4)))
stain=noise(((4,1),(12,.5)));drip=cv2.GaussianBlur((rng.random((1,N))>.97).astype(np.float32)*np.ones((N,1),np.float32),(0,0),3)*(1-yy/N)
px=N/2.4; jx=(np.abs(((xx/px*1)%1.2)-0)<.006)|(np.abs((xx/px)%1.2-1.2)<.006); jy=np.abs((yy/px)%.6)<.005
joint=(jx|jy).astype(np.float32); ties=np.zeros((N,N),np.float32)
for cx in np.arange(.3,2.4,.6):
    for cy in np.arange(.3,2.4,.6): cv2.circle(ties,(int(cx*px),int(cy*px)),5,1,-1)
h=.5*n2+.15*n1-.6*joint-.8*cv2.GaussianBlur(ties,(0,0),1.2)
base=hx('#bfc0bc'); col=base[None,None,:]*(0.9+.12*n1[...,None]-.06*stain[...,None]-.05*drip[...,None]-.12*joint[...,None]-.25*ties[...,None])
save('tc_conc',col,h,2.5,.78+.12*n2-.1*stain)
# --- standing-seam roof (seams along v = image x every 0.5 m → 8 per tile)
per=N/8; d=(xx%per)/per; rib=np.exp(-((d-.5)/.025)**2)+.35*np.exp(-((d-.5)/.07)**2); pan=.04*np.sin(d*np.pi)  # rib + slight pan dish
st=noise(((2,1),(16,.4)))
h=rib+pan+.02*noise(((256,1),))
col=hx('#c8cdd0')[None,None,:]*(.94+.05*st[...,None]+.06*rib[...,None]-.04*cv2.GaussianBlur((rng.random((1,N))>.9).astype(np.float32)*np.ones((N,1),np.float32),(0,0),6)[...,None])
save('tc_roof',col,h,6,.34+.12*st)
# --- pavers 600 x 300 (running bond), 2.4 m tile
px=N/2.4; row=(yy/px/.3).astype(int); off=(row%2)*.3; cx=((xx/px+off)/.6).astype(int)
gu=(np.abs(((xx/px+off)%.6))<.008)|(np.abs((yy/px)%.3)<.008)
tid=(row*31+cx*17)%97/97.0; tone=.94+.07*tid
n3=noise(((32,1),(128,.6),(512,.4)))
col=hx('#b4b6b4')[None,None,:]*(tone[...,None]+.08*(n3[...,None]-.5))
col[gu]=hx('#7d7f7c')
h=.15*n3-.9*gu.astype(np.float32)
save('tc_pave',col,h,2.0,.8+.1*n3)
print('ok')
