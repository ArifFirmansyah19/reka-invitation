# Peta gerak: merah = berayun, hijau = riak air, biru = cahaya
import cv2,numpy as np
O='/mnt/user-data/outputs/lukis/'
W,H=864,1536
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def poly(*p,b=18):
    m=np.zeros((H,W),np.uint8);[cv2.fillPoly(m,[np.array(q,np.int32)],255) for q in p];return cv2.GaussianBlur(m,(0,0),b).astype(np.float32)/255
def ramp(a,lo,hi): return np.clip((a-lo)/(hi-lo),0,1)
def bl(a,s): return cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def buat(n):
    im=cv2.imread(n+'.png');hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);sat=hsv[...,1]/255;val=hsv[...,2]/255;hue=hsv[...,0]
    R=np.zeros((H,W),np.float32);G=R.copy();B=R.copy();pekat=bl(np.maximum(ramp(sat,.12,.3),ramp(1-val,.12,.3)),5)
    if n=='bolon':
        G=poly([(0,1040),(864,1036),(864,1200),(780,1230),(770,1050),(740,1020),(480,1060),(490,1230),(430,1250),(330,1320),(0,1330)],b=8)*(1-poly([(0,1040),(240,1160),(420,1536),(0,1536)],b=20))
        R=poly([(0,1030),(150,1050),(300,1190),(470,1440),(460,1536),(0,1536)])*pekat
    if n=='baralek':
        R=ramp(320-yy,0,120)*pekat*np.where((yy>225)&(xx>85)&(xx<780),ramp(300-yy,60,90),1)+poly([(864,1200),(640,1300),(640,1536),(864,1536)])*pekat*.8
    if n=='jamgadang':
        R=poly([(0,0),(580,0),(580,200),(340,360),(180,520),(0,430)])*pekat+poly([(700,1360),(864,1300),(864,1536),(640,1536)],[(0,1440),(560,1330),(560,1536),(0,1536)])*.35
        B=np.exp(-(((xx-190)/300)**2+((yy-1000)/130)**2))
    if n=='selembayung':
        pinggir=np.clip(np.maximum(np.abs(xx-432)/432*1.25-.35,np.maximum(ramp(330-yy,0,330),ramp(yy-1290,0,200))),0,1)
        R=pinggir*pekat; B=np.exp(-(((xx-430)/300)**2+((yy-560)/420)**2))*.8
    if n=='muaratakus': R=ramp(yy-1230,0,200)*pekat
    if n=='segantanglada':
        kerang=poly([(0,1210),(140,1210),(330,1290),(420,1410),(640,1430),(640,1536),(0,1536)],b=16); G=ramp(yy-690,0,60)*(1-kerang)*(1-poly([(0,480),(380,640),(380,735),(0,735)],b=5)); B=ramp(yy-900,0,200)*(1-kerang)
    if n=='angsoduo':
        angsa=poly([(150,1200),(250,1140),(330,1100),(400,1090),(420,1110),(500,1090),(580,1140),(680,1210),(640,1275),(190,1275)],b=7); lot=poly([(0,1140),(200,1210),(310,1370),(370,1430),(0,1536)],[(864,1230),(640,1270),(540,1360),(450,1480),(600,1536),(864,1536)],b=12)*pekat
        G=ramp(yy-1045,0,30)*(1-angsa)*(1-.85*lot); R=poly([(600,0),(864,0),(864,500),(760,500)])*pekat+lot*.3
    if n=='ampera':
        G=ramp(yy-1014,0,26); B=bl(ramp(val-.0,.93,1)*ramp(sat,.25,.5)*((yy>850)&(yy<1010)),7)*9+ramp(yy-1014,0,30)*bl(ramp(hue,10,20)*ramp(val,.9,.99)*ramp(sat,.35,.5),4)
    if n=='raflesia':
        R=poly([(0,0),(420,0),(400,180),(270,420),(260,640),(150,740),(0,640)])*pekat+poly([(0,1050),(200,1050),(190,1536),(0,1536)],[(250,1040),(430,1040),(430,1110),(250,1120)],[(460,820),(864,780),(864,860),(560,880)])*pekat*.6
    if n=='tapis':
        emas=((hue>12)&(hue<28)).astype(np.float32); B=bl(emas*ramp(sat,.3,.5)*(yy>740),6); R=ramp(760-yy,0,300)*ramp(500-xx,0,200)*bl(ramp(1-val,.07,.16),8)
    if n=='cual':
        kiri=poly([(0,880),(70,895),(150,945),(200,1010),(232,1100),(250,1092),(300,1090),(350,1140),(350,1170),(300,1170),(322,1250),(315,1300),(0,1310)],b=5); kanan=poly([(864,1020),(780,1040),(700,1072),(636,1080),(590,1150),(566,1240),(520,1300),(540,1360),(864,1360)],b=5); pulau=poly([(355,850),(864,850),(864,915),(355,915)],b=2)
        G=ramp(yy-914,0,14)*ramp(1296-yy,0,70)*(1-kiri)*(1-kanan)*(1-pulau); B=np.exp(-(((xx-258)/200)**2+((yy-866)/70)**2)); R=poly([(600,1536),(620,1420),(690,1320),(800,1290),(864,1330),(864,1536)])*pekat
    m=np.dstack([B,G,R]);m=np.clip(m,0,1);cv2.imwrite(O+n+'-peta.webp',cv2.resize((m*255).astype(np.uint8),(270,480),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84]); cv2.imwrite(O+n+'-kecil.webp',cv2.resize(im,(432,768),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
    return np.hstack([cv2.resize(im,(216,384)),cv2.resize((m*255).astype(np.uint8),(216,384))])
N='bolon baralek jamgadang selembayung muaratakus segantanglada angsoduo ampera raflesia tapis cual'.split()
A=[buat(n) for n in N]; A.append(np.zeros_like(A[0])); cv2.imwrite('/tmp/m.png',np.vstack([np.hstack(A[i:i+4]) for i in (0,4,8)]))
# kelopak yang jatuh: cat dari lukisannya sendiri, dipotong berbentuk kelopak
def kelopak(n,x,y,o,l=60,t=84):
    im=cv2.resize(cv2.imread(n+'.png')[y:y+t//2,x:x+l//2],(l,t),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    p=np.zeros((t,l),np.uint8);u=np.linspace(0,np.pi,40);k=np.sin(u)**.8*(1-.35*np.cos(u))
    a=np.stack([l/2+k*l*.36,4+(t-8)*u/np.pi],1);b=np.stack([l/2-k*l*.3,4+(t-8)*u/np.pi],1)[::-1]
    cv2.fillPoly(p,[np.concatenate([a,b]).astype(np.int32)],255);e=cv2.GaussianBlur(p,(0,0),1.6);d=cv2.distanceTransform(p,cv2.DIST_L2,3);im*= (0.86+.14*np.clip(d/9,0,1))[...,None]
    cv2.imwrite(O+o+'.webp',np.dstack([im.clip(0,255).astype(np.uint8),e]),[cv2.IMWRITE_WEBP_QUALITY,88])
kelopak('jamgadang',150,268,'kelopak-jamgadang');kelopak('baralek',214,34,'kelopak-baralek');kelopak('cual',668,1240,'kelopak-cual')
