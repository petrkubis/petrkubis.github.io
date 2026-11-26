#!/usr/bin/env python3
"""Transcribe a voiceover with timestamps (sentence + word level) using Whisper.

Usage: python3 transcribe.py <audio> <output.txt> [--model medium] [--language cs]
Install once: pip install openai-whisper   (needs ffmpeg)
Writes output.txt (readable) and output.json (word timestamps).
"""
import argparse
import json
import sys


def fmt(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:06.3f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("output")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--language", default=None, help="e.g. cs, en; autodetect if omitted")
    a = ap.parse_args()

    try:
        import whisper
    except ImportError:
        sys.exit("Whisper not installed. Run: pip install openai-whisper  "
                 "(or export a transcript from DaVinci Resolve → Transcribe)")

    model = whisper.load_model(a.model)
    res = model.transcribe(a.audio, language=a.language, word_timestamps=True)

    lines = []
    for seg in res["segments"]:
        lines.append(f"[{fmt(seg['start'])} – {fmt(seg['end'])}] {seg['text'].strip()}")
    with open(a.output, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    words = []
    for seg in res["segments"]:
        for w in seg.get("words", []):
            words.append({"word": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)})
    json_path = a.output.rsplit(".", 1)[0] + ".json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump({"language": res.get("language"), "segments": lines, "words": words}, f, ensure_ascii=False, indent=1)

    print(f"OK: {len(lines)} segments, {len(words)} words → {a.output}, {json_path}")


if __name__ == "__main__":
    main()
