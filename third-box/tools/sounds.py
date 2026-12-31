"""위키미디어 공용의 녹음을 게임에 맞게 자르고 겹쳐 public/assets/snd/*.mp3 로 만든다.
   python -I tools/sounds.py <원본을 받아 둔 폴더>     (출처: tools/sounds.json)"""
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=32000;SRC=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'..','public','assets','snd');os.makedirs(OUT,exist_ok=True)
META={m['id']:m for m in json.load(open(os.path.join(HERE,'sounds.json')))};R=np.random.default_rng(7);_c={}
def src(k):
    if k not in _c:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',os.path.join(SRC,META[k]['file']),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
        _c[k]=a/np.abs(a).max()
    return _c[k]
S=lambda t:int(t*SR)
def cut(k,a,b,fi=.004,fo=.05):
    x=(src(k) if isinstance(k,str) else k)[S(a):S(b)].copy();n=min(len(x)//2,S(fi)) or 1;m=min(len(x)//2,S(fo)) or 1
    x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)**1.5;return x
def rate(x,r): n=int(len(x)/r);return np.interp(np.arange(n)*r,np.arange(len(x)),lp(x,SR*.45/max(1,r)) if r>1 else x)
def flt(x,f,t): return sosfilt(butter(2,f if isinstance(f,list) else min(f,SR*.49),t,fs=SR,output='sos'),x)
def lp(x,f): return flt(x,f,'low')
def hp(x,f): return flt(x,f,'high')
def nrm(x,p=.9): return x*p/max(1e-9,np.abs(x).max())
def drive(x,k): return np.tanh(nrm(x,1)*k)/np.tanh(k)
def mix(sec,*L):
    o=np.zeros(S(sec))
    for x,t,g in L: i=S(t);m=min(len(x),len(o)-i);o[i:i+m]+=x[:m]*g if m>0 else 0
    return o
def hall(x,sec=2.5,wet=.5,dark=1800,tail=None):
    n=S(sec);ir=lp(R.normal(size=n),dark)*np.exp(-np.arange(n)/SR*6.9/sec);ir/=np.sqrt((ir**2).sum());y=fftconvolve(x,ir)[:len(x)+S(sec if tail is None else tail)];o=np.zeros(len(y));o[:len(x)]=x*(1-wet);return o+y*wet
def fade(x,fi=.01,fo=.3): x=x.copy();n,m=S(fi),S(fo);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def sub(sec,f0,f1,dec): t=np.arange(S(sec))/SR;f=f1+(f0-f1)*np.exp(-t*9);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec)
def swell(x,p=2): return x*np.linspace(0,1,len(x))**p
def level(x,w=.4,k=.6):
    e=np.sqrt(np.convolve(x**2,np.ones(S(w))/S(w),'same')+1e-7);return x/e**k
SZ=[0]
def save(name,x,p=.9,kb=64):
    x=nrm(hp(x,28),p).astype('f4');f=os.path.join(OUT,name+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',f'{kb}k',f],input=x.tobytes(),check=True)
    SZ[0]+=os.path.getsize(f);print(f'{name:9s} {len(x)/SR:5.1f}초 {os.path.getsize(f)//1024:4d}KB  평균 {20*np.log10(np.sqrt((x**2).mean())):.0f}dB')
exec(open(os.path.join(HERE,'sounds_mix.py')).read())
print('합계',SZ[0]//1024,'KB')
