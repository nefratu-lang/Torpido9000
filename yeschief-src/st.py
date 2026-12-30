import sherpa_onnx as s
D='tts/x/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
def tts():
    m=s.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin')
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m,num_threads=2)))
def gen(t,text,sid,speed=1.,steps=16):
    import numpy as np
    c=s.GenerationConfig();c.sid=sid;c.speed=speed;c.num_steps=steps;c.extra={'lang':'en'}
    a=t.generate(text,c);return np.array(a.samples,dtype='float32'),a.sample_rate
W='tts/x/sherpa-onnx-whisper-base.en/base.en-'
def asr(): return s.OfflineRecognizer.from_whisper(encoder=W+'encoder.onnx',decoder=W+'decoder.onnx',tokens=W+'tokens.txt',num_threads=2)
def hear(r,x,sr):
    q=r.create_stream();q.accept_waveform(sr,x);r.decode_stream(q);return q.result.text.strip()
