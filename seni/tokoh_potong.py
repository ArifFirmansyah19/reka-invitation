# Memotong tiap tokoh jadi tiga lapis (badan, kaki depan, kaki belakang) supaya bisa berjalan
import cv2,numpy as np
O='/mnt/user-data/outputs/tokoh/';F,T=360,907
W,P,Y=[np.load(k+'.npy') for k in 'WPY']
def pol(*ps):
    m=np.zeros((T,F),np.uint8)
    for p in ps: cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA)
    return cv2.GaussianBlur(m,(0,0),.6).astype(np.float32)/255
def ambil(z,ox):
    q=np.zeros((T,F,4),np.float32);a=max(0,ox);b=min(z.shape[1],ox+F);q[:,a-ox:b-ox]=z[:,a:b];return q
def satu(q):
    al=(q[...,3]>60).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(al);k=1+np.argmax(st[1:,4]);r=q.copy();r[...,3]*=cv2.dilate((l==k).astype(np.uint8),np.ones((3,3)));return r
def potong(q,m): r=q.copy();r[...,3]=r[...,3]*m;return r
def panjangkan(q,n=80):
    at=[(x,np.where(q[:,x,3]>150)[0]) for x in range(F)];at=[(x,y[0]) for x,y in at if len(y)>6];puncak=np.percentile([y for _,y in at],20)
    for x,y in at:
        if y<puncak+16: s=q[y+9,x].copy();s[3]=q[y+5,x,3];q[max(0,y-n):y+7,x]=s
    return q
tepi=lambda ps,ox:[[(x-ox,y) for x,y in p] for p in ps]
WAN=[(-15,235,[[(162,712),(226,712),(213,738),(205,768),(196,797),(201,825),(205,890),(135,890),(141,840),(153,806),(156,770)]],[[(140,722),(162,712),(156,770),(153,806),(150,822),(140,822)],[(212,762),(196,800),(199,822),(220,822),(224,762)]],lambda x:np.interp(x,[140,165,190,217],[736,721,720,734])),
 (311,561,[[(506,624),(560,624),(560,890),(465,890),(474,845),(487,808),(490,765),(492,714),(502,712)]],[[(459,626),(506,626),(502,712),(492,714),(490,765),(487,808),(484,815),(459,815)]],lambda x:np.interp(x,[455,480,505,530,555],[629,634,633,637,639])),
 (649,900,[[(826,730),(836,738),(846,780),(851,797),(864,835),(864,890),(804,890),(806,840),(818,812),(822,775)]],[[(790,772),(803,776),(813,787),(821,790),(817,812),(812,824),(785,824)]],None),
 (987,1237,[[(1169,748),(1215,746),(1204,800),(1210,890),(1135,890),(1141,842),(1155,815),(1161,798),(1169,790)]],[[(1110,745),(1169,748),(1169,790),(1161,798),(1155,815),(1150,820),(1110,820)]],lambda x:np.interp(x,[1120,1140,1165,1208],[744,752,756,753]))]
