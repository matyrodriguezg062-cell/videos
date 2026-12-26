import React from 'react';
import {O, W, H, drift, osc, rnd} from './util';
import {Cabeza, GUARDIA, Personaje, VECINOS, type Cara, type Pose} from './rig';

export const ESTE = {cielo1: '#5f7f8c', cielo2: '#c3cfc6', piso: '#8d8f7f', pisoS: '#6d7065'};
export const OESTE = {cielo1: '#e88b3c', cielo2: '#ffe0a0', piso: '#d3a266', pisoS: '#a97a45'};

/** Cámara: hace zoom sobre el punto (fx,fy) y lo lleva al centro. */
export const Cam: React.FC<{t: number; z?: number; fx?: number; fy?: number; mano?: number; sx?: number; sy?: number; rot?: number; children: React.ReactNode}> = ({t, z = 1, fx = W / 2, fy = H / 2, mano = 3, sx = 0, sy = 0, rot = 0, children}) => (
	<g transform={`translate(${W / 2 + drift(t, mano) + sx},${H / 2 + drift(t, mano, 4) + sy}) rotate(${rot + drift(t, mano * 0.05, 2)}) scale(${z}) translate(${-fx},${-fy})`}>{children}</g>
);

export const Grad: React.FC<{id: string; c: [number, string, number?][]; x2?: number; y2?: number}> = ({id, c, x2 = 0, y2 = 1}) => (
	<linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{c.map(([o, col, op], i) => <stop key={i} offset={o} stopColor={col} stopOpacity={op ?? 1} />)}</linearGradient>
);

export const Cielo: React.FC<{a: string; b: string; id: string; t: number; nube?: string; sol?: [number, number, string]}> = ({a, b, id, t, nube = '#ffffff', sol}) => (
	<g>
		<Grad id={id} c={[[0, a], [0.75, b], [1, b]]} />
		<rect x={-900} y={-700} width={W + 1800} height={H + 1400} fill={`url(#${id})`} />
		{sol ? (
			<g transform={`translate(${sol[0]},${sol[1]})`}>
				<radialGradient id={`${id}s`}><stop offset="0" stopColor={sol[2]} stopOpacity={0.95} /><stop offset="1" stopColor={sol[2]} stopOpacity={0} /></radialGradient>
				<circle r={620} fill={`url(#${id}s)`} />
				<circle r={118} fill="#fff6d8" />
			</g>
		) : null}
		{[0, 1, 2, 3, 4].map((i) => {
			const s = 0.8 + rnd(`n${i}`) * 0.9;
			const x = ((rnd(`nx${i}`) * 1700 + t * (14 + i * 5)) % 1900) - 400;
			return (
				<g key={i} transform={`translate(${x},${120 + i * 150}) scale(${s})`} opacity={0.5}>
					<path d="M0,60 C-50,60 -50,10 0,12 C10,-34 80,-36 96,2 C130,-20 176,4 166,34 C206,34 206,62 170,60Z" fill={nube} />
					<path d="M0,60 C-20,58 -30,48 -26,40 C40,56 120,54 190,46 C188,56 180,60 170,60Z" fill={a} opacity={0.35} />
				</g>
			);
		})}
	</g>
);

