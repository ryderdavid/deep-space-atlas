import json,subprocess
from pathlib import Path
data=json.loads(Path('tools/archive.json').read_text())
more=Path('tools/narration.txt').read_text().splitlines()
assert len(more)==len(data)==30
def digits(s):
 for a,b in [('two thousand two','2002'),('three hundred and forty','340'),('three thousand','3,000'),('the year ten fifty-four','the year 1054'),('eight thousand','8,000'),('twenty-four minutes','24 minutes'),('thirty times','30 times'),('forty days','40 days')]:
  s=s.replace(a,b)
 return s
for i,(obj,line) in enumerate(zip(data,Path('tools/stories.txt').read_text().splitlines(),strict=True),1):
 kind,title,p1,p2,alt,name=line.split('|')
 obj.update(kind=kind,title=title,story=[digits(p1),digits(p2)],alt=alt,narration=more[i-1].split('|'))
 audio=Path('docs/audio/%02d.mp3'%i)
 if audio.exists() and audio.stat().st_size>0:
  obj['duration']=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio]))
if any(x.get('duration',0)<60 for x in data): raise ValueError('Every object needs a recording of at least a minute')
Path('docs/objects.js').write_text('const objects = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
