# Lagu nuansa daerah untuk Reka. Semua melodinya karya asli.
import sys
from dasar import *
from jawa_alat import stem, dhung, tung, tak
S7=[0,2,4,5,7,9,11]
AK={'I':(0,4,7),'ii':(2,5,9),'iii':(4,7,11),'III':(4,8,11),'IV':(5,9,12),'V':(7,11,14),'vi':(9,12,16)}
def drj(z,K):
    o=z.count("'")-z.count(','); n=z.strip("',#"); return K+S7[int(n)-1]+12*o+('#' in z)
def akor(K,c,bawah): return sorted(bawah+((K+a-bawah)%12) for a in AK[c])
def akar(K,c,lo): return lo+((K+AK[c][0]-lo)%12)
class Napas(Lagu):
    """Tempo yang bernapas: sedikit maju di tengah kalimat, melambat di ujungnya"""
    def __init__(s,bpm,beats,frasa,ekor=6):
        g=np.arange(0,beats+64,.05); x=(g%frasa)/frasa
        laju=1+.022*np.sin(np.pi*x)-.05*np.clip((x-.9)/.1,0,1)
        laju*=1-.24*np.clip((g-(beats-frasa/2))/(frasa/2),0,1)**1.6
        s.g=g; s.w=np.concatenate([[0],np.cumsum(.05*60/bpm/laju)[:-1]]); super().__init__(bpm,beats,0); s.n=int((s.T(beats)+ekor)*SR); s.L=np.zeros(s.n); s.R=np.zeros(s.n)
    def T(s,b): return float(np.interp(b,s.g,s.w))
    def main(s,ins,p,beat,dur,v=.3,pan=0,jit=.009,**k):
        t=s.T(beat); d=s.T(beat+dur)-t; y=ins(p,round(d,2),**k); i=max(0,int((t+rng.normal()*jit)*SR)); y=y[:max(0,s.n-i)]*v*(1+rng.normal()*.09)
        a=(pan+1)*np.pi/4; s.L[i:i+len(y)]+=y*np.cos(a); s.R[i:i+len(y)]+=y*np.sin(a)
    def campur(s,y,v,pan=0):
        a=(pan+1)*np.pi/4; y=y[:s.n]; s.L[:len(y)]+=y*v*np.cos(a); s.R[:len(y)]+=y*v*np.sin(a)
    def nada(s,teks,bar,ketuk,K,v,okt=0,leg=.98):
        o=[]; t=bar*ketuk
        for w in teks.replace('|',' ').split():
            z,d=w.split(':'); d=float(d)
            if z!='-':
                a=s.T(t); o.append((a,(s.T(t+d)-a)*leg,drj(z,K)+12*okt,v*(1.1 if (t%ketuk)==0 else .94)))
            t+=d
        return o
# ---- melodi meliuk: satu garis suara, nadanya disambung ----
def cengkok(nada,skala,K,banyak=.6,acak=3):
    """Hiasan: awalan dari nada tetangga dan lekukan di nada panjang"""
    r=np.random.default_rng(acak); tangga=sorted(K+12*o+x for o in range(-3,4) for x in skala); o=[]
    def tetangga(p,arah):
        c=[x for x in tangga if (x>p if arah>0 else x<p)]; return c[0] if arah>0 else c[-1]
    for t,d,p,v in nada:
        if d>1.5 and r.random()<banyak:
            g=.1; m=d*.56; o+=[(t,m,p,v),(t+m,g,tetangga(p,1),v*.9),(t+m+g,g*1.1,p,v*.9),(t+m+2.1*g,g*1.1,tetangga(p,-1),v*.85),(t+m+3.2*g,d-m-3.2*g,p,v*.9)]
        elif d>.55 and r.random()<banyak:
            g=.085; o+=[(t,g,tetangga(p,-1 if r.random()<.6 else 1),v*.8),(t+g,d-g,p,v)]
        else: o.append((t,d,p,v))
    return o