const Edificio: React.FC<{x: number; w: number; h: number; c: string; s: string; seed: number; luz: string; y: number; sw: number}> = ({x, w, h, c, s, seed, luz, y, sw}) => {
	const cols = Math.max(2, Math.floor(w / 62));
	const filas = Math.floor((h - 50) / 84);
	const techo = rnd(`t${seed}`);
	return (
		<g transform={`translate(${x},${y - h})`}>
			{techo > 0.45 ? <path d={`M-10,0 L${w * 0.2},-62 H${w * 0.8} L${w + 10},0Z`} fill={s} stroke={O} strokeWidth={sw} strokeLinejoin="round" /> : null}
			<rect x={w * 0.68} y={-96} width={26} height={100} fill={s} stroke={O} strokeWidth={sw} />
			<rect width={w} height={h + 20} fill={c} stroke={O} strokeWidth={sw} />
			<rect width={w * 0.22} height={h + 20} fill={s} opacity={0.65} />
			<rect x={-8} y={-8} width={w + 16} height={20} fill={s} stroke={O} strokeWidth={sw * 0.8} />
			{Array.from({length: cols * filas}, (_, i) => {
				const cx = ((i % cols) + 0.5) * (w / cols);
				const cy = 36 + Math.floor(i / cols) * 84;
				const on = rnd(`w${seed}-${i}`);
				return (
					<g key={i}>
						<rect x={cx - 16} y={cy} width={32} height={46} fill={on > 0.7 ? luz : '#3a4650'} stroke={O} strokeWidth={sw * 0.6} />
						<path d={`M${cx},${cy} v46 M${cx - 16},${cy + 18} h32`} stroke={O} strokeWidth={sw * 0.35} />
					</g>
				);
			})}
		</g>
	);
};

export const Calle: React.FC<{y: number; este?: boolean; seed?: number; x0?: number; x1?: number; esc?: number; sw?: number; niebla?: number}> = ({y, este, seed = 1, x0 = -500, x1 = 1600, esc = 1, sw = 5, niebla = 0}) => {
	const pal = este ? [['#8b978f', '#66736e'], ['#a09c8a', '#77735f'], ['#7c8790', '#5a656e'], ['#98a096', '#707a70']] : [['#e2a56a', '#b3713c'], ['#d9825f', '#a65538'], ['#f0c98a', '#c4945a'], ['#c9916e', '#935f41']];
	const el: React.ReactNode[] = [];
	let x = x0;
	let i = 0;
	while (x < x1) {
		const w = (170 + rnd(`${seed}w${i}`) * 130) * esc;
		const h = (330 + rnd(`${seed}h${i}`) * 270) * esc;
		const [c, s] = pal[Math.floor(rnd(`${seed}c${i}`) * pal.length)];
		el.push(<Edificio key={i} x={x} w={w} h={h} c={c} s={s} seed={seed * 100 + i} luz={este ? '#c9c39a' : '#ffe58f'} y={y} sw={sw} />);
		x += w + 4;
		i++;
	}
	return (
		<g>{el}{niebla ? <><Grad id={`nb${seed}${este ? 'e' : 'o'}`} c={[[0, este ? ESTE.cielo2 : OESTE.cielo2, 0], [0.55, este ? ESTE.cielo2 : OESTE.cielo2, niebla], [1, este ? ESTE.cielo2 : OESTE.cielo2, Math.min(1, niebla * 1.5)]]} /><rect x={x0 - 50} y={y - 900 * esc} width={x1 - x0 + 500} height={900 * esc} fill={`url(#nb${seed}${este ? 'e' : 'o'})`} /></> : null}</g>
	);
};

export const Alambre: React.FC<{x0: number; x1: number; y: number; t: number; sw?: number}> = ({x0, x1, y, t, sw = 5}) => {
	const n = Math.ceil((x1 - x0) / 130);
	return (
		<g stroke={O} strokeLinecap="round" fill="none">
			{Array.from({length: n + 1}, (_, i) => <path key={i} d={`M${x0 + i * 130},${y} v-52 M${x0 + i * 130},${y - 48} l-26,-34 M${x0 + i * 130},${y - 48} l26,-34`} strokeWidth={sw * 1.5} />)}
			{[-36, -62, -82].map((dy, j) => (
				<g key={j}>
					<path d={`M${x0},${y + dy} ` + Array.from({length: n}, (_, i) => `q65,${16 + osc(t, 0.5, 4, i + j)} 130,0`).join(' ')} strokeWidth={sw * 0.8} />
					{Array.from({length: n * 3}, (_, i) => {
						const px = x0 + i * 43 + 20 + j * 9;
						return <path key={i} d={`M${px - 7},${y + dy - 2} l14,16 M${px + 7},${y + dy - 2} l-14,16`} strokeWidth={sw * 0.7} />;
					})}
				</g>
			))}
		</g>
	);
};

