"""Mezcla: voz + música con ducking + efectos alineados a palabras. Salida: public/audio/mezcla.wav"""
import json, subprocess, re, numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
SR=48000; J=json.load(open("src/data/narration.json")); D=round(J["duration"]*30)/30; N=round(D*SR)
L={l["id"]:l["words"] for l in J["lines"]}; q=lambda i,k=0:L[i][k]["s"]
def load(n):
    r=subprocess.run(["ffmpeg","-v","error","-i",f"assets/sfx/{n}.mp3","-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2)
C={}; fx=np.zeros((N,2),np.float32)
def put(n,t,g,a=0.,d=None,fi=.004,fo=.12,pk=0.,rate=1.):
    """t = instante donde debe caer el segundo `pk` del clip; a = inicio dentro del clip; g en dB."""
    x=C.setdefault(n,load(n))[int(a*SR):]; x=x[:int(d*SR)] if d else x
    if rate!=1: i=np.arange(0,len(x)-1,rate); x=x[i.astype(int)]
    x=x/np.abs(x).max()*10**(g/20); x=x.copy(); m=min(int(fi*SR),len(x)//2); x[:m]*=np.linspace(0,1,m)[:,None]; m=min(int(fo*SR),len(x)//2); x[-m:]*=np.linspace(1,0,m)[:,None]
    s=round((t-pk)*SR)
    if s<0: x=x[-s:]; s=0
    e=min(N,s+len(x)); 
    if e>s: fx[s:e]+=x[:e-s]
st=lambda i:q(i)-.09
# transiciones
for i in("origen","deporta","cta"): put("swish",st(i),-9,pk=.58)
for i in("exilio","maras","pacto","costo"): put("swish",st(i),-10,pk=.58,rate=1); put("whoosh",st(i),-14,pk=.89)
for i in("guerra","resultado"): put("whoosh",st(i),-8,pk=.89)
for i in("plan","excepcion"): put("hit",st(i),-9,pk=.1)
# gancho
put("tic",0,-15,d=q("hook",3),fo=.03); put("disparo",q("hook",3),-5); put("boom",q("hook",3),-8,pk=.4)
put("sirena",q("hook",3)+.25,-22,a=9,d=2.6,fi=.4,fo=.5); put("tic",q("hook",7),-13,a=22,d=1.4); put("hit",q("hook",8)-.03,-6,pk=.12); put("pop",q("hook",11),-12)
# mapa
put("pop",q("origen",0),-14); put("sello",q("origen",3),-6); put("hit",q("origen",3),-14,pk=.12); put("whoosh",q("origen",6)+.35,-7,pk=.89); put("hit",q("origen",8),-9,pk=.12); put("pop",q("origen",8)+.12,-14)
# guerra
put("guerra",st("guerra"),-13,a=1.0,d=2.9,fi=.1,fo=.6); put("heli",st("guerra"),-20,a=10,d=1.8,fi=.2,fo=.4)
for d in(.25,.62,.95,1.25): put("boom",q("guerra")+d,-13,pk=.4)
put("campana",q("guerra",4),-9,a=.45,d=3,fo=1.2); put("contador",q("guerra",4),-20,a=1.8,d=.8)
# exilio
put("spray",q("exilio",7)-.05,-12,a=.2,d=.8); put("spray",q("exilio",12),-12,a=1.3,d=.6); put("hit",q("exilio",7),-14,pk=.12); put("hit",q("exilio",12),-14,pk=.12); put("pop",q("exilio",3),-14)
# deporta
put("jet",st("deporta"),-13,a=17.6,d=2.2,fi=.15,fo=.4); put("sello",q("deporta",6)-.08,-4); put("boom",q("deporta",6)-.08,-11,pk=.4)
# maras
put("billetes",q("maras",2),-14,a=5.9,d=1); put("hit",q("maras",2),-13,pk=.12); put("hit",q("maras",5),-12,pk=.12); put("riser",q("maras",14)-.05,-14,a=.8,pk=2.0); put("contador",q("maras",8),-15,a=1.0,d=1.5); put("boom",q("maras",14),-7,pk=.4)
# plan
put("prensa",st("plan"),-17,d=2.9,fi=.1,fo=.3); put("sello",q("plan",6),-5); put("hit",q("plan",6),-13,pk=.12)
put("marcha",q("plan",9)-.1,-10,a=2,d=1.2); put("heli",q("plan",9)-.1,-22,a=10,d=1.3,fi=.2); put("whoosh",q("plan",18)+.3,-14,pk=.89); put("pop",q("plan",13),-15); put("pop",q("plan",19)+.3,-12)
# pacto
put("sello",q("pacto",2),-5); put("hit",q("pacto",2),-13,pk=.12); put("billetes",q("pacto",6),-17,a=5.9,d=.8); put("pop",q("pacto",12)-.06,-9); put("prensa",q("pacto",10)-.1,-21,a=5,d=.8)
# excepción
for k,d in enumerate((.02,.3,.58)): put("disparo",q("excepcion",3)+d,-15); put("hit",q("excepcion",3)+d,-10,pk=.12)
put("sirena",q("excepcion",3),-22,a=9,d=2.3,fi=.2,fo=.4); put("reja",q("excepcion",12)+.16,-4,pk=.69,a=0,fo=.8); put("sello",q("excepcion",13),-6)
put("boom",q("excepcion",18),-8,pk=.4); put("contador",q("excepcion",18),-20,a=1.8,d=.6)
# resultado
put("ninos",q("resultado")-.05,-17,a=14.2,d=3.5,fi=.2,fo=.4); put("hit",q("resultado",1),-10,pk=.12); put("pop",q("resultado",1),-12); put("swish",q("resultado",5)-.05,-13,pk=.58); put("pop",q("resultado",5)+.2,-14)
# costo
put("campana",q("costo"),-13,a=.45,d=1.6,fo=.8); put("reja",q("costo",4)-.1,-11,pk=.69,fo=.8)
for k in range(5): put("cerillo",q("costo",6)+.05+k*.12,-19+k%2*2)
put("campana",q("costo",7),-10,a=.45,d=2.6,fo=1.4)
# cta
put("notif",q("cta",4)-.04,-7); put("pop",q("cta",4)-.04,-13); put("rebobinar",q("cta",5),-10,a=.15,d=.75,fo=.1); put("riser",D-.03,-11,a=1.2,d=1.65,pk=1.63,fo=.02)
voz=wavfile.read("public/audio/voz.wav")[1].astype(np.float32)/32768; voz=voz[:N]; voz=np.pad(voz,(0,N-len(voz)))
# compresión suave de la voz
e=np.sqrt(gaussian_filter1d(voz**2,.02*SR)+1e-9); voz=voz*np.minimum(1,(e/.12)**-.35); voz/=np.abs(voz).max()
env=gaussian_filter1d(maximum_filter1d((e>.015).astype(np.float32),int(.25*SR)),.06*SR,mode="wrap")
mus=wavfile.read("assets/musica.wav")[1][:N].astype(np.float32)
mix=voz[:,None]*.80+mus*(.50-.23*env)[:,None]+fx*(1-.25*env)[:,None]*.70
mix=np.tanh(mix*1.1)/1.1
wavfile.write("/tmp/pre.wav",SR,mix.astype(np.float32))
f="loudnorm=I=-14:TP=-1.2:LRA=9"
m=json.loads(re.search(r"\{[^{}]+\}",subprocess.run(["ffmpeg","-i","/tmp/pre.wav","-af",f+":print_format=json","-f","null","-"],capture_output=True,text=True).stderr)[0])
g=-14-float(m["input_i"])
subprocess.run(["ffmpeg","-y","-v","error","-i","/tmp/pre.wav","-af",f"volume={g}dB,alimiter=limit=0.86:attack=3:release=60:level=false","-ar","48000","-c:a","pcm_s16le","public/audio/mezcla.wav"],check=True)
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())),1)
print("ganancia",round(g,1),"RMS voz/mus/fx",db(voz*.8),db(mus*(.50-.23*env)[:,None]),db(fx*.70))