VOK={'a':((820,90,1),(1250,110,.55),(2900,160,.38),(3700,200,.22)),'o':((480,80,1),(860,90,.42),(2850,160,.20),(3600,200,.12)),'e':((560,80,1),(1750,120,.42),(2650,160,.34),(3650,200,.2)),'m':((280,70,1),(950,200,.10),(2300,250,.05),(3400,300,.02))}
def garis_f0(nada,n,geser,vib,laju):
    f=np.zeros(n); e=np.zeros(n); mulai=[]; akhir=-1; pl=None
    for t,d,p,v in nada:
        i,j=int(t*SR),min(n,int((t+d)*SR)); m_=j-i
        if m_<=0: continue
        x=np.arange(m_)/SR; q=np.full(m_,float(p)); sambung=pl is not None and t-akhir<.06
        dari=pl if sambung else p-.7
        q+=(dari-p)*np.exp(-x/geser); q+=vib*np.clip((x-.28)/.5,0,1)*np.sin(2*np.pi*laju*x+rng.uniform(0,6))
        f[i:j]=q
        a=v*(.82+.18*np.sin(np.pi*np.clip(x/max(d,.3),0,1))); 
        if not sambung: a*=np.clip(x/.07,0,1)**1.2; mulai.append((i,j))
        e[i:j]=a; pl,akhir=p,t+d
    ada=e>0; idx=np.where(ada,np.arange(n),0); np.maximum.accumulate(idx,out=idx); f=f[idx]; f[f==0]=60
    h=np.ones(int(.022*SR)); h/=h.sum(); e=fftconvolve(e,h,'same'); f=fftconvolve(np.pad(f,400,'edge'),np.ones(401)/401,'same')[400:-400]
    f+=.05*np.interp(np.arange(n),np.arange(0,n+2000,2000),rng.normal(size=len(np.arange(0,n+2000,2000))))
    return 440*2**((f-69)/12),np.clip(e,0,None)
def suara(nada,n,urut='aoeaoa'):
    """Senandung perempuan (aaa, ooo), dibentuk dari formant. Bukan kata-kata."""
    f0,e=garis_f0(nada,n,.045,.33,5.7); W=np.zeros((n,4,3),np.float32); blok=256; nb=n//blok+2
    form=np.zeros((nb,4,3)); form[:]=VOK['a']; k=0; akhir=-9
    for t,d,p,v in nada:
        if d<.2: continue
        i,j=int(t*SR/blok),int((t+d)*SR/blok)+1; form[i:j]=VOK[urut[k%len(urut)]]; c=int(.07*SR/blok)
        if t-akhir>.05 or k%2==0: form[i:i+c]=VOK['m']
        akhir=t+d; k+=1
    ker=np.hanning(11); ker/=ker.sum(); form=np.apply_along_axis(lambda x:np.convolve(np.pad(x,5,'edge'),ker,'valid'),0,form)
    fb=f0[::blok]; fb=np.pad(fb,(0,nb-len(fb)),'edge'); ph=2*np.pi*np.cumsum(f0)/SR; y=np.zeros(n); xb=np.arange(nb)*blok; xs=np.arange(n)
    for h in range(1,22):
        fr=h*fb; g=np.zeros(nb)
        for q in range(4): F_,B_,A_=form[:,q,0],form[:,q,1],form[:,q,2]; g+=A_/np.sqrt(1+((fr-F_)/B_)**2)
        g*=h**-.75*(fr<7500); y+=np.interp(xs,xb,g)*np.sin(h*ph+.3*h)
    nz=sosfilt(butter(2,[1800,6500],'band',fs=SR,output='sos'),rng.normal(size=n)); y=y/np.abs(y).max()+.018*nz
    return norm(y*e)
def norm(y): return y/(np.percentile(np.abs(y),99.9)+1e-9)*.8
def tiup(nada,n,jenis='suling'):
    har,desah,vib=dict(suling=((1,.26,.13,.05,.02),.05,.22),saluang=((1,.42,.30,.12,.07,.03),.13,.28),serune=((.55,.8,1,.75,.5,.36,.22,.14,.08),.03,.2))[jenis]
    f0,e=garis_f0(nada,n,.032,vib,5.2); ph=2*np.pi*np.cumsum(f0)/SR; y=sum(a*np.sin((k+1)*ph)*((k+1)*f0<9000) for k,a in enumerate(har))
    z=rng.normal(size=n); z=sosfilt(butter(2,[900,5200],'band',fs=SR,output='sos'),z); g=1+.10*np.interp(np.arange(n),np.arange(0,n+3000,3000),rng.normal(size=len(np.arange(0,n+3000,3000))))
    return norm((y*g+desah*z*(1+.6*np.sin(ph)))*e)