/** Muro frontal de bloques de hormigón. */
export const Muro: React.FC<{x0?: number; x1?: number; y: number; h: number; id: string; b?: number; c?: string; s?: string; alambre?: boolean; t: number; sw?: number}> = ({x0 = -500, x1 = 1580, y, h, id, b = 74, c = '#a7a79b', s = '#74776f', alambre = true, t, sw = 7}) => {
	const filas = Math.ceil(h / b);
	const bw = b * 1.9;
	return (
		<g>
			{alambre ? <Alambre x0={x0} x1={x1} y={y - h - 20} t={t} /> : null}
			<clipPath id={`${id}c`}><rect x={x0} y={y - h} width={x1 - x0} height={h} /></clipPath>
			<Grad id={`${id}g`} c={[[0, '#ffffff', 0.12], [0.5, '#000000', 0], [1, '#0d1a26', 0.5]]} />
			<rect x={x0} y={y - h} width={x1 - x0} height={h} fill={s} />
			<g clipPath={`url(#${id}c)`}>
				{Array.from({length: filas}, (_, f) =>
					Array.from({length: Math.ceil((x1 - x0) / bw) + 2}, (_, i) => {
						const q = rnd(`${id}${f}-${i}`);
						const bx = x0 + i * bw - (f % 2 ? bw / 2 : 0);
						const by = y - (f + 1) * b;
						return (
							<g key={`${f}-${i}`}>
								<rect x={bx + 3} y={by + 3} width={bw - 6} height={b - 6} rx={7} fill={c} stroke={O} strokeWidth={sw * 0.5} />
								<rect x={bx + 6} y={by + 6} width={bw - 12} height={b - 12} rx={5} fill={q > 0.5 ? '#000' : '#fff'} opacity={Math.abs(q - 0.5) * 0.28} />
								<path d={`M${bx + 14},${by + 13} h${bw * 0.5}`} stroke="#fff" opacity={0.3} strokeWidth={4} strokeLinecap="round" />
								{q > 0.8 ? <path d={`M${bx + bw * 0.4},${by + 6} l12,18 l-10,14 l14,20`} stroke={O} strokeWidth={3} fill="none" opacity={0.7} /> : null}
							</g>
						);
					}),
				)}
			</g>
			<rect x={x0} y={y - h} width={x1 - x0} height={h} fill={`url(#${id}g)`} />
			<rect x={x0 - 10} y={y - h - 26} width={x1 - x0 + 20} height={34} fill={s} stroke={O} strokeWidth={sw} />
			<path d={`M${x0},${y - h - 17} H${x1}`} stroke="#fff" opacity={0.35} strokeWidth={5} />
			<path d={`M${x0},${y} H${x1}`} stroke={O} strokeWidth={sw} />
		</g>
	);
};

export const Suelo: React.FC<{y: number; c: string; s: string; id: string; x0?: number; x1?: number}> = ({y, c, s, id, x0 = -900, x1 = 2000}) => (
	<g>
		<Grad id={id} c={[[0, c], [1, s]]} />
		<rect x={x0} y={y} width={x1 - x0} height={1500} fill={`url(#${id})`} />
		<path d={`M${x0},${y} H${x1}`} stroke={O} strokeWidth={7} />
		{Array.from({length: 26}, (_, i) => {
			const px = x0 + rnd(`${id}x${i}`) * (x1 - x0);
			const py = y + 30 + rnd(`${id}y${i}`) * 420;
			return px > x0 + 60 && px < x1 - 60 ? <path key={i} d={`M${px},${py} q12,-14 26,0 M${px + 44},${py + 6} h16`} stroke={O} strokeWidth={4} fill="none" opacity={0.35} strokeLinecap="round" /> : null;
		})}
	</g>
);

