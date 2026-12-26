import React from 'react';
import {O, osc, rnd} from './util';

export type Boca = 'neutra' | 'sonrisa' | 'abierta' | 'dientes' | 'triste' | 'o';
export type Cara = {
	boca?: Boca;
	/** -1 enojado … 1 preocupado */
	ceja?: number;
	/** 0 cerrado … 1 abierto … 1.3 sorprendido */
	ojo?: number;
	miraX?: number;
	miraY?: number;
};
export type Look = {
	piel: string;
	pielS: string;
	pelo: string;
	peloL: string;
	peinado: 'peter' | 'helmut' | 'corto' | 'largo' | 'gorra' | 'casco' | 'rodete';
	top: string;
	topS: string;
	prenda: 'campera' | 'sueter' | 'uniforme' | 'abrigo';
	pant: string;
	bota: string;
	iris?: string;
};

export const PETER: Look = {
	piel: '#f6c39c', pielS: '#d8906c', pelo: '#b8622a', peloL: '#e08a3e', peinado: 'peter',
	top: '#e0a02c', topS: '#b57416', prenda: 'campera', pant: '#4a5a78', bota: '#5b3a26', iris: '#3f8f8a',
};
export const HELMUT: Look = {
	piel: '#eeb48c', pielS: '#c98660', pelo: '#2f2a33', peloL: '#55506a', peinado: 'helmut',
	top: '#3e7cb8', topS: '#28567f', prenda: 'sueter', pant: '#6a5644', bota: '#33302f', iris: '#6b4a2c',
};
export const GUARDIA: Look = {
	piel: '#cfa588', pielS: '#8d6a58', pelo: '#3b352e', peloL: '#5b5346', peinado: 'casco',
	top: '#6d7562', topS: '#4b5245', prenda: 'uniforme', pant: '#5a614f', bota: '#1f1d1c', iris: '#2b2b2b',
};
export const VECINOS: Look[] = [
	{...HELMUT, peinado: 'gorra', pelo: '#7b4a35', peloL: '#a56b4c', top: '#a4493d', topS: '#77322a', prenda: 'abrigo'},
	{...PETER, peinado: 'largo', pelo: '#e3b04f', peloL: '#f7d582', top: '#5b8f77', topS: '#3e6754', prenda: 'abrigo'},
	{...HELMUT, peinado: 'corto', pelo: '#8d8780', peloL: '#bdb7ae', top: '#5d5a78', topS: '#413f57', prenda: 'abrigo'},
	{...PETER, peinado: 'rodete', pelo: '#5a3326', peloL: '#86503a', top: '#c97a3a', topS: '#955425', prenda: 'abrigo'},
	{...HELMUT, peinado: 'corto', pelo: '#3a2a22', peloL: '#5f4638', top: '#d9c08a', topS: '#ab9463', prenda: 'abrigo'},
	{...PETER, peinado: 'largo', pelo: '#392c34', peloL: '#624c59', top: '#b84d6a', topS: '#86344a', prenda: 'abrigo'},
];

const Ojo: React.FC<{x: number; abre: number; mx: number; my: number; iris: string; id: string; sw: number}> = ({x, abre, mx, my, iris, id, sw}) => {
	if (abre < 0.14)
		return <path d={`M${x - 19},-4 Q${x},9 ${x + 19},-4`} fill="none" stroke={O} strokeWidth={sw} strokeLinecap="round" />;
	const ry = 23 * Math.min(abre, 1.25);
	return (
		<g>
			<clipPath id={id}><ellipse cx={x} cy={-6} rx={19} ry={ry} /></clipPath>
			<ellipse cx={x} cy={-6} rx={19} ry={ry} fill="#fffaf0" />
			<g clipPath={`url(#${id})`}>
				<circle cx={x + mx * 8} cy={-5 + my * 9} r={12.5} fill={iris} />
				<circle cx={x + mx * 8} cy={-5 + my * 9} r={7} fill={O} />
				<circle cx={x + mx * 8 + 4} cy={-10 + my * 9} r={4} fill="#fff" />
				<circle cx={x + mx * 8 - 4.5} cy={1 + my * 9} r={2} fill="#fff" opacity={0.8} />
				<rect x={x - 22} y={-6 - ry} width={44} height={10} fill="#4b3a4a" opacity={0.28} />
			</g>
			<ellipse cx={x} cy={-6} rx={19} ry={ry} fill="none" stroke={O} strokeWidth={sw * 0.55} />
			<path d={`M${x - 20},${-6 - ry * 0.45} Q${x},${-10 - ry * 1.08} ${x + 20},${-6 - ry * 0.45}`} fill="none" stroke={O} strokeWidth={sw} strokeLinecap="round" />
		</g>
	);
};

