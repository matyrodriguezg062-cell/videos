import json
from tl5 import build
d=build(); d['fps']=48; d['frames']*=2
for s in d['shots']: s['start']*=2; s['frames']*=2
json.dump(d,open('/home/user/videos/src/timeline.json','w'),ensure_ascii=False,indent=1)
