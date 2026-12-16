from kokoro_onnx import Kokoro
import numpy as np,subprocess,sys,pathlib
model=Kokoro('/tmp/otherworlds.onnx','/tmp/otherworlds.bin')
for i,line in enumerate(open('tools/stories.txt'),1):
 if len(sys.argv)>1 and str(i) not in sys.argv: continue
 kind,title,p1,p2,alt,name=line.strip().split('|')
 chunks=[]
 for para in [name+'. '+p1,p2]:
  audio,sr=model.create(para,voice='af_heart',speed=1.02,lang='en-us')
  chunks.extend([audio,np.zeros(int(sr*.34),dtype=np.float32)])
 stream=np.concatenate(chunks).astype('float32')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-1.5:LRA=9','-ar','24000','-b:a','80k',f'docs/audio/{i:02d}.mp3'],input=stream.tobytes(),check=True)
 print(i,len(stream)/sr,flush=True)