# ---- alat pukul daerah ----
@lru_cache(None)
def talempong(p,d):
    f=hz(p); n=int(1.1*SR); t=np.arange(n)/SR; y=sum(a*np.sin(2*np.pi*f*r*t+q)*np.exp(-t/w) for r,a,w,q in((1,1,.34,0),(1.005,.5,.3,1),(2.02,.42,.16,0),(2.98,.25,.09,0),(4.4,.14,.05,0))); return y*(1-np.exp(-t/.0012))/2
@lru_cache(None)
def kelintang(p,d):
    f=hz(p); n=int(.7*SR); t=np.arange(n)/SR; y=np.sin(2*np.pi*f*t)*np.exp(-t/.17)+.32*np.sin(2*np.pi*3.93*f*t)*np.exp(-t/.05)+.1*np.sin(2*np.pi*9.3*f*t)*np.exp(-t/.018); return y*(1-np.exp(-t/.001))
@lru_cache(None)
def angklung(p,dur):
    f=hz(p); n=int((dur+.25)*SR); t=np.arange(n)/SR; y=np.zeros(n); u=0
    while u<dur:                                    # tabung bambu digoyang, ketukannya tidak persis
        i=int(u*SR); m_=min(n-i,int(.32*SR)); x=np.arange(m_)/SR; q=min(1,.45+u/.25)*(1-.35*u/max(dur,.3))*rng.uniform(.75,1.1)
        y[i:i+m_]+=q*(np.sin(2*np.pi*f*x)*np.exp(-x/.085)+.55*np.sin(2*np.pi*2*f*x+.4)*np.exp(-x/.06)+.12*np.sin(2*np.pi*5.1*f*x)*np.exp(-x/.012))*(1-np.exp(-x/.002)); u+=rng.uniform(.066,.088)
    return env_end(y/np.abs(y).max(),.12)
@lru_cache(None)
def gambus(p,dur): 
    a=petik(p,max(dur,.5),.85); b=petik(p+.06,max(dur,.5),.7); return (a+.7*np.concatenate([np.zeros(500),b[:-500]]))/1.6
def rapai(p,d): n=int(.6*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*(96*t+22*.03*(1-np.exp(-t/.03))))+.35*np.sin(2*np.pi*161*t)*np.exp(-t/.06))*np.exp(-t/.16)*(1-np.exp(-t/.0015))
def tepi(p,d):
    n=int(.18*SR); t=np.arange(n)/SR; z=sosfilt(butter(2,[1200,5200],'band',fs=SR,output='sos'),rng.normal(size=n)); return .8*z/np.abs(z).max()*np.exp(-t/.02)+.5*np.sin(2*np.pi*330*t)*np.exp(-t/.035)
def kocokan(p,d):
    n=int(.12*SR); t=np.arange(n)/SR; z=sosfilt(butter(2,[5000,11500],'band',fs=SR,output='sos'),rng.normal(size=n)); return z/np.abs(z).max()*np.sin(np.pi*np.clip(t/.09,0,1))**2
# ---- penyusun ----
def cek(nm,mel,pr,ketuk):
    B=mel.split('|'); C=pr.split(); assert len(B)==len(C),(nm,len(B),len(C))
    for i,(b,c) in enumerate(zip(B,C)):
        t=0
        for w in b.split():
            z,d=w.split(':'); d=float(d); q=c.split('/'); ch=q[min(len(q)-1,int(t/(ketuk/len(q))))]
            if z!='-' and d>=ketuk/4 and drj(z,0)%12 not in {a%12 for a in AK[ch]}: print('  warna',nm,i+1,ch,z,d,'ketuk',t)
            t+=d
        assert abs(t-ketuk)<1e-9,(nm,i+1,t)
