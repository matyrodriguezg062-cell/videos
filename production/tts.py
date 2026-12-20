import asyncio, json, sys, subprocess, ssl, edge_tts
import edge_tts.communicate as _c
_c.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
VOICE = sys.argv[1] if len(sys.argv) > 1 else "es-US-AlonsoNeural"
RATE = sys.argv[2] if len(sys.argv) > 2 else "+8%"
base = "/home/user/videos"
segs = json.load(open(f"{base}/production/guion.json"))
async def run():
    out = []
    for s in segs:
        c = edge_tts.Communicate(s["text"], VOICE, rate=RATE, boundary="WordBoundary")
        words = []
        path = f"{base}/public/audio/{s['id']}.mp3"
        with open(path, "wb") as f:
            async for ch in c.stream():
                if ch["type"] == "audio": f.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append({"text": ch["text"], "start": ch["offset"]/1e7, "end": (ch["offset"]+ch["duration"])/1e7})
        dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",path]).strip())
        out.append({"id": s["id"], "text": s["text"], "duration": dur, "words": words})
        print(s["id"], round(dur,2), len(words))
    json.dump(out, open(f"{base}/src/narration.json","w"), ensure_ascii=False, indent=1)
    print("total", round(sum(o["duration"] for o in out),2))
asyncio.run(run())
