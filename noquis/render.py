"""Render the 9:16 Vox-style "ñoquis" explainer.

Inputs : img/*.png (Higgsfield), audio/narration.mp3, audio/words.json (whisper word timestamps), sfx/*.mp3
Output : build/noquis_9x16.mp4
"""
import json, math, subprocess, sys, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
FONT_B = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
FONT_X = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
YEL = (246, 196, 0)
INK = (20, 20, 20)
CREAM = (246, 238, 222)
RED = (226, 82, 62)
TEAL = (24, 120, 120)

words = json.load(open(f"{ROOT}/audio/words.json"))
timing = json.load(open(f"{ROOT}/timing.json"))  # produced by plan.py
SCENES = timing["scenes"]   # [{img, start, end}]
OVERLAYS = timing["overlays"]  # [{kind, start, end, ...}]
DUR = timing["duration"]
NF = int(round(DUR * FPS))


def font(path, size):
    return ImageFont.truetype(path, size)


def ease_out_back(x):
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def ease_out(x):
    return 1 - (1 - x) ** 3


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


# ---------- images ----------
imgs = {}
for s in SCENES:
    if s["img"] not in imgs:
        im = Image.open(f"{ROOT}/img/{s['img']}.png").convert("RGB")
        # cover 1.12x of the frame to leave room for the slow zoom/pan
        scale = max(W / im.width, H / im.height) * 1.12
        imgs[s["img"]] = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)


def scene_frame(si, t):
    s = SCENES[si]
    im = imgs[s["img"]]
    p = clamp((t - s["start"]) / max(0.01, s["end"] - s["start"]))
    zin = s.get("zoom", "in")
    z = 1.0 + 0.10 * (p if zin == "in" else 1 - p)  # 1.0 .. 1.10 over the visible crop
    vw, vh = int(im.width / z), int(im.height / z)
    vw, vh = min(vw, im.width), min(vh, im.height)
    pan = s.get("pan", (0.0, 0.0))
    cx = im.width / 2 + pan[0] * (im.width - vw) / 2 * (2 * p - 1)
    cy = im.height / 2 + pan[1] * (im.height - vh) / 2 * (2 * p - 1)
    x0 = int(clamp(cx - vw / 2, 0, im.width - vw))
    y0 = int(clamp(cy - vh / 2, 0, im.height - vh))
    return im.crop((x0, y0, x0 + vw, y0 + vh)).resize((W, H), Image.BILINEAR)


# ---------- overlay builders (cached RGBA tiles) ----------
_cache = {}


def wrap(draw, text, f, maxw):
    out, line = [], ""
    for w in text.split(" "):
        test = (line + " " + w).strip()
        if draw.textlength(test, font=f) <= maxw or not line:
            line = test
        else:
            out.append(line)
            line = w
    out.append(line)
    return out


def tile_box(text, size=74, fg=INK, bg=YEL, fnt=FONT_X, maxw=900, pad=(34, 22), rot=0, outline=True):
    key = ("box", text, size, fg, bg, fnt, maxw, rot)
    if key in _cache:
        return _cache[key]
    f = font(fnt, size)
    d0 = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    lines = wrap(d0, text, f, maxw)
    lh = int(size * 1.12)
    tw = int(max(d0.textlength(l, font=f) for l in lines))
    w, h = tw + pad[0] * 2, lh * len(lines) + pad[1] * 2
    im = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # paper shadow
    d.rectangle((14, 14, w + 14, h + 14), fill=(0, 0, 0, 110))
    d.rectangle((4, 4, w + 4, h + 4), fill=bg + (255,), outline=INK + (255,) if outline else None, width=5 if outline else 0)
    for i, l in enumerate(lines):
        lw = d.textlength(l, font=f)
        d.text((4 + (w - lw) / 2, 4 + pad[1] + i * lh - size * 0.06), l, font=f, fill=fg)
    if rot:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    _cache[key] = im
    return im


