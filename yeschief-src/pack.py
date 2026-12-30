import json,numpy as np,soundfile as sf,subprocess,base64,os
from scipy.signal import butter,sosfilt
L=json.load(open('lines.json'));log=json.load(open('au3/log.json'));old=json.load(open('voice.json'));out={};sos=butter(2,70,'hp',fs=24000,output='sos');kept=[]
for i,l in L.items():
    if i not in log or log[i][0]<.7: kept.append(i);out[i]=old[i];continue
    x,sr=sf.read(f'au3/{i}.wav');x=sosfilt(sos,x);x=np.pad(x,(int(sr*.03),int(sr*.14)));n=int(sr*.012);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    a=np.abs(x);rms=np.sqrt(np.mean(x[a>.04*a.max()]**2));x=x*min(.12/rms,.93/a.max())
    sf.write('au3/tmp.wav',x,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','au3/tmp.wav','-ac','1','-ar','44100','-b:a','64k','-map_metadata','-1',f'au3/{i}.mp3'],check=True)
    out[i]={**l,'d':round(len(x)/sr,2),'a':base64.b64encode(open(f'au3/{i}.mp3','rb').read()).decode()}
json.dump(out,open('voice.json','w'));print(len(out),os.path.getsize('voice.json')/1e6,'kept old:',kept)
