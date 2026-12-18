import torch, os
from diffusers import AutoPipelineForText2Image
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained("stabilityai/sd-turbo", torch_dtype=torch.float32)
style=", vintage halftone print, editorial collage illustration, explainer documentary style, muted cream paper tones, high contrast, detailed"
P={
"trawler":"industrial fishing trawler ship at night with many bright lights on the dark ocean, squid fishing boat",
"chamber":"interior of a parliament chamber with rows of curved wooden seats and a big electronic voting board",
"oilrig":"offshore oil drilling platform in a stormy grey ocean, waves",
"barrels":"many stacked oil barrels in a warehouse, rows of metal drums",
"asado":"argentine barbecue grill parrilla with sizzling meat and sausages over embers, smoke",
"court":"empty defendant chair in a courtroom, judge gavel on the wooden bench in foreground",
"table":"government officials sitting around a large round meeting table in a formal room, top view",
"patrol":"grey navy patrol ship sailing on rough ocean waves, side view",
"pinkhouse":"pink neoclassical government palace facade with arches and a flag on top, Buenos Aires plaza",
}
for k,p in P.items():
    for seed in (1,2,3):
        f=f"imgs2/{k}_{seed}.png"
        if os.path.exists(f): continue
        g=torch.Generator().manual_seed(seed*101)
        pipe(p+style,num_inference_steps=1,guidance_scale=0.0,width=512,height=896,generator=g).images[0].save(f)
    print(k,flush=True)
