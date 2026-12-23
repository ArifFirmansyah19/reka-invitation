# Tirai pelaminan Aceh: beludru merah tua bersulam kasab emas
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
rng=np.random.default_rng(5)
G=np.array([[44,9,15],[96,27,37],[150,60,66]],float);E=np.array([[96,66,30],[190,146,78],[246,222,164]],float)
ramp=lambda P,s:np.where(s[...,None]<.5,P[0]+(P[1]-P[0])*(s[...,None]*2),P[1]+(P[2]-P[1])*(s[...,None]*2-1))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def simpan(rgb,a,n,k=2):
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype('uint8'),'RGBA')
    return im.resize((im.width//k,im.height//k),Image.LANCZOS)
def bunga(p,q,n=6,r0=.5,d=.34):
    r=np.hypot(p,q);t=np.arctan2(q,p);e=r0+d*np.cos(n*t);return sm(.07,-.05,r-e)*(1-.75*sm(.16,.1,r)*sm(.05,.09,r))
def tirai():
    W,H=720,3300;y,x=np.mgrid[0:H,0:W].astype(float);v=y/H;ik=.6
    w=np.where(v<ik,.3+.7*(1-sm(0,ik,v))**1.15,.3+.17*sm(ik,1,v)**.8)*(W-20)
    u=x/w;f=u*5.5+.12*np.sin(v*7+u*3)
    s=.5+.34*np.sin(2*np.pi*f)+.16*np.sin(4*np.pi*f+1.1);s*=.62+.38*np.minimum(1,np.abs(v-ik)/.16);s=s*(.86+.14*(1-u))
    c=ramp(G,np.clip(s,0,1))+rng.normal(0,2.2,(H,W,1))
    # tabur bunga kecil
    gu,gv=u*5.5,v*23+.5*(np.floor(u*5.5)%2);p,q=(gu%1-.5)*3.4,(gv%1-.5)*3.4*1.25
    m=bunga(p,q,6)*(u<.8)*(np.floor(gu)<4)*.55;c=c*(1-m[...,None])+ramp(E,np.clip(s+.1,0,1))*m[...,None]
    # pita kasab di tepi dalam
    b=(u-.9)/.085;m=sm(-1.02,-.98,b)*sm(1.12,1.08,b);c=c*(1-m[...,None])+(ramp(G,np.clip(s*.55,0,1)))*m[...,None]
    q=((v*41)%1-.5)*2.3;g=np.maximum(bunga(b*1.02,q,6,.52,.3),sm(.2,.12,np.hypot(b,(np.abs(q)-1.15)*1.0)))
    g=np.maximum(g,sm(.07,.03,np.abs(np.abs(b)-.93)));g=np.maximum(g,sm(.05,.02,np.abs(np.abs(b)-.78))*.7)
    th=.8+.2*np.sin(x*1.9+y*1.1);c=c*(1-g[...,None])+ramp(E,np.clip(s*.8+.3,0,1)*1)*th[...,None]*g[...,None]
    a=sm(1.004,.996,u);im=simpan(c,a,'')
    d=ImageDraw.Draw(im);cy=int(1650*ik);lw=int(.3*350)+8
    # tali pengikat dan jumbai
    T=Image.new('RGBA',im.size);t=ImageDraw.Draw(T)
    for i in range(lw+6):
        yy=cy-13+int(9*np.sin(i/lw*1.5));k=.55+.45*np.sin(i*.55);t.line([(i,yy),(i,yy+24)],fill=tuple(int(z) for z in ramp(E,np.array([k*.85]))[0])+(255,))
    jx,jy=lw-10,cy+8
    for i in range(-13,14):
        k=.5+.4*np.sin(i*1.9);t.line([(jx+i*.45,jy+20),(jx+i,jy+92-abs(i)*.5)],fill=tuple(int(z) for z in ramp(E,np.array([k]))[0])+(255,),width=2)
    t.ellipse([jx-11,jy-4,jx+11,jy+22],fill=(214,176,108,255),outline=(110,76,34,255),width=2);t.rectangle([jx-9,jy+20,jx+9,jy+27],fill=(150,108,54,255))
    sh=Image.new('RGBA',im.size,(0,0,0,0));sh.paste((0,0,0,150),(3,6),T.getchannel('A'));im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)));im.alpha_composite(T);return im
def lambai():
    W,H=2160,560;y,x=np.mgrid[0:H,0:W].astype(float);rgb=np.zeros((H,W,3));A=np.zeros((H,W))
    for cx,hw,h in[(330,400,360),(1830,400,360),(1080,470,430)]:
        t=(x-cx)/hw;e=70+(h-70)*np.sqrt(np.clip(1-t*t,0,1))**1.0;v=np.clip(y/e,0,1.3);f=v*5.2+.5*t*t
        s=.5+.36*np.sin(2*np.pi*f)+.12*np.sin(4*np.pi*f);s*=.72+.28*np.sqrt(np.clip(1-t*t,0,1));c=ramp(G,np.clip(s,0,1))+rng.normal(0,2,(H,W,1))
        b=(v-.86)/.07;th=.8+.2*np.sin(x*1.7);m=sm(-1.05,-.95,b);c=c*(1-m[...,None])+ramp(G,s*.4)*m[...,None]
        q=((x-cx)/58%1-.5)*2.3;g=np.maximum(bunga(q,b*1.05,6,.5,.3)*(np.abs(b)<1),sm(.12,.05,np.abs(np.abs(b)-.95)))
        fr=sm(.955,.965,v)*(.55+.45*np.sin(x*.75));g=np.maximum(g,sm(.95,.96,v)*.95);k=np.where(v>.955,fr,np.clip(s*.7+.35,0,1))
        c=c*(1-g[...,None])+ramp(E,np.clip(k,0,1))*th[...,None]*g[...,None]
        a=sm(1.012,.998,v+.012*np.sin(x*.75)*(v>.95))*(np.abs(t)<1);sh=sm(1.12,.98,v)*(np.abs(t)<1)*.5*(1-a)
        rgb=rgb*(1-sh[...,None]);rgb=rgb*(1-a[...,None])+c*a[...,None];A=np.maximum(A,a)
    m=(y<30);k=np.clip(.75-np.abs(y-13)/22,0,1);rgb=np.where(m[...,None],ramp(E,k),rgb);A=np.where(m,1,A);return simpan(rgb,A,'')
t=tirai();l=lambai()
for n,i,w in[('tirai',t,360),('lambai',l,1080)]:
    i=i.convert('RGBA');a=i.getchannel('A')
    from PIL import ImageEnhance as X
    z=X.Brightness(X.Color(i.convert('RGB')).enhance(.68)).enhance(.66);r,g,q=z.split();z=Image.merge('RGB',[r,g.point(lambda v:int(v*1.02)),q.point(lambda v:int(v*.86))]);z.putalpha(a);z.save(f'seu_{n}.webp',quality=80,method=5)
W=Image.new('RGB',(1080,1700),(24,8,9));t2=Image.open('seu_tirai.webp').convert('RGBA');W.paste(t2,(0,40),t2);m=t2.transpose(0);W.paste(m,(720,40),m);l=Image.open('seu_lambai.webp').convert('RGBA');W.paste(l,(0,0),l);W.resize((560,880)).save('k.jpg')
