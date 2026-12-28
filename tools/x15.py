import cv2,os,subprocess,math
from rife import mid
os.makedirs('f48/s15',exist_ok=True); g=lambda i:cv2.imread(f'lt/s15_1/{i:04d}.png')
A,T=112,2*195
for j in range(T):
    t=j/2 if j<2*A else A+15*(1-math.exp(-5.5*(j-2*A)/(T-2*A)))
    i=int(t); f=t-i; cv2.imwrite(f'f48/s15/{j:04d}.png',g(i) if f<.02 else mid(g(i),g(i+1),f))
subprocess.run("ffmpeg -v error -y -framerate 48 -i f48/s15/%04d.png -vf scale=1080:1920:flags=lanczos:out_color_matrix=bt709,unsharp=5:5:0.6 -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart /home/user/videos/public/shots/s15.mp4",shell=True,check=True); print('ok15')
