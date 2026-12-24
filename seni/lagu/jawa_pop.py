# "Tresna Tekan Tuwa": pop Jawa romantis, laras mirip pelog. Karya asli untuk Reka.
from dasar import *
from pop import drj, AK, akor, akar, bas, kocok, sapu
import ctypes as C
F=C.CDLL('libfluidsynth.so.3')
F.new_fluid_settings.restype=F.new_fluid_synth.restype=C.c_void_p
F.new_fluid_synth.argtypes=[C.c_void_p]; F.fluid_settings_setnum.argtypes=[C.c_void_p,C.c_char_p,C.c_double]; F.fluid_settings_setint.argtypes=[C.c_void_p,C.c_char_p,C.c_int]
F.fluid_synth_sfload.argtypes=[C.c_void_p,C.c_char_p,C.c_int]; F.fluid_synth_write_float.argtypes=[C.c_void_p,C.c_int,C.c_void_p,C.c_int,C.c_int,C.c_void_p,C.c_int,C.c_int]
for f,k in(('noteon',3),('noteoff',2),('cc',3),('pitch_bend',2),('program_change',2),('pitch_wheel_sens',2)): getattr(F,'fluid_synth_'+f).argtypes=[C.c_void_p]+[C.c_int]*k
def stem(prog,nada,n,mel=False,ubah=0):
    """nada: (detik, lama, midi, kuat 0-1). mel: garis tunggal, ditambah geser nada, vibrato, dan napas"""
    st=F.new_fluid_settings(); F.fluid_settings_setnum(st,b'synth.sample-rate',SR); F.fluid_settings_setnum(st,b'synth.gain',.6)
    for k in(b'synth.reverb.active',b'synth.chorus.active'): F.fluid_settings_setint(st,k,0)
    s=F.new_fluid_synth(st); assert F.fluid_synth_sfload(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
    F.fluid_synth_program_change(s,0,prog); F.fluid_synth_pitch_wheel_sens(s,0,2); E=[]
    def e(t,u,f,*a): E.append((max(0,t),u,f,a))
    B=lambda x:int(np.clip(8192+x/2*8192,0,16383))
    for t,d,p,v in nada:
        t+=rng.normal()*.007; p=int(p)
        if mel:
            sc=-.9 if d>.45 else -.35
            for j in range(9): e(t+j*.012,0,'pitch_bend',0,B(sc*(1-j/8)**1.5))
            e(t,0,'cc',0,1,0); e(t+d,-1,'cc',0,1,0)
            for j in range(24):
                x=j/23; e(t+x*d,0,'cc',0,11,int(np.clip((74+44*np.sin(np.pi*min(1,x*1.15+.08))**.8)*(.8+.25*v),1,127)))
            if d>.8:
                for j in range(8): e(t+.3+j*(d-.4)/8,0,'cc',0,1,int(8*j+8 if j<6 else 52))
        e(t,1,'noteon',0,p,int(np.clip(v*127,1,127))); e(t+d,2,'noteoff',0,p)
    E.sort(key=lambda x:(x[0],x[1])); L=np.zeros(n,np.float32); R=np.zeros(n,np.float32); i=0
    def gambar(j):
        nonlocal i
        j=min(j,n)
        if j>i: F.fluid_synth_write_float(s,j-i,L[i:].ctypes.data,0,1,R[i:].ctypes.data,0,1); i=j
    for t,_,f,a in E: gambar(int(t*SR)); getattr(F,'fluid_synth_'+f)(s,*a)
    gambar(n); y=(L+R).astype(float)/2; return y/np.abs(y).max()
# kendang
def dhung(p,d): n=int(.55*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(82*t+38*.05*(1-np.exp(-t/.05))))*np.exp(-t/.17)*(1-np.exp(-t/.002))
def tung(p,d): n=int(.3*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*(196*t+40*.02*(1-np.exp(-t/.02))))+.4*np.sin(2*np.pi*312*t)*np.exp(-t/.05))*np.exp(-t/.085)
def tak(p,d):
    n=int(.12*SR); t=np.arange(n)/SR; z=sosfilt(butter(2,[700,3800],'band',fs=SR,output='sos'),rng.normal(size=n))
    return (z/np.abs(z).max()*np.exp(-t/.014)+.5*np.sin(2*np.pi*410*t)*np.exp(-t/.02))
K=62; BPM=74
V="-:1 5:.5 7:.5 1':1.5 7:.5|5:1 4:.5 3:.5 5:2|-:.5 4:.5 5:.5 4:.5 3:.5 1:1.5|3:1 1:.5 7,:2.5|-:1 5:.5 7:.5 1':1 3':1|1':1 7:.5 5:.5 3:2|4:1 3:.5 4:.5 5:1 7:1|1':3 -:1"
R_="4':1.5 3':.5 1':1 4':1|5':1 4':.5 3':.5 7:2|-:.5 7:.5 1':.5 3':.5 5':1 4':.5 3':.5|1':2.5 -:.5 5:.5 7:.5|1':1 7:.5 1':.5 4':1 3':1|3':.5 1':.5 7:1 5:2|4:1 5:.5 7:.5 1':.5 7:.5 5:1|1':3 -:1"
I_="5:1.5 4:.5 3:1 5:1|7:1.5 1':.5 7:.5 5:1.5|4:1 5:.5 4:.5 3:.5 1:.5 3:1|5:3 -:1"
U="3':1.5 1':.5 7:1 5:1|4:1 5:.5 4:.5 3:2|1:.5 3:.5 4:1 5:1 7:1|1':4"
pV="I iii IV iii/V I vi IV/V I"; pR="IV V iii vi IV V IV/V I"; pI="I iii IV V"; pU="iii IV/vi IV/V I"
for x in(V,R_,I_,U):
    for b in x.split('|'): assert abs(sum(float(w.split(':')[1]) for w in b.split())-4)<1e-9,b
