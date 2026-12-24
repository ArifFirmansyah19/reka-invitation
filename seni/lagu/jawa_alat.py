# Alat musik dari soundfont dan kendang
from dasar import *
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
