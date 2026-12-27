import cv2,os,sys,time
from rife import mid,R
for s in sys.argv[1:]:
    while s not in('s04','s05','s10') and not os.path.exists(f'{R}/fr/{s}.ok'): time.sleep(3)
    os.makedirs(f'{R}/fr2/{s}',exist_ok=True); F=sorted(os.listdir(f'{R}/fr/{s}')); P=None
    for i,f in enumerate(F):
        a=cv2.imread(f'{R}/fr/{s}/{f}')
        if P is not None: cv2.imwrite(f'{R}/fr2/{s}/{2*i-1:04d}.png',mid(P,a,.5))
        cv2.imwrite(f'{R}/fr2/{s}/{2*i:04d}.png',a); P=a
    cv2.imwrite(f'{R}/fr2/{s}/{2*len(F)-1:04d}.png',a)
    if os.system(f"ffmpeg -v error -y -framerate 30 -i {R}/fr2/{s}/%04d.png -vf 'scale=1080:1920:flags=lanczos:out_color_matrix=bt709' -c:v libx264 -crf 14 -preset fast -threads 2 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart /home/user/videos/public/shots/{s}.mp4")==0: print('x2',s,flush=True)
