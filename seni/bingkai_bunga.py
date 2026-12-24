import glob,numpy as np
from PIL import Image,ImageFilter
D='/tmp/claude-tool-results/dc5c0113-1c02-582b-95c9-01f7ab123b24/*-'
U={'ronce':'gsupc8 3x20st 2xboks tdpxpc 4eurmz 1e2p1y pqbrq2 03hub7','bugenvil':'uc8sid twtfrw ptr9n1 197roe 9gg37c b1siu1 8q65a2 swdli3',
'kamboja':'x2yna3 dstpuv 4othao 2ku4by avvrvx 4iwgzv abhvcd pcx350','padi':'kqqjpj dwnfz0 5cwm7e jnu15c 03juma 10ku6h uiez8m e2kr7i',
'teratai':'tl4diw 5ihybf jzyi24 m38d7k osdeew 3gc2cb m76lp7 ib9fhg','dahlia':'ceyzc5 zew2ll koqhev xbrbhz 6298q6 vtikep 8vok1f 8gqpij'}
def buka(k): return np.asarray(Image.open(glob.glob(D+k+'-*.jpg')[0]).convert('RGB')).astype(np.float32)
import os; os.makedirs('bingkai/kecil',exist_ok=True)
pr=Image.new('RGB',(6*310,551))
for n,(id,s) in enumerate(U.items()):
    s=s.split(); out=np.zeros((1814,1020,4),np.float32)
    for q in range(4):
        W,B=buka(s[q*2]),buka(s[q*2+1])
        a=1-np.clip((W-B).mean(2)/255,0,1); raw=np.maximum(a,.06)
        a=np.clip((a-.2)/.7,0,1)
        x,y=(q%2)*510,(q//2)*907
        out[y:y+907,x:x+510]=np.dstack([np.clip(B/raw[...,None],0,255)*a[...,None],a*255])
    # premultiplied resize
    im=[Image.fromarray(out[...,c]).resize((1240,2204),Image.LANCZOS) for c in range(4)]
    r=np.stack([np.asarray(i) for i in im],-1); al=np.clip(r[...,3:]/255,0,1)
    rgb=np.clip(r[...,:3]/np.maximum(al,1/255),0,255)
    f=np.dstack([rgb,al[...,0]*255]).astype(np.uint8)
    f=Image.fromarray(f,'RGBA')
    f.save(f'bingkai/{id}-hiasan.webp',quality=86,method=6)
    f.resize((620,1102),Image.LANCZOS).save(f'bingkai/kecil/{id}-hiasan.webp',quality=80,method=6)
    p=Image.new('RGB',(1240,2204),(96,110,120)); p.paste(f,(0,0),f); pr.paste(p.resize((310,551)),(n*310,0))
pr.save('/tmp/pr.jpg'); os.system('ls -la bingkai bingkai/kecil; tar cf ../bunga.tar bingkai')
