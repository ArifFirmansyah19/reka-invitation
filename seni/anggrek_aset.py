import cv2,numpy as np
Z=cv2.imread('floral/juntai.png',-1).astype(np.float32);Y=cv2.imread('floral/lengkung.png',-1).astype(np.float32)
def susut(z,n=1):
    a=z[...,3]; e=cv2.erode(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))); z=z.copy(); z[...,3]=cv2.GaussianBlur(np.minimum(a,e),(0,0),.7)
    # warna tepi diambil dari dalam kelopak, supaya tidak ada garis gelap
    m=(e>200).astype(np.float32);k=(0,0)
    c=cv2.GaussianBlur(z[...,:3]*m[...,None],k,2.2);w=cv2.GaussianBlur(m,k,2.2)[...,None]
    dlm=c/np.maximum(w,.02); t=np.clip((e/255.)[...,None],0,1); pakai=(w>.05)
    z[...,:3]=np.where(pakai,z[...,:3]*t+dlm*(1-t),z[...,:3]);return z
yy,xx=np.mgrid[0:Z.shape[0],0:Z.shape[1]]
# bunga samping yang terpotong tepi foto, dan ujung tangkainya, dilepas
gy=[896+v for v in (60,108,150,200,235,275,300,340,380,410,470,560,640)];gx=[918,912,925,926,918,896,852,836,848,828,834,816,790]
Z[...,3]*=~((yy>930)&(yy<1540)&(xx>np.interp(yy,gy,gx)))
Z[...,3]*=~((xx>966)&(yy<470))
yc,xc=np.mgrid[0:Y.shape[0],0:Y.shape[1]]
Y[...,3]*=~((xc>=845)&(yc>np.interp(xc,[845,880,930,957,985,1010,1060,1105,1113,1150,1200],[622,624,602,548,536,560,580,580,562,545,478])))
Z=susut(Z,2);Y=susut(Y,2)
# buang remah yang lepas dari tangkainya
def bersih(z,min):
    m=(z[...,3]>40).astype(np.uint8);n,L,s,_=cv2.connectedComponentsWithStats(m)
    b=np.isin(L,[i for i in range(1,n) if s[i,4]>min]).astype(np.uint8);b=cv2.dilate(b,np.ones((5,5)));z[...,3]*=b;return z
Z=bersih(Z,9000)
Y[:,:340,3]=0;Y=bersih(Y,9000)
# kiri foto lengkung: sisa kelopak belakang dipudarkan
def potong(z):
    ys,xs=np.where(z[...,3]>20);return z[ys.min():ys.max()+1,xs.min():xs.max()+1]
def simpan(n,z,l,q=84):
    z=cv2.resize(z,(l,round(z.shape[0]*l/z.shape[1])),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
    cv2.imwrite(f'repo/public/tema/anggrek/{n}.webp',z,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,z.shape)
Z=potong(Z);print('juntai',Z.shape);simpan('juntai',Z,820)
Y=potong(Y);yk,xk=np.mgrid[0:Y.shape[0],0:Y.shape[1]];k=860/760
atas=np.interp(xk/k,[0,8,14,26,42,62,85,112,140,165],[300,240,205,165,140,120,108,102,103,112]);bawah=np.interp(xk/k,[0,8,16,30,50,72,90],[262,272,296,322,340,348,420])
Y[...,3]*=~((xk/k<166)&(yk/k<atas));Y[...,3]*=~((xk/k<76)&(yk/k>bawah))
Y[...,3]=cv2.GaussianBlur(Y[...,3],(0,0),.8)
Y[...,:3]=255*(np.clip(Y[...,:3]*np.array([.955,1.0,1.03]),0,255)/255)**.8
print('lengkung',Y.shape);simpan('lengkung',Y,760)
# kelopak lepas untuk yang berjatuhan
P=cv2.imread('floral/juntai.png',-1).astype(np.float32)
def lepas(poly,n):
    m=np.zeros(P.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32(poly)],255);m=cv2.GaussianBlur(m,(0,0),2.2)
    z=P.copy();z[...,3]=np.minimum(z[...,3],m);z=potong(z);simpan(n,z,110 if z.shape[1]<z.shape[0]*1.3 else 140)
lepas([(727,400),(752,300),(785,258),(830,250),(890,275),(945,335),(972,390),(965,440),(930,495),(880,540),(830,552),(800,520),(780,460),(765,415)],'kelopak-1')
lepas([(590,1210),(560,1216),(500,1200),(465,1230),(450,1290),(455,1360),(500,1440),(560,1480),(640,1492),(720,1460),(770,1400),(772,1375),(720,1320),(680,1270),(655,1225)],'kelopak-2')
lepas([(640,408),(600,340),(585,290),(595,225),(630,185),(670,176),(720,195),(755,235),(762,270),(740,340),(715,395),(690,410)],'kelopak-3')
