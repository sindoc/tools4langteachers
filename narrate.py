"""Record the lines of the audio companion: web/audio/*.mp3, from site/data/companion.json.

    python -m pip install kokoro-onnx soundfile
    python build.py && python narrate.py && python build.py
    python narrate.py --all        every line again, after changing the voice

Only new and changed lines are recorded. The voice is Kokoro, and runs on this computer: the first run
downloads it into .tools/ (340 MB). Only whoever changes the words needs this; the planner does not.
"""

import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLS, AUDIO, LINES = HERE / ".tools", HERE / "web" / "audio", HERE / "site" / "data" / "companion.json"
CLIPS = AUDIO / "clips.json"

VOICE, SPEED = "af_heart", 0.9          # warm, and a little slower than normal
LOUDNESS, PEAK = 0.07, 0.8              # the same for every line, and never sharp
MODEL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}


def said(text: str) -> str:
    """As the voice should read it. It takes the A of "A2" for "a book", unless it is spelt out."""
    text = re.sub(r"(?<!-)\bA([12])", r"eigh \1", text).replace("+", " plus")
    return text.replace("’", "'").replace("“", "").replace("”", "")


def voice():
    from kokoro_onnx import Kokoro
    TOOLS.mkdir(exist_ok=True)
    for name, digest in FILES.items():
        file = TOOLS / name
        if not file.exists():
            print(f"Downloading {name}")
            part = file.with_suffix(".part")
            urllib.request.urlretrieve(MODEL + name, part)
            part.replace(file)
        with file.open("rb") as data:
            if hashlib.file_digest(data, "sha256").hexdigest() != digest:
                sys.exit(f"narrate: {file} is not the file it should be. Delete it and run this again.")
    return Kokoro(*(str(TOOLS / name) for name in FILES))


def record(kokoro, text: str, file: Path) -> float:
    """Write one line, and return its length in seconds."""
    import numpy as np
    import soundfile
    sound, rate = kokoro.create(said(text), voice=VOICE, speed=SPEED, lang="en-us")
    sound = sound * min(LOUDNESS / np.sqrt(np.mean(sound ** 2)), PEAK / np.abs(sound).max())
    edge = rate // 50                                                   # no clicks
    sound[:edge] *= np.linspace(0, 1, edge)
    sound[-edge:] *= np.linspace(1, 0, edge)
    sound = np.concatenate([np.zeros(rate // 10), sound, np.zeros(rate * 4 // 10)])
    soundfile.write(file, sound, rate, format="MP3", bitrate_mode="CONSTANT", compression_level=0.8)
    return round(len(sound) / rate, 1)


def main() -> int:
    if sys.argv[1:] not in ([], ["--all"]):
        sys.exit(__doc__)
    lines = json.loads(LINES.read_text(encoding="utf-8"))["lines"]
    AUDIO.mkdir(exist_ok=True)
    clips = json.loads(CLIPS.read_text(encoding="utf-8")) if CLIPS.exists() else {}

    def keep():
        ordered = {name: clips[name] for name in lines if name in clips}
        CLIPS.write_text(json.dumps(ordered, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")

    for name in [name for name in clips if name not in lines]:          # no longer said
        (AUDIO / f"{name}.mp3").unlink(missing_ok=True)
        del clips[name]
    todo = [name for name, text in lines.items()
            if sys.argv[1:] or clips.get(name, {}).get("text") != text or not (AUDIO / f"{name}.mp3").exists()]
    kokoro = voice() if todo else None
    for i, name in enumerate(todo, 1):
        seconds = record(kokoro, lines[name], AUDIO / f"{name}.mp3")
        clips[name] = {"text": lines[name], "seconds": seconds}
        keep()                                                          # so that it can be stopped
        print(f"{i}/{len(todo)}  {name}  {seconds} s", flush=True)
    keep()
    print(f"web/audio/  {len(todo)} recorded, {len(lines)} in all")
    return 0


if __name__ == "__main__":
    sys.exit(main())