const BocaS: React.FC<{b: Boca; sw: number}> = ({b, sw}) => {
	const p = {stroke: O, strokeWidth: sw * 0.85, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	switch (b) {
		case 'sonrisa':
			return (<g><path d="M-22,38 Q2,44 26,34 Q18,64 0,62 Q-16,60 -22,38Z" fill="#7a2430" {...p} /><path d="M-18,41 Q2,46 22,38 L19,46 Q2,52 -15,48Z" fill="#fff" /></g>);
		case 'abierta':
			return (<g><path d="M-19,38 Q0,28 19,38 Q24,70 0,72 Q-24,70 -19,38Z" fill="#6b1d2a" {...p} /><path d="M-13,62 Q0,52 13,62 Q6,69 0,69 Q-8,69 -13,62Z" fill="#d6616a" /></g>);
		case 'dientes':
			return (<g><path d="M-24,40 Q0,34 24,40 L21,58 Q0,64 -21,58Z" fill="#fff" {...p} /><path d="M-22,49 H22 M-10,39 V60 M2,38 V61 M13,39 V60" stroke={O} strokeWidth={sw * 0.35} /></g>);
		case 'triste':
			return <path d="M-19,56 Q0,38 19,56" fill="none" {...p} />;
		case 'o':
			return <ellipse cx={0} cy={50} rx={9} ry={12} fill="#6b1d2a" {...p} />;
		default:
			return <path d="M-16,48 Q2,52 18,46" fill="none" {...p} />;
	}
};

const Pelo: React.FC<{l: Look; sw: number; atras?: boolean; viento: number}> = ({l, sw, atras, viento: v}) => {
	const p = {fill: l.pelo, stroke: O, strokeWidth: sw, strokeLinejoin: 'round' as const};
	const brillo = {fill: 'none', stroke: l.peloL, strokeWidth: sw * 1.1, strokeLinecap: 'round' as const};
	if (atras) {
		if (l.peinado === 'largo') return <path d={`M-84,-70 C-110,0 -104,70 ${-86 + v},96 L${86 + v},96 C104,70 110,0 84,-70Z`} {...p} />;
		if (l.peinado === 'rodete') return <circle cx={-20} cy={-146} r={34} {...p} />;
		return null;
	}
	switch (l.peinado) {
		case 'peter':
			return (<g>
				<path d={`M-86,-18 C-100,-66 -88,-112 -52,-126 C-58,-142 -48,-152 ${-34 + v},-160 C-30,-146 -20,-142 -8,-142 C2,-156 22,-164 ${46 + v * 1.4},-160 C36,-150 36,-142 44,-136 C82,-124 100,-74 86,-16 C80,-34 76,-48 66,-60 C50,-54 38,-58 30,-68 C20,-56 0,-52 -14,-64 C-26,-50 -46,-48 -60,-54 C-72,-44 -80,-32 -86,-18Z`} {...p} />
				<path d={`M-62,-98 Q-40,-122 -12,-120 M14,-122 Q46,-122 64,-94 M-34,-88 Q-20,-98 -4,-98`} {...brillo} />
				<path d="M-14,-64 Q-6,-78 -10,-92 M30,-68 Q36,-80 32,-94 M-60,-54 Q-56,-68 -62,-78" fill="none" stroke={O} strokeWidth={sw * 0.5} strokeLinecap="round" />
			</g>);
		case 'helmut':
			return (<g>
				<path d={`M-86,-10 C-104,-80 -78,-138 -8,-140 C60,-146 104,-96 86,-8 C82,-30 78,-44 70,-54 C40,-50 6,-62 -28,-92 C-40,-70 -60,-58 -72,-50 C-78,-40 -82,-26 -86,-10Z`} {...p} />
				<path d="M-14,-116 Q36,-122 66,-84 M-2,-98 Q28,-98 50,-76" {...brillo} />
			</g>);
		case 'gorra':
			return (<g>
				<path d="M-84,-14 C-90,-40 -88,-54 -80,-66 L80,-66 C90,-50 90,-36 84,-14 L72,-48 L-72,-48Z" {...p} />
				<path d="M-96,-60 C-104,-128 -40,-150 6,-148 C66,-146 104,-110 94,-66 C110,-62 124,-54 122,-44 C70,-58 -20,-62 -96,-60Z" fill={l.topS} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
				<path d="M-60,-104 Q-20,-132 40,-126" fill="none" stroke={l.top} strokeWidth={sw * 1.2} strokeLinecap="round" />
			</g>);
		case 'casco':
			return (<g>
				<path d="M-108,-34 C-96,-60 -92,-90 -70,-122 C-48,-150 48,-150 70,-122 C92,-90 96,-60 108,-34 C60,-52 -60,-52 -108,-34Z" fill="#59624f" stroke={O} strokeWidth={sw} strokeLinejoin="round" />
				<path d="M-68,-86 C-56,-118 -30,-130 0,-130" fill="none" stroke="#8b957c" strokeWidth={sw * 1.4} strokeLinecap="round" />
				<path d="M40,-132 C76,-112 84,-76 100,-42 C80,-49 60,-52 44,-54Z" fill={O} opacity={0.28} />
				<path d="M-78,-40 Q-74,60 -10,84 M78,-40 Q74,60 10,84" fill="none" stroke={O} strokeWidth={sw * 0.9} />
			</g>);
		default:
			return (<g>
				<path d={`M-86,-14 C-104,-90 -66,-140 0,-140 C68,-140 104,-90 86,-14 C80,-44 70,-62 54,-74 C20,-62 -30,-62 -56,-72 C-72,-58 -80,-40 -86,-14Z`} {...p} />
				<path d="M-50,-104 Q-10,-124 40,-112" {...brillo} />
			</g>);
	}
};

let uid = 0;
/** Cabeza con el origen en el centro de la cara. Mira hacia +x. */
export const Cabeza: React.FC<{l: Look; cara?: Cara; giro?: number; t: number; sw?: number; atras?: boolean; seed?: number; detalle?: boolean; luz?: string; viento?: number; sinParpadeo?: boolean}> = ({l, cara = {}, giro = 0.4, t, sw = 7, atras, seed = 0, detalle, luz, viento, sinParpadeo}) => {
	const id = React.useMemo(() => `h${uid++}`, []);
	const per = 2.6 + rnd(`p${seed}`) * 1.6;
	const f = (t + 40 + rnd(`b${seed}`) * per) % per;
	const parp = !sinParpadeo && f < 0.13 ? Math.abs(f - 0.065) / 0.065 : 1;
	const abre = (cara.ojo ?? 1) * ((cara.ojo ?? 1) > 0.2 ? parp : 1);
	const g = giro * 20;
	const c = cara.ceja ?? 0;
	const v = viento ?? osc(t, 0.7, 4, seed);
	const rostro = 'M-80,-60 C-86,16 -58,76 0,86 C58,76 86,16 80,-60 C70,-128 -70,-128 -80,-60Z';
	return (
		<g>
			<Pelo l={l} sw={sw} atras viento={v} />
			<g transform={`translate(${-g * 0.5},0)`}>
				<ellipse cx={-82} cy={0} rx={17} ry={22} fill={l.pielS} stroke={O} strokeWidth={sw} />
				<ellipse cx={82} cy={0} rx={17} ry={22} fill={l.piel} stroke={O} strokeWidth={sw} />
				<path d="M78,-8 Q88,0 80,10" fill="none" stroke={l.pielS} strokeWidth={sw * 0.7} strokeLinecap="round" />
			</g>
			<clipPath id={`${id}r`}><path d={rostro} /></clipPath>
			<path d={rostro} fill={atras ? l.pelo : l.piel} />
			{l.piel === O ? null : atras ? (
				<g clipPath={`url(#${id}r)`}>
					<rect x={-90} y={62} width={180} height={50} fill={l.piel} />
					<path d="M-60,-90 Q-30,-20 -44,40 M0,-110 Q8,-20 0,46 M60,-90 Q34,-20 44,40" fill="none" stroke={l.peloL} strokeWidth={sw} strokeLinecap="round" opacity={0.7} />
				</g>
			) : (
				<g clipPath={`url(#${id}r)`}>
					<path d="M-100,-130 L-34,-130 C-62,-40 -52,40 6,96 L-100,100Z" fill={l.pielS} opacity={0.55} />
					<ellipse cx={-40 + g} cy={28} rx={16} ry={9} fill="#e0604a" opacity={0.28} />
					<ellipse cx={48 + g} cy={28} rx={16} ry={9} fill="#e0604a" opacity={0.28} />
					<path d="M-90,-62 Q0,-26 90,-62 L90,-120 L-90,-120Z" fill={l.pielS} opacity={0.6} />
					{luz ? <path d="M100,-130 L58,-130 C80,-40 66,40 20,96 L100,100Z" fill={luz} opacity={0.75} /> : null}
				</g>
			)}
			<path d={rostro} fill="none" stroke={O} strokeWidth={sw} />
			{atras || l.piel === O ? null : (
				<g transform={`translate(${g},0)`}>
					{l.peinado === 'casco' ? null : (
						<>
							<Ojo x={-31} abre={abre} mx={cara.miraX ?? 0.4} my={cara.miraY ?? 0} iris={l.iris ?? O} id={`${id}a`} sw={sw} />
							<Ojo x={33} abre={abre} mx={cara.miraX ?? 0.4} my={cara.miraY ?? 0} iris={l.iris ?? O} id={`${id}b`} sw={sw} />
							<g stroke={l.pelo === '#e3b04f' ? '#a87420' : l.pelo} strokeWidth={sw * 1.5} strokeLinecap="round" fill="none">
								<path d={`M-52,${-40 + c * 7} Q-34,${-50 - Math.abs(c) * 2} -13,${-40 - c * 11}`} />
								<path d={`M54,${-40 + c * 7} Q36,${-50 - Math.abs(c) * 2} 15,${-40 - c * 11}`} />
							</g>
						</>
					)}
					<path d="M4,8 Q18,20 4,25" fill="none" stroke={O} strokeWidth={sw * 0.75} strokeLinecap="round" />
					{l.peinado === 'peter' ? (
						<g fill="#b5653c">{[[-44, 20], [-36, 27], [-28, 19], [42, 20], [50, 27], [56, 18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} />)}</g>
					) : null}
					<BocaS b={cara.boca ?? 'neutra'} sw={sw} />
					{detalle ? (
						<g>
							<path d="M-66,30 q10,-8 20,-3 M-68,38 q10,-6 16,-2" stroke="#6b5040" strokeWidth={sw * 0.8} opacity={0.55} fill="none" strokeLinecap="round" />
							<path d="M52,52 q8,-6 14,-10" stroke="#6b5040" strokeWidth={sw * 0.8} opacity={0.45} fill="none" strokeLinecap="round" />
						</g>
					) : null}
				</g>
			)}
			{l.peinado === 'casco' && !atras ? <path d="M-79,-50 C-60,-50 60,-50 79,-50 L79,6 Q0,26 -79,6Z" fill="#17140f" opacity={0.9} /> : null}
			<Pelo l={l} sw={sw} viento={v} />
		</g>
	);
};

export type Pose = {
	lean?: number;
	cabeza?: number;
	brI?: [number, number];
	brD?: [number, number];
	piI?: [number, number];
	piD?: [number, number];
	y?: number;
};
export const PARADO: Required<Pose> = {lean: 0, cabeza: 0, brI: [-12, 10], brD: [12, 14], piI: [-5, 0], piD: [5, 0], y: 0};

const R = Math.PI / 180;
const punto = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a * R) * l, y + Math.cos(a * R) * l];

