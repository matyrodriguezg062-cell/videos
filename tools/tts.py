import asyncio,edge_tts,json
T='es-AR-TomasNeural'; U='es-UY-MateoNeural'
L={'01_mozo':(U,'+6%','-14Hz','¿Espera a alguien?'),
'02_vos_a':(T,'+0%','+0Hz','Sí.'),'02_vos_b':(T,'+6%','+0Hz','Viene tarde.'),'02_vos_c':(T,'+6%','+0Hz','Siempre llegaba tarde.'),
'03_jov':(T,'+0%','+0Hz','Yo, con un agua, estoy.'),
'04_vos':(T,'+6%','+0Hz','Pedí lo que quieras.'),
'05_jov':(T,'+5%','+0Hz','¿Nos hicimos ricos?'),
'06_vos_a':(T,'+0%','+0Hz','No.'),'06_vos_b':(T,'+4%','+0Hz','Dejamos de pedir permiso.'),
'07_jov':(T,'+5%','+0Hz','¿Y esto quién lo armó?'),
'08_vos_a':(T,'+0%','+0Hz','Vos.'),'08_vos_b':(T,'+4%','+0Hz','Mañana empezás.'),
'09_off_a':(T,'+4%','+0Hz','Si vos también estás por empezar, arrancá con una güeb que venda.'),
'09_off_b':(T,'+6%','+0Hz','Escribime: demo.')}
async def one(k,v):
    for i in range(3):
        try: await edge_tts.Communicate(v[3],v[0],rate=v[1],pitch=v[2]).save(f'v2/{k}.mp3'); return
        except Exception as e: err=e; await asyncio.sleep(1)
    raise err
async def main(): await asyncio.gather(*[one(k,v) for k,v in L.items()])
asyncio.run(main()); json.dump({k:v[3] for k,v in L.items()},open('v2/lines.json','w'),ensure_ascii=False)
