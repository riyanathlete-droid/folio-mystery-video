"""Narrate each block with edge-tts and save audio plus word timestamps."""
import asyncio, json, sys
import edge_tts

VOICE, RATE = "en-US-AndrewMultilingualNeural", "-4%"


async def speak(text, mp3):
    for attempt in range(5):
        try:
            words = []
            # edge-tts 7.x sends sentence timings unless word timings are requested.
            com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
            with open(mp3, "wb") as out:
                async for chunk in com.stream():
                    if chunk["type"] == "audio":
                        out.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        # offsets are in 100-nanosecond units
                        words.append({"text": chunk["text"], "start": chunk["offset"] / 1e7,
                                      "end": (chunk["offset"] + chunk["duration"]) / 1e7})
            if words:
                return words
            raise RuntimeError("no word timestamps returned")
        except Exception as exc:
            if attempt == 4:
                raise
            print(f"edge-tts retry {attempt + 1}: {exc}", file=sys.stderr)
            await asyncio.sleep(5 * (attempt + 1))


async def main(job_file):
    jobs = json.load(open(job_file, encoding="utf-8"))
    for job in jobs:
        words = await speak(job["text"], job["mp3"])
        json.dump(words, open(job["json"], "w", encoding="utf-8"))
        print(f"narrated {job['mp3']}: {len(words)} words")


asyncio.run(main(sys.argv[1]))
