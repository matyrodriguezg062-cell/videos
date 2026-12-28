import asyncio,edge_tts
T='es-AR-TomasNeural'
L={'02_vos':('+8%','+0Hz','Sí, viene tarde.'),'02_vos_c':('+8%','+0Hz','Siempre llegaba tarde.'),'03_jov':('+10%','+12Hz','Yo con un agua estoy.'),'04_vos':('+8%','+0Hz','Pedí lo que quieras.'),
'05_jov':('+10%','+14Hz','¿Nos hicimos ricos?'),'06_vos_a':('+4%','+0Hz','No.'),'06_vos_b':('+6%','+0Hz','Dejamos de pedir permiso.'),'07_jov':('+10%','+14Hz','¿Y esto quién lo armó?'),
'08_vos_a':('+4%','+0Hz','Vos.'),'08_vos_b':('+6%','+0Hz','Mañana empezás.'),'09_off_a':('+10%','+0Hz','Si vos también estás por empezar, arrancá con una web que venda.'),'09_off_b':('+6%','+0Hz','Escribime demo.')}
async def one(k,v):
    for i in range(4):
        try: return await edge_tts.Communicate(v[2],T,rate=v[0],pitch=v[1]).save(f'v4/{k}.mp3')
        except Exception as e: await asyncio.sleep(1)
    print('FALLO',k)
async def main(): await asyncio.gather(*[one(k,v) for k,v in L.items()])
if __name__=="__main__": asyncio.run(main())
