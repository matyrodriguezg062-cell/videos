import torch,json,sys
from transformers import T5Config,T5EncoderModel,T5Tokenizer
from safetensors.torch import load_file
tok=T5Tokenizer.from_pretrained('w/ltx'); c=T5Config.from_json_file('w/ltx/t5config.json')
with torch.device('meta'): m=T5EncoderModel(c)
sd={k:v.to(torch.bfloat16) for k,v in load_file('w/ltx/t5.safetensors').items()}
if 'encoder.embed_tokens.weight' not in sd: sd['encoder.embed_tokens.weight']=sd['shared.weight']
print(m.load_state_dict(sd,strict=False,assign=True)); m.eval(); del sd
P=json.load(open(sys.argv[1])); o={}
with torch.no_grad():
    for k,t in P.items():
        x=tok(t,padding='max_length',max_length=256,truncation=True,return_tensors='pt'); o[k]=(m(x.input_ids,attention_mask=x.attention_mask)[0].clone(),x.attention_mask); print(k,flush=True)
torch.save(o,sys.argv[2])
