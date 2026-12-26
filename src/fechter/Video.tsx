import React from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Subtitulos} from './Subtitulos';
import mapa from './mapa.json';
import {Albanil, Aterriza, Berlin, Cae, Corren, DUR, Encerrado, Escondidos, Guardias, Hora, Libre, Memorial, Nadie, Paso, Retrato, Rojo, Salto, Todos, Vuelo, type P} from './escenas';
import {H, W, k, lin} from './util';

const Inicio: React.FC<P> = ({r}) => <Retrato tt={r} />;
const Fin: React.FC<P> = ({r}) => <Retrato tt={r - DUR} />;

/** Pasa del segundo del video al tiempo interno de la escena, por tramos lineales. */
const enMapa = (r: number, m?: number[][]) =>
	m ? interpolate(r, m.map((p) => p[0]), m.map((p) => p[1]), {extrapolateLeft: 'extend', extrapolateRight: 'extend'}) : r;

/** Guion de cortes (segundos del video), alineado con tiempos.json y la canción. */
export const CORTES: [number, React.FC<P>, ('flash' | 'barrido' | 'corte')?, number[][]?][] = [
	[0, Inicio], [1.42, Todos, 'flash', mapa.Todos], [4.3, Berlin, 'barrido', mapa.Berlin], [7.44, Albanil, 'barrido', mapa.Albanil], [9.3, Encerrado, 'corte', mapa.Encerrado],
	[11.45, Escondidos, 'barrido', mapa.Escondidos], [13.7, Corren, 'barrido', mapa.Corren], [15.85, Salto, 'corte', mapa.Salto], [19.2, Aterriza, 'corte'],
	[20.75, Paso, 'corte', mapa.Paso], [22.5, Guardias, 'corte', mapa.Guardias], [25.5, Rojo, 'flash', mapa.Rojo], [26.3, Cae, 'corte', mapa.Cae], [27.95, Hora, 'corte', mapa.Hora],
	[30.3, Nadie, 'corte', mapa.Nadie], [32.1, Libre, 'barrido', mapa.Mano], [36.0, Vuelo, 'flash'], [38.1, Libre, 'corte', mapa.Libre], [40.5, Memorial, 'flash', mapa.Memorial], [43.5, Fin, 'flash'],
];

const fuente = new FontFace('Baloo', `url(${staticFile('fonts/baloo-2-latin-800-normal.woff2')})`, {weight: '800'});
const espera = delayRender('fuente');
const grano = new Image();
grano.src = staticFile('grano.png');
Promise.all([fuente.load(), grano.decode()]).then(([f]) => {
	document.fonts.add(f);
	continueRender(espera);
});

export const Fechter: React.FC = () => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	let i = CORTES.length - 1;
	while (t < CORTES[i][0] - 1e-4) i--;
	const [t0, Escena, tipo, m] = CORTES[i];
	const sig = CORTES[i + 1];
	// barrido de tinta que cruza la pantalla y tapa el corte
	const b = tipo === 'barrido' && t < t0 + 0.2 ? k(t, t0 - 0.2, t0 + 0.2, 0, 1, lin) : sig?.[2] === 'barrido' && t > sig[0] - 0.2 ? k(t, sig[0] - 0.2, sig[0] + 0.2, 0, 1, lin) : -1;
	const x = -2300 + b * 3400;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
				<Escena t={enMapa(t, m)} r={t} />
				{b >= 0 ? (
					<g transform={`translate(${x},0)`}>
						<path d="M0,-20 L300,-20 L500,300 L380,620 L560,960 L400,1300 L540,1640 L340,1940 H0Z" fill="#ffd23f" transform="translate(1660,0)" />
						<path d="M200,-20 L1800,-20 L1950,320 L1830,640 L2000,980 L1860,1320 L1980,1660 L1800,1940 H200 L20,1600 L160,1280 L0,960 L150,640 L30,300Z" fill="#15110f" />
					</g>
				) : null}
			</svg>
			{/* el grano se precarga arriba con delayRender */}
			{/* eslint-disable-next-line @remotion/no-background-image */}
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('grano.png')})`, backgroundPosition: `${(Math.floor(t * 12) * 137) % 512}px ${(Math.floor(t * 12) * 211) % 512}px`, opacity: 0.1, mixBlendMode: 'overlay'}} />
			{tipo === 'flash' ? <AbsoluteFill style={{backgroundColor: '#fff', opacity: k(t, t0, t0 + 0.22, 0.85, 0)}} /> : null}
			<Subtitulos t={t} />
			<Audio src={staticFile('audio/mezcla.wav')} />
		</AbsoluteFill>
	);
};

export const FechterComposition: React.FC = () => <Composition id="PeterFechter" component={Fechter} durationInFrames={Math.round(DUR * 30)} fps={30} width={W} height={H} />;
