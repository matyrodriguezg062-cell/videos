import cv2,numpy as np,os,subprocess
from tl5 import build
G=cv2.imread('img3/G.png').astype(np.float32); Z=cv2.imread('img3/G0.png').astype(np.float32); h,w=G.shape[:2]
d=cv2.GaussianBlur(np.abs(G-Z).max(2),(0,0),2); m=(d>16).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15)))
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9))); m[:, int(w*.68):]=0
n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8)
c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(m,c,-1,1,-1); A=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)
os.makedirs('f48/s10',exist_ok=True); n=2*[s['frames'] for s in build()['shots'] if s['id']=='s10'][0]+2
def fr(p):
    M=np.float32([[1,0,-760*(1-p)],[0,1,-250*(1-p)]]); a=cv2.warpAffine(A,M,(w,h),flags=cv2.INTER_LINEAR)[...,None]; g=cv2.warpAffine(G,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); return Z*(1-a)+g*a
for i in range(n):
    e=lambda t:1-(1-np.clip(t/30,0,1))**3
    cv2.imwrite(f'f48/s10/{i:04d}.png',np.mean([fr(e(i-1+j/16)) for j in range(16)],0).astype(np.uint8))
cv2.imwrite('m.jpg',np.hstack([cv2.resize(cv2.imread(f'f48/s10/{i:04d}.png'),(300,533)) for i in(0,4,8,14,24,50)]))
subprocess.run("ffmpeg -v error -y -framerate 48 -i f48/s10/%04d.png -vf scale=1080:1920:flags=lanczos:out_color_matrix=bt709 -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart /home/user/videos/public/shots/s10.mp4",shell=True,check=True)
