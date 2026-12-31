"""소스에 실제로 쓰인 글자만 남긴 woff2를 만든다. 글을 고치면 다시 실행."""
import glob,subprocess,sys,os
R=os.path.join(os.path.dirname(__file__),'..');t=set(chr(c) for c in range(32,127))|set('…—‘’“”·₩→←↑↓○●×')
for f in glob.glob(R+'/src/**/*.js',recursive=True)+[R+'/index.html']: t|={c for c in open(f,encoding='utf8').read() if ord(c)>127}
for n in('NanumPenScript-Regular','GowunBatang-Regular','GowunBatang-Bold'):
    subprocess.run([sys.executable,'-m','fontTools.subset',f'{R}/tools/fonts/{n}.ttf','--text='+''.join(sorted(t)),'--flavor=woff2',f'--output-file={R}/public/assets/fonts/{n}.woff2','--layout-features=*'],check=True); print(n,os.path.getsize(f'{R}/public/assets/fonts/{n}.woff2')//1024,'KB')
