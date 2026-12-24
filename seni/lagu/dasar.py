import numpy as np, subprocess, sys
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from functools import lru_cache
SR=44100; rng=np.random.default_rng(7)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(s):
    if not isinstance(s,str): return s
    k=N[s[0]]; i=1
    while s[i] in '#b': k+=1 if s[i]=='#' else -1; i+=1
    return k+12*(int(s[i:])+1)
hz=lambda p:440*2**((p-69)/12)
def env_end(y,rel=.08):
    n=min(len(y),int(rel*SR)); y[-n:]*=np.linspace(1,0,n)**2; return y
@lru_cache(None)
def petik(p,dur,terang=.5):          # senar dipetik (gitar/harpa), Karplus-Strong
    f=hz(p); n=int(dur*SR); P=SR/f-.5; K=int(P); fr=P-K
    x=np.zeros(n); L=K+1; b=rng.uniform(-1,1,L); b=lfilter([1-terang*.0-.45*(1-terang)-.2,.0],[1,-(.75-terang*.5)],b); b-=b.mean()
    pos=max(1,int(L*.18)); b=b-np.roll(b,pos); x[:L]=b
    g=.5**(1/(f*np.interp(p,[40,60,90],[2.4,1.5,.5])))
    a=np.zeros(K+3); a[0]=1; t=np.convolve([.5,.5],[1-fr,fr]); a[K:K+3]-=g*t
    y=lfilter([1],a,x); y/=np.abs(y).max()+1e-9
    return env_end(y,.15)
@lru_cache(None)
def piano(p,dur,ped=1.0):
    f=hz(p); n=int((dur+ped)*SR); t=np.arange(n)/SR; y=np.zeros(n); B=.0002*2**((p-60)/14)
    dec=np.interp(p,[30,60,90],[5.5,3.0,1.1])
    for k in range(1,15):
        fk=k*f*np.sqrt(1+B*k*k)
        if fk>9000: break
        amp=np.exp(-.42*(k-1))*(abs(np.sin(np.pi*k/8))+.15)
        for d,w in((-.25,.5),(.25,.5)):
            y+=amp*w*np.sin(2*np.pi*(fk+d*k**.4)*t+rng.uniform(0,.6))*(.7*np.exp(-t*k**.75*2.6/dec)+.3*np.exp(-t*k**.6*.9/dec))
    y*=1-np.exp(-t/.004)
    h=rng.normal(size=n)*np.exp(-t/.012); y+=.05*lfilter([.12],[1,-.88],h)*4
    r=int(ped*SR); y[-r:]*=np.linspace(1,0,r)**1.6
    return y/np.abs(y).max()
@lru_cache(None)
def gesek(p,dur,att=.35,rel=.9):     # senar gesek lembut
    f=hz(p); n=int((dur+rel)*SR); t=np.arange(n)/SR; y=np.zeros(n)
    for v in range(4):
        vib=1+.0028*np.sin(2*np.pi*(5+.25*v)*t+v)*np.clip(t/.8,0,1); det=2**((v-1.5)*4/1200)
        ph=2*np.pi*np.cumsum(f*det*vib)/SR+rng.uniform(0,6)
        for k in range(1,11):
            if k*f>7000: break
            y+=np.sin(k*ph)/k**1.45
    e=np.clip(t/att,0,1)**1.3; r=int(rel*SR); e[-r:]*=np.linspace(1,0,r)**1.7
    y*=e; return y/np.abs(y).max()
@lru_cache(None)
def bilah(p,dur,gong=False):         # bilah logam ala gamelan
    f=hz(p); n=int(dur*SR); t=np.arange(n)/SR; y=np.zeros(n)
    parts=[(1,1,1),(2.74,.33,2.6),(5.2,.14,5),(8.1,.05,9)] if not gong else [(1,1,1),(1.52,.35,1.3),(2.03,.4,1.8),(2.9,.12,3)]
    T=np.interp(p,[36,60,84],[3.4,1.6,.7])*(1.5 if gong else 1)
    for r,a,d in parts:
        for b in(-1,1): y+=a*.5*np.sin(2*np.pi*(f*r+b*(1.1 if gong else 1.7))*t)*np.exp(-t*d/T)
    y*=1-np.exp(-t/(.02 if gong else .0015)); return env_end(y/np.abs(y).max(),.3)
