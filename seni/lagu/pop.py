from dasar import *
import dasar,sys
S7=[0,2,4,5,7,9,11]
def drj(z,kunci):
    o=z.count("'")-z.count(','); z=z.strip("',"); return kunci+S7[int(z)-1]+12*o
AK={'I':(0,4,7),'ii':(2,5,9),'iii':(4,7,11),'IV':(5,9,12),'iv':(5,8,12),'V':(7,11,14),'vi':(9,12,16)}
@lru_cache(None)
def bas(p,dur):
    f=hz(p); n=int((dur+.1)*SR); t=np.arange(n)/SR
    y=sum(a*np.sin(2*np.pi*k*f*t)*np.exp(-t*d) for k,a,d in((1,1,.7),(2,.45,1.6),(3,.18,3),(4,.07,5)))*(1-np.exp(-t/.006)); return env_end(y/np.abs(y).max(),.1)
def kik(p,d):
    n=int(.3*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(48*t+75*.028*(1-np.exp(-t/.028))))*np.exp(-t/.09)
def nois(lo,hi,tau,at=.001):
    def f(p,d):
        n=int(tau*7*SR); t=np.arange(n)/SR; y=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.normal(size=n))*np.exp(-t/tau)*(1-np.exp(-t/at)); return y/np.abs(y).max()
    return f
hat=nois(7000,14000,.022); kocok=nois(4500,11000,.03,.02); sapu=nois(900,6500,.075,.004)
def rim(p,d):
    n=int(.09*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*430*t)+.6*np.sin(2*np.pi*1720*t))*np.exp(-t/.014)
def suara(k,bawah):                   # posisi akor rapat di atas nada bawah
    return sorted(bawah+((k+a-bawah)%12) for a in ak_kini)
def melodi(s,ins,teks,kunci,mulai,v,okt=0,**k):
    t=mulai
    for w in teks.replace('|',' ').split():
        z,d=w.split(':'); d=float(d)
        if z!='-':
            aks=1.08 if (t-mulai)%2==0 else .95
            s.main(ins,drj(z,kunci)+12*okt,t,d,v*aks,**k)
        t+=d
    return t
def akor(kunci,nm,bawah): return sorted(bawah+((kunci+a-bawah)%12) for a in AK[nm])
def akar(kunci,nm,lo=36): return lo+((kunci+AK[nm][0]-lo)%12)
def cek(nm,mel,prog,bar):
    for i,(b,c) in enumerate(zip(mel.split('|'),prog.split())):
        L=sum(float(w.split(':')[1]) for w in b.split()); assert abs(L-bar)<1e-9,(nm,i+1,L)
        t=0
        for w in b.split():
            z,d=w.split(':'); d=float(d)
            if z!='-' and d>=1 and (S7[int(z.strip(chr(39)+','))-1])%12 not in {a%12 for a in AK[c]}: print(' warna',nm,'bar',i+1,c,z,d)
            t+=d
    assert i+1==len(prog.split()),nm

def disampingmu():                    # balada piano dan senar
    K=65; bpm=70; v="-:.5 3:.5 3:.5 4:.5 5:1.5 3:.5|2:2 -:.5 2:.5 3:.5 4:.5|3:1.5 1:.5 1:1 6,:1|7,:2.5 -:.5 5,:.5 6,:.5|1:1.5 2:.5 1:1 6,:1|5,:1 1:1 3:1.5 3:.5|4:1.5 3:.5 2:1 1:1|2:3 5:.5 5:.5"
    c="6:1.5 5:.5 4:1 6:1|5:1.5 4:.5 2:1 5:1|5:1 3:1.5 2:.5 3:1|1:1 3:1 6:1.5 5:.5|4:1.5 5:.5 6:1 1':1|7:1.5 6:.5 5:2|5:.5 3:.5 5:1 1':2|-:4"
    pv="I V vi iii IV I ii V"; pc="IV V iii vi ii V I I"; cek('A',v,pv,4); cek('A2',c,pc,4)
    P=('I V '+pv+' '+pc+' '+pc+' IV iv I').split(); s=Lagu(bpm,len(P)*4,5)
    for b,k in enumerate(P):
        r=akar(K,k); ch=akor(K,k,53); t=b*4; akhir=b==len(P)-1
        s.main(piano,r,t,3.6,.30,pan=-.2,ped=.8); s.main(piano,r+12,t,2,.14,pan=-.2,ped=.8)
        pola=[0,1,2,1,2,1,2,1] if b>=10 else [0,2,1,2]
        if not akhir:
            for j,x in enumerate(pola): s.main(piano,ch[x],t+j*4/len(pola)+(0 if j else .02),1.2,.13 if j else .16,pan=-.05+.1*x,ped=.6)
        else:
            for j,x in enumerate(ch+[ch[0]+12,ch[1]+12]): s.main(piano,x,t+j*.16,3.5,.17,ped=1.2)
        if b>=6:
            g=1 if b<10 else 1.35 if b<18 else 1.7
            for j,x in enumerate(akor(K,k,57)): s.main(gesek,x,t,4,.030*g,pan=(j-1)*.55,att=.6)
            s.main(gesek,r+12,t,4,.036*g,att=.5)
    melodi(s,piano,v,K,8,.34,ped=.7,pan=.08); melodi(s,piano,c,K,40,.36,ped=.7,pan=.08)
    melodi(s,piano,c,K,72,.36,ped=.7,pan=.08); melodi(s,gesek,c,K,72,.085,pan=.2,att=.14,rel=.4)
    s.tulis('disampingmu','Di Sampingmu','Karya asli untuk Reka',.3,2.3,7000)
