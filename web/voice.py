"""Packs the announcer's sounds for the page: voice.py MIXED DRY OUT.json. Needs ffmpeg and numpy.
lines.json says what is said, when, and which file it is. To change a line, change its row and its file and run this again. hit is when the last drum lands, in seconds. A row without a sound is shown and not heard.
MIXED holds what is played, untouched here but for size. DRY holds the bare voice, only to find when each word falls."""
import sys, json, subprocess, base64, os, numpy as np
mixed, dry, out = sys.argv[1:4]; SR, START = 44100, 0.44  # The voice begins this far into every mixed file.
def ff(*a): return subprocess.run(['ffmpeg', '-v', 'error', *a], capture_output=True, check=True).stdout
res = {}
for i, line in enumerate(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.json')))):
    if not line.get('sound'): continue
    x = np.abs(np.frombuffer(ff('-i', f'{dry}/{line["sound"]}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), np.float32)); on = np.where(x > .06 * x.max())[0]; said = (on[-1] - on[0]) / SR
    words = line['text'].split(); size = [len(w) + 1 for w in words]; at = [round(float(START + said * sum(size[:k]) / sum(size)), 2) for k in range(len(words))]
    mp3 = ff('-i', f'{mixed}/{line["sound"]}', '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '56k', '-joint_stereo', '1', '-map', 'a', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-')
    res[i] = dict(at=at, hit=line['hit'], long=round(float(START + said), 2), mp3=base64.b64encode(mp3).decode()); print(line['when'], line['text'], at, 'voice ends', res[i]['long'], f'{len(mp3) / 1024:.0f} KB')
json.dump(res, open(out, 'w')); print('total', os.path.getsize(out) // 1024, 'KB')
