import cv2,numpy as np,glob
S='/tmp/claude-tool-results/dc5c0113-1c02-582b-95c9-01f7ab123b24/';O='/mnt/user-data/outputs/adegan/'
r=lambda k:cv2.imread(glob.glob(S+'*'+k+'.jpg')[0]).astype(np.float32)
def matte(w,b):
    W,B=r(w),r(b);a=1-np.clip((W-B).mean(2)/255,0,1);a=np.clip((a-.05)/.9,0,1);c=np.clip(B/np.maximum(a,.06)[...,None],0,255);return np.dstack([c,a*255])
def simpan(n,z,l=None,q=84):
    if l: z=cv2.resize(z,(l,round(z.shape[0]*l/z.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+n+'.webp',z.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def tegak(k):
    A=matte(*k[:2]);B=matte(*k[2:]);A=A[:617];B=B[3:617]; z=np.vstack([A,B]);z[:, -4:]=0;return z
P=tegak(['9hxu2b-4e79f27d','3731qd-5938c6b1','26qxvh-5f7f0812','jm3pp3-9bdbf764']);simpan('pohon',P)
F=tegak(['avlupn-025dfd53','kbsnvu-9f79793f','owhuqq-dfc730af','4ua2vp-67f394d1']);simpan('bunga',F[:1225])
M=matte('v2ue6q-3a24499f','bqknca-4308ed69')[140:549,:822];simpan('padang',M)
D=matte('8bem3t-5b871671','ftc5ag-a20bfb9c')[45:530,8:822];simpan('dahan',D,560)
K=matte('takfdf-c7ff96c9','rvh5xd-7a41e9cd');sel=[]
for y in (58,305):
    for cx in (142,412.5,683): x=int(round(cx-118));sel.append(cv2.resize(K[y:y+172,x:x+236],(236,172)))
simpan('kupu',np.hstack(sel),944)
E=r('hq09gs-ca6e4f5a');bg=np.array([E[...,i][520:545,300:500].mean() for i in range(3)]);h=E[...,1]-(E[...,0]+E[...,2])/2;h0=bg[1]-(bg[0]+bg[2])/2
a=1-np.clip(h/h0,0,1);a=np.clip((a-.16)/.7,0,1);a=cv2.GaussianBlur(a,(0,0),.6);c=np.clip((E-(1-a[...,None])*bg)/np.maximum(a,.1)[...,None],0,255);Z=np.dstack([c,a*255]);Z=cv2.copyMakeBorder(Z[:549],150,150,0,20,cv2.BORDER_CONSTANT)
B=[(249,158),(511,158),(782,158),(254,372),(516,372),(783,373)];fr=[]
for i in (0,1,2,3,4,2,5): x,y=B[i];q=Z[y+150-140:y+150+140,max(0,x-214):x+10];q=cv2.copyMakeBorder(q,0,0,224-q.shape[1],0,cv2.BORDER_CONSTANT);fr.append(q)
simpan('bangau',np.hstack(fr),7*150)
t=[]
for n in ('pohon','bunga','padang','dahan','kupu','bangau'):
    z=cv2.imread(O+n+'.webp',-1).astype(np.float32);print(n,z.shape);s=min(560/z.shape[1],420/z.shape[0]);z=cv2.resize(z,None,fx=s,fy=s);al=z[...,3:]/255;bgc=np.full((430,570,3),(150,120,90),np.float32);hh,ww=z.shape[:2];bgc[:hh,:ww]=bgc[:hh,:ww]*(1-al)+z[...,:3]*al;t.append(bgc)
cv2.imwrite('/tmp/s.png',np.vstack([np.hstack(t[:3]),np.hstack(t[3:])]))