def berdua():                         # folk gitar 6/8
    K=62; v="3:3 2:1 1:2|5,:4 -:1 5,:1|6,:2 1:1 1:2 2:1|3:5 -:1|3:2 5:1 5:2 3:1|4:3 3:1 1:2|2:5 1:1|2:3 -:1 3:1 4:1"
    c="6:3 5:1 4:2|5:2 4:1 2:3|3:2 5:1 1':3|1':2 7:1 6:3|6:2 5:1 4:2 3:1|2:4 3:1 2:1|1:5 -:1|-:6"
    pv="I I IV I vi IV V V"; pc="IV V I vi IV V I I"; cek('B',v,pv,6); cek('B2',c,pc,6)
    P=('I IV I V '+pv+' '+pc+' '+pv+' '+pc+' I').split(); s=Lagu(156,len(P)*6,5)
    for b,k in enumerate(P):
        r=akar(K,k,38); ch=akor(K,k,55); t=b*6
        if b==len(P)-1:
            for j,x in enumerate([r,r+12]+ch+[ch[0]+12]): s.main(petik,x,t+j*.22,8,.25,terang=.45)
            break
        for j,x in enumerate((r,ch[0],ch[1],ch[2],ch[1],ch[0])): s.main(petik,x,t+j,5 if j==0 else 3.2,(.33,.17,.19,.24,.17,.15)[j],pan=-.35,terang=.5)
        if b>=12:
            for j,x in((0,r+12),(3,r+19)): s.main(petik,x,t+j,3,.13,pan=.4,terang=.35)
            s.main(gesek,r+12,t,6,.034,att=.5)
            for j,x in enumerate(akor(K,k,57)): s.main(gesek,x,t,6,.021,pan=(j-1)*.5,att=.7)
        if b>=20:
            for j in range(6): s.main(kocok,60,t+j,1,.030 if j%3==0 else .016,pan=.5)
            s.main(kik,60,t,1,.16); s.main(rim,60,t+3,1,.035,pan=.15)
    melodi(s,petik,v,K,24,.40,okt=1,pan=.18,terang=.75); melodi(s,petik,c,K,72,.40,okt=0,pan=.18,terang=.8); melodi(s,suling,c,K,72,.055,okt=0,pan=.1)
    melodi(s,suling,v,K,120,.115,okt=1,pan=.12); melodi(s,suling,c,K,168,.115,okt=0,pan=.12); melodi(s,petik,c,K,168,.25,okt=0,pan=.25,terang=.8)
    s.tulis('berdua','Berdua Saja','Karya asli untuk Reka',.24,1.9)