@lru_cache(None)
def suling(p,dur,rel=.18):
    f=hz(p); n=int((dur+rel)*SR); t=np.arange(n)/SR
    vib=1+.006*np.sin(2*np.pi*5.1*t)*np.clip((t-.25)/.5,0,1)-.02*np.exp(-t/.03)
    ph=2*np.pi*np.cumsum(f*vib)/SR; y=np.sin(ph)+.22*np.sin(2*ph)+.10*np.sin(3*ph)
    nz=sosfilt(butter(2,[f*.9,min(f*3,15000)],'band',fs=SR,output='sos'),rng.normal(size=n)); y+=.10*nz
    e=np.clip(t/.07,0,1); r=int(rel*SR); e[-r:]*=np.linspace(1,0,r); y*=e; return y/np.abs(y).max()
class Lagu:
    def __init__(s,bpm,beats,ekor=4): s.b=60/bpm; s.n=int((beats*s.b+ekor)*SR); s.L=np.zeros(s.n); s.R=np.zeros(s.n)
    def main(s,ins,p,beat,dur,v=.3,pan=0,jit=.006,**k):
        p=m(p); y=ins(p,round(dur*s.b,3),**k); i=max(0,int((beat*s.b+rng.normal()*jit)*SR)); y=y[:max(0,s.n-i)]*v*(1+rng.normal()*.05)
        a=(pan+1)*np.pi/4; s.L[i:i+len(y)]+=y*np.cos(a); s.R[i:i+len(y)]+=y*np.sin(a)
    def tulis(s,nama,judul,cipta,basah=.22,rt=2.0,lp=7500):
        n=int(rt*1.2*SR); t=np.arange(n)/SR; ir=[]
        for _ in(0,1):
            h=rng.normal(size=n)*np.exp(-6.9*t/rt)*np.clip(t/.012,0,1); h=sosfilt(butter(1,[180,4200],'band',fs=SR,output='sos'),h); ir.append(h/np.sqrt((h**2).sum()))
        x=np.stack([a+basah*fftconvolve(a,h)[:s.n] for a,h in zip((s.L,s.R),ir)]); x=sosfilt(butter(2,lp,fs=SR,output='sos'),x); x=sosfilt(butter(2,35,'high',fs=SR,output='sos'),x)
        f=int(2.5*SR); x[:,-f:]*=np.linspace(1,0,f)**1.5; x/=np.abs(x).max()/.8
        from scipy.io import wavfile; wavfile.write(nama+'.wav',SR,(x.T*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',nama+'.wav','-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','44100','-b:a','112k','-metadata','title='+judul,'-metadata','artist='+cipta,'-metadata','album=Reka Invitation',nama+'.mp3'],check=True)
        print(nama,round(s.n/SR,1),'dtk')
def garis(txt):                      # "D5:1 G4:.5" -> daftar (nada, lama)
    o=[]
    for w in txt.split(): a,b=w.split(':'); o.append((None if a=='-' else a,float(b)))
    return o
def main_garis(s,ins,txt,mulai,v,oct=0,leg=1.0,**k):
    t=mulai
    for a,d in garis(txt):
        if a: s.main(ins,m(a)+12*oct,t,d*leg,v,**k)
        t+=d
    return t

def canon():
    B=[('D3','A3','D4','F#4'),('A2','E3','A3','C#4'),('B2','F#3','B3','D4'),('F#2','C#3','F#3','A3'),('G2','D3','G3','B3'),('D3','A3','D4','F#4'),('G2','D3','G3','B3'),('A2','E3','A3','C#4')]
    s=Lagu(66,16*6+2)
    for c in range(6):
        for i,ch in enumerate(B):
            t=c*16+i*2; pola=[0,1,2,3] if c<1 else [0,1,2,3,2,1,2,3]; st=2/len(pola)
            if c==5: pola=[0,1,2,3]; st=.5
            for j,k in enumerate(pola): s.main(petik,ch[k],t+j*st,2.6,.30 if j==0 else .19,pan=-.25+.12*k,terang=.45)
            if c in(1,2,3,4):
                for k in(1,2,3): s.main(gesek,ch[k],t,2,.035,pan=(-.5,0,.5)[k-1])
                s.main(gesek,m(ch[0]),t,2,.05)
    A="F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2"; A2="D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2"
    main_garis(s,gesek,A,16,.12,pan=.2,att=.2); main_garis(s,gesek,A,32,.10,pan=.25,att=.2); main_garis(s,gesek,A2,32,.10,pan=-.25,att=.2)
    main_garis(s,piano,"D5:1 F#5:1 A5:1 G5:1 F#5:1 D5:1 F#5:1 E5:1 D5:1 B4:1 D5:1 A5:1 G5:1 B5:1 A5:1 G5:1",48,.24,pan=.1)
    S="A5:.5 F#5:.25 G5:.25 A5:.5 F#5:.25 G5:.25 A5:.25 A4:.25 B4:.25 C#5:.25 D5:.25 E5:.25 F#5:.25 G5:.25 F#5:.5 D5:.25 E5:.25 F#5:.5 F#4:.25 G4:.25 A4:.25 B4:.25 A4:.25 G4:.25 A4:.25 F#4:.25 G4:.25 A4:.25 G4:.5 B4:.25 A4:.25 G4:.5 F#4:.25 E4:.25 F#4:.25 E4:.25 D4:.25 E4:.25 F#4:.25 G4:.25 A4:.25 B4:.25 G4:.5 B4:.25 A4:.25 B4:.5 C#5:.25 D5:.25 A4:.25 B4:.25 C#5:.25 D5:.25 E5:.25 F#5:.25 G5:.25 A5:.25"
    main_garis(s,piano,S,64,.22,pan=.1); main_garis(s,piano,A,80,.2); 
    for p in('D3','A3','D4','F#4','D5'): s.main(petik,p,96,4,.22)
    s.tulis('canon','Canon in D','Johann Pachelbel, aransemen Reka',.3,2.4)
def gymno():
    s=Lagu(74,3*28,5)
    for b in range(28):
        g=b%2==0; s.main(piano,'G2' if g else 'D2',b*3,3,.34,ped=1.4)
        for p in(('B3','D4','F#4') if g else('A3','C#4','F#4')): s.main(piano,p,b*3+1,2,.13,ped=1.2,jit=.01)
        if b>=12:
            for p in(('G3','D4') if g else('F#3','A3')): s.main(gesek,p,b*3,3,.03,att=.8)
    M="-:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 F#4:12"
    main_garis(s,piano,M,12,.36,ped=1.2); main_garis(s,piano,M,36,.34,ped=1.2); main_garis(s,gesek,M,36,.05,att=.25); main_garis(s,piano,M,60,.32,oct=0,ped=1.2)
    s.tulis('gymnopedie','Gymnopédie No. 1','Erik Satie, aransemen Reka',.34,2.8,6000)
def menuet():
    A1="D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 "
    A=A1+"F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3 "+A1+"A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3 "
    Bb="B5:1 G5:.5 A5:.5 B5:.5 G5:.5 A5:1 D5:.5 E5:.5 F#5:.5 D5:.5 G5:1 E5:.5 F#5:.5 G5:.5 D5:.5 C#5:1 B4:.5 C#5:.5 A4:1 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:1 F#5:1 E5:1 F#5:1 A4:1 C#5:1 D5:3 D5:1 G4:.5 F#4:.5 G4:1 E5:1 G4:.5 F#4:.5 G4:1 D5:1 C5:1 B4:1 A4:.5 G4:.5 F#4:.5 G4:.5 A4:1 D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 B4:.5 C5:1 B4:1 A4:1 B4:.5 D5:.5 G4:1 F#4:1 G4:3 "
    CH={'G':('G2','D3','B3'),'C':('C3','G3','E4'),'Am':('A2','E3','C4'),'D':('D3','A3','F#4'),'Em':('E3','B3','G4'),'A':('A2','E3','C#4')}
    h='G G C G Am G D D G G C G Am G D G'.split(); h2='G D Em A A A D D G C G D D Am D G'.split(); prog=h+h2+h
    s=Lagu(108,144)
    for b,c in enumerate(prog):
        for j in range(3): s.main(petik,CH[c][j],b*3+j,2.5 if j else 3,(.3,.2,.2)[j],pan=-.3,terang=.4)
        if b>=16:
            for p in CH[c][1:]: s.main(gesek,p,b*3,3,.028,att=.4)
    main_garis(s,petik,A,0,.36,leg=2,pan=.15,terang=.7); main_garis(s,piano,Bb,48,.27,pan=.1); main_garis(s,petik,A,96,.3,leg=2,pan=.2,terang=.7); main_garis(s,piano,A,96,.17,oct=0)
    s.tulis('menuet','Menuet in G','Christian Petzold, aransemen Reka',.24,1.8)
def pulang():                        # karya asli
    C={'G':('G2','D3','G3','B3','D4'),'D':('D3','A3','D4','F#4','A4'),'Em':('E2','B2','G3','B3','E4'),'C':('C3','G3','C4','E4','G4'),'Am':('A2','E3','A3','C4','E4')}
    V='G D Em C'.split(); K='C D G Em C D G G'.split(); prog=V+V+V+K+V+['C','D','G']
    s=Lagu(80,len(prog)*4,5)
    for b,c in enumerate(prog):
        ak=b==len(prog)-1
        for j,k in enumerate([0] if ak else [0,2,3,4,1,3,4,3]): s.main(petik,C[c][k],b*4+j*.5,3.2,.32 if j in(0,4) else .2,pan=-.2+.08*k,terang=.5)
        if ak:
            for j,k in enumerate((1,2,3,4)): s.main(petik,C[c][k],b*4+j*.12,5,.22)
        if b>=8:
            s.main(gesek,C[c][0],b*4,4,.045,att=.5)
            for k in(2,3): s.main(gesek,m(C[c][k]),b*4,4,.032,pan=(k-2.5),att=.6)
    v1="-:1 B4:.5 D5:.5 D5:1.5 B4:.5 A4:2.5 -:.5 F#4:.5 A4:.5 G4:1.5 A4:.5 B4:1 G4:1 E4:3 -:1 "
    v2="-:1 B4:.5 D5:.5 G5:1.5 F#5:.5 F#5:1 E5:.5 D5:2 A4:.5 B4:1.5 D5:.5 E5:1 D5:1 C5:3 B4:1 "
    k="E5:1.5 D5:.5 C5:1 E5:1 F#5:1.5 E5:.5 D5:1 A4:1 B4:1.5 D5:.5 G5:1 D5:1 E5:3 -:1 E5:1.5 D5:.5 C5:1 G5:1 F#5:1.5 G5:.5 A5:1 F#5:1 G5:4 -:4 "
    t=main_garis(s,piano,v1,16,.33,pan=.1,ped=.8); t=main_garis(s,piano,v2,t,.34,pan=.1,ped=.8); t0=t; t=main_garis(s,piano,k,t,.36,pan=.1,ped=.8); main_garis(s,gesek,k,t0,.05,att=.15)
    t=main_garis(s,piano,v1,t,.3,pan=.1,ped=.8); main_garis(s,piano,"E5:1.5 D5:.5 C5:1 B4:1 A4:2 B4:1 A4:1 G4:4",t,.3,ped=1)
    s.tulis('pulang','Pulang ke Kamu','Karya asli untuk Reka',.24,1.9)
def melati():                        # karya asli, laras mirip pelog
    q=[0,1.25,2.75,6.8,7.95]
    P=lambda d,o=0: 60.5+q[(d-1)%5]+12*(o+(d-1)//5)
    G=[[1,2,3,2,3,5,4,5],[4,5,4,3,2,3,2,1],[3,4,5,4,5,4,3,2],[4,3,2,3,1,2,3,1]]
    s=Lagu(69,64*1.5+2,6); n=0; bait=[0,1,2,3,0,1]
    for x,gi in enumerate(bait):
        for j,d in enumerate(G[gi]):
            t=x*16+j*2; s.main(bilah,P(d),t,2.6,.26,pan=-.15)
            for r in range(4): s.main(bilah,P(d if r%2==0 else G[gi][(j+1)%8],1),t+r*.5,1.4,.085,pan=.4)
            for r,z in enumerate((d,d+2,d,d+1)): s.main(bilah,P(z,0),t+.25+r*.5,1.4,.06,pan=-.5)
            if j%2==1: s.main(bilah,P(d,-1),t,3.5,.22,gong=True)
        s.main(bilah,P(1,-2),x*16+15.98 if 0 else x*16,9,.5,gong=True)
    a="-:2 3:2 4:1 5:3 4:1 3:1 5:2 6:4 "; b="5:3 4:1 3:2 2:2 3:1 2:1 1:6 "; c="3:2 5:2 6:3 5:1 4:2 5:1 4:1 3:2 2:2 "; d="4:2 3:1 2:1 3:4 2:1 3:1 2:2 1:4 "
    def sul(t,txt):
        for w in txt.split():
            z,l=w.split(':'); l=float(l)
            if z!='-': s.main(suling,P(int(z),1),t,l*.96,.10,pan=.1)
            t+=l
        return t
    t=16
    for z in(b,c,d,a,b): t=sul(t,z)
    s.main(bilah,P(1,-2),96,9,.5,gong=True); s.main(bilah,P(1),96,4,.26)
    s.tulis('melati','Melati Pagi','Karya asli untuk Reka',.3,2.2)
