import re,base64,sys,os
d=os.path.dirname(os.path.abspath(__file__))
s=open(f'{d}/src.html',encoding='utf-8').read()
def f(m): return 'data:font/woff2;base64,'+base64.b64encode(open(f'{d}/fonts/{m.group(1)}','rb').read()).decode()
def i(m): return 'data:image/webp;base64,'+base64.b64encode(open(f'{d}/{m.group(1)}','rb').read()).decode()
s=re.sub(r'\{\{F:([^}]+)\}\}',f,s); s=re.sub(r'\{\{I:([^}]+)\}\}',i,s)
open(f'{d}/index.html','w',encoding='utf-8').write(s); print(len(s)//1024,'KB')
