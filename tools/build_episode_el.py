# Usage: python3 tools/build_episode_el.py episodes/<ep>
# Runs tools/build_episode.py with ElevenLabs word timestamps instead of whisper (whisper-cli SIGILLs here).
import sys, json, re, subprocess, array, wave, runpy
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools")); sys.argv = ["build_episode.py"] + sys.argv[1:]
import build_episode as be
EP = ROOT / sys.argv[1]; EL = json.load(open(EP / "assets/voice/el/words.json"))  # per segment: [[word, start, end], ...] from ElevenLabs
def lead_of(mp3):  # leading silence (s) removed by silenceremove at -45 dB
    r = subprocess.run(["ffmpeg", "-i", str(mp3), "-af", "silencedetect=n=-45dB:d=0.01", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"silence_start: (-?[\d.]+)\s*\n.*?silence_end: ([\d.]+)", r)
    return float(m.group(2)) if m and float(m.group(1)) <= 0.01 else 0.0
MAP = {}
orig_trim = be.trim
def trim(wav):
    with wave.open(str(wav)) as w: rate = w.getframerate(); n = w.getnframes()
    hop = rate // 100
    # replicate trim() to get the kept 10ms frames
    with wave.open(str(wav)) as w: x = array.array("h", w.readframes(n))
    limit = 32768 * 10 ** (-40 / 20)
    loud = [max(abs(v) for v in x[i:i + hop] or [0]) > limit for i in range(0, len(x), hop)]
    orig_trim(wav)
    if not any(loud): MAP[wav.name] = None; return
    first, last = loud.index(True), len(loud) - 1 - loud[::-1].index(True)
    keep, rs = [], None
    for i in range(first, last + 1):
        if loud[i]:
            if rs is not None:
                k = i - rs; keep += range(rs, rs + (22 if k > 24 else k)); rs = None
            keep.append(i)
        elif rs is None: rs = i
    kept = sorted(set(range(max(0, first - 4), first)) | set(keep) | set(range(last + 1, min(len(loud), last + 9))))
    MAP[wav.name] = kept
be.trim = trim
orig_run = be.run
def run(cmd, both=False, **kw):
    if "transcribe" in cmd:
        part = Path(cmd[cmd.index("transcribe") + 1]); scene = part.name.split(".")[0]
        ids = [s["id"] for s in json.load(open(EP / "narration.json"))["scenes"]]; i = ids.index(scene)
        lead = lead_of(EP / f"assets/voice/raw/seg{i:02d}.mp3"); kept = MAP[part.name]
        def tm(t):
            f = max(0.0, (t - lead) / 1.04) * 100  # 10ms frame index in el wav
            # new index = number of kept frames before f
            import bisect; j = bisect.bisect_left(kept, int(f)); return (j + (f - int(f))) / 100
        words = [{"text": w, "start": round(tm(a), 3), "end": round(tm(b), 3)} for w, a, b in EL[i]]
        return json.dumps({"type": "words", "words": words}) + "\n"
    return orig_run(cmd, both, **kw)
be.run = run
be.main()
