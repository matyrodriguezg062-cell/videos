"""Build src/timeline.json from the per-scene voice clips.

Scene i plays its voice clip after a short lead-in; leftover time up to the
60 s target is spread over the gaps so the video lands on exactly 60 s.
Captions are split at punctuation and timed against the speech found by
ffmpeg's silencedetect, so each chunk appears while it is being said.
"""
import json
import re
import subprocess

FPS = 30
TARGET = 60.0
script = json.load(open("assets/script.json"))


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def silences(path, noise="-35dB", d=0.18):
    err = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=noise={noise}:d={d}", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))


def speech_spans(path, total):
    """Speech regions = complement of silences."""
    spans, cur = [], 0.0
    for s, e in silences(path):
        if s > cur + 0.05:
            spans.append([cur, s])
        cur = e if e is not None else total
    if cur < total - 0.05:
        spans.append([cur, total])
    return spans


def chunks_for(line):
    parts = re.split(r"(?<=[.,:!?…])\s+", line)
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        # keep captions short: split long parts roughly in half on a space
        words = p.split()
        if len(words) > 8:
            mid = len(words) // 2
            out += [" ".join(words[:mid]), " ".join(words[mid:])]
        else:
            out.append(p)
    return out


scenes = []
for sc in script["scenes"]:
    path = f"public/audio/vo_{sc['id']}.wav"
    d = duration(path)
    spans = speech_spans(path, d)
    scenes.append({"id": sc["id"], "line": sc["line"], "voDur": d, "spans": spans})

LEAD = 0.25
voice_total = sum(s["voDur"] for s in scenes)
base_gap = 0.25
slack = TARGET - (voice_total + LEAD * len(scenes) + base_gap * len(scenes))
print(f"voice total {voice_total:.2f}s, slack {slack:.2f}s")
gap_extra = max(slack, 0) / len(scenes)

t = 0.0
timeline = []
for s in scenes:
    start = t
    vo_start = start + LEAD
    length = LEAD + s["voDur"] + base_gap + gap_extra
    # captions: distribute chunks over speech time proportionally to characters
    chunks = chunks_for(s["line"])
    speech = s["spans"] or [[0, s["voDur"]]]
    sp_start, sp_end = speech[0][0], speech[-1][1]
    total_chars = sum(len(c) for c in chunks)
    caps, acc = [], sp_start
    for c in chunks:
        dur = (sp_end - sp_start) * len(c) / total_chars
        caps.append({"text": c, "from": round(vo_start + acc, 3), "to": round(vo_start + acc + dur, 3)})
        acc += dur
    # first pause inside speech (used to land the #1 reveal hit on "¡Brasil!")
    pauses = [(a[1], b[0]) for a, b in zip(speech, speech[1:]) if b[0] - a[1] > 0.2]
    timeline.append({
        "id": s["id"],
        "from": round(start, 3),
        "dur": round(length, 3),
        "voFrom": round(vo_start, 3),
        "voDur": round(s["voDur"], 3),
        "firstPauseEnd": round(vo_start + pauses[0][1], 3) if pauses else None,
        "captions": caps,
        "speech": [[round(vo_start + a, 3), round(vo_start + b, 3)] for a, b in speech],
    })
    t += length

total = round(t, 3)
json.dump({"fps": FPS, "total": total, "scenes": timeline}, open("src/timeline.json", "w"), indent=1, ensure_ascii=False)
print("total", total)
for s in timeline:
    print(s["id"], s["from"], s["dur"], "pause→", s["firstPauseEnd"])
