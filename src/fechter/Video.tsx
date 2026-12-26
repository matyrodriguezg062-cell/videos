import React from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Subtitulos} from './Subtitulos';
import {Albanil, Berlin, Cae, Corren, DUR, Encerrado, Escondidos, Guardias, Hora, Libre, Memorial, Nadie, Paso, Retrato, Rojo, Salto, Todos, type P} from './escenas';
import {H, W, k, lin} from './util';

const T1: React.FC<P> = ({t}) => <Retrato tt={t} />;
const Tn: React.FC<P> = ({t}) => <Retrato tt={t - DUR} />;

/** Guion de cortes (segundos), alineado con tiempos.json. */
export const CORTES: [number, React.FC<P>, ('flash' | 'barrido' | 'corte')?][] = [
	[0, T1], [1.42, Todos, 'flash'], [4.15, Berlin, 'barrido'], [7.3, Albanil, 'barrido'], [9.15, Encerrado, 'corte'],
	[11.1, Escondidos, 'barrido'], [13.3, Corren, 'barrido'], [15.25, Salto, 'corte'], [17.0, Paso, 'corte'], [18.75, Guardias, 'corte'],
	[21.74, Rojo, 'flash'], [22.45, Cae, 'corte'], [24.7, Hora, 'corte'], [27.02, Nadie, 'corte'], [28.9, Libre, 'barrido'],
	[33.1, Memorial, 'flash'], [36.12, Tn, 'flash'],
];

const fuente = new FontFace('Baloo', `url(${staticFile('fonts/baloo-2-latin-800-normal.woff2')})`, {weight: '800'});
const espera = delayRender('fuente');
fuente.load().then((f) => {
	document.fonts.add(f);
	continueRender(espera);
});

export const Fechter: React.FC = () => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	let i = CORTES.length - 1;
	while (t < CORTES[i][0] - 1e-4) i--;
	const [t0, Escena, tipo] = CORTES[i];
	const sig = CORTES[i + 1];
	// barrido de tinta que cruza la pantalla y tapa el corte
	const b = tipo === 'barrido' && t < t0 + 0.2 ? k(t, t0 - 0.2, t0 + 0.2, 0, 1, lin) : sig?.[2] === 'barrido' && t > sig[0] - 0.2 ? k(t, sig[0] - 0.2, sig[0] + 0.2, 0, 1, lin) : -1;
	const x = -2300 + b * 3400;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
				<Escena t={t} />
				{b >= 0 ? (
					<g transform={`translate(${x},0)`}>
						<path d="M0,-20 L300,-20 L500,300 L380,620 L560,960 L400,1300 L540,1640 L340,1940 H0Z" fill="#ffd23f" transform="translate(1660,0)" />
						<path d="M200,-20 L1800,-20 L1950,320 L1830,640 L2000,980 L1860,1320 L1980,1660 L1800,1940 H200 L20,1600 L160,1280 L0,960 L150,640 L30,300Z" fill="#15110f" />
					</g>
				) : null}
			</svg>
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('grano.png')})`, backgroundPosition: `${(Math.floor(t * 12) * 137) % 512}px ${(Math.floor(t * 12) * 211) % 512}px`, opacity: 0.1, mixBlendMode: 'overlay'}} />
			{tipo === 'flash' ? <AbsoluteFill style={{backgroundColor: '#fff', opacity: k(t, t0, t0 + 0.22, 0.85, 0)}} /> : null}
			<Subtitulos t={t} />
			<Audio src={staticFile('audio/mezcla.wav')} />
		</AbsoluteFill>
	);
};

export const FechterComposition: React.FC = () => <Composition id="PeterFechter" component={Fechter} durationInFrames={Math.round(DUR * 30)} fps={30} width={W} height={H} />;