def harimanis():                      # pop ceria
    K=67; v="5:.5 5:.5 3:.5 5:1 6:.5 5:1|3:1.5 1:.5 -:1 1:.5 2:.5|4:.5 4:.5 3:.5 1:1 2:.5 1:1|2:2.5 -:.5 2:.5 3:.5|5:.5 5:.5 3:.5 5:1 1':.5 5:1|6:1.5 5:.5 3:1 -:1|4:.5 5:.5 6:1 5:.5 4:.5 1:1|2:3 -:1"
    c="1':1.5 6:.5 6:1 5:.5 6:.5|7:1.5 5:.5 5:1 -:1|5:.5 5:.5 7:1 5:1 3:1|6:1.5 5:.5 3:1 1:1|2:.5 3:.5 4:1 6:1 5:.5 4:.5|5:2 2:1 7,:1|1:1 3:.5 5:.5 1':2|-:4"
    pv="I vi IV V I vi IV V"; pc="IV V iii vi ii V I I"; cek('C',v,pv,4); cek('C2',c,pc,4)
    P=('I vi IV V '+pv+' '+pc+' I vi IV V '+pc+' I').split(); s=Lagu(102,len(P)*4,4)
    for b,k in enumerate(P):
        r=akar(K,k,38); ch=akor(K,k,55); t=b*4
        if b==len(P)-1:
            for j,x in enumerate([r]+ch+[ch[0]+12]): s.main(petik,x,t+j*.05,6,.26,terang=.55)
            s.main(bas,r,t,3,.26); s.main(piano,K+12,t,3,.2); break
        for j,(d,g) in enumerate(((0,1),(1,.75),(1.5,.55),(2.5,.7),(3,.8),(3.5,.55))):   # genjrengan ringan
            for q,x in enumerate(ch if j%2==0 else ch[::-1]): s.main(petik,x,t+d+q*.022,1.1,.15*g,pan=-.4,terang=.7)
        if b>=4:
            for d,x,l in((0,r,1.4),(1.5,r,.5),(2,r+7 if r<45 else r-5,1),(3,r,.9)): s.main(bas,x,t+d,l,.21)
            for d in(0,2.5): s.main(kik,60,t+d,1,.26,jit=.002)
            for d in(1,3): s.main(sapu,60,t+d,1,.085,jit=.002,pan=.05); s.main(rim,60,t+d,1,.05,jit=.002)
            for j in range(8): s.main(hat,60,t+j*.5,1,.030 if j%2==0 else .017,pan=.35,jit=.003)
        if 12<=b<20 or b>=24:
            for j,x in enumerate(akor(K,k,60)): s.main(gesek,x,t,4,.024,pan=(j-1)*.6,att=.3)
            for j in range(8): s.main(piano,akor(K,k,67)[(0,1,2,1,0,2,1,2)[j]],t+j*.5,.5,.055,pan=.45,ped=.3)
    melodi(s,piano,v,K,16,.33,ped=.4,pan=.1); melodi(s,piano,c,K,48,.34,ped=.4,pan=.1)
    melodi(s,petik,"5:.5 5:.5 3:.5 5:1 6:.5 5:1|3:3 -:1|4:.5 4:.5 5:.5 6:1 5:.5 4:1|5:3 -:1",K,80,.36,pan=.15,terang=.85)
    melodi(s,piano,c,K,96,.33,ped=.4,pan=.1); melodi(s,suling,c,K,96,.05,pan=.2)
    s.tulis('harimanis','Hari Paling Manis','Karya asli untuk Reka',.17,1.4,9000)
def selamanya():                      # balada pop dengan drum pelan
    K=69-12+0; K=57+12; v="-:1 5,:.5 1:.5 3:1.5 2:.5|7,:2 -:1 5,:1|6,:.5 1:.5 4:1.5 3:.5 1:1|1:2 2:.5 1:1.5|-:1 5,:.5 1:.5 5:1.5 3:.5|5:1 3:1 2:.5 3:.5 7,:1|4:1 4:.5 3:.5 2:1 6,:1|2:2.5 -:.5 3:.5 5:.5"
    c="6:1 6:.5 5:.5 3:1 1':1|6:2 5:.5 4:.5 1:1|5:1.5 3:.5 5:1 3:1|2:2 5:1 2:1|3:1 6:1.5 5:.5 3:1|4:1 6:1 1':1.5 6:.5|7:1 5:1 2':1.5 7:.5|1':3 -:1"
    pv="I iii IV iv I iii ii V"; pc="vi IV I V vi IV V I"; cek('D',v,pv,4); cek('D2',c,pc,4); K-=2
    P=('I iv '+pv+' '+pc+' '+pc+' iv I').split(); s=Lagu(75,len(P)*4,5)
    for b,k in enumerate(P):
        r=akar(K,k,36); ch=akor(K,k,55); t=b*4
        if b==len(P)-1:
            for j,x in enumerate([r,r+12]+ch+[ch[0]+12]): s.main(petik,x,t+j*.12,6,.24,terang=.5)
            s.main(gesek,K,t,4,.05,att=.5); break
        for j,x in enumerate((r+12,ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[1],ch[2])): s.main(petik,x,t+j*.5,2.8,.24 if j in(0,4) else .16,pan=-.3+.08*(j%4),terang=.55)
        if b>=6: s.main(bas,r,t,2.4,.22); s.main(bas,r,t+2.5,1.4,.17)
        if b>=10:
            s.main(kik,60,t,1,.26,jit=.002); s.main(kik,60,t+2.5,1,.18,jit=.002); s.main(sapu,60,t+2,1,.13,jit=.002); s.main(rim,60,t+2,1,.05,jit=.002)
            for j in range(8): s.main(hat,60,t+j*.5,1,.024 if j%2==0 else .014,pan=.35,jit=.003)
            for j,x in enumerate(akor(K,k,57)): s.main(gesek,x,t,4,.032 if b<18 else .042,pan=(j-1)*.6,att=.45); s.main(piano,x,t,3,.085,pan=.25,ped=.6)
    melodi(s,piano,v,K,8,.33,ped=.6,pan=.08); melodi(s,piano,c,K,40,.34,ped=.6,pan=.08); melodi(s,piano,c,K,72,.34,ped=.6,pan=.08); melodi(s,gesek,c,K,72,.09,pan=.2,att=.12,rel=.35)
    s.tulis('selamanya','Selamanya Kamu','Karya asli untuk Reka',.25,2.0,8000)
if __name__=="__main__":
    for f in sys.argv[1:]: globals()[f]()
