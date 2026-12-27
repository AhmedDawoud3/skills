"""Get the professor's lecture videos as text.

Usage:
  python -I yt_transcript.py --list <playlist-or-video-url>      # titles + ids of a whole playlist
  python -I yt_transcript.py <video-url> [more urls] <out_dir> [--lang ar]

Downloads auto-generated (or uploaded) captions with yt-dlp, removes timing lines and the
rolling-caption repeats, and writes <out_dir>/<video_id>.txt plus the title and duration.
Default language: en. Use --lang ar (or any code) for other languages. yt-dlp must be on PATH.
Auto-captions are rough: read them for the method, worked examples and emphasis, not exact wording.
"""
import os, re, subprocess, sys

def run(args):
    return subprocess.run(["yt-dlp", "--no-update", *args], capture_output=True, text=True, encoding="utf-8", errors="ignore")

def clean_vtt(path):
    lines, last = [], None
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line or "-->" in line or line.startswith(("WEBVTT", "Kind:", "Language:")):
            continue
        line = re.sub(r"<[^>]+>", "", line)
        if line != last:
            lines.append(line); last = line
    out, prev = [], ""
    for l in lines:
        if l in prev:
            continue
        out.append(l); prev = l
    return " ".join(out)

def main():
    a = sys.argv[1:]
    sys.stdout.reconfigure(encoding="utf-8")
    if not a:
        print(__doc__); sys.exit(1)
    if a[0] == "--list":
        r = run(["--flat-playlist", "--print", "%(playlist_index)s | %(title)s | %(id)s", a[1]])
        print(r.stdout or r.stderr); return
    lang = "en"
    if "--lang" in a:
        i = a.index("--lang"); lang = a[i + 1]; del a[i:i + 2]
    *urls, out = a
    os.makedirs(out, exist_ok=True)
    for u in urls:
        meta = run(["--print", "%(id)s|%(title)s|%(duration_string)s", u]).stdout.strip().splitlines()
        vid, title, dur = (meta[-1].split("|") + ["", ""])[:3] if meta else ("video", u, "")
        run(["--skip-download", "--write-auto-subs", "--write-subs", "--sub-langs", lang,
             "--sub-format", "vtt", "-o", os.path.join(out, vid + ".%(ext)s"), u])
        vtts = [f for f in os.listdir(out) if f.startswith(vid) and f.endswith(".vtt")]
        if not vtts:
            print(f"{vid}: no '{lang}' captions found (try another --lang, or a 429 rate limit: wait and retry)")
            continue
        text = clean_vtt(os.path.join(out, vtts[0]))
        with open(os.path.join(out, vid + ".txt"), "w", encoding="utf-8") as fh:
            fh.write(f"# {title} ({dur})\n# {u}\n\n{text}")
        print(f"{vid}: {title} ({dur}) -> {len(text)} chars")

if __name__ == "__main__":
    main()