const Miembro: React.FC<{x: number; y: number; a: [number, number]; l1: number; l2: number; w: number; c: string; s: string; sw: number; fin: (ang: number) => React.ReactNode}> = ({x, y, a, l1, l2, w, c, s, sw, fin}) => {
	const [x1, y1] = punto(x, y, a[0], l1);
	const [x2, y2] = punto(x1, y1, a[0] + a[1], l2);
	const d = `M${x},${y} L${x1},${y1} L${x2},${y2}`;
	const st = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<g>
			<g transform={`translate(${x2},${y2}) rotate(${-(a[0] + a[1])})`}>{fin(a[0] + a[1])}</g>
			<path d={d} {...st} stroke={O} strokeWidth={w + sw * 2} />
			<path d={d} {...st} stroke={s} strokeWidth={w} />
			<path d={d} {...st} stroke={c} strokeWidth={w * 0.62} transform={`translate(${w * 0.15},${-w * 0.08})`} />
		</g>
	);
};

/** Personaje articulado. Origen: cadera. Altura aprox. 560. */
export const Personaje: React.FC<{l: Look; t: number; pose?: Pose; cara?: Cara; giro?: number; seed?: number; sw?: number; atras?: boolean; mano?: React.ReactNode; manoAbierta?: boolean; luz?: string}> = ({l, t, pose = {}, cara, giro = 0.5, seed = 0, sw = 7, atras, mano, manoAbierta, luz}) => {
	const p = {...PARADO, ...pose};
	const resp = osc(t, 0.45, 2.5, seed);
	const hx = 27 * (1 - giro * 0.55);
	const sx = 56 * (1 - giro * 0.6);
	const pie = (ang: number) => (
		<g transform={`rotate(${ang * 0.55})`}>
			<path d="M-24,-18 L20,-18 C26,2 58,2 62,24 L62,32 L-26,32 C-30,14 -28,0 -24,-18Z" fill={l.bota} stroke={O} strokeWidth={sw} strokeLinejoin="round" />
			<path d="M-26,24 H62" stroke={O} strokeWidth={sw * 0.8} />
			<path d="M8,-4 Q22,4 34,8" stroke="#fff" opacity={0.25} strokeWidth={sw * 0.8} strokeLinecap="round" fill="none" />
		</g>
	);
	const manoS = (abierta?: boolean) => () => (
		<g>
			{abierta ? (
				<g>
					{[-26, -9, 8, 25].map((a, i) => (
						<g key={i} transform={`rotate(${a} 0 10)`}>
							<path d="M0,18 V44" stroke={O} strokeWidth={11 + sw * 1.7} strokeLinecap="round" />
							<path d="M0,18 V44" stroke={l.piel} strokeWidth={11} strokeLinecap="round" />
						</g>
					))}
				</g>
			) : null}
			<circle cx={0} cy={14} r={21} fill={l.piel} stroke={O} strokeWidth={sw} />
			<path d="M-10,20 Q-2,30 10,24" stroke={l.pielS} strokeWidth={sw * 0.8} fill="none" strokeLinecap="round" />
		</g>
	);
	const manga = l.top;
	const torso = `M${-sx - 16},-168 C${-sx - 22},-110 -52,-60 -48,14 L48,14 C52,-60 ${sx + 22},-110 ${sx + 16},-168 C${sx},-190 ${-sx},-190 ${-sx - 16},-168Z`;
	const id = React.useMemo(() => `c${uid++}`, []);
	return (
		<g transform={`translate(0,${p.y})`}>
			<Miembro x={-hx} y={0} a={p.piI} l1={92} l2={88} w={42} c={l.pant} s={l.pant} sw={sw} fin={pie} />
			<g transform={`rotate(${p.lean})`}>
				<Miembro x={-sx} y={-158 + resp} a={p.brI} l1={74} l2={66} w={32} c={l.topS} s={l.topS} sw={sw} fin={manoS(manoAbierta)} />
			</g>
			<Miembro x={hx} y={0} a={p.piD} l1={92} l2={88} w={42} c={l.pant} s="#00000055" sw={sw} fin={pie} />
			<g transform={`rotate(${p.lean})`}>
				<path d={`M-20,-200 V-160 H20 V-200Z`} fill={l.pielS} stroke={O} strokeWidth={sw} />
				<g transform={`translate(0,${resp * 0.4})`}>
					<clipPath id={id}><path d={torso} /></clipPath>
					<path d={torso} fill={l.top} />
					<g clipPath={`url(#${id})`}>
						<path d={`M-120,-200 L${-sx + 22},-200 C-14,-110 -30,-40 -8,30 L-120,30Z`} fill={l.topS} />
						{atras ? <path d="M0,-180 V20" stroke={l.topS} strokeWidth={sw} /> : null}
						{l.prenda === 'campera' && !atras ? (
							<g transform={`translate(${giro * 18},0)`}>
								<path d="M-20,-190 L4,-116 L28,-190Z" fill={l.piel === O ? O : '#f4ead6'} stroke={O} strokeWidth={sw * 0.8} />
								<path d="M4,-116 V20" stroke={O} strokeWidth={sw * 0.7} />
								<path d="M-26,-188 L-32,-150 L4,-112 M34,-188 L40,-150 L4,-112" fill="none" stroke={O} strokeWidth={sw * 0.8} />
								<path d="M18,-60 H44 V-30 H18Z" fill={l.topS} stroke={O} strokeWidth={sw * 0.6} />
							</g>
						) : null}
						{l.prenda === 'sueter' ? (
							<g><path d="M-80,-120 H80 M-80,-96 H80" stroke="#f2ead8" strokeWidth={11} /><path d="M-60,2 H60" stroke={O} strokeWidth={sw * 0.6} /></g>
						) : null}
						{l.prenda === 'uniforme' ? (
							<g transform={`translate(${giro * 12},0)`}>
								<path d="M0,-180 V20" stroke={O} strokeWidth={sw * 0.7} />
								{[-140, -105, -70].map((y) => <circle key={y} cx={10} cy={y} r={4.5} fill="#b9b08a" stroke={O} strokeWidth={2} />)}
								<path d="M-90,-34 H90 V-10 H-90Z" fill="#2c2622" stroke={O} strokeWidth={sw * 0.6} />
								<path d="M-60,-190 L50,-30" stroke="#2c2622" strokeWidth={12} />
							</g>
						) : null}
						{l.prenda === 'abrigo' ? (<path d="M0,-150 V20 M-22,-190 L0,-150 L22,-190" fill="none" stroke={O} strokeWidth={sw * 0.8} />) : null}
						{luz ? <path d={`M120,-200 L${sx - 2},-200 C40,-110 36,-40 34,30 L120,30Z`} fill={luz} opacity={0.6} /> : null}
					</g>
					<path d={torso} fill="none" stroke={O} strokeWidth={sw} strokeLinejoin="round" />
				</g>
				<g transform={`translate(${giro * 8},${-252 + resp}) rotate(${p.cabeza})`}>
					<Cabeza l={l} t={t} cara={cara} giro={giro} seed={seed} sw={sw} atras={atras} luz={luz} />
				</g>
				<Miembro x={sx} y={-158 + resp} a={p.brD} l1={74} l2={66} w={32} c={manga} s={l.topS} sw={sw} fin={(a) => (<g>{manoS(manoAbierta)()}{mano ? <g transform={`rotate(${a})`}>{mano}</g> : null}</g>)} />
			</g>
		</g>
	);
};

/** Ciclo de carrera; f = fase en radianes. */
export const correr = (f: number, amp = 1): Pose => {
	const s = Math.sin(f);
	const c = Math.cos(f);
	return {
		lean: 15 * amp,
		cabeza: -8 + s * 2,
		piD: [8 + 52 * s * amp, -(30 + 62 * Math.max(0, c)) * amp],
		piI: [8 - 52 * s * amp, -(30 + 62 * Math.max(0, -c)) * amp],
		brD: [-52 * s * amp - 6, 88],
		brI: [52 * s * amp - 6, 88],
		y: -Math.abs(c) * 20 * amp,
	};
};
