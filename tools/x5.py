# 24 -> 48 fps, then encode muted 1080x1920
import cv2,os,sys,subprocess
from rife import mid
from tl5 import build
TL={s['id']:s['frames'] for s in build()['shots']}
for a in sys.argv[1:]:
    s,src=a.split('='); o=f'f48/{s}'; os.makedirs(o,exist_ok=True); n=min(TL[s]+1,len(os.listdir(src))); P=None
    for i in range(n):
        im=cv2.imread(f'{src}/{i:04d}.png')
        if P is not None: cv2.imwrite(f'{o}/{2*i-1:04d}.png',mid(P,im,.5))
        cv2.imwrite(f'{o}/{2*i:04d}.png',im); P=im
    cv2.imwrite(f'{o}/{2*n-1:04d}.png',im)
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','48','-i',o+'/%04d.png','-vf','scale=1080:1920:flags=lanczos:out_color_matrix=bt709,unsharp=5:5:0.6','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',f'/home/user/videos/public/shots/{s}.mp4'],check=True); print('ok',s,2*n,flush=True)
