"""Mix narration + ducked background music + SFX, then mux with the silent video."""
import json, os, subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
tm = json.load(open(f"{ROOT}/timing.json"))
DUR = tm["duration"]
SFX = {"pop": "pop.mp3", "cash": "cash.mp3", "whoosh": "whoosh.mp3", "scratch": "scratch.mp3", "trombone": "trombone.mp3"}

inputs = ["-i", f"{ROOT}/audio/narration.wav",
          "-stream_loop", "-1", "-i", f"{ROOT}/sfx/music.mp3"]
fc = [
    # voice: light compression + presence
    "[0:a]aresample=48000,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.5,asplit=2[voice][key]",
    # music: low bed, gentle fade in/out, ducked under the voice
    f"[1:a]aresample=48000,atrim=0:{DUR},volume=0.95,afade=t=in:d=0.6,afade=t=out:st={DUR-1.2}:d=1.2[mus]",
    "[mus][key]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350[musd]",
]
mix = ["[voice]", "[musd]"]
for i, s in enumerate(tm["sfx"]):
    inputs += ["-i", f"{ROOT}/sfx/{SFX[s['name']]}"]
    idx = 2 + i
    d = int(s["t"] * 1000)
    trim = ",atrim=0:2.2,afade=t=out:st=1.7:d=0.5" if s["name"] == "trombone" else ""
    fc.append(f"[{idx}:a]aresample=48000{trim},volume={s['vol']},adelay={d}|{d}[s{i}]")
    mix.append(f"[s{i}]")
fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.95[out]")
# pad voice to full duration so amix duration=first covers the outro
fc[0] = fc[0].replace("aresample=48000,", f"aresample=48000,apad=whole_dur={DUR},")

subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[out]",
                "-ac", "2", "-ar", "48000", f"{ROOT}/build/mix.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/build/video_silent.mp4", "-i", f"{ROOT}/build/mix.wav",
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-shortest", "-movflags", "+faststart", f"{ROOT}/build/noquis_9x16.mp4"], check=True)
print("ok")