R=[]
yy,xx=np.mgrid[0:T,0:F]
def simpan(n,L): cv2.imwrite(O+n+'.webp',np.hstack(L).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
for i,(ox,px,fd,bl,hem) in enumerate(WAN):
    q=satu(ambil(W,ox))
    if hem is not None:
        kaki=(yy>hem(xx+ox)).astype(np.float32)
        mf=pol(*tepi(fd,ox));mr=pol(*tepi(bl,ox));kk=cv2.GaussianBlur(kaki,(0,0),.6)
        # rok yang lebih rendah dari garis ini tetap milik badan
        d=potong(q,mf*kk);r=potong(q,mr*kk);b=potong(q,1-np.clip(mf+mr,0,1)*kk)
    else:
        h=cv2.cvtColor(q[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV);mf=pol(*tepi(fd,ox));mr=pol(*tepi(bl,ox));d=potong(q,mf);r=potong(q,mr);b=potong(q,1-np.clip(mf+mr,0,1))
    c=px-ox;b[:213,c-8:c+9,3]=0
    r2=panjangkan(r)
    if i==3: t=(yy<765)&(r2[...,3]>0);r2[t,:3]=(163,52,2)
    if i==0: # sepatu belakangnya hampir seluruhnya tertutup, jadi dipakai cermin yang depan
        k=panjangkan(d)[:, ::-1];r2=np.zeros_like(k);dx=2*193-F+16;M=np.float32([[1,0,dx],[0,1,-52]]);p=k.copy();p[...,:3]*=p[...,3:]/255;r2=cv2.warpAffine(p,M,(F,T));r2[...,:3]=r2[...,:3]*255/np.maximum(r2[...,3:],1)
    L=[b,panjangkan(d),r2];simpan(f'wanita-{i+1}',L);R.append((L,q))
for i,(ox,s) in enumerate([(5,211),(329,527),(652,852),(977,1181)]):
    q=satu(ambil(P,ox));s-=ox
    mf=pol([(118,478),(s,478),(s+2,738),(s+6,742),(s+6,774),(s-1,779),(s-3,800),(s-1,818),(s+10,824),(s+10,890),(118,890)]);mr=pol([(s,478),(300,478),(300,820),(s+10,824),(s-1,818),(s-3,800),(s-1,779),(s+6,774),(s+6,742),(s+2,738)])
    tangan=((yy<530)&(xx>283)).astype(np.float32);d=potong(q,mf);r=potong(q,mr*(1-tangan));bw=((yy<500)|(xx<116)|((yy<530)&(xx>283))).astype(np.float32);b=potong(q,cv2.GaussianBlur(bw,(0,0),.6))
    # telapak belakang tertutup sebagian, diganti cermin telapak depan
    kaki=d.copy();kaki[:785]=0;kaki[774:786]=kaki[786];p=kaki.copy();p[...,:3]*=p[...,3:]/255
    M=np.float32([[-.92,0,225+.92*(s-20)],[0,.92,728-.92*776]]);p=cv2.warpAffine(p,M,(F,T));p[:727]=0;cel=r.copy();cel[733:]=0;a=cel[...,3:]/255
    r=np.dstack([cel[...,:3]*a+p[...,:3]*(1-a),cel[...,3]+p[...,3]*(1-a[...,0])]);r[...,:3]=r[...,:3]*255/np.maximum(r[...,3:],1)
    L=[b,d,r];simpan(f'pria-{i+1}',L);R.append((L,q))
# payung: dipipihkan supaya terlihat dari depan
y=Y.copy();a=np.where(y[...,3]>40);x0,x1,y0,y1=a[1].min(),a[1].max(),a[0].min(),a[0].max();y=y[y0:y1+1,x0:x1+1];y=y[:, :];hx,hy=(510-x0),(290-y0);print('hub',hx/y.shape[1],hy/y.shape[0],y.shape)
hsv=cv2.cvtColor(y[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV);biru=cv2.GaussianBlur(((hsv[...,0]>95)&(hsv[...,0]<130)&(hsv[...,1]>120)).astype(np.float32),(0,0),.8)[...,None]
y[...,:3]=y[...,:3]*(1-biru)+(y[...,:3]*.25+np.array([160,58,8])*.75)*biru
pm=y.copy();pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,(800,350),interpolation=cv2.INTER_AREA);pm[...,:3]=pm[...,:3]*255/np.maximum(pm[...,3:],1);cv2.imwrite(O+'payung.webp',pm.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
def tumpuk(L,geser=(0,0,0)):
    q=np.full((T,F,3),(200,225,235),np.float32)
    for k in (2,1,0):
        z=np.roll(L[k],geser[k],0);a=z[...,3:]/255;q=q*(1-a)+z[...,:3]*a
    return q
cv2.imwrite('/tmp/l.jpg',np.vstack([np.hstack([tumpuk(L,(0,-22,14)) for L,_ in R[:4]]),np.hstack([tumpuk(L,(0,-30,34)) for L,_ in R[4:]])]).clip(0,255))
cv2.imwrite('/tmp/l2.jpg',np.vstack([np.hstack([tumpuk([L[0]*0,L[1],L[2]*0]) for L,_ in (R[0],R[1],R[2],R[3],R[4],R[6])]),np.hstack([tumpuk([L[0],L[1]*0,L[2]*0]) for L,_ in (R[0],R[1],R[2],R[3],R[4],R[6])])]))
