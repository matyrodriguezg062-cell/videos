"""Mix narration + ducked music bed + SFX, then mux with the rendered video."""
import json, subprocess

tl = json.load(open("timeline.json"))
DUR, LEAD = tl["duration"], tl["lead"]
inputs = ["-i", "audio/voice_final.wav", "-stream_loop", "-1", "-i", "sfx/music.mp3"]
filters = [
    f"[0:a]aresample=48000,adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{DUR},"
    "highpass=f=70,pan=stereo|c0=c0|c1=c0,volume=2.0dB,alimiter=limit=0.79:attack=5:release=250:level=false,asplit=2[vo][vkey]",
    f"[1:a]aresample=48000,atrim=0:{DUR},volume=0.5,afade=t=in:d=0.6,afade=t=out:st={DUR-1.8}:d=1.8[mus]",
    "[mus][vkey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[musd]",
]
labels = ["[vo]", "[musd]"]
for k, s in enumerate(tl["sfx"]):
    inputs += ["-i", f"sfx/{s['f']}"]
    n = k + 2
    trim = ""
    if "ss" in s:
        trim = f"atrim={s['ss']}:{s['ss']+s['d']},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={s['d']-1}:d=1,"
    d = max(0, int(s["t"] * 1000))
    filters.append(f"[{n}:a]aresample=48000,{trim}volume={s['v']},adelay={d}|{d}[s{k}]")
    labels.append(f"[s{k}]")
filters.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{DUR},alimiter=limit=0.79:attack=5:release=250:level=false[out]")
cmd = ["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-filter_complex", ";".join(filters),
       "-map", "[out]", "-ac", "2", "-ar", "48000", "build/mix.wav"]
subprocess.run(cmd, check=True)
import re
# constant gain to -14 LUFS + gentle peak limiter (slow release: no pumping on the voice)
r = subprocess.run(["ffmpeg", "-i", "build/mix.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
gain = round(-14.0 - I, 2)
print("integrated", I, "gain", gain)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/mix.wav", "-af",
                f"volume={gain}dB,alimiter=limit=0.84:attack=5:release=250:level=false", "build/mix_n.wav"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/video_noaudio.mp4", "-i", "build/mix_n.wav",
                "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "23",
                "-maxrate", "10M", "-bufsize", "20M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
                "-movflags", "+faststart", "aerolineas_argentinas_9x16.mp4"], check=True)
print("final: aerolineas_argentinas_9x16.mp4")
