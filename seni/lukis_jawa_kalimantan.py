# Peta gerak lukisan Jawa dan Kalimantan: merah = berayun, hijau = riak air, biru = cahaya, asap, atau perahu
import cv2,numpy as np,glob
O='/mnt/user-data/outputs/jk/';W,H=864,1536
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def poly(*p,b=18):
    m=np.zeros((H,W),np.uint8);[cv2.fillPoly(m,[np.array(q,np.int32)],255) for q in p];return cv2.GaussianBlur(m,(0,0),b).astype(np.float32)/255
ramp=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
bl=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def buat(n):
    im=cv2.imread(n+'.png');hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);sat=hsv[...,1]/255;val=hsv[...,2]/255;hue=hsv[...,0]
    R=np.zeros((H,W),np.float32);G=R.copy();B=R.copy();pekat=bl(np.maximum(ramp(sat,.12,.3),ramp(1-val,.12,.3)),5)
    if n=='monas':
        G=poly([(0,1425),(560,1325),(640,1322),(864,1345),(864,1536),(0,1536)],b=6)
        R=poly([(0,0),(400,0),(400,170),(260,290),(0,240)])*pekat+poly([(0,960),(210,980),(290,1090),(420,1160),(560,1210),(560,1270),(0,1300)])*pekat*.5
    if n=='kanekes':
        batu=poly([(0,1100),(200,1130),(230,1200),(240,1290),(390,1370),(400,1450),(0,1536),(420,1536),(0,1536)],[(620,1180),(864,1120),(864,1370),(620,1310)],[(460,1425),(500,1400),(580,1420),(580,1470),(460,1470)],b=8)
        G=poly([(230,1100),(300,1090),(480,1110),(500,1170),(640,1190),(640,1310),(864,1390),(864,1536),(430,1536),(400,1380),(250,1290)],b=10)*(1-batu)
        R=(poly([(0,0),(260,0),(260,150),(110,220),(0,200)],[(640,0),(864,0),(864,230),(780,230),(640,100)],[(0,310),(100,330),(200,440),(190,620),(100,600),(0,560)],[(864,320),(790,360),(760,560),(864,640)])*pekat+poly([(0,1200),(140,1240),(120,1536),(0,1536)])*.4)
    if n=='gedungsate':
        R=(poly([(0,460),(864,460),(864,680),(0,680)],b=10)*.45+poly([(0,1190),(160,1250),(300,1420),(300,1536),(0,1536)],[(864,1190),(740,1270),(580,1480),(580,1536),(864,1536)]))*pekat
    if n=='borobudur':
        R=ramp(yy-1290,0,160)*pekat; B=np.exp(-(((xx-496)/170)**2+((yy-880)/130)**2))
    if n=='tugu':
        G=poly([(0,1345),(250,1350),(420,1310),(480,1250),(660,1250),(864,1360),(864,1536),(0,1536)],b=7)*.8
        B=np.maximum(bl(((hue>12)&(hue<30)).astype(np.float32)*ramp(val,.93,.99)*ramp(sat,.3,.5)*(yy>880)*(yy<1300),7)*3,0)+G*bl(ramp(val,.93,.99)*ramp(sat,.3,.5),4)
    if n=='bromo':
        B=poly([(225,935),(210,880),(230,790),(290,760),(370,790),(360,870),(320,940)],b=11); R=ramp(yy-1150+xx*-.12,0,200)*pekat
    if n=='radakng':
        R=(poly([(0,1160),(170,1220),(300,1290),(420,1420),(420,1536),(0,1536)],[(864,1240),(740,1300),(580,1420),(580,1536),(864,1536)])+poly([(0,410),(200,440),(180,620),(60,680),(0,700)],[(270,610),(460,600),(460,720),(330,760)])*.4)*pekat
    if n=='enggang':
        R=poly([(0,1190),(200,1270),(380,1400),(400,1536),(0,1536)],[(864,1220),(740,1330),(560,1440),(560,1536),(864,1536)])*pekat+poly([(360,1070),(500,1060),(500,1290),(360,1250)],[(560,1060),(800,1050),(760,1330),(560,1310)])*pekat*.5
        G=poly([(200,1000),(420,850),(420,1000),(400,1150),(220,1090)],b=12)*.7
    if n=='lokbaintan':
        P=poly([(205,925),(235,925),(330,1000),(420,1130),(520,1180),(530,1310),(470,1400),(380,1370),(230,1200),(150,1090),(150,980)],[(340,900),(380,900),(590,1020),(600,1070),(560,1140),(480,1110),(350,1000)],[(510,880),(640,880),(830,1020),(790,1100),(680,1060),(540,980)],b=6)
        G=ramp(yy-805,0,20)*(1-P); B=np.clip(bl(P,14)*1.3,0,1)
    if n=='anggrekhitam':
        R=poly([(0,0),(520,0),(520,210),(400,300),(350,480),(220,560),(150,760),(60,920),(0,900)],[(864,620),(780,760),(640,820),(520,1020),(350,1050),(330,1180),(420,1240),(330,1420),(560,1440),(864,1536)])*pekat
        G=poly([(330,425),(864,470),(864,560),(400,540)],b=16)*.6
    if n=='baloy':
        lil=poly([(0,1130),(180,1160),(230,1300),(430,1390),(440,1536),(0,1536)],b=12)
        G=np.maximum(ramp(yy-1125,0,30),ramp(yy-1020,0,10)*(xx<350)*ramp(1090-yy-xx*.05,0,14))*(1-lil); R=lil*pekat*.7+poly([(0,820),(200,830),(420,860),(400,1010),(0,1030)])*pekat*.25
    m=np.clip(np.dstack([B,G,R]),0,1);cv2.imwrite(O+n+'-peta.webp',cv2.resize((m*255).astype(np.uint8),(270,480),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,80]); cv2.imwrite(O+n+'-kecil.webp',cv2.resize(im,(432,768),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
    print(n,[int(c) for c in im[:300].reshape(-1,3).mean(0)[::-1]],[int(c) for c in im[1240:1320].reshape(-1,3).mean(0)[::-1]])
    return np.hstack([cv2.resize(im,(216,384)),cv2.resize((m*255).astype(np.uint8),(216,384))])
N='monas kanekes gedungsate borobudur tugu bromo radakng enggang lokbaintan anggrekhitam baloy'.split()
A=[buat(n) for n in N];A.append(np.zeros_like(A[0]));cv2.imwrite('/tmp/m.png',np.vstack([np.hstack(A[i:i+4]) for i in (0,4,8)]))
def kelopak(n,x,y,o,l=60,t=84):
    im=cv2.resize(cv2.imread(n+'.png')[y:y+t//2,x:x+l//2],(l,t),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    p=np.zeros((t,l),np.uint8);u=np.linspace(0,np.pi,40);k=np.sin(u)**.8*(1-.35*np.cos(u))
    a=np.stack([l/2+k*l*.36,4+(t-8)*u/np.pi],1);b=np.stack([l/2-k*l*.3,4+(t-8)*u/np.pi],1)[::-1]
    cv2.fillPoly(p,[np.concatenate([a,b]).astype(np.int32)],255);e=cv2.GaussianBlur(p,(0,0),1.6);d=cv2.distanceTransform(p,cv2.DIST_L2,3);im*=(0.86+.14*np.clip(d/9,0,1))[...,None]
    cv2.imwrite(O+o+'.webp',np.dstack([im.clip(0,255).astype(np.uint8),e]),[cv2.IMWRITE_WEBP_QUALITY,88])
kelopak('monas',170,45,'kelopak-monas')
S='/tmp/claude-tool-results/dc5c0113-1c02-582b-95c9-01f7ab123b24/'
r=lambda k:cv2.imread(glob.glob(S+'*-'+k+'-*.jpg')[0]).astype(np.float32)
def matte(w,b):
    w,b=r(w),r(b);a=1-np.clip((w-b).mean(2)/255,0,1);a=np.clip((a-.05)/.9,0,1);return np.dstack([np.clip(b/np.maximum(a,.06)[...,None],0,255),a*255])
t=[]
for n,k in (('rimba',['53fcms','m9mswr','x3kobs','qwfs0x']),('bambu',['h5fz3z','kd75qz','ygr7pr','9r2207'])):
    z=np.vstack([matte(*k[:2])[:500],matte(*k[2:])[397:]]);z[:,-5:]=0;cv2.imwrite(O+'adegan/'+n+'.webp',z.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);print(n,z.shape)
    al=z[...,3:]/255;t.append(z[...,:3]*al+np.array([190,215,235])*(1-al))
cv2.imwrite('/tmp/s.png',np.hstack(t))
