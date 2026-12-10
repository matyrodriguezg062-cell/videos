"""Render the 9:16 Vox-style short from scene stills + narration + music + SFX.

Usage: python3 render.py   (reads timeline.json, img/*.png, audio/*, sfx/*)
"""
import json, math, subprocess, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
ROOT = os.path.dirname(os.path.abspath(__file__))
F_BOLD = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
F_SEMI = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
if not os.path.exists(F_BOLD):
    F_BOLD = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"

CREAM = (244, 236, 220)
INK = (24, 24, 28)
YELLOW = (255, 214, 10)
CORAL = (235, 87, 70)
TEAL = (22, 128, 128)

tl = json.load(open(os.path.join(ROOT, "timeline.json")))
DUR = tl["duration"]
scenes = tl["scenes"]

def font(path, size, _c={}):
    k = (path, size)
    if k not in _c:
        _c[k] = ImageFont.truetype(path, size)
    return _c[k]

def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3

def ease_back(x):
    x = max(0.0, min(1.0, x))
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

# ---------- preload images (cover-fit to slightly larger than frame for Ken Burns)
imgs = {}
for s in scenes:
    p = os.path.join(ROOT, "img", s["img"])
    im = Image.open(p).convert("RGB")
    scale = max(W / im.width, H / im.height) * 1.18
    im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    imgs[s["img"]] = im

# paper grain overlay
rng = np.random.default_rng(3)
grain = (rng.normal(0, 9, (H, W, 1))).astype(np.int16)

def kenburns(im, t, d, mode):
    p = t / max(d, 0.01)
    p = ease_out(p) * 0.6 + p * 0.4
    if mode == "in":
        z = 1.0 + 0.10 * p; ox, oy = 0.5, 0.5
    elif mode == "out":
        z = 1.10 - 0.10 * p; ox, oy = 0.5, 0.5
    elif mode == "up":
        z = 1.05; ox, oy = 0.5, 0.65 - 0.3 * p
    else:
        z = 1.05; ox, oy = 0.35 + 0.3 * p, 0.5
    cw, ch = W / z * (im.width / (W * 1.18)) , H / z * (im.height / (H * 1.18))
    cw = min(cw, im.width); ch = min(ch, im.height)
    cx = (im.width - cw) * ox; cy = (im.height - ch) * oy
    return im.crop((int(cx), int(cy), int(cx + cw), int(cy + ch))).resize((W, H), Image.BILINEAR)

def wrap(draw, text, fnt, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=fnt) <= maxw:
            cur = test
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def highlight_title(frame, text, t, y=200, size=92, color=YELLOW, tc=INK):
    """Vox-like: marker highlight sweeps in behind bold text."""
    d = ImageDraw.Draw(frame)
    f = font(F_BOLD, size)
    lines = wrap(d, text, f, W - 160)
    for i, ln in enumerate(lines):
        lt = t - i * 0.12
        if lt <= 0: continue
        tw = d.textlength(ln, font=f)
        x = (W - tw) / 2
        yy = y + i * int(size * 1.22)
        sweep = ease_out(lt / 0.35)
        pad = 18
        box = Image.new("RGBA", (int(tw + 2 * pad), int(size * 1.15)), color + (255,))
        bw = max(1, int(box.width * sweep))
        frame.paste(box.crop((0, 0, bw, box.height)), (int(x - pad), int(yy - size * 0.05)), box.crop((0, 0, bw, box.height)))
        a = int(255 * ease_out((lt - 0.12) / 0.25))
        if a > 0:
            txt = Image.new("RGBA", frame.size, (0, 0, 0, 0))
            ImageDraw.Draw(txt).text((x, yy), ln, font=f, fill=tc + (a,))
            frame.alpha_composite(txt)
    return y + len(lines) * int(size * 1.22)

