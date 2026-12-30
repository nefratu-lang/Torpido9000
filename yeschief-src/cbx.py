import onnxruntime as ort,numpy as np,librosa
from tokenizers import Tokenizer
SR=24000;START,STOP=6561,6562
class CB:
    def __init__(s,lm='language_model.onnx'):
        o=ort.SessionOptions();o.intra_op_num_threads=2;S=lambda f:ort.InferenceSession('cb/'+f,o,providers=['CPUExecutionProvider'])
        enc=S('speech_encoder.onnx');s.enc=enc;s.emb=S('embed_tokens.onnx');s.lm=S(lm);s.dec=S('conditional_decoder.onnx');s.tok=Tokenizer.from_file('cb/tokenizer.json');s.v={}
    def voice(s,f):
        if f not in s.v:
            x,_=librosa.load(f,sr=SR);x,_=librosa.effects.trim(x,top_db=35);x=x[:SR*10]/np.abs(x).max()*.7;s.v[f]=s.enc.run(None,{'audio_values':x[None].astype('float32')})
        return s.v[f]
    def say(s,text,ref,ex=.6,temp=.75,seed=0,maxs=16,min_p=.05):
        rng=np.random.default_rng(seed);cond,pt,xv,pf=s.voice(ref)
        ids=np.array([s.tok.encode(text).ids],dtype=np.int64);pos=np.where(ids>=START,0,np.arange(ids.shape[1])[None]-1).astype(np.int64);exa=np.array([ex],dtype=np.float32)
        e=np.concatenate((cond,s.emb.run(None,{'input_ids':ids,'position_ids':pos,'exaggeration':exa})[0]),1);n=e.shape[1]
        past={f'past_key_values.{l}.{k}':np.zeros((1,16,0,64),np.float32) for l in range(30) for k in('key','value')};out=[START];keys=list(past)
        for i in range(int(maxs*25)):
            lg,*pr=s.lm.run(None,{'inputs_embeds':e,'attention_mask':np.ones((1,n),np.int64),**past});z=lg[0,-1].astype(np.float64)
            u=np.unique(out);z[u]=np.where(z[u]<0,z[u]*1.2,z[u]/1.2);z/=temp;p=np.exp(z-z.max());p/=p.sum();p[p<min_p*p.max()]=0;p/=p.sum();t=int(rng.choice(len(p),p=p))
            if t==STOP:break
            out.append(t);past=dict(zip(keys,pr));n+=1
            e=s.emb.run(None,{'input_ids':np.array([[t]],np.int64),'position_ids':np.array([[i+1]],np.int64),'exaggeration':exa})[0]
        sp=np.concatenate([pt,np.array([[t for t in out[1:] if t<START]],np.int64)],1)
        return np.squeeze(s.dec.run(None,{'speech_tokens':sp,'speaker_embeddings':xv,'speaker_features':pf})[0])
