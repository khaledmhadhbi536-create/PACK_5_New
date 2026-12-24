# Nettoyage voix MVI_9256 : passe-haut, profil de bruit pris sur les 15 % de fenêtres les plus calmes, réduction de bruit.
import sys,subprocess,numpy as np,noisereduce as nr,soundfile as sf
src,dst=sys.argv[1],sys.argv[2]; sr=48000
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-af','highpass=f=90:poles=2,highpass=f=90:poles=2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
a=np.frombuffer(raw,np.float32).copy()
w=int(0.05*sr); n=len(a)//w
rms=np.array([np.sqrt(np.mean(a[i*w:(i+1)*w]**2)) for i in range(n)])
idx=np.argsort(rms)[:max(10,int(0.15*n))]
noise=np.concatenate([a[i*w:(i+1)*w] for i in sorted(idx)])
y=nr.reduce_noise(y=a,sr=sr,y_noise=noise,stationary=True,prop_decrease=0.85,n_fft=2048,freq_mask_smooth_hz=300,time_mask_smooth_ms=60)
sf.write(dst,y,sr,subtype='FLOAT')