def big_number(frame, t, spec):
    """Animated counter / stamp, e.g. {"from":0,"to":8000,"prefix":"US$ ","suffix":" M"}"""
    p = ease_out(t / spec.get("count_time", 1.2))
    val = spec["from"] + (spec["to"] - spec["from"]) * p
    dec = spec.get("dec", 0)
    s = f"{val:,.{dec}f}".replace(",", "X").replace(".", ",").replace("X", ".")
    s = spec.get("prefix", "") + s + spec.get("suffix", "")
    size = spec.get("size", 150)
    f = font(F_BOLD, size)
    d = ImageDraw.Draw(frame)
    tw = d.textlength(s, font=f)
    while tw > W - 100:
        size -= 6; f = font(F_BOLD, size); tw = d.textlength(s, font=f)
    sc = ease_back(t / 0.35)
    layer = Image.new("RGBA", (int(tw + 80), int(size * 1.5)), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    col = tuple(spec.get("color", CORAL))
    ld.rounded_rectangle((0, 0, layer.width - 1, layer.height - 1), radius=26, fill=CREAM + (245,), outline=INK + (255,), width=8)
    ld.text((40, size * 0.18), s, font=f, fill=col + (255,))
    if sc <= 0.01: return
    nw, nh = max(1, int(layer.width * sc)), max(1, int(layer.height * sc))
    layer = layer.resize((nw, nh), Image.BILINEAR).rotate(spec.get("rot", -3), expand=True, resample=Image.BILINEAR)
    y = spec.get("y", 900)
    frame.alpha_composite(layer, (int((W - layer.width) / 2), int(y - layer.height / 2)))
    if "label" in spec:
        a = ease_out((t - 0.4) / 0.3)
        if a > 0:
            lf = font(F_SEMI, 54)
            lw = d.textlength(spec["label"], font=lf)
            lab = Image.new("RGBA", frame.size, (0, 0, 0, 0))
            dd = ImageDraw.Draw(lab)
            bx = (W - lw) / 2
            yy = y + layer.height / 2 + 20
            dd.rectangle((bx - 16, yy - 6, bx + lw + 16, yy + 66), fill=INK + (int(230 * a),))
            dd.text((bx, yy), spec["label"], font=lf, fill=(255, 255, 255, int(255 * a)))
            frame.alpha_composite(lab)

WORDS = tl.get("words", [])
CHUNKS = tl.get("chunks", [])

def caption(frame, t):
    """Bottom captions: chunk of up to 4 words, current word on yellow marker."""
    if not WORDS: return
    ci = None
    for k, ch in enumerate(CHUNKS):
        if WORDS[ch[0]]["s"] - 0.05 <= t <= WORDS[ch[-1]]["e"] + 0.35:
            ci = k
    if ci is None: return
    cw_idx = CHUNKS[ci]
    cur = max([i for i in cw_idx if WORDS[i]["s"] <= t + 0.02] or [cw_idx[0]])
    f = font(F_BOLD, 68)
    d = ImageDraw.Draw(frame)
    space = d.textlength(" ", font=f)
    texts = [WORDS[i]["w"] for i in cw_idx]
    widths = [d.textlength(w, font=f) for w in texts]
    lines = [[]]; lw = 0
    for j, w in enumerate(texts):
        if lw + widths[j] > W - 140 and lines[-1]:
            lines.append([]); lw = 0
        lines[-1].append(j); lw += widths[j] + space
    # pop-in scale of chunk
    age = t - WORDS[cw_idx[0]]["s"]
    y0 = 1480
    layer = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    for li, ln in enumerate(lines):
        lwid = sum(widths[j] for j in ln) + space * (len(ln) - 1)
        x = (W - lwid) / 2
        y = y0 + li * 90 + int(14 * (1 - ease_out(age / 0.15)))
        for j in ln:
            gi = cw_idx[j]
            if gi == cur:
                ld.rounded_rectangle((x - 12, y - 2, x + widths[j] + 12, y + 84), radius=14, fill=YELLOW + (255,), outline=INK + (255,), width=4)
                ld.text((x, y), texts[j], font=f, fill=INK + (255,))
            else:
                ld.text((x, y), texts[j], font=f, fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=INK + (255,))
            x += widths[j] + space
    frame.alpha_composite(layer)

def source_note(frame, text):
    f = font(F_SEMI, 30)
    d = ImageDraw.Draw(frame)
    tw = d.textlength(text, font=f)
    d.rectangle((40, H - 90, 40 + tw + 24, H - 44), fill=INK + (200,))
    d.text((52, H - 85), text, font=f, fill=(235, 235, 235, 255))

def progress_bar(frame, t):
    d = ImageDraw.Draw(frame)
    d.rectangle((0, H - 14, int(W * t / DUR), H), fill=CORAL + (255,))

def make_frame(t):
    si = max(i for i, s in enumerate(scenes) if s["start"] <= t + 1e-6)
    s = scenes[si]
    st = t - s["start"]
    sd = s["end"] - s["start"]
    base = kenburns(imgs[s["img"]], st, sd, s.get("move", "in"))
    # whip transition from previous scene (first 0.18 s)
    TR = 0.18
    if si > 0 and st < TR:
        prev = scenes[si - 1]
        pb = kenburns(imgs[prev["img"]], prev["end"] - prev["start"], prev["end"] - prev["start"], prev.get("move", "in"))
        p = ease_out(st / TR)
        off = int(W * p)
        canvas = Image.new("RGB", (W, H))
        canvas.paste(pb, (-off, 0)); canvas.paste(base, (W - off, 0))
        base = canvas.filter(ImageFilter.BoxBlur(6 * (1 - p)))
    arr = np.asarray(base).astype(np.int16) + grain
    frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    # top gradient for legibility
    if s.get("title"):
        highlight_title(frame, s["title"], st - 0.1, y=s.get("title_y", 170), size=s.get("title_size", 86),
                        color=tuple(s.get("title_color", YELLOW)), tc=tuple(s.get("title_tc", INK)))
    for nb in s.get("numbers", []):
        if st >= nb.get("at", 0.3):
            big_number(frame, st - nb.get("at", 0.3), nb)
    # captions: use narration segment timing
    if s.get("source"):
        source_note(frame, s["source"])
    caption(frame, t)
    progress_bar(frame, t)
    return frame

def render():
    out = os.path.join(ROOT, "build", "video_noaudio.mp4")
    proc = subprocess.Popen([
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
        "-crf", "19", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    nframes = int(round(DUR * FPS))
    for fi in range(nframes):
        t = fi / FPS
        frame = make_frame(t)
        proc.stdin.write(frame.convert("RGB").tobytes())
        if fi % 150 == 0:
            print(f"frame {fi}/{nframes}", flush=True)
    proc.stdin.close(); proc.wait()
    print("video done", out)

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        for x in sys.argv[1:]:
            make_frame(float(x)).convert("RGB").resize((540, 960)).save(f"build/preview_{x}.jpg")
    else:
        render()
