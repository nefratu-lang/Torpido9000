import cbx,json,st,soundfile as sf,numpy as np,librosa,re,os,sys,time
from difflib import SequenceMatcher as SM
T0=time.time();LIM=float(sys.argv[1]);os.makedirs('au3',exist_ok=True)
L=json.load(open('lines.json'));J='au3/log.json';log=json.load(open(J)) if os.path.exists(J) else {}
V={'c':('p254',.6),'t':('p360',.6),'f':('p273',.8),'s':('p311',.5),'a':('p256',.55),'n':(None,.45)}
def N(s):
    s=s.lower().replace('okay','ok').replace('whoops','oops').replace('ouch','ow').replace('5','five').replace('favorite','favourite')
    return ' '.join(re.sub('[^a-z ]','',s).split())
todo=sorted([i for i in L if i not in log],key=lambda i:L[i]['w']=='n')
c=cbx.CB();r=st.asr()
for i in todo:
    if time.time()-T0>LIM:break
    l=L[i];v,ex=V[l['w']];ref=f'ref/{v}.wav' if v else 'cb/default_voice.wav';t=l['t'];
    if l['w']=='n':t=t[0].upper()+t[1:]+'.'
    exp=len(t)/14+.5;best=None
    for k in range(5):
        x=np.asarray(c.say(t,ref,ex,seed=k,maxs=exp*2+1.5),'float32')
        if len(x)<2400:continue
        x,_=librosa.effects.trim(x,top_db=38,frame_length=1024,hop_length=256);d=len(x)/24000;h=st.hear(r,np.pad(x,6000),24000);q=SM(None,N(t),N(h)).ratio()-max(0,d/exp-1.7)*.4
        if best is None or q>best[0]:best=(q,x,h,d)
        if q>.93:break
    q,x,h,d=best;sf.write(f'au3/{i}.wav',x,24000);log[i]=[round(float(q),2),round(d,2),h,k+1];json.dump(log,open(J,'w'))
print(len(log),'/',len(L),'low:',[(i,*log[i]) for i in log if log[i][0]<.9])
