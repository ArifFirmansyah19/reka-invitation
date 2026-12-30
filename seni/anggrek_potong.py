import cv2,numpy as np,glob
S=glob.glob('/tmp/claude-tool-results/*/')[0]
r=lambda k:cv2.imread(glob.glob(S+'*'+k+'.png')[0])
A=r('w39tme-bcaef2c5');B=r('orfvpr-03df4f0b');C=r('nhy8um-294a160c')[50:850]
print('jahitan',np.abs(A[897].astype(int)-A[890]).mean(),[A[k].mean().round(1) for k in (893,895,896,897,898,899)],[B[k].mean().round(1) for k in (0,1,2,893,896,898,899)])
A[896:]=0
P=np.vstack([A[:896],B[0:896]]) # 1792
np.save('floral/P.npy',P)
def matte(I,lo,hi,lubang):
    I=I.astype(np.float32);m=I.max(2);a=np.clip((m-lo)/(hi-lo),0,1);a=a*a*(3-2*a)
    keras=(a>.5).astype(np.uint8)
    keras=cv2.morphologyEx(keras,cv2.MORPH_OPEN,np.ones((3,3)))
    n,L,st,_=cv2.connectedComponentsWithStats(keras);besar=np.isin(L,[i for i in range(1,n) if st[i,4]>900]).astype(np.uint8)
    near=cv2.dilate(besar,np.ones((5,5)));a=a*near
    n,L,st,_=cv2.connectedComponentsWithStats(1-besar)
    isi=np.isin(L,[i for i in range(1,n) if st[i,4]<lubang]).astype(np.float32);a=np.maximum(a,cv2.GaussianBlur(isi,(3,3),0))
    bg=np.array([18,16,15],np.float32)
    c=np.clip((I-(1-a[...,None])*bg)/np.maximum(a,.15)[...,None],0,255)
    return np.dstack([c,a*255]).astype(np.uint8)
Z=matte(P,26,62,2600)
W=C.astype(np.float32); # hangatkan yang kebiruan
W=W*np.array([.93,1.0,1.10],np.float32); W=255*(np.clip(W/255,0,1))**.72
Y=matte(W,48,92,1800)
cv2.imwrite('floral/juntai.png',Z);cv2.imwrite('floral/lengkung.png',Y);print(Z.shape,Y.shape)
def di(z,w): a=z[...,3:]/255.;return z[...,:3]*a+np.array(w[::-1],float)*(1-a)
t=[]
for w in [(43,20,32),(214,178,172),(120,132,112),(240,232,228)]:
    t.append(np.vstack([cv2.resize(di(Z,w),(480,717)),cv2.resize(di(Y,w),(480,320))]))
cv2.imwrite('floral/cek.png',np.hstack(t))
