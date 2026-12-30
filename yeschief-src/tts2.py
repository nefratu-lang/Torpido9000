import st,json,re,os,subprocess,base64,numpy as np,soundfile as sf,librosa
from difflib import SequenceMatcher as SM
t=st.tts();r=st.asr();L=json.load(open('lines.json'));V={'n':(2,.95),'t':(6,1.),'f':(5,1.12),'s':(8,.9),'c':(7,1.),'a':(9,1.)}
N=lambda s:re.sub(r'[^a-z ]','',s.lower().replace("’","'").replace('okay','ok').replace('whoops','oops')).strip()
os.makedirs('au2',exist_ok=True);out={};rep=[]
for i,l in L.items():
    sid,sp=V[l['w']];txt=l['t'];
    if l['w']=='n':txt=txt[0].upper()+txt[1:]+'.'
    best=None
    for k in range(6 if l['w']=='n' else 4):
        x,sr=st.gen(t,txt,sid,sp,20);x,_=librosa.effects.trim(x,top_db=38,frame_length=1024,hop_length=256)
        h=st.hear(r,np.pad(x,(sr//4,sr//4)),sr);q=SM(None,N(txt),N(h)).ratio()
        if best is None or q>best[0]:best=(q,x,h)
        if q>.985:break
    q,x,h=best;x=np.pad(x,(int(sr*.03),int(sr*.12)));n=int(sr*.012);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    rms=np.sqrt(np.mean(x[np.abs(x)>.01]**2));x=np.tanh(x*(.13/rms)*1.0) if rms>0 else x
    sf.write('au2/a.wav',x,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','au2/a.wav','-ac','1','-ar','44100','-b:a','64k','-map_metadata','-1',f'au2/{i}.mp3'],check=True)
    out[i]={**l,'d':round(len(x)/sr,2),'a':base64.b64encode(open(f'au2/{i}.mp3','rb').read()).decode()}
    if q<.93:rep.append((i,round(q,2),txt,h,round(len(x)/sr,2)))
json.dump(out,open('voice.json','w'));print(len(out),os.path.getsize('voice.json'),'low:');[print(*a,sep=' | ') for a in rep]
