import base64,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('data.json',encoding='utf8')); h=open('head.html',encoding='utf8').read()+'<script>\n'+open('hub.js',encoding='utf8').read()+open('a.js',encoding='utf8').read()+open('b.js',encoding='utf8').read()+'</script>\n</body>\n</html>\n'
h=h.replace('__DISP__',d['d']).replace('__BODY__',d['b']).replace('__ICON__',base64.b64encode(open('favicon.svg','rb').read()).decode()).replace('__ART__',json.dumps(d['art']))
open('../headswap.html','w',encoding='utf8',newline='\n').write(h); print(len(h))
