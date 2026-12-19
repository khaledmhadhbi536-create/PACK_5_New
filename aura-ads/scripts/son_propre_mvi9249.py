import sys,subprocess,numpy as np,noisereduce as nr,soundfile as sf
src,dst=sys.argv[1],sys.argv[2]; sr=48000
# 1) passe-haut 90 Hz (grondement) avant l'estimation du bruit
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-af','highpass=f=90:poles=2,highpass=f=90:poles=2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
a=np.frombuffer(raw,np.float32).copy()
noise=a[int(2.3*sr):int(5.8*sr)]                       # passage sans voix
y=nr.reduce_noise(y=a,sr=sr,y_noise=noise,stationary=True,prop_decrease=0.85,n_fft=2048,freq_mask_smooth_hz=300,time_mask_smooth_ms=60)
sf.write(dst,y,sr,subtype='FLOAT')
