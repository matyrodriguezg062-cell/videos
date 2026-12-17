import torch, numpy as np, soundfile as sf, time
from transformers import AutoProcessor, MusicgenForConditionalGeneration
torch.set_num_threads(2); torch.manual_seed(7)
proc=AutoProcessor.from_pretrained("facebook/musicgen-small")
m=MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small")
sr=m.config.audio_encoder.sampling_rate
prompt="playful upbeat documentary explainer background music, modern electronic tango, bandoneon riffs, pizzicato strings, light drums, curious and witty mood, 115 bpm, instrumental"
t=time.time()
inp=proc(text=[prompt],padding=True,return_tensors="pt")
a=m.generate(**inp,do_sample=True,guidance_scale=3,max_new_tokens=1500)[0,0].numpy()
print("part1",time.time()-t,len(a)/sr,flush=True); sf.write("music_p1.wav",a,sr)
out=a
while len(out)/sr<64:
    ctx=out[-10*sr:]
    inp=proc(audio=ctx,sampling_rate=sr,text=[prompt],padding=True,return_tensors="pt")
    b=m.generate(**inp,do_sample=True,guidance_scale=3,max_new_tokens=1500)[0,0].numpy()
    out=np.concatenate([out[:-10*sr],b])  # b includes the 10s context
    print("ext",time.time()-t,len(out)/sr,flush=True)
sf.write("music.wav",out,sr)
print("done",len(out)/sr)