def susun(nama,judul,K,bpm,ketuk,skala,I,V,R,U,pI,pV,pR,pU,alat,ulangV=False):
    for x in((('I',I,pI),('V',V,pV),('R',R,pR),('U',U,pU))): cek(nama+' '+x[0],x[1],x[2],ketuk)
    bag=[('I',pI),('V',pV),('R',pR),('J',pI)]+([('V2',pV)] if ulangV else [])+[('R2',pR),('U',pU)]
    P=[];di={};jenis=[]
    for nm,p in bag: di[nm]=len(P); q=p.split(); P+=q; jenis+=[nm]*len(q)
    NB=len(P); s=Napas(bpm,NB*ketuk,ketuk*4); n=s.n; g=[];pn=[];sn=[];ce=[];bs=[]; r_=np.random.default_rng(5); enam=ketuk==6
    for b,q in enumerate(P):
        j=jenis[b]; ak=b==NB-1; ramai=j in('R','R2'); puncak=j=='R2'; t0=b*ketuk; cs=q.split('/'); L=ketuk/len(cs)
        for h,c in enumerate(cs):
            t=t0+h*L; r=akar(K,c,38); ch=akor(K,c,54)
            def N(o,beat,lama,p,v): a=s.T(beat)+r_.normal()*.006; o.append((a,s.T(beat+lama)-s.T(beat),p,float(np.clip(v*(1+r_.normal()*.07),.1,1))))
            if ak:
                for i,x in enumerate([r,r+12]+ch+[ch[0]+12,ch[1]+12]): N(g,t+i*.14,5,x,.55); N(pn,t+i*.17+.05,5,x+(12 if i<2 else 0),.42)
            else:
                if enam: pola=((0,r),(1,ch[0]),(2,ch[1]),(3,ch[2]),(4,ch[1]),(5,ch[0])) if b%2 else ((0,r),(1,ch[1]),(2,ch[2]),(3,ch[0]+12),(4,ch[2]),(5,ch[1]))
                else:
                    var=(b//2)%3; m1=(r,ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1],ch[2]) if var==0 else (r,ch[1],ch[2],ch[1],r+12 if r<48 else r,ch[2],ch[0]+12,ch[1]) if var==1 else (r,ch[0],ch[2],ch[1],ch[2],ch[0]+12,ch[2],ch[0]); pola=[(i*.5,x) for i,x in enumerate(m1)]
                for d,x in pola:
                    if d>=L or (r_.random()<.10 and d not in(0,2,3)): continue
                    N(g,t+d,1.8,x,(.66 if d==0 else .46 if d in(2,3) else .38)+(.08 if ramai else 0))
                if ramai and not enam and h==0 and b%2:                  # genjreng halus
                    for i,x in enumerate(ch+[ch[0]+12]): N(g,t+2+i*.03,1.2,x,.42)
            if j!='I' and not ak:                                            # piano
                if j in('V','V2','J'):
                    for i,x in enumerate(akor(K,c,60)): N(pn,t+i*.035,L*.96,x,.34)
                else:
                    A=akor(K,c,60); A=A+[A[0]+12]; stp=1 if enam else .5
                    for i in range(int(L/stp)): N(pn,t+i*stp,1.3,A[(0,1,2,3,2,1,2,1)[i%8]],.36+.08*(i==0))
            if j!='I':
                w=dict(V=.46,J=.5,V2=.5,R=.58,R2=.72,U=.4)[j]
                for x in akor(K,c,57): N(sn,t,L*1.03,x,w)
                if puncak: N(sn,t,L*1.03,akor(K,c,69)[1],w*.8)
                N(ce,t,L*1.02,r+12 if r<43 else r,w+.05)
            if j in('R','R2','V2','J') and not ak:
                s.main(alat['bas'],r,t,L*.7,.17); s.main(alat['bas'],r+7 if r<45 else r-5,t+L*(2/3 if enam else .625),L*.3,.10)
            alat['daerah'](s,b,j,t,L,c,K,ak)
        alat['pukul'](s,b,j,t0,ak)
    s.campur(stem(24,g,n),.43,-.28); s.campur(stem(0,pn,n),.27,.26); s.campur(stem(48,sn,n),.27,.1); s.campur(stem(42,ce,n),.15,-.12)
    def lead(cara,teks,bg,v,okt,vol,pan,hias=.6):
        nd=s.nada(teks,di[bg],ketuk,K,v,okt); nd=cengkok(nd,skala,K,hias,acak=len(teks)+int(okt))
        if cara=='biola': y=stem(40,nd,n,True)
        elif cara=='sinden': y=suara(nd,n)
        elif cara=='piano': y=stem(0,[(a,d*1.3,p,min(1,v_*1.05)) for a,d,p,v_ in nd],n)
        else: y=tiup(nd,n,cara)
        s.campur(y,vol,pan)
    for a in alat['lead']: lead(a[0],dict(I=I,V=V,R=R,U=U)[a[1]],*a[2:])
    s.tulis(nama,judul,'Karya asli untuk Reka',.26,2.5,10500)
def bas(p,dur):
    f=hz(p); n=int((dur+.12)*SR); t=np.arange(n)/SR; y=sum(a*np.sin(2*np.pi*k*f*t)*np.exp(-t*d) for k,a,d in((1,1,.8),(2,.4,1.8),(3,.14,3.2)))*(1-np.exp(-t/.008)); return env_end(y/np.abs(y).max(),.12)
KD=dict(V=.5,V2=.75,J=.55,R=.85,R2=1,U=.35,I=0)
DIA=(0,2,4,5,7,9,11); MIN=(0,2,4,5,8,9,11); PEL=(0,4,5,7,11)
def isi_akor(K,c,lo,tangga=None): 
    q={a%12 for a in AK[c]}; return [p for p in range(lo,lo+24) if (p-K)%12 in q and (tangga is None or (p-K)%12 in tangga)]

def minang():
    def daerah(s,b,j,t,L,c,K,ak):
        if ak: 
            for i,x in enumerate(isi_akor(K,c,69)[:4]): s.main(talempong,x,t+i*.25,1,.08,pan=.35)
            return
        q=isi_akor(K,c,69); v=1.7*dict(I=.055,V=.022,J=.05,R=.036,R2=.045,U=.04)[j]         # talempong bersahutan
        for i,(d,k) in enumerate(((0,0),(.5,2),(.75,1),(1.25,2),(1.5,3),(2,1),(2.5,2),(2.75,0),(3.25,1),(3.5,2))):
            if d<L and not(j=='V' and i%2): s.main(talempong,q[k],t+d,.6,v*(1.2 if i%3==0 else .85),pan=.42 if i%2 else -.4)
    def pukul(s,b,j,t,ak):
        k=KD[j]
        if not k or ak: return
        for d,f,v in ((0,dhung,.19),(1,tak,.05),(1.5,tung,.08),(2,dhung,.12),(2.5,tung,.09),(3,tak,.06),(3.5,tung,.06)): s.main(f,60,t+d,1,v*k,pan=.1)
        for i in range(8): s.main(kocokan,60,t+i*.5,1,(.020 if i%2 else .011)*k,pan=-.4)
    I="3:1.5 2:.5 1:1 7,:.5 6,:.5|4:1 3:.5 2:.5 4:2|3:.5 4:.5 3:.5 2:.5 7,:1 #5,:1|6,:3 -:1"
    V="-:.5 6,:.5 1:.5 2:.5 3:1.5 2:.5|1:1 2:.5 1:.5 6,:2|-:.5 5,:.5 7,:.5 1:.5 2:1.5 3:.5|1:2.5 -:.5 3:.5 5:.5|4:1.5 3:.5 2:1 4:1|3:1.5 2:.5 1:1 6,:1|7,:1 1:.5 2:.5 3:1 #5,:1|6,:3 -:1"
    R="-:.5 6:.5 6:.5 5:.5 6:1 1':1|7:1 6:.5 5:.5 5:2|-:.5 3:.5 5:.5 6:.5 5:1.5 3:.5|6:1.5 5:.5 3:2|4:1 4:.5 5:.5 6:1 4:1|3:1 #5:.5 6:.5 7:1.5 6:.5|6:.5 5:.5 3:.5 2:.5 1:1 3:1|6,:3 -:1"
    U="4:1 3:.5 2:.5 4:2|3:1.5 2:.5 1:1 6,:1|3:.5 2:.5 1:.5 2:.5 7,:1 #5,:1|6,:4"
    susun('minang','Basandiang Duo',65,76,4,MIN,I,V,R,U,'vi ii III vi','vi IV V I ii vi III vi','IV V I vi ii III vi vi','ii vi III vi',
      dict(bas=bas,daerah=daerah,pukul=pukul,lead=[('saluang','I','I',.8,1,.19,.1,.8),('saluang','V','V',.8,1,.18,.08,.75),('biola','R','R',.8,0,.30,-.12,.7),('sinden','I','J',.85,0,.20,0,.85),('biola','R','R2',.85,0,.27,-.18,.7),('saluang','R','R2',.7,1,.11,.3,.5),('sinden','R','R2',.75,0,.12,.05,.6),('sinden','U','U',.7,0,.15,0,.7),('saluang','U','U',.7,1,.13,.15,.6)]))
def aceh():
    def daerah(s,b,j,t,L,c,K,ak):
        if ak or j=='I': return
        q=isi_akor(K,c,57)
        if j in('J','R2','U','V2'):
            for d,k in((0,1),(2,2),(3,3),(5,2)): s.main(gambus,q[k],t+d,1.4,.07,pan=-.45)
    def pukul(s,b,j,t,ak):
        k=max(KD[j],.4 if j=='I' and b>=2 else 0)
        if not k or ak: return
        for d,f,v in ((0,rapai,.21),(2,tepi,.05),(3,rapai,.12),(4,tepi,.045),(5,tepi,.055)): s.main(f,60,t+d,1,v*k,pan=.12)
        if j=='R2' or b%4==3: s.main(rapai,60,t+4.5,1,.09*k,pan=.2); s.main(tepi,60,t+1,1,.035*k,pan=-.2)
        for i in range(6): s.main(kocokan,60,t+i,1,(.018 if i%3 else .009)*k,pan=-.4)
    I="6:2 #5:1 6:2 7:1|1':3 7:2 6:1|7:2 6:1 #5:2 4:1|3:5 -:1"
    V="6,:2 1:1 3:3|4:2 3:1 2:3|3:2 2:1 7,:2 #5,:1|6,:5 -:1|1:2 2:1 4:3|5:2 4:1 3:3|2:1 3:1 2:1 7,:2 #5,:1|6,:5 -:1"
    R="-:1 4:1 5:1 6:3|1':2 7:1 6:3|7:2 6:1 #5:1 6:1 7:1|6:5 -:1|-:1 6:1 1':1 2':3|1':2 7:1 6:2 3:1|3:1 4:1 3:1 2:1 7,:1 #5,:1|6,:5 -:1"
    U="2:2 3:1 4:3|3:2 2:1 1:3|2:1 1:1 7,:1 #5,:3|6,:6"
    susun('aceh','Seulanga Keumang',62,150,6,MIN,I,V,R,U,'vi vi III III','vi ii III vi IV I III vi','ii vi III vi ii vi III vi','ii vi III vi',
      dict(bas=bas,daerah=daerah,pukul=pukul,lead=[('serune','I','I',.8,0,.24,.1,.9),('suling','V','V',.8,1,.18,.08,.75),('biola','R','R',.8,0,.29,-.12,.75),('sinden','I','J',.85,0,.19,0,.9),('piano','V','V2',.62,1,.17,.12,.3),('suling','V','V2',.6,1,.10,-.2,.5),('biola','R','R2',.85,0,.27,-.18,.7),('sinden','R','R2',.75,0,.12,.05,.6),('serune','R','R2',.6,0,.07,.3,.6),('sinden','U','U',.7,0,.14,0,.8),('suling','U','U',.7,1,.12,.15,.6)]),ulangV=True)
def jambi():
    def daerah(s,b,j,t,L,c,K,ak):
        q=isi_akor(K,c,63)
        if ak:
            for i,x in enumerate(q[:4]): s.main(kelintang,x+12,t+i*.25,1,.09,pan=.35)
            return
        v=1.7*dict(I=.07,V=.026,J=.055,R=.04,R2=.05,U=.045)[j]                         # kelintang kayu
        for i,(d,k) in enumerate(((0,2),(.5,1),(1,3),(1.5,2),(2,1),(2.25,2),(2.5,3),(3,2),(3.5,1))):
            if d<L and not(j=='V' and i%2==0): s.main(kelintang,q[k]+12,t+d,.5,v*(1.15 if d%2==0 else .8),pan=.4)
        if j in('J','R2'):
            for d,k in((0,0),(1.5,1),(2,2),(3,1)):
                if d<L: s.main(gambus,q[k],t+d,1.2,.06,pan=-.45)
    def pukul(s,b,j,t,ak):
        k=KD[j]
        if not k or ak: return
        for d,f,v in ((0,rapai,.16),(1,tak,.05),(1.5,tung,.09),(2,tung,.07),(2.5,rapai,.13),(3,tak,.06),(3.5,tung,.08)): s.main(f,60,t+d,1,v*k,pan=.12)
        for i in range(8): s.main(kocokan,60,t+i*.5,1,(.020 if i%2 else .011)*k,pan=-.4)
    I="5:.5 6:.5 5:.5 3:.5 2:1 3:1|6,:1 1:.5 2:.5 3:2|4:1 3:.5 2:.5 1:.5 2:.5 4:1|2:2 5,:1 -:1"
    V="-:.5 3:.5 5:.5 6:.5 5:1.5 3:.5|1':1 6:.5 5:.5 3:2|-:.5 4:.5 6:.5 5:.5 4:1 1:1|2:1.5 3:.5 2:2|-:.5 3:.5 5:.5 6:.5 5:1 1':1|7:.5 1':.5 6:1 3:2|4:1 3:.5 2:.5 5:.5 4:.5 2:1|1:3 -:1"
    R="1':1.5 6:.5 4:1 6:1|7:1 2':.5 7:.5 5:2|-:.5 5:.5 7:.5 1':.5 7:1 5:1|6:1 1':.5 6:.5 3:2|4:1 6:.5 5:.5 4:.5 3:.5 2:1|5:1 4:.5 3:.5 2:1 7,:1|1:1 3:.5 5:.5 1':2|-:4"
    U="6:1.5 5:.5 4:1 6:1|5:1 4:.5 3:.5 2:2|3:.5 2:.5 1:.5 2:.5 5,:1 7,:1|1:4"
    susun('jambi','Di Tepi Batanghari',63,80,4,DIA,I,V,R,U,'I vi ii V','I vi IV V I vi ii/V I','IV V iii vi ii V I I','IV V I/V I',
      dict(bas=bas,daerah=daerah,pukul=pukul,lead=[('biola','I','I',.8,0,.29,-.05,.85),('suling','V','V',.8,1,.18,.08,.7),('biola','R','R',.8,0,.29,-.12,.75),('sinden','I','J',.85,0,.19,0,.85),('biola','R','R2',.85,0,.27,-.18,.7),('suling','R','R2',.65,1,.10,.3,.4),('sinden','R','R2',.75,0,.12,.05,.6),('sinden','U','U',.7,0,.14,0,.7),('biola','U','U',.6,0,.14,-.15,.6)]))
def sunda():
    def daerah(s,b,j,t,L,c,K,ak):
        q=isi_akor(K,c,60)
        if ak:
            for x in q[:4]: s.main(angklung,x+12,t,3,.06,pan=.2)
            return
        for i,k in enumerate((0,2,1,3,2,1,3,2)):                                        # kacapi
            if i*.5<L: s.main(petik,q[k]+(12 if i%4==3 else 0),t+i*.5,1.6,dict(I=.13,V=.05,J=.08,R=.045,R2=.05,U=.07)[j],pan=-.42,terang=.8)
        if j!='I' or b>=2:                                                               # angklung
            v=1.8*dict(I=.05,V=.028,J=.06,R=.045,R2=.062,U=.045)[j]
            for d,l,ks in ((0,1.4,(1,2,3)),(2,.8,(0,2)),(3,.8,(1,3))) if j in('J','R','R2') else ((0,2.6,(1,2,3)),):
                if d<L:
                    for x in ks: s.main(angklung,q[x]+12,t+d,l,v,pan=(x-1.5)*.35)
        if b%4==0 and t%4==0: s.main(bilah,akar(K,c,33),t,7,.16,gong=True)
    def pukul(s,b,j,t,ak):
        k=KD[j]
        if not k or ak: return
        for d,f,v in ((0,dhung,.17),(1,tak,.045),(1.5,tung,.09),(2,tung,.07),(2.75,tung,.06),(3,dhung,.11),(3.5,tak,.05)): s.main(f,60,t+d,1,v*k*.9,pan=.12)
        for i in range(8): s.main(kocokan,60,t+i*.5,1,(.017 if i%2 else .009)*k,pan=.4)
    I="-:1 5:.5 4:.5 3:1 1:1|3:.5 4:.5 5:1 7:2|1':1 7:.5 5:.5 4:2|5:1.5 4:.5 5:2"
    V="5:1.5 4:.5 3:1 5:1|7:1.5 5:.5 7:2|-:.5 1':.5 7:.5 5:.5 4:1.5 5:.5|3:3 -:1|4:1 3:.5 4:.5 1':1 4:1|5:1.5 4:.5 3:2|-:.5 4:.5 5:.5 7:.5 5:1 7,:1|1:3 -:1"
    R="1':1 3':.5 1':.5 4':1 1':1|7:1.5 1':.5 5:2|-:.5 4:.5 5:.5 7:.5 1':1 4:1|5:2.5 -:.5 5:.5 7:.5|1':1 4':.5 3':.5 1':1 4:1|7:1 5:.5 4:.5 3:2|4:.5 5:.5 7:1 5:.5 4:.5 7,:1|1:3 -:1"
    U="4:1 5:.5 4:.5 1':2|7:1 5:.5 4:.5 3:2|4:.5 5:.5 7:1 5:1 7,:1|1:4"
    susun('sunda','Panganten Anyar',63,74,4,PEL,I,V,R,U,'I iii IV V','I iii IV I IV I V I','IV iii IV V IV iii V I','IV iii V I',
      dict(bas=bas,daerah=daerah,pukul=pukul,lead=[('suling','I','I',.8,1,.19,.1,.9),('suling','V','V',.8,1,.18,.08,.85),('biola','R','R',.8,0,.28,-.12,.7),('sinden','I','J',.85,0,.19,0,.9),('biola','R','R2',.85,0,.26,-.18,.7),('suling','R','R2',.65,0,.10,.3,.5),('sinden','R','R2',.75,0,.11,.05,.6),('sinden','U','U',.7,0,.14,0,.8),('suling','U','U',.7,1,.12,.15,.7)]))
def tresna():
    def daerah(s,b,j,t,L,c,K,ak):
        q=isi_akor(K,c,60,PEL) or isi_akor(K,c,60); v=1.25*dict(I=1.1,V=.5,J=1.05,R=.7,R2=.85,U=.9)[j]
        for i in range(int(L)):
            x=q[(0,1,2,1)[i%4]%len(q)]
            s.main(bilah,x,t+i,1.8,.10*v,pan=-.25)
            if ak: break
            if j!='V':
                s.main(bilah,x+12,t+i,.9,.03*v,pan=.45); s.main(bilah,x+12,t+i+.5,.9,.024*v,pan=.45)
                s.main(bilah,q[(i+1)%len(q)],t+i+.25,.8,.026*v,pan=-.55); s.main(bilah,q[(i+2)%len(q)]+12,t+i+.75,.8,.020*v,pan=-.55)
        if t%16==0 or ak: s.main(bilah,akar(K,c,33),t,8,.24,gong=True)
        elif t%8==0: s.main(bilah,akar(K,c,45),t,4,.09,gong=True,pan=.2)
    def pukul(s,b,j,t,ak):
        k=KD[j]
        if not k or ak: return
        kd=[(0,dhung,.19),(1,tak,.055),(1.75,tung,.075),(2,tung,.10),(2.5,dhung,.13),(3,tak,.06),(3.5,tung,.07)]
        if j=='R2': kd+=[(.5,tung,.05),(2.75,tung,.05)]
        if b%4==3: kd+=[(3.25,tung,.08),(3.75,dhung,.10)]
        for d,f,v in kd: s.main(f,60,t+d,1,v*k,pan=.12)
        for i in range(8): s.main(kocokan,60,t+i*.5,1,(.018 if i%2 else .010)*k,pan=-.4)
    I="5:1.5 4:.5 3:1 5:1|7:1.5 1':.5 7:.5 5:1.5|4:1 5:.5 4:.5 3:.5 1:.5 3:1|5:3 -:1"
    V="-:1 5:.5 7:.5 1':1.5 7:.5|5:1 4:.5 3:.5 5:2|-:.5 4:.5 5:.5 4:.5 3:.5 1:1.5|3:1 1:.5 7,:2.5|-:1 5:.5 7:.5 1':1 3':1|1':1 7:.5 5:.5 3:2|4:1 3:.5 4:.5 5:1 7:1|1':3 -:1"
    R="4':1.5 3':.5 1':1 4':1|5':1 4':.5 3':.5 7:2|-:.5 7:.5 1':.5 3':.5 5':1 4':.5 3':.5|1':2.5 -:.5 5:.5 7:.5|1':1 7:.5 1':.5 4':1 3':1|3':.5 1':.5 7:1 5:2|4:1 5:.5 7:.5 1':.5 7:.5 5:1|1':3 -:1"
    U="3':1.5 1':.5 7:1 5:1|4:1 5:.5 4:.5 3:2|1:.5 3:.5 4:1 5:1 7:1|1':4"
    susun('tresna','Tresna Tekan Tuwa',62,74,4,PEL,I,V,R,U,'I iii IV V','I iii IV iii/V I vi IV/V I','IV V iii vi IV V IV/V I','iii IV/vi IV/V I',
      dict(bas=bas,daerah=daerah,pukul=pukul,lead=[('suling','I','I',.8,1,.19,.1,.85),('suling','V','V',.8,1,.18,.08,.75),('biola','R','R',.8,0,.28,-.12,.7),('sinden','I','J',.85,0,.20,0,.95),('biola','R','R2',.85,0,.26,-.18,.7),('suling','R','R2',.6,0,.09,.3,.5),('sinden','R','R2',.75,0,.11,.05,.6),('sinden','U','U',.7,0,.14,0,.85),('suling','U','U',.7,0,.11,.15,.6)]))
if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