P=(pI+' '+pV+' '+pR+' '+pI+' '+pR+' '+pU).split(); NB=len(P)     # 4+8+8+4+8+4
s=Lagu(BPM,NB*4,6); b1=s.b
def nada(teks,bar,v,okt=0,leg=.97):
    o=[]; t=bar*4
    for w in teks.replace('|',' ').split():
        z,d=w.split(':'); d=float(d)
        if z!='-': o.append((t*b1,d*b1*leg,drj(z,K)+12*okt,v))
        t+=d
    return o
def campur(y,v,pan):
    a=(pan+1)*np.pi/4; s.L+=y*v*np.cos(a); s.R+=y*v*np.sin(a)
PEL=[0,4,5,7,11]                                   # 1 3 4 5 7
def pelog(ch,lo):                                  # nada pelog yang ada di akor, mulai dari lo
    ada={(a%12) for a in AK[ch]}; return [p for p in range(lo,lo+24) if (p-K)%12 in PEL and (p-K)%12 in ada]
gitar=[];senar=[];cello=[]
for b,q in enumerate(P):
    t=b*4; ak=b==NB-1; ramai=12<=b<20 or 24<=b<32; bag=q.split('/'); Ld=4/len(bag)
    for h,c in enumerate(bag):
        t0=t+h*Ld; r=akar(K,c,38); ch=akor(K,c,54)
        if not ak:                                 # gitar nilon petik
            pola=[r,ch[0],ch[1],ch[2],ch[1]+12 if ramai else ch[1],ch[2],ch[1],ch[0]]
            for j in range(int(Ld*2)): gitar.append(((t0+j*.5)*b1,1.3*b1,pola[j],.72 if j%4==0 else .5))
        else:
            for j,x in enumerate([r,r+12]+ch+[ch[0]+12]): gitar.append(((t0+j*.13)*b1,5*b1,x,.6))
        if b>=4:
            g=.75 if ramai else .5
            for x in akor(K,c,57): senar.append((t0*b1,Ld*b1*1.02,x,g))
            if ramai: senar.append((t0*b1,Ld*b1*1.02,akor(K,c,66)[1],.55))
            cello.append((t0*b1,Ld*b1,r+12 if r<45 else r,g))
        if b>=8 and not ak:
            s.main(bas,r,t0,1.4,.20); s.main(bas,r,t0+Ld-.5,.5,.12)
            if Ld==4: s.main(bas,r+7 if r<44 else r-5,t0+2,1.2,.16)
        # gamelan: saron balungan, peking dan bonang mengisi
        pl=pelog(c,60)
        v=1.15 if b<4 or 20<=b<24 else .8 if ramai else .55
        if b<4 or b>=8:
            for j in range(int(Ld)):
                x=pl[(0,1,2,1)[j%4]%len(pl)]; s.main(bilah,x,t0+j,1.8,.115*v,pan=-.25)
                if v>.6 and not ak:
                    s.main(bilah,x+12,t0+j,.9,.035*v,pan=.45); s.main(bilah,x+12,t0+j+.5,.9,.028*v,pan=.45)
                    for w_,z in((.25,1),(.75,2)): s.main(bilah,pl[(j+z)%len(pl)]+(0 if z==1 else 12),t0+j+w_,.8,.026*v,pan=-.55)
    if b%4==0 or ak: s.main(bilah,K-24 if P[b][0]=='I' else akar(K,bag[0],33),t,8,.30,gong=True)
    elif b%2==0: s.main(bilah,akar(K,bag[0],45),t,4,.11,gong=True,pan=.2)
    if b>=8 and not ak:                            # kendang, lebih rapat di bagian reff
        kd=[(0,dhung,.24),(1,tak,.07),(1.75,tung,.09),(2,tung,.13),(2.5,dhung,.17),(3,tak,.08),(3.5,tung,.09)]
        if ramai: kd+=[(.5,tung,.07),(1.5,tak,.05),(2.75,tung,.06),(3.75,tak,.05)]
        if b%4==3: kd+=[(3.25,tung,.10),(3.75,dhung,.13)]
        for d,f,v in kd: s.main(f,60,t+d,1,v*(1 if ramai else .75),pan=.12,jit=.004)
        for j in range(8): s.main(kocok,60,t+j*.5,1,(.022 if j%2 else .012)*(1 if ramai else .6),pan=-.4,jit=.003)
n=s.n
campur(stem(24,gitar,n),.42,-.3); campur(stem(48,senar,n),.30,.15); campur(stem(42,cello,n),.17,-.1)
sul=nada(I_,0,.8,1)+nada(V,4,.8,1)+nada(R_,12,.7,0)+nada(U,32,.75,1)
campur(stem(73,sul,n,True),.40,.08)
reb=nada(R_,12,.75,0)+nada(I_,20,.85,0)+nada(R_,24,.85,0)+nada(U,32,.6,0)
campur(stem(40,reb,n,True),.44,-.12)
campur(stem(73,nada(R_,24,.75,1),n,True),.13,.3)   # suling mengiringi di atas, reff kedua
pno=[]
for b in range(12,32):
    if b in range(20,24): continue
    for h,c in enumerate(P[b].split('/')):
        for x in akor(K,c,60): pno.append(((b*4+h*2)*b1,2.4*b1,x,.45))
campur(stem(0,pno,n),.16,.3)
s.tulis('tresna','Tresna Tekan Tuwa','Karya asli untuk Reka',.2,2.2,9500)
