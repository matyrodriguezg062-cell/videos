import React from 'react';
import tiempos from './tiempos.json';
import {O, k, back} from './util';

type Tok = {txt: string; ini: number; fin: number};
const CLAVE = /^(dieciocho|desangrarse|todos|berlín|1962|fechter|encerrado|muro|agosto|libertad|helmut|saltar|paso|guardias|comunista|disparan|ayuda|hora|nadie|crimen|libre|compártelo|nombre)$/i;
const limpia = (s: string) => s.replace(/[.,¡!¿?…]/g, '');

const grupos: Tok[][] = [];
for (const s of tiempos.segs) {
	let i = 0;
	let g: Tok[] = [];
	const toks: Tok[] = [];
	for (const p of s.palabras) {
		const n = p.t.split(' ').length;
		// las fechas llegan como una sola palabra hablada: se reparte el tiempo
		for (let j = 0; j < n; j++) toks.push({txt: s.orig[i++], ini: p.ini + ((p.fin - p.ini) * j) / n, fin: p.ini + ((p.fin - p.ini) * (j + 1)) / n});
	}
	toks.forEach((w, j) => {
		g.push(w);
		const largo = g.map((x) => x.txt).join(' ').length;
		const sig = toks[j + 1];
		if (!sig || /[.!]$/.test(w.txt) || (/,$/.test(w.txt) && largo > 6) || largo + sig.txt.length > 20) {
			grupos.push(g);
			g = [];
		}
	});
}

export const Subtitulos: React.FC<{t: number}> = ({t}) => {
	const i = grupos.findIndex((g, j) => t >= g[0].ini - 0.05 && t < Math.min(g[g.length - 1].fin + 0.35, (grupos[j + 1]?.[0].ini ?? 1e9) - 0.05));
	if (i < 0) return null;
	const g = grupos[i];
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 1440, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: 'Baloo', fontWeight: 800, fontSize: 92, lineHeight: 1.04, textAlign: 'center', transform: `scale(${k(t, g[0].ini - 0.05, g[0].ini + 0.13, 0.75, 1, back)})`}}>
				{g.map((w, j) => {
					const act = t >= w.ini - 0.03;
					const cl = CLAVE.test(limpia(w.txt));
					return (
						<React.Fragment key={j}>
							<span style={{display: 'inline-block', margin: '0 0.07em', color: cl && act ? '#ffd23f' : '#fff', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', transform: `scale(${act ? 1 + 0.1 * k(t, w.ini, w.ini + 0.18, 1, 0) : 1})`, textTransform: cl ? 'uppercase' : 'none'}}>{w.txt}</span>{' '}
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};
