"""Mapa único de tiempos (s): lo leen la animación y los efectos de sonido."""
import json
T=json.load(open("src/ypf/timing.json")); W={l["id"]:l["words"] for l in T["lines"]}
def w(l,i,o=0): return round(W[l][i]["s"]+o,3)
B=dict(
 hook=0, impacto=w("hook",3,.12), vendido=w("hook",5,.12), aviso=w("hook",6,-.08), avisoPum=w("hook",9),
 expro=w("expro",0,-.06), estira=w("expro",6), tiron=w("expro",7,.18), pct=w("expro",9), repsol=w("expro",20,-.05), llora=w("expro",21),
 bolsa=w("bolsa",0,-.06), cae=w("bolsa",7), pct32=w("bolsa",8,.05), wall=w("bolsa",13,-.1),
 factura=w("factura",0,-.06), llega=w("factura",3,.1), monto=w("factura",6), 
 efectivo=w("bonos",0,-.08), no=w("bonos",2), bonos=w("bonos",3,-.06), deuda=w("bonos",5), interes=w("bonos",7,-.08), diez=w("bonos",14),
 inversion=w("inversion",0,-.06), triplico=w("inversion",3), catorce=w("inversion",7),
 fondo=w("fondo",0,-.06), compra=w("fondo",4), condena=w("fondo",10,-.06), martillo=w("fondo",13), dieciseis=w("fondo",15),
 anulado=w("anulado",0,-.06), sello=w("anulado",7), corte=w("anulado",8,-.06), suprema=w("anulado",15),
 cierre=w("cierre",0,-.06), tu=w("cierre",4,-.06), pena=w("cierre",5,-.06), comenta=w("cierre",8,-.06), porque=w("cierre",9,-.02),
 fin=round(T["duration"]+.12,3))
json.dump(B,open("src/ypf/beats.json","w"),indent=1); print(B)
