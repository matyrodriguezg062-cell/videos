import torch, time, os
from diffusers import AutoPipelineForText2Image
torch.set_num_threads(2)
pipe = AutoPipelineForText2Image.from_pretrained("stabilityai/sd-turbo", torch_dtype=torch.float32)
style=", vintage halftone print, editorial collage illustration, explainer documentary style, muted cream paper tones, high contrast, detailed"
P={
"desk":"top-down view of a messy school desk with an open homework notebook, pencils and an eraser",
"congress":"the Argentine National Congress building in Buenos Aires, big green dome, neoclassical palace, wide street",
"mate":"a traditional argentine mate gourd with a metal bombilla straw, hot steam rising, on a wooden table",
"office":"government office clerks at desks with huge piles of paper files and rubber stamps, 1960s bureaucracy",
"sign":"close-up of a hand signing an official document with a fountain pen, rubber stamp beside it",
"chart":"antique nautical chart of two large rugged islands in the ocean, compass rose, old map",
"books":"a very tall stack of old thick history and law books on a desk",
"palace":"grand neoclassical palace facade with columns and balconies, Buenos Aires, ministry building",
"coast":"windswept rugged island coastline with penguins on rocks, grey stormy sea, dramatic clouds",
"car":"rear view of an old small car parked on a city street, close-up of the bumper",
"constitution":"an old open constitution book with a quill pen and ink, close-up",
"lighthouse":"red and white lighthouse on a rocky island at sunset over the calm sea",
}
for k,p in P.items():
    for seed in (1,2,3):
        f=f"imgs/{k}_{seed}.png"
        if os.path.exists(f): continue
        g=torch.Generator().manual_seed(seed*101)
        pipe(p+style,num_inference_steps=1,guidance_scale=0.0,width=512,height=896,generator=g).images[0].save(f)
    print(k,flush=True)