def tile_caption(text):
    key = ("cap", text)
    if key in _cache:
        return _cache[key]
    f = font(FONT_X, 66)
    d0 = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    lines = wrap(d0, text.upper(), f, 940)
    lh = 78
    tw = int(max(d0.textlength(l, font=f) for l in lines))
    im = Image.new("RGBA", (tw + 40, lh * len(lines) + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        lw = d.textlength(l, font=f)
        d.text(((tw + 40 - lw) / 2, 10 + i * lh), l, font=f, fill=(255, 255, 255), stroke_width=9, stroke_fill=(0, 0, 0))
    _cache[key] = im
    return im


def paste_center(frame, tile, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    t = tile
    if abs(scale - 1) > 0.01:
        t = tile.resize((max(1, int(tile.width * scale)), max(1, int(tile.height * scale))), Image.BILINEAR)
    if alpha < 0.99:
        a = t.getchannel("A").point(lambda v: int(v * alpha))
        t = t.copy()
        t.putalpha(a)
    frame.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))


def pop(t, start, end, dur=0.28):
    """scale & alpha for a pop-in / quick fade-out."""
    if t < start or t > end:
        return 0, 0
    a = clamp((t - start) / dur)
    s = ease_out_back(a) if a < 1 else 1
    out = clamp((end - t) / 0.15)
    return s * (0.85 + 0.15 * out), out


def fmt_int(n):
    return f"{int(n):,}".replace(",", ".")


def draw_overlay(frame, o, t):
    k = o["kind"]
    s, a = pop(t, o["start"], o["end"])
    if s == 0:
        return
    y = o.get("y", 330)
    if k == "box":
        tile = tile_box(o["text"], o.get("size", 74), tuple(o.get("fg", INK)), tuple(o.get("bg", YEL)),
                        maxw=o.get("maxw", 900), rot=o.get("rot", 0))
        paste_center(frame, tile, o.get("x", W / 2), y, s, a)
    elif k == "counter":
        p = ease_out(clamp((t - o["start"]) / o.get("count_dur", 1.2)))
        val = o["from"] + (o["to"] - o["from"]) * p
        txt = o.get("prefix", "") + fmt_int(val) + o.get("suffix", "")
        tile = tile_box(txt, o.get("size", 96), tuple(o.get("fg", INK)), tuple(o.get("bg", YEL)), maxw=1000)
        paste_center(frame, tile, W / 2, y, s, a)
    elif k == "stamp":  # big rotated stamp
        tile = tile_box(o["text"], o.get("size", 110), (255, 255, 255), tuple(o.get("bg", RED)), rot=o.get("rot", -6))
        sc = 1.6 - 0.6 * ease_out(clamp((t - o["start"]) / 0.18))
        paste_center(frame, tile, o.get("x", W / 2), y, sc * (s if s < 1 else 1), a)


def captions_at(t):
    for c in timing["captions"]:
        if c["start"] <= t < c["end"]:
            return c
    return None


# ---------- grain / vignette ----------
rng = np.random.default_rng(3)
GRAIN = [Image.fromarray((rng.normal(128, 18, (H // 2, W // 2))).clip(0, 255).astype(np.uint8)).resize((W, H)) for _ in range(6)]
yy, xx = np.mgrid[0:H, 0:W]
vig = (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2)
vig_arr = (1 - 0.42 * np.clip(vig, 0, 1)).astype(np.float32)


def finish(frame_rgb, fi):
    arr = np.asarray(frame_rgb).astype(np.float32)
    arr *= vig_arr[..., None]
    g = (np.asarray(GRAIN[fi % 6]).astype(np.float32) - 128) * 0.35
    arr += g[..., None]
    return np.clip(arr, 0, 255).astype(np.uint8)


TRANS = 0.22  # seconds of slide transition


def render():
    out = f"{ROOT}/build/video_silent.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p", out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(NF):
        t = fi / FPS
        si = max(i for i, s in enumerate(SCENES) if s["start"] <= t + 1e-6)
        fr = scene_frame(si, t)
        # slide-in transition from the previous scene
        s = SCENES[si]
        if si > 0 and t - s["start"] < TRANS:
            p = ease_out(clamp((t - s["start"]) / TRANS))
            prev = scene_frame(si - 1, t)
            dirn = -1 if si % 2 else 1
            canvas = Image.new("RGB", (W, H))
            off = int(W * (1 - p))
            canvas.paste(prev, (int(-dirn * (W - off) * 0.35), 0))
            canvas.paste(fr, (dirn * off, 0))
            fr = canvas
        fr = fr.convert("RGBA")
        for o in OVERLAYS:
            if o["start"] - 0.01 <= t <= o["end"]:
                draw_overlay(fr, o, t)
        c = captions_at(t)
        if c:
            paste_center(fr, tile_caption(c["text"]), W / 2, 1530)
        ff.stdin.write(finish(fr.convert("RGB"), fi).tobytes())
        if fi % 150 == 0:
            print(f"frame {fi}/{NF}", file=sys.stderr)
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    render()