export const Torre: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} strokeLinejoin="round">
		<path d="M-90,0 L-60,-460 M90,0 L60,-460 M-84,-90 L74,-240 M84,-90 L-74,-240 M-72,-250 L64,-400 M72,-250 L-64,-400" stroke={O} strokeWidth={26} />
		<path d="M-90,0 L-60,-460 M90,0 L60,-460 M-84,-90 L74,-240 M84,-90 L-74,-240 M-72,-250 L64,-400 M72,-250 L-64,-400" stroke="#6b5a48" strokeWidth={12} />
		<rect x={-112} y={-640} width={224} height={190} fill="#3b4144" stroke={O} strokeWidth={9} />
		<svg x={-90} y={-624} width={180} height={104} viewBox="-90 -60 180 104" overflow="hidden"><g transform="scale(.62) translate(0,40)"><Cabeza l={GUARDIA} t={t} giro={osc(t, 0.18, 0.9)} /></g></svg>
		<rect x={-112} y={-530} width={224} height={80} fill="#6f7868" stroke={O} strokeWidth={9} />
		<path d="M-112,-530 h60 v80 h-60Z" fill="#4d5548" />
		<path d="M-146,-636 L-90,-712 H90 L146,-636Z" fill="#4c4f48" stroke={O} strokeWidth={9} />
	</g>
);

/** Haz de luz volumétrica. */
export const Haz: React.FC<{x: number; y: number; ang: number; largo?: number; ancho?: number; c?: string; op?: number; id: string}> = ({x, y, ang, largo = 1900, ancho = 420, c = '#fff3c4', op = 0.5, id}) => (
	<g transform={`translate(${x},${y}) rotate(${ang})`} style={{mixBlendMode: 'screen'}}>
		<Grad id={id} c={[[0, c, op], [1, c, 0]]} />
		<path d={`M-26,0 L${-ancho},${largo} H${ancho} L26,0Z`} fill={`url(#${id})`} />
	</g>
);
export const Rayos: React.FC<{x: number; y: number; t: number; c?: string; op?: number; n?: number; id: string; largo?: number}> = ({x, y, t, c = '#ffe7a8', op = 0.4, n = 9, id, largo = 1900}) => (
	<g transform={`translate(${x},${y}) rotate(${t * 5})`} style={{mixBlendMode: 'screen'}}>
		<radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={largo}><stop offset="0" stopColor={c} stopOpacity={op} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
		{Array.from({length: n}, (_, i) => {
			const a = 3.5 + rnd(`${id}${i}`) * 5 + osc(t, 0.3, 1.2, i);
			const tg = Math.tan((a * Math.PI) / 180) * largo;
			return <path key={i} transform={`rotate(${(360 / n) * i})`} d={`M0,0 L${-tg},${largo} H${tg}Z`} fill={`url(#${id})`} />;
		})}
	</g>
);

export const Polvo: React.FC<{t: number; n?: number; c?: string; seed?: string; vx?: number; vy?: number; r?: number}> = ({t, n = 26, c = '#fff1c9', seed = 'p', vx = 12, vy = -18, r = 5}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const m = (v: number, l: number) => ((v % l) + l) % l;
			const q = 0.4 + rnd(`${seed}r${i}`);
			return <circle key={i} cx={m(rnd(`${seed}x${i}`) * W + t * vx * q * 3 + osc(t, 0.3, 18, i), W)} cy={m(rnd(`${seed}y${i}`) * H + t * vy * q * 3, H)} r={r * q} fill={c} opacity={0.25 + 0.45 * rnd(`${seed}o${i}`)} />;
		})}
	</g>
);

