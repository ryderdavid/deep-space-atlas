"""Render the complete tour or selected stop numbers with Kokoro and ffmpeg."""
from kokoro_onnx import Kokoro
import numpy as np,subprocess,sys,onnxruntime as ort
from pathlib import Path
opts=ort.SessionOptions()
opts.intra_op_num_threads=2
session=ort.InferenceSession('/tmp/otherworlds.onnx',sess_options=opts,providers=['CPUExecutionProvider'])
model=Kokoro.from_session(session,'/tmp/otherworlds.bin')
more=Path('tools/narration.txt').read_text().splitlines()
for i,line in enumerate(Path('tools/stories.txt').read_text().splitlines(),1):
 if len(sys.argv)>1 and str(i) not in sys.argv: continue
 kind,title,p1,p2,alt,name=line.strip().split('|')
 chunks=[]
 for para in [name+'. '+p1,p2,*more[i-1].split('|')]:
  audio,sr=model.create(para,voice='af_heart',speed=.98,lang='en-us')
  chunks.extend([audio,np.zeros(int(sr*.36),dtype=np.float32)])
 stream=np.concatenate(chunks).astype('float32')
 print(i,round(len(stream)/sr,2),flush=True)
 if len(stream)<61*sr:
  print('Extend stop',i,flush=True)
  continue
 dest=Path(f'docs/audio/{i:02d}.mp3')
 tmp=dest.with_suffix('.tmp.mp3')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-b:a','80k',str(tmp)],input=stream.tobytes(),check=True)
 tmp.replace(dest)
