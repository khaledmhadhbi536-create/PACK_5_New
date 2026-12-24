# MVI_9297 : extrait « nombres en chinois » (0 → END s) + écho sur les rires.
import sys,subprocess,numpy as np,soundfile as sf
src,dst=sys.argv[1],sys.argv[2]; sr=48000; END=45.9
RIRES=[(8.7,11.8),(43.6,45.9)]                     # repérés à l'image (main devant la bouche) et à l'énergie du son
TAPS=[(0.22,0.55),(0.44,0.38),(0.66,0.26),(0.88,0.17),(1.10,0.11)]  # (retard s, gain)
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-t',str(END),'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
a=np.frombuffer(raw,np.float32).reshape(-1,2).copy(); n=len(a)
win=np.zeros(n,np.float32); f=int(0.08*sr)
for s,e in RIRES:
  i,j=int(s*sr),min(int(e*sr),n); win[i:j]=1; win[i:i+f]=np.linspace(0,1,f); win[j-f:j]=np.linspace(1,0,f)
w=a*win[:,None]; out=a.copy()
for d,g in TAPS:
  k=int(d*sr); out[k:]+=g*w[:n-k]
fo=int(0.3*sr); out[-fo:]*=np.linspace(1,0,fo)[:,None]   # fondu final
sf.write(dst,out,sr,subtype='FLOAT')
