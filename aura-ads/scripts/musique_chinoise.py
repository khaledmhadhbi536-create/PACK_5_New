# Musique de fond « chinoise » composée par programme (libre de droits) :
# gamme pentatonique (gong), cordes pincées type guzheng (Karplus-Strong) avec glissandos, bourdon grave, petit tambour et wood-block.
import sys,numpy as np,soundfile as sf
sr=48000; dur=float(sys.argv[2]) if len(sys.argv)>2 else 46; out=sys.argv[1]
rng=np.random.default_rng(7); bpm=88; beat=60/bpm; N=int(dur*sr)
mix=np.zeros((N,2),np.float32)
def midi(m): return 440*2**((m-69)/12)
def pluck(f,length=2.2,bright=0.5):
    n=int(length*sr); p=int(sr/f); buf=rng.uniform(-1,1,p).astype(np.float32)
    # filtre d'attaque : plus doux = moins brillant
    for _ in range(int((1-bright)*4)): buf=0.5*(buf+np.roll(buf,1))
    y=np.zeros(n,np.float32); d=0.996
    for i in range(n):
        y[i]=buf[i%p]; buf[i%p]=d*0.5*(buf[i%p]+buf[(i+1)%p])
    env=np.exp(-np.arange(n)/sr*1.6); return y*env
cache={}
def note(m,t,v=0.5,pan=0.0,length=2.2,bright=0.55):
    k=(m,length,bright)
    if k not in cache: cache[k]=pluck(midi(m),length,bright)
    y=cache[k]*v; i=int(t*sr); j=min(N,i+len(y))
    if i>=N: return
    mix[i:j,0]+=y[:j-i]*(1-pan)*0.8; mix[i:j,1]+=y[:j-i]*(1+pan)*0.8
# gamme D pentatonique (D E F# A B)
sc=[50,52,54,57,59,62,64,66,69,71,74,76,78,81]
mel=[9,8,7,8,5,6,7,5, 9,10,11,10,8,7,8,9, 7,8,9,11,10,9,8,7, 5,6,7,8,7,6,5,4]
rhy=[1,0.5,0.5,1,1,0.5,0.5,1, 1,0.5,0.5,1,1,0.5,0.5,1, 0.5,0.5,0.5,0.5,1,1,0.5,0.5, 1,0.5,0.5,1,0.5,0.5,1,1]
t=0.6*beat; i=0; bar=0
while t<dur-1.5:
    m=sc[mel[i%len(mel)]]
    note(m,t,0.42,pan=0.25*np.sin(i))
    if rhy[i%len(rhy)]>=1 and i%4==0: note(m-12,t,0.22,pan=-0.3,length=2.8,bright=0.3)
    t+=rhy[i%len(rhy)]*beat; i+=1
# glissandos (balayages du guzheng) toutes les 8 mesures
for g0 in np.arange(0,dur-2,8*4*beat/2):
    for k,m in enumerate(sc[3:12]): note(m,g0+0.05+k*0.035,0.18,pan=-0.5+k*0.12,length=1.6,bright=0.7)
# bourdon grave (D + A)
tt=np.arange(N)/sr
drone=(np.sin(2*np.pi*midi(38)*tt)+0.6*np.sin(2*np.pi*midi(45)*tt)+0.25*np.sin(2*np.pi*midi(50)*tt))*0.05*(0.8+0.2*np.sin(2*np.pi*tt/7))
mix[:,0]+=drone; mix[:,1]+=drone
# petit tambour (temps 1 et 3) + wood-block (contretemps)
def drum(t,v):
    n=int(0.35*sr); x=np.arange(n)/sr; f=90*np.exp(-x*9)+55
    y=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*10)*v; i=int(t*sr); j=min(N,i+n)
    if i<N: mix[i:j]+=y[:j-i,None]
def wood(t,v):
    n=int(0.08*sr); x=np.arange(n)/sr; y=(np.sin(2*np.pi*1150*x)+0.5*np.sin(2*np.pi*1730*x))*np.exp(-x*70)*v; i=int(t*sr); j=min(N,i+n)
    if i<N: mix[i:j,0]+=y[:j-i]*0.7; mix[i:j,1]+=y[:j-i]*1.0
b=0
while b*beat<dur-1:
    if b%4 in (0,2): drum(b*beat,0.35 if b%4==0 else 0.22)
    if b%2==1: wood(b*beat+beat*0.5,0.08)
    b+=1
# réverbe simple (échos diffus) + fondus
rev=np.zeros_like(mix)
for d,g in [(0.031,0.32),(0.047,0.28),(0.071,0.22),(0.113,0.17),(0.167,0.12),(0.233,0.08)]:
    k=int(d*sr); rev[k:]+=mix[:-k]*g
mix=mix+rev*0.6
fi=int(0.8*sr); fo=int(2.0*sr); mix[:fi]*=np.linspace(0,1,fi)[:,None]; mix[-fo:]*=np.linspace(1,0,fo)[:,None]
mix/=np.max(np.abs(mix))*1.12
sf.write(out,mix,sr)
