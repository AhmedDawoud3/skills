"""Generate one storybook image per acrostic hook with the agy CLI.
agy -p exits before its image subagent finishes; the image still lands in
~/.gemini/antigravity-cli/brain/<conversation>/<name>_<timestamp>.jpg, so we
launch, then poll that folder for a file whose name contains the hook id."""
import glob, os, shutil, subprocess, sys, time

import json
# usage: python -I gen_hook_images.py scenes.json out_dir [ids...]   scenes.json = {"step_id": "scene description", ...}
SCENES = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2]
BRAIN = os.path.expanduser("~/.gemini/antigravity-cli/brain")
STYLE = ("Storybook flat illustration style, soft warm colors, gentle lighting, consistent friendly characters. "
         "Absolutely no text, letters, numbers, signs or words anywhere in the image. 16:9 aspect ratio.")
START = time.time()
ids = sys.argv[3:] or list(SCENES)
os.makedirs(OUT, exist_ok=True)

def found(i):
    hits = sorted((h for h in glob.glob(os.path.join(BRAIN, "*", f"hook_{i}*.*")) if os.path.getmtime(h) > START), key=os.path.getmtime)
    return hits[-1] if hits else None

procs = {}
for i in ids:
    if os.path.exists(os.path.join(OUT, i + ".jpg")):
        continue
    prompt = (f"Generate an image named hook_{i}. Scene: {SCENES[i]} {STYLE} "
              f"Save it as hook_{i}.png. Reply only with the path.")
    procs[i] = subprocess.Popen(["agy", "-p", prompt, "--mode", "accept-edits", "--print-timeout", "0"],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(3)

deadline = time.time() + 900
pending = set(procs)
while pending and time.time() < deadline:
    for i in list(pending):
        f = found(i)
        if f and time.time() - os.path.getmtime(f) > 3:
            shutil.copy(f, os.path.join(OUT, i + os.path.splitext(f)[1]))
            print("got", i, f, flush=True)
            pending.discard(i)
    time.sleep(10)
print("missing:", sorted(pending) or "none")
