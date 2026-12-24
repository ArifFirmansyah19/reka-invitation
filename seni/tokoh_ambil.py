import cv2,numpy as np,glob
S='/tmp/claude-tool-results/dc5c0113-1c02-582b-95c9-01f7ab123b24/'
r=lambda k:cv2.imread(glob.glob(S+'*-'+k+'-*.jpg')[0]).astype(np.float32)
def m(w,b):
    w,b=r(w),r(b);a=1-np.clip((w-b).mean(2)/255,0,1);a=np.clip((a-.06)/.86,0,1);return np.dstack([np.clip(b/np.maximum(a,.06)[...,None],0,255),a*255])
def pano(k,x):
    W=x[-1]+510;z=np.zeros((907,W,4),np.float32)
    for (a,b),o in zip(k,x): q=m(a,b); s=0 if o in(0,510) else 40; z[:,o+s:o+510]=q[:,s:]
    return z
def rapi(z):
    al=(z[...,3]>70).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(al);ok=np.zeros_like(al)
    for i in range(1,n):
        if st[i,4]>250: ok|=(l==i).astype(np.uint8)
    z[...,3]*=cv2.dilate(ok,np.ones((3,3)));return z
W=rapi(pano([('3yew5y','gpavch'),('dgbgew','4ziub5'),('n507rj','z6zhfd')],[0,425,850]))
P=rapi(pano([('kl3zrn','ndcao5'),('a3xhki','wlvqj1'),('m55z1a','t6d3zf')],[0,425,850]))
Y=rapi(pano([('f0c6wh','cfmc10'),('kh7gjz','plgjc7')],[0,510]))
np.save('W',W);np.save('P',P);np.save('Y',Y);print(W.shape,P.shape,Y.shape)
def g(z,bg=(200,225,235)):
    a=z[...,3:]/255;q=np.array(bg)*(1-a)+z[...,:3]*a;q=q.astype(np.uint8).copy()
    for x in range(0,q.shape[1],50): cv2.line(q,(x,0),(x,907),(0,0,200),1);cv2.putText(q,str(x),(x+1,10),0,.35,(0,0,0),1)
    for y in range(0,907,50): cv2.line(q,(0,y),(q.shape[1],y),(0,140,0),1);cv2.putText(q,str(y),(0,y+10),0,.35,(0,0,0),1)
    return q
if __name__=='__main__':
    cv2.imwrite('/tmp/w.jpg',g(W));cv2.imwrite('/tmp/q.jpg',g(P));cv2.imwrite('/tmp/y.jpg',g(Y))
