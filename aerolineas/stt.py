import sys, subprocess, numpy as np, json
from faster_whisper import WhisperModel
def load(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
m=WhisperModel(sys.argv[2] if len(sys.argv)>2 else "small",device="cpu",compute_type="int8")
segs,_=m.transcribe(load(sys.argv[1]),language="es",word_timestamps=True)
words=[]
for s in segs:
    print(round(s.start,2),round(s.end,2),s.text)
    words+= [dict(w=w.word.strip(),s=w.start,e=w.end) for w in s.words]
json.dump(words,open(sys.argv[1]+".words.json","w"),ensure_ascii=False)
