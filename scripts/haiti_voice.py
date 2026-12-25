"""Genera la narración por frase con marcas de tiempo por palabra (edge-tts)."""
import asyncio, json, pathlib, ssl, sys, edge_tts
from edge_tts import communicate
communicate.SSL_CTX = ssl.create_default_context()  # respeta SSL_CERT_FILE (proxy)
root = pathlib.Path(__file__).parent.parent
voice, rate = sys.argv[1], sys.argv[2]
out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
async def one(l):
    c = edge_tts.Communicate(l["text"], voice, rate=rate, boundary="WordBoundary")
    audio, words = b"", []
    async for m in c.stream():
        if m["type"] == "audio": audio += m["data"]
        elif m["type"] == "WordBoundary":
            words.append({"w": m["text"], "s": m["offset"]/1e7, "e": (m["offset"]+m["duration"])/1e7})
    (out/f'{l["id"]}.mp3').write_bytes(audio)
    return {**l, "words": words}
async def main():
    r = await asyncio.gather(*[one(l) for l in json.loads((root/"src/haiti-lines.json").read_text())])
    (out/"words.json").write_text(json.dumps(r, ensure_ascii=False, indent=1))
    print(voice, rate, "total", round(sum(x["words"][-1]["e"] for x in r), 1), [round(x["words"][-1]["e"],1) for x in r])
asyncio.run(main())