/** Fusil simplificado; origen en la empuñadura, apunta hacia +x. */
export const Fusil: React.FC = () => (
	<g strokeLinejoin="round">
		<path d="M-70,-4 L-6,-14 L30,-14 L30,8 L-4,10 L-66,30Z" fill="#7a4d2c" stroke={O} strokeWidth={7} />
		<path d="M24,-16 H120 V6 H24Z" fill="#3a3d40" stroke={O} strokeWidth={7} />
		<path d="M118,-10 H190 V0 H118Z" fill="#3a3d40" stroke={O} strokeWidth={6} />
		<path d="M46,8 q4,34 22,46 l18,-8 q-14,-16 -14,-38Z" fill="#2b2d30" stroke={O} strokeWidth={6} />
	</g>
);
export const Fogonazo: React.FC<{f: number}> = ({f}) =>
	f <= 0 || f >= 1 ? null : (
		<g transform={`translate(186,-6) scale(${1.5 - f * 0.6}) rotate(${f * 20})`} opacity={1 - f * f}>
			<path d="M0,-14 L40,-52 L48,-18 L128,-26 L66,0 L128,28 L46,18 L36,54 L0,14Z" fill="#ffb52e" stroke={O} strokeWidth={6} strokeLinejoin="round" />
			<path d="M4,-8 L40,-22 L84,0 L40,20 L4,8Z" fill="#fffbe0" />
		</g>
	);

export const Vecinos: React.FC<{t: number; y: number; xs: number[]; sube?: (i: number) => number; cara: Cara; mirar?: number; s?: number; luz?: string}> = ({t, y, xs, sube = () => 1, cara, mirar = 0, s = 0.8, luz}) => (
	<g>
		{xs.map((x, i) => {
			const v = VECINOS[i % VECINOS.length];
			const u = sube(i);
			return (
				<g key={i} transform={`translate(${x},${y + (1 - u) * 260 + osc(t, 0.6, 5, i * 1.7)}) scale(${(mirar < 0 ? -1 : 1) * s},${s}) rotate(${osc(t, 0.3, 3, i)})`}>
					<path d="M-118,200 C-116,100 -70,84 0,84 C70,84 116,100 118,200 L118,420 H-118Z" fill={v.top} stroke={O} strokeWidth={8} />
					<path d="M-118,200 C-116,100 -70,84 -30,84 C-60,160 -50,300 -60,420 H-118Z" fill={v.topS} />
					<Cabeza l={v} t={t} cara={{...cara, boca: i % 3 === 1 ? 'abierta' : cara.boca}} giro={Math.abs(mirar)} seed={i + 3} sw={8} luz={luz} />
				</g>
			);
		})}
	</g>
);

export const Guardia: React.FC<{t: number; seed: number; apunta: number; fuego?: number; y?: number}> = ({t, seed, apunta: a, fuego = 0}) => {
	const pose: Pose = {
		lean: 4 * a - fuego * 5,
		cabeza: 6 * a,
		brD: [20 + 52 * a, 30 + 8 * a],
		brI: [30 + 48 * a, 50 - 24 * a],
		piD: [14, -4],
		piI: [-14, 0],
	};
	const f = fuego;
	return <Personaje l={GUARDIA} t={t} seed={seed} pose={pose} giro={0.8} mano={<g transform={`rotate(${-(28 + 0) * (1 - a)}) translate(${-f * 14},6)`}><Fusil /><Fogonazo f={f} /></g>} />;
};

export const Paloma: React.FC<{t: number; s?: number}> = ({t, s = 1}) => {
	const a = osc(t, 3.4, 1);
	return (
		<g transform={`scale(${s})`} strokeLinejoin="round" stroke={O} strokeWidth={6}>
			<path d={`M-10,-6 C-30,${-60 - a * 60} -80,${-70 - a * 90} -120,${-40 - a * 110} C-96,${-20 - a * 30} -60,10 -6,14Z`} fill="#dfe6ea" />
			<path d="M-100,34 C-60,12 -20,-22 30,-22 C44,-46 84,-44 88,-16 L112,-6 L88,4 C78,40 20,52 -30,36 L-96,58 L-84,42Z" fill="#fff" />
			<path d={`M10,-4 C0,${-70 - a * 70} -40,${-110 - a * 80} -86,${-96 - a * 110} C-76,${-50 - a * 30} -46,10 -4,22Z`} fill="#fff" />
			<path d="M88,-16 L112,-6 L88,4Z" fill="#f0a030" /><circle cx={70} cy={-18} r={5} fill={O} />
		</g>
	);
};
