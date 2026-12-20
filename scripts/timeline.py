"""Build src/data/timeline.json from narration.json.

Each scene lasts until its last spoken word ends plus a tail pad, so scene cuts
land right on the narration. Music and SFX scripts import `build()` so every
audio cue is placed on the same clock as the visuals.
"""
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS = 30
TAIL_MS = {"hook": 250, "hater": 500, "ending": 1600}
DEFAULT_TAIL = 300


def build():
    narration = json.loads((ROOT / "src/data/narration.json").read_text())
    scenes, cursor = [], 0
    for s in narration:
        length_ms = s["words"][-1]["endMs"] + TAIL_MS.get(s["id"], DEFAULT_TAIL)
        frames = math.ceil(length_ms / 1000 * FPS)
        scenes.append({"id": s["id"], "from": cursor, "durationInFrames": frames,
                       "startMs": round(cursor / FPS * 1000)})
        cursor += frames
    return {"fps": FPS, "durationInFrames": cursor, "scenes": scenes}


if __name__ == "__main__":
    t = build()
    (ROOT / "src/data/timeline.json").write_text(json.dumps(t, indent=1))
    for s in t["scenes"]:
        print(f"{s['id']:8s} from {s['from']:5d}  len {s['durationInFrames']:4d}  @ {s['startMs']/1000:6.2f}s")
    print("total", t["durationInFrames"], "frames =", t["durationInFrames"] / FPS, "s")
