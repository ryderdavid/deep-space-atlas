"""Verify the decoded runtime and audible content of every published narration."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

def check_audio():
    objects=json.loads(Path('docs/objects.js').read_text().removeprefix('const objects = ').strip().removesuffix(';'))
    assert len(objects)==30
    durations=[]
    for number,item in enumerate(objects,1):
        samples,rate=sf.read(f'docs/audio/{number:02d}.mp3')
        duration=len(samples)/rate
        assert duration>=60 and abs(duration-item['duration'])<.15, item['name']
        assert np.isfinite(samples).all() and np.max(abs(samples))<1, item['name']
        # Exclude tracks padded to one minute with silence. Require audible
        # signal after the one-minute mark and throughout most of the story.
        assert np.count_nonzero(abs(samples[60*rate:])>.01)>rate*.05, item['name']
        frames=samples[:len(samples)//(rate//10)*(rate//10)].reshape(-1,rate//10)
        assert np.mean(np.max(abs(frames),axis=1)>.01)>.72, item['name']
        durations.append(duration)
        print(f'{number:02d}  {duration:6.2f}s  {item["name"]}')
    print(f'{len(durations)} tracks, {sum(durations):.2f}s total, {min(durations):.2f}–{max(durations):.2f}s')

if __name__=='__main__':
    check_audio()
