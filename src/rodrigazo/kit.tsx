import React, {createContext, useContext, useId} from 'react';
import timing from './timing.json';

/* ───────── tiempo ───────── */
export const FPS = 30;
export const DURATION = timing.duration;
export const LINES = timing.lines;
const line = (id: string) => LINES.find((l) => l.id === id)!;
export const S = (id: string) => line(id).start;
export const E = (id: string) => line(id).end;
/** Inicio (s) de la palabra n de una frase: ancla la animación a la voz. */
export const W = (id: string, n: number) => line(id).words[n].s;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Keyframes [[t, valor], ...] con suavizado. */
export const kf = (t: number, keys: [number, number][], ease = smooth) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		if (t < keys[i][0]) {
			const [a, va] = keys[i - 1];
			const [b, vb] = keys[i];
			return lerp(va, vb, ease((t - a) / (b - a)));
		}
	}
	return keys[keys.length - 1][1];
};
/** Aparición elástica 0→1 desde t0. */
export const pop = (t: number, t0: number, d = 0.45) => {
	const x = (t - t0) / d;
	if (x <= 0) return 0;
	if (x >= 1.6) return 1;
	return 1 - Math.exp(-5.5 * x) * Math.cos(9 * x);
};
export const wob = (t: number, hz: number, amp: number, ph = 0) => Math.sin(t * hz * 2 * Math.PI + ph) * amp;
export const rnd = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const shake = (t: number, t0: number, amp: number, d = 0.5) => {
	const k = t < t0 ? 0 : Math.max(0, 1 - (t - t0) / d);
	return [wob(t, 13, amp * k * k), wob(t, 17, amp * k * k, 1)] as const;
};
/** ¿Se está pronunciando algo? (para mover bocas) */
export const talking = (t: number) => {
	for (const l of LINES) for (const w of l.words) if (t >= w.s && t < w.e) return Math.abs(Math.sin((t - w.s) * 17)) * 0.75 + 0.2;
	return 0;
};

/* ───────── base ───────── */
export const INK = '#1c1226';
export const OUT = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
export const FONT = 'Baloo2';

type GP = {x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; o?: number; children?: React.ReactNode};
export const G: React.FC<GP> = ({x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, o = 1, children}) =>
	o <= 0 || s * sx === 0 ? null : (
		<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s * sy})`} opacity={o}>
			{children}
		</g>
	);

type CamV = {x: number; y: number; z: number; r: number};
const CamCtx = createContext<CamV>({x: 0, y: 0, z: 1, r: 0});
export const Cam: React.FC<Partial<CamV> & {t: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, r = 0, t, children}) => (
	<CamCtx.Provider value={{x: x + wob(t, 0.23, 5), y: y + wob(t, 0.31, 5, 1), z, r: r + wob(t, 0.17, 0.25)}}>{children}</CamCtx.Provider>
);
/** Capa con profundidad: d<1 = lejos (se mueve menos), d>1 = primer plano. */
export const L: React.FC<{d?: number; children: React.ReactNode}> = ({d = 1, children}) => {
	const c = useContext(CamCtx);
	return (
		<g transform={`translate(540 960) rotate(${c.r}) scale(${1 + (c.z - 1) * d}) translate(${-540 - c.x * d} ${-960 - c.y * d})`}>{children}</g>
	);
};
export const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, '');
export const Grad: React.FC<{id: string; stops: [number, string][]; x2?: number; y2?: number}> = ({id, stops, x2 = 0, y2 = 1}) => (
	<linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
		{stops.map(([o, c]) => (
			<stop key={o} offset={o} stopColor={c} />
		))}
	</linearGradient>
);
export const Sky: React.FC<{stops: [number, string][]}> = ({stops}) => {
	const id = useUid();
	return (
		<>
			<defs>
				<Grad id={id} stops={stops} />
			</defs>
			<rect x={-1500} y={-1500} width={4080} height={4920} fill={stops[0][1]} />
			<rect x={-1500} y={0} width={4080} height={1920} fill={`url(#${id})`} />
			<rect x={-1500} y={1919} width={4080} height={1500} fill={stops[stops.length - 1][1]} />
		</>
	);
};
export const Txt: React.FC<{
	x?: number; y?: number; size: number; fill?: string; stroke?: string; sw?: number; r?: number; s?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode;
}> = ({x = 0, y = 0, size, fill = '#fff', stroke = INK, sw = size * 0.2, r = 0, s = 1, anchor = 'middle', o = 1, children}) =>
	s <= 0 ? null : (
		<text
			transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fontFamily={FONT} fontWeight={800} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw}
			paintOrder="stroke" strokeLinejoin="round" textAnchor={anchor} dominantBaseline="central" opacity={o}
		>
			{children}
		</text>
	);
/** Haces de luz volumétrica. */
export const Rays: React.FC<{x: number; y: number; t: number; color?: string; o?: number; ang?: number; n?: number; len?: number; spread?: number}> = ({x, y, t, color = '#fff1b8', o = 0.3, ang = 0, n = 4, len = 1700, spread = 14}) => {
	const id = useUid();
	return (
		<g transform={`translate(${x} ${y}) rotate(${ang})`}>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={color} stopOpacity={o} />
					<stop offset="1" stopColor={color} stopOpacity={0} />
				</linearGradient>
			</defs>
			{Array.from({length: n}).map((_, i) => (
				<path
					key={i} transform={`rotate(${(i - (n - 1) / 2) * spread + wob(t, 0.12, 2, i)})`} opacity={0.65 + wob(t, 0.35, 0.35, i * 2)}
					d={`M-24 0 L24 0 L${120 + 40 * rnd(i)} ${len} L${-120 - 40 * rnd(i + 5)} ${len}Z`} fill={`url(#${id})`}
				/>
			))}
		</g>
	);
};
export const Glow: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 0.6}) => {
	const id = useUid();
	return (
		<>
			<defs>
				<radialGradient id={id}>
					<stop offset="0" stopColor={c} stopOpacity={o} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
		</>
	);
};
export const Burst: React.FC<{x: number; y: number; r: number; n?: number; rot?: number; c1: string; c2?: string; line?: boolean}> = ({x, y, r, n = 14, rot = 0, c1, line: ln = true}) => {
	const p = Array.from({length: n * 2}).map((_, i) => {
		const a = (i / (n * 2)) * Math.PI * 2;
		const q = i % 2 ? r * 0.72 : r * (0.92 + 0.16 * rnd(i));
		return `${Math.cos(a) * q},${Math.sin(a) * q}`;
	});
	return r <= 0 ? null : <polygon transform={`translate(${x} ${y}) rotate(${rot})`} points={p.join(' ')} fill={c1} {...(ln ? OUT : {})} />;
};
/** Fondo radial de tensión para primeros planos. */
export const SpeedBg: React.FC<{t: number; a: string; b: string; cx?: number; cy?: number}> = ({t, a, b, cx = 540, cy = 800}) => (
	<>
		<rect x={-1500} y={-1500} width={4080} height={4920} fill={a} />
		<g transform={`translate(${cx} ${cy}) rotate(${t * 14})`}>
			{Array.from({length: 16}).map((_, i) => (
				<path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L-230 2300 L230 2300Z" fill={b} />
			))}
		</g>
		<Glow x={cx} y={cy} r={900} c="#fff3c4" o={0.55} />
	</>
);
/** Nube de humo en expansión. */
export const Smoke: React.FC<{x: number; y: number; t: number; t0: number; d?: number; n?: number; spread?: number; size?: number; c?: string; up?: number; seed?: number}> = ({x, y, t, t0, d = 1, n = 9, spread = 300, size = 110, c = '#fff', up = 0, seed = 0}) => {
	const k = (t - t0) / d;
	if (k <= 0 || k >= 1) return null;
	const ps = Array.from({length: n}).map((_, i) => {
		const a = rnd(i + seed) * Math.PI * 2;
		const q = easeOut(k) * spread * (0.35 + 0.65 * rnd(i + 20 + seed));
		return {x: x + Math.cos(a) * q, y: y + Math.sin(a) * q * 0.8 - up * k, r: size * (0.55 + 0.6 * rnd(i + 40 + seed)) * (1 - easeIn(k)) * Math.min(1, k * 8 + 0.3)};
	});
	return (
		<g>
			{ps.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r + 8} fill={INK} />)}
			{ps.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={c} />)}
			{ps.map((p, i) => <circle key={i} cx={p.x + p.r * 0.2} cy={p.y + p.r * 0.25} r={p.r * 0.6} fill={INK} opacity={0.09} />)}
		</g>
	);
};
export const Dust: React.FC<{t: number; c?: string; n?: number; vy?: number; o?: number}> = ({t, c = '#fff4cf', n = 22, vy = -25, o = 0.6}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const y = (((rnd(i) * 2100 + t * vy * (0.5 + rnd(i + 9))) % 2100) + 2100) % 2100;
			return <circle key={i} cx={rnd(i + 3) * 1200 - 60 + wob(t, 0.2, 30, i)} cy={y - 90} r={3 + 5 * rnd(i + 7)} fill={c} opacity={o * (0.4 + 0.6 * Math.abs(wob(t, 0.3, 1, i)))} />;
		})}
	</>
);
/** Cartel con el número clave. */
export const Badge: React.FC<{x: number; y: number; t: number; t0: number; txt: string; size?: number; c?: string; r?: number; fill?: string}> = ({x, y, t, t0, txt, size = 150, c = '#e5322d', r = -6, fill = '#fff'}) => {
	const k = pop(t, t0, 0.4);
	const w = txt.length * size * 0.56 + size * 0.5;
	return k <= 0 ? null : (
		<G x={x} y={y} s={k * (1 + wob(t, 1.2, 0.015))} r={r + (1 - k) * 18}>
			<rect x={-w / 2 + 10} y={-size * 0.62 + 14} width={w} height={size * 1.24} rx={size * 0.25} fill={INK} opacity={0.45} />
			<rect x={-w / 2} y={-size * 0.62} width={w} height={size * 1.24} rx={size * 0.25} fill={c} {...OUT} strokeWidth={10} />
			<rect x={-w / 2 + 16} y={-size * 0.52} width={w - 32} height={size * 0.3} rx={size * 0.14} fill="#fff" opacity={0.22} />
			<Txt y={size * 0.06} size={size} fill={fill}>{txt}</Txt>
		</G>
	);
};

/* ───────── personajes ───────── */
export type Look = {
	skin: string; hair: string; style: 'cap' | 'bald' | 'bun' | 'bob' | 'afro' | 'side'; top: string; bottom: string; shoes?: string;
	stache?: boolean; glasses?: boolean; suit?: string; tie?: string; sash?: boolean; overall?: string; dress?: boolean; cap?: string; lips?: string; wrinkles?: boolean; nose?: number; stripes?: string;
};
export const TITO: Look = {skin: '#f0b184', hair: '#4a2b1d', style: 'cap', top: '#f4e3c1', bottom: '#2f62a8', overall: '#3474c4', stache: true, cap: '#c8452f', nose: 1.25};
export const TITO_PJ: Look = {...TITO, style: 'side', overall: undefined, top: '#8ec5e8', bottom: '#8ec5e8', stripes: '#5b9bc7'};
export const RODRIGO: Look = {skin: '#f3c39c', hair: '#33262b', style: 'bald', top: '#fff', bottom: '#4b5068', suit: '#6a7090', tie: '#a3243b', glasses: true, nose: 1};
export const ISABEL: Look = {skin: '#f8d0ae', hair: '#8f5a2b', style: 'bun', top: '#efe6d8', bottom: '#efe6d8', dress: true, sash: true, lips: '#c23a4b', nose: 0.7};
export const EXTRAS: Look[] = [
	{skin: '#c98a5e', hair: '#1f1a20', style: 'afro', top: '#e8a92c', bottom: '#7b4a2e', nose: 1.1, stache: true},
	{skin: '#f6c7a0', hair: '#b5522a', style: 'bob', top: '#2ea58f', bottom: '#2ea58f', dress: true, lips: '#b8313f', nose: 0.7},
	{skin: '#e8a97c', hair: '#5a5560', style: 'bald', top: '#d9d2c4', bottom: '#4c5a4a', overall: '#6b8a5a', stache: true, nose: 1.4},
	{skin: '#f0b98f', hair: '#3b2434', style: 'bun', top: '#c85a8b', bottom: '#c85a8b', dress: true, lips: '#a92c4a', nose: 0.8},
	{skin: '#d99a6c', hair: '#2a1d1a', style: 'cap', top: '#e9e0cf', bottom: '#3d4660', overall: '#4d5b86', cap: '#e3b23a', nose: 1.2},
	{skin: '#f4c19a', hair: '#6b4226', style: 'side', top: '#d8572f', bottom: '#4a3a63', nose: 1},
];
export type Pose = {
	aL?: [number, number]; aR?: [number, number]; lL?: [number, number]; lR?: [number, number]; lean?: number; head?: number; bob?: number;
	mouth?: number; curve?: number; mw?: number; brow?: number; look?: [number, number]; wide?: number; lid?: number; sweat?: number; tear?: number; hatY?: number;
	holdL?: React.ReactNode; holdR?: React.ReactNode; backL?: boolean; backR?: boolean;
};
/** Extremidad de dos segmentos. Ángulos absolutos: 0=abajo, 90=afuera, 180=arriba. */
const limb = (x: number, y: number, side: number, a: [number, number], l1: number, l2: number) => {
	const p = (q: number) => (q * Math.PI) / 180;
	const ex = x + side * Math.sin(p(a[0])) * l1, ey = y + Math.cos(p(a[0])) * l1;
	const hx = ex + side * Math.sin(p(a[1])) * l2, hy = ey + Math.cos(p(a[1])) * l2;
	return {d: `M${x} ${y} Q${ex} ${ey} ${(ex + hx) / 2} ${(ey + hy) / 2} T${hx} ${hy}`, dd: `M${x} ${y} L${ex} ${ey} L${hx} ${hy}`, hx, hy, ex, ey};
};
const Limb: React.FC<{d: string; w: number; c: string; hi?: string}> = ({d, w, c}) => (
	<>
		<path d={d} fill="none" stroke={INK} strokeWidth={w + 14} strokeLinecap="round" strokeLinejoin="round" />
		<path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
		<path d={d} fill="none" stroke="#000" opacity={0.12} strokeWidth={w * 0.4} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${w * 0.24} 3)`} />
	</>
);
export const Mouth: React.FC<{open?: number; curve?: number; w?: number; lips?: string}> = ({open = 0, curve = 0, w = 1, lips}) => {
	const id = useUid();
	const a = 30 * w;
	if (open < 0.06) return <path d={`M${-a} ${-curve * 7} Q0 ${curve * 17} ${a} ${-curve * 7}`} fill="none" {...OUT} stroke={lips ?? INK} strokeWidth={lips ? 10 : 8} />;
	const h = 12 + open * 46;
	const d = `M${-a} ${-curve * 8} Q0 ${-6 - (curve < 0 ? 14 : 0)} ${a} ${-curve * 8} Q${a * 0.95} ${h} 0 ${h} Q${-a * 0.95} ${h} ${-a} ${-curve * 8}Z`;
	return (
		<>
			<defs><clipPath id={id}><path d={d} /></clipPath></defs>
			<path d={d} fill="#5b1020" />
			<g clipPath={`url(#${id})`}>
				<ellipse cx={0} cy={h + 4} rx={a * 0.7} ry={h * 0.42} fill="#ee6a6f" />
				<rect x={-a} y={-24} width={a * 2} height={14 + 14 + open * 4} fill="#fff" />
			</g>
			<path d={d} fill="none" {...OUT} stroke={lips ?? INK} />
		</>
	);
};
export const Eyes: React.FC<{t: number; look?: [number, number]; wide?: number; lid?: number; brow?: number; gap?: number; s?: number; skin: string; seed?: number; browC?: string}> = ({t, look = [0, 0], wide = 0, lid = 0, brow = 0, gap = 33, s = 1, skin, seed = 0, browC = INK}) => {
	const id = useUid();
	const bt = (t + seed * 1.37) % 2.9;
	const l = Math.max(lid, wide > 0.6 ? 0 : bt < 0.14 ? 1 - Math.abs(bt - 0.07) / 0.07 : 0);
	const rx = 24 * (1 + wide * 0.22), ry = 29 * (1 + wide * 0.32);
	return (
		<g transform={`scale(${s})`}>
			{[-1, 1].map((q) => (
				<g key={q} transform={`translate(${q * gap} 0)`}>
					{l > 0.9 ? (
						<path d={`M${-rx} 4 Q0 ${rx * 0.75} ${rx} 4`} fill="none" {...OUT} />
					) : (
						<>
							<defs><clipPath id={`${id}${q}`}><ellipse rx={rx} ry={ry} /></clipPath></defs>
							<ellipse rx={rx} ry={ry} fill="#fff" />
							<g clipPath={`url(#${id}${q})`}>
								<circle cx={look[0] * 11 - q * 2} cy={look[1] * 13 + 2} r={11 - wide * 3.5} fill={INK} />
								<circle cx={look[0] * 11 - q * 2 - 4} cy={look[1] * 13 - 3} r={3.6} fill="#fff" />
								{l > 0 && <rect x={-40} y={-ry - 6} width={80} height={(ry * 2 + 6) * l + 3} fill={skin} stroke={INK} strokeWidth={6} />}
							</g>
							<ellipse rx={rx} ry={ry} fill="none" {...OUT} strokeWidth={7} />
						</>
					)}
					{/* brow: +1 preocupado, -1 enojado */}
					<path d={`M${-q * 22} ${-ry - 13 - brow * 9 - wide * 6} L${q * 24} ${-ry - 13 + brow * 9 - wide * 6}`} fill="none" stroke={browC} strokeWidth={11} strokeLinecap="round" />
				</g>
			))}
		</g>
	);
};
export const Head: React.FC<{look: Look; p: Pose; t: number; seed?: number}> = ({look: k, p, t, seed = 0}) => {
	const id = useUid();
	const face = 'M-80 -30 C-84 -104 84 -104 80 -30 C82 30 66 92 0 96 C-66 92 -82 30 -80 -30Z';
	const old = k.wrinkles;
	return (
		<g>
			{k.style === 'bob' && <path d="M-102 70 C-126 -40 -110 -134 0 -136 C110 -134 126 -40 102 70 C80 92 60 70 60 40 L-60 40 C-60 70 -80 92 -102 70Z" fill={k.hair} {...OUT} />}
			{k.style === 'afro' && <circle cx={0} cy={-46} r={122} fill={k.hair} {...OUT} />}
			{k.style === 'bun' && (<><ellipse cx={0} cy={-128} rx={56} ry={44} fill={k.hair} {...OUT} /><path d="M-94 20 C-122 -60 -92 -134 0 -134 C92 -134 122 -60 94 20Z" fill={k.hair} {...OUT} /></>)}
			{[-1, 1].map((q) => (<g key={q}><ellipse cx={q * 82} cy={2} rx={17} ry={23} fill={k.skin} {...OUT} /><path d={`M${q * 86} -6 Q${q * 76} 2 ${q * 84} 12`} fill="none" stroke={INK} strokeWidth={4} opacity={0.5} /></g>))}
			<defs><clipPath id={id}><path d={face} /></clipPath></defs>
			<path d={face} fill={k.skin} />
			<g clipPath={`url(#${id})`}>
				<path d="M34 -130 C70 -40 70 40 -30 110 L130 130 L130 -130Z" fill="#7a2a3a" opacity={0.16} />
				<ellipse cx={-52} cy={40} rx={20} ry={13} fill="#f0605a" opacity={0.32} /><ellipse cx={52} cy={40} rx={20} ry={13} fill="#f0605a" opacity={0.32} />
				{(k.style === 'side' || k.style === 'cap') && <path d="M-90 -14 C-70 -40 -66 -70 -30 -76 C20 -70 60 -76 74 -40 L90 -14 L110 -130 L-110 -130Z" fill={k.hair} />}
				{k.style === 'bald' && (<><path d="M-92 14 L-64 -4 C-62 -40 -60 -60 -52 -76 L-120 -90Z" fill={k.hair} /><path d="M92 14 L64 -4 C62 -40 60 -60 52 -76 L120 -90Z" fill={k.hair} /><path d="M-54 -78 C-20 -66 30 -72 54 -78 L40 -120 L-40 -120Z" fill={k.hair} /></>)}
				{(k.style === 'bun' || k.style === 'bob') && <path d="M-92 -6 C-78 -60 -30 -62 6 -84 C30 -56 78 -50 92 -6 L110 -130 L-110 -130Z" fill={k.hair} />}
				{k.style === 'afro' && <path d="M-92 -20 C-60 -70 60 -70 92 -20 L110 -130 L-110 -130Z" fill={k.hair} />}
			</g>
			<path d={face} fill="none" {...OUT} />
			{old && <path d="M-30 -62 Q0 -70 30 -62 M-24 -50 Q0 -56 24 -50 M-66 18 q-8 6 -10 14 M66 18 q8 6 10 14" fill="none" stroke={INK} strokeWidth={4} opacity={0.4} strokeLinecap="round" />}
			<g transform="translate(0 -12)"><Eyes t={t} seed={seed} look={p.look} wide={p.wide} lid={p.lid} brow={p.brow} skin={k.skin} browC={old ? '#cfcad2' : k.style === 'bald' || k.style === 'afro' ? INK : k.hair} /></g>
			{k.glasses && (<g fill="#bfe6ff" fillOpacity={0.22} {...OUT} strokeWidth={9}><rect x={-72} y={-46} width={66} height={64} rx={20} /><rect x={6} y={-46} width={66} height={64} rx={20} /><path d="M-6 -20 L6 -20 M-72 -22 L-88 -14 M72 -22 L88 -14" /></g>)}
			<g transform={`translate(0 ${k.stache ? 58 : 52})`}><Mouth open={p.mouth} curve={p.curve} w={p.mw} lips={k.lips} /></g>
			{k.stache && <path d="M0 34 C-18 24 -48 32 -58 54 C-40 60 -14 58 0 48 C14 58 40 60 58 54 C48 32 18 24 0 34Z" fill={k.hair} {...OUT} strokeWidth={6} />}
			<path d={`M${-13 * (k.nose ?? 1)} 24 Q${-20 * (k.nose ?? 1)} ${42 * (k.nose ?? 1) - 6} 0 ${40 * (k.nose ?? 1) - 4} Q${20 * (k.nose ?? 1)} ${42 * (k.nose ?? 1) - 6} ${13 * (k.nose ?? 1)} 24`} fill={k.skin} {...OUT} strokeWidth={7} />
			{k.style === 'cap' && (
				<g transform={`translate(0 ${p.hatY ?? 0})`}>
					<path d="M-92 -44 C-104 -138 104 -138 92 -44 C50 -62 -50 -62 -92 -44Z" fill={k.cap} {...OUT} />
					<path d="M30 -112 C76 -100 92 -74 88 -48 C76 -54 60 -58 44 -60Z" fill="#000" opacity={0.18} />
					<path d="M-96 -42 C-60 -78 60 -78 96 -42 C70 -30 -70 -30 -96 -42Z" fill={k.cap} {...OUT} />
				</g>
			)}
			{(p.sweat ?? 0) > 0 && [0, 1].map((i) => {
				const q = (t * 1.3 + i * 0.5) % 1;
				return <path key={i} transform={`translate(${i ? 96 : -100} ${-70 + q * 90}) scale(${1.1 * Math.sin(q * Math.PI) * (p.sweat ?? 1)})`} d="M0 -20 C14 0 14 14 0 16 C-14 14 -14 0 0 -20Z" fill="#7fd4ff" {...OUT} strokeWidth={5} />;
			})}
		</g>
	);
};
/** Origen en los pies. Altura ≈ 620. */
export const Char: React.FC<{look: Look; p?: Pose; t: number; seed?: number; bust?: boolean}> = ({look: k, p = {}, t, seed = 0, bust}) => {
	const id = useUid();
	const br = wob(t, 0.45, 3, seed);
	const by = (p.bob ?? 0) + br;
	const sleeve = k.suit ?? k.top;
	const aL = limb(-68, -372, -1, p.aL ?? [14 + wob(t, 0.4, 3, seed), 6], 92, 88);
	const aR = limb(68, -372, 1, p.aR ?? [14 + wob(t, 0.4, 3, seed + 1), 6], 92, 88);
	const lL = limb(-34, -196, -1, p.lL ?? [2, 0], 92, 82);
	const lR = limb(34, -196, 1, p.lR ?? [2, 0], 92, 82);
	const torso = k.dress
		? 'M-58 -402 C-80 -396 -84 -360 -72 -320 C-62 -290 -64 -270 -76 -230 L-104 -130 C-60 -108 60 -108 104 -130 L76 -230 C64 -270 62 -290 72 -320 C84 -360 80 -396 58 -402Z'
		: 'M-58 -402 C-92 -394 -96 -350 -90 -300 L-82 -178 C-40 -160 40 -160 82 -178 L90 -300 C96 -350 92 -394 58 -402Z';
	const Arm = ({a, h, s}: {a: ReturnType<typeof limb>; h?: React.ReactNode; s: number}) => (
		<g>
			<Limb d={a.dd} w={38} c={sleeve} />
			<g transform={`translate(${a.hx} ${a.hy})`}>
				{h}
				<circle r={25} fill={k.skin} {...OUT} />
				<path d={`M${s * -8} -20 q${s * -18} -8 ${s * -16} 12`} fill={k.skin} {...OUT} strokeWidth={7} />
			</g>
		</g>
	);
	return (
		<g transform={`rotate(${p.lean ?? 0})`}>
			{!bust && [lL, lR].map((l, i) => (
				<g key={i}>
					<Limb d={l.dd} w={k.dress ? 26 : 44} c={k.dress ? k.skin : k.bottom} />
					<path transform={`translate(${l.hx} ${l.hy})`} d={`M-22 ${-4} C-24 26 -30 26 ${i ? -20 : -46} 26 L${i ? 46 : 20} 26 C${i ? 50 : 30} 6 22 0 22 -8Z`} fill={k.shoes ?? '#3a2530'} {...OUT} />
				</g>
			))}
			<g transform={`translate(0 ${by})`}>
				{p.backL && <Arm a={aL} h={p.holdL} s={-1} />}
				{p.backR && <Arm a={aR} h={p.holdR} s={1} />}
				<path d="M-22 -430 L-22 -390 L22 -390 L22 -430Z" fill={k.skin} {...OUT} />
				<defs><clipPath id={id}><path d={torso} /></clipPath></defs>
				<path d={torso} fill={k.suit ?? k.top} />
				<g clipPath={`url(#${id})`}>
					{k.stripes && [-60, -20, 20, 60].map((x) => <rect key={x} x={x - 6} y={-410} width={12} height={260} fill={k.stripes} />)}
					{k.stripes && <path d="M0 -400 L0 -160" stroke={INK} strokeWidth={5} />}
					{k.overall && (<><path d="M-54 -420 L-54 -320 L-100 -290 L-100 -150 L100 -150 L100 -290 L54 -320 L54 -420 L30 -420 L30 -330 L-30 -330 L-30 -420Z" fill={k.overall} stroke={INK} strokeWidth={6} /><rect x={-28} y={-300} width={56} height={44} rx={8} fill={k.overall} stroke={INK} strokeWidth={5} /><circle cx={-42} cy={-326} r={8} fill="#ffd54a" stroke={INK} strokeWidth={4} /><circle cx={42} cy={-326} r={8} fill="#ffd54a" stroke={INK} strokeWidth={4} /></>)}
					{k.suit && (<><path d="M-34 -410 L0 -290 L34 -410Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M-9 -396 L9 -396 L14 -320 L0 -296 L-14 -320Z" fill={k.tie} stroke={INK} strokeWidth={5} /><path d="M-40 -410 L-52 -350 L0 -288 L0 -150 M40 -410 L52 -350 L0 -288" fill="none" stroke={INK} strokeWidth={6} /><circle cx={12} cy={-246} r={6} fill={INK} /><circle cx={12} cy={-210} r={6} fill={INK} /></>)}
					{k.sash && (<><path d="M-90 -400 L-44 -420 L90 -200 L60 -170Z" fill="#74c0ec" /><path d="M-78 -394 L-58 -404 L82 -190 L68 -180Z" fill="#fff" /><circle cx={6} cy={-284} r={11} fill="#ffd54a" /></>)}
					<path d="M30 -420 C56 -330 40 -240 0 -100 L140 -100 L140 -420Z" fill="#20104a" opacity={0.17} />
				</g>
				<path d={torso} fill="none" {...OUT} />
				{k.dress && <path d="M-26 -400 Q0 -380 26 -400" fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="1 14" strokeLinecap="round" />}
				<g transform={`translate(0 -420) rotate(${(p.head ?? 0) + wob(t, 0.37, 1.2, seed)}) translate(0 -84)`}><Head look={k} p={p} t={t} seed={seed} /></g>
				{!p.backL && <Arm a={aL} h={p.holdL} s={-1} />}
				{!p.backR && <Arm a={aR} h={p.holdR} s={1} />}
			</g>
		</g>
	);
};
/** Caminata frontal estilizada. */
export const walk = (t: number, hz = 1.8): Pose => {
	const s = Math.sin(t * hz * 2 * Math.PI);
	return {lL: [s > 0 ? 26 * s : 4, s > 0 ? -30 * s : 0], lR: [s < 0 ? -26 * s : 4, s < 0 ? 30 * s : 0], aL: [18 - 20 * s, 10 + 25 * s], aR: [18 + 20 * s, 10 - 25 * s], bob: -Math.abs(Math.cos(t * hz * 2 * Math.PI)) * 10, lean: s * 2};
};

type Toon = {t: number; p?: Pose; run?: number; seed?: number};
const toonLimbs = (t: number, run: number, w: number, y0: number, h: number) => {
	const s = Math.sin(t * run * 2 * Math.PI) * (run ? 1 : 0);
	return [
		`M${-w} ${y0} L${-w - 6 + s * 34} ${y0 + h / 2} L${-w + s * 40 + (s < 0 ? -22 : 0)} ${y0 + h - (s > 0 ? s * 22 : 0)}`,
		`M${w} ${y0} L${w + 6 - s * 34} ${y0 + h / 2} L${w - s * 40 + (s > 0 ? -22 : 0)} ${y0 + h + (s < 0 ? s * 22 : 0)}`,
	];
};
const Stick: React.FC<{d: string; c?: string; w?: number}> = ({d, c = INK, w = 13}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
/** SUELDO: el sobre de la quincena. Origen en los pies, alto ≈ 330. */
export const Sueldo: React.FC<Toon & {tag?: string}> = ({t, p = {}, run = 0, seed = 0, tag}) => {
	const [l, r] = toonLimbs(t, run, 46, -76, 70);
	const aL = limb(-124, -170, -1, p.aL ?? [30, 20], 52, 50), aR = limb(124, -170, 1, p.aR ?? [30, 20], 52, 50);
	const id = useUid();
	return (
		<g transform={`rotate(${p.lean ?? 0}) translate(0 ${(p.bob ?? 0) + (run ? -Math.abs(Math.sin(t * run * 2 * Math.PI)) * 12 : wob(t, 0.6, 2))})`}>
			<Stick d={l} /><Stick d={r} />
			{[l, r].map((d, i) => { const q = d.split('L').pop()!.trim().split(' ').map(Number); return <ellipse key={i} cx={q[0] + 8} cy={q[1]} rx={26} ry={14} fill="#a33d2a" {...OUT} strokeWidth={6} />; })}
			<defs><Grad id={id} stops={[[0, '#f7dca4'], [1, '#dba75c']]} /></defs>
			<rect x={-92} y={-322} width={150} height={90} rx={6} fill="#9ed0a0" {...OUT} strokeWidth={6} transform="rotate(-5)" />
			<rect x={-50} y={-326} width={150} height={90} rx={6} fill="#f3b6a4" {...OUT} strokeWidth={6} transform="rotate(4)" />
			<rect x={-130} y={-276} width={260} height={204} rx={18} fill={`url(#${id})`} {...OUT} />
			<path d="M-126 -268 L0 -206 L126 -268" fill="none" stroke={INK} strokeWidth={6} opacity={0.35} />
			<path d="M80 -272 Q112 -170 40 -76 L112 -76 Q126 -78 126 -92 L126 -262Z" fill="#7a3a10" opacity={0.18} />
			<g transform="translate(0 -208)"><Eyes t={t} seed={seed} look={p.look} wide={p.wide} lid={p.lid} brow={p.brow} skin="#edc684" gap={36} /></g>
			<g transform="translate(0 -153) scale(1 .72)"><Mouth open={p.mouth} curve={p.curve} w={p.mw ?? 0.9} /></g>
			{(p.sweat ?? 0) > 0 && [0, 1, 2].map((i) => { const q = (t * 1.5 + i / 3) % 1; return <path key={i} transform={`translate(${[-130, 138, 100][i] + (i ? 40 : -40) * q} ${-280 + q * 60}) scale(${1.2 * Math.sin(q * Math.PI)})`} d="M0 -20 C14 0 14 14 0 16 C-14 14 -14 0 0 -20Z" fill="#7fd4ff" {...OUT} strokeWidth={5} />; })}
			<Stick d={aL.dd} /><Stick d={aR.dd} />
			<circle cx={aL.hx} cy={aL.hy} r={17} fill="#fff" {...OUT} strokeWidth={7} /><circle cx={aR.hx} cy={aR.hy} r={17} fill="#fff" {...OUT} strokeWidth={7} />
			<Txt y={-90} size={36} fill="#a33d2a" stroke="none" sw={0}>{tag ?? 'SUELDO'}</Txt>
		</g>
	);
};
/** DÓLAR: billete canchero con lentes. Origen al centro. */
export const Dolar: React.FC<Toon> = ({t, p = {}, seed = 0}) => {
	const id = useUid();
	const w = (x: number, o = 0) => wob(t, 1.6, 9, x / 70 + o);
	const X = [-190, -95, 0, 95, 190];
	const top = X.map((x) => `${x} ${-100 + w(x)}`), bot = [...X].reverse().map((x) => `${x} ${100 + w(x)}`);
	const d = `M${top.join(' L')} L${bot.join(' L')}Z`;
	const aL = limb(-186, 10, -1, p.aL ?? [120, 160], 62, 58), aR = limb(186, 10, 1, p.aR ?? [120, 160], 62, 58);
	const k = wob(t, 3, 14);
	return (
		<g>
			<Stick d={`M-60 100 L-76 ${150 + k} L-60 ${196 + k}`} /><Stick d={`M60 100 L76 ${150 - k} L60 ${196 - k}`} />
			<ellipse cx={-52} cy={200 + k} rx={28} ry={15} fill={INK} /><ellipse cx={68} cy={200 - k} rx={28} ry={15} fill={INK} />
			<defs><Grad id={id} x2={1} stops={[[0, '#8fdc8a'], [0.5, '#4fb765'], [1, '#2d8a55']]} /></defs>
			<path d={d} fill={`url(#${id})`} {...OUT} strokeWidth={10} />
			<path d={`M-168 ${-78 + w(-168)} L0 ${-78 + w(0)} L168 ${-78 + w(168)} L168 ${78 + w(168)} L0 ${78 + w(0)} L-168 ${78 + w(-168)}Z`} fill="none" stroke="#e6ffd9" strokeWidth={6} opacity={0.7} strokeLinejoin="round" />
			<circle r={74} fill="#d8f7c8" {...OUT} strokeWidth={7} />
			{[-1, 1].map((q) => <Txt key={q} x={q * 126} y={w(q * 126)} size={76} fill="#fff" sw={13}>$</Txt>)}
			{p.wide ? <g transform="translate(0 -14)"><Eyes t={t} seed={seed} wide={p.wide} brow={p.brow} skin="#d8f7c8" gap={27} s={0.95} /></g> : (
				<g><path d="M-68 -34 L68 -34 L62 -2 Q34 16 8 -14 L-8 -14 Q-34 16 -62 -2Z" fill={INK} /><path d="M-50 -26 l18 0 l-14 16z M18 -26 l18 0 l-14 16z" fill="#fff" opacity={0.55} /></g>
			)}
			<g transform="translate(0 30)"><Mouth open={p.mouth ?? 0.4} curve={p.curve ?? 1} w={0.95} /></g>
			<Stick d={aL.dd} /><Stick d={aR.dd} />
			<circle cx={aL.hx} cy={aL.hy} r={19} fill="#fff" {...OUT} /><circle cx={aR.hx} cy={aR.hy} r={19} fill="#fff" {...OUT} />
		</g>
	);
};
/** INFLACIÓN: el monstruo que se instala. Origen en la base, alto ≈ 520. */
export const Monster: React.FC<Toon & {puff?: number}> = ({t, p = {}, puff = 0, seed = 0}) => {
	const id = useUid();
	const b = 1 + wob(t, 0.7, 0.02) + puff * 0.1;
	const aL = limb(-170, -210, -1, p.aL ?? [40, 20], 96, 90), aR = limb(170, -210, 1, p.aR ?? [40, 20], 96, 90);
	const body = 'M-190 0 C-250 -120 -220 -330 -130 -400 C-70 -450 70 -450 130 -400 C220 -330 250 -120 190 0 C120 26 -120 26 -190 0Z';
	const Paw = ({a}: {a: ReturnType<typeof limb>}) => (<><Limb d={a.dd} w={48} c="#d8352f" /><circle cx={a.hx} cy={a.hy} r={38} fill="#e84a3a" {...OUT} />{[-20, 0, 20].map((x) => <path key={x} d={`M${a.hx + x - 7} ${a.hy + 26} l7 20 l7 -20z`} fill="#fff" {...OUT} strokeWidth={4} />)}</>);
	return (
		<g transform={`rotate(${p.lean ?? 0}) scale(${b} ${2 - b})`}>
			<defs><Grad id={id} stops={[[0, '#ff6a3d'], [0.6, '#dd2f33'], [1, '#96183a']]} /><clipPath id={`${id}c`}><path d={body} /></clipPath></defs>
			<path d="M-120 -390 C-190 -430 -190 -500 -150 -530 C-150 -480 -110 -450 -70 -430Z" fill="#ffd98a" {...OUT} /><path d="M120 -390 C190 -430 190 -500 150 -530 C150 -480 110 -450 70 -430Z" fill="#ffd98a" {...OUT} />
			<path d={body} fill={`url(#${id})`} />
			<g clipPath={`url(#${id}c)`}><path d="M90 -460 C200 -300 160 -80 40 40 L300 40 L300 -460Z" fill="#3a0830" opacity={0.25} /><ellipse cx={-10} cy={-40} rx={130} ry={110} fill="#ffb37a" opacity={0.55} /><ellipse cx={-120} cy={-340} rx={40} ry={24} fill="#fff" opacity={0.3} transform="rotate(-40 -120 -340)" /></g>
			<path d={body} fill="none" {...OUT} strokeWidth={10} />
			<g transform="translate(0 -290) scale(1.5)"><Eyes t={t} seed={seed} look={p.look} wide={p.wide} lid={p.lid} brow={p.brow ?? -1} skin="#ea4a38" gap={36} /></g>
			<g transform="translate(0 -205)">
				<path d={`M-100 -6 Q0 30 100 -6 Q90 ${50 + (p.mouth ?? 0.4) * 70} 0 ${54 + (p.mouth ?? 0.4) * 70} Q-90 ${50 + (p.mouth ?? 0.4) * 70} -100 -6Z`} fill="#4a0a1e" {...OUT} />
				{[-74, -42, -10, 22, 54].map((x, i) => <path key={x} d={`M${x} ${[4, 11, 13, 12, 7][i]} l12 26 l12 -26z`} fill="#fff" stroke={INK} strokeWidth={4} />)}
			</g>
			<g transform={`translate(0 -52) rotate(${wob(t, 0.9, 5)})`}><path d="M-104 -34 L84 -34 L112 0 L84 34 L-104 34Z" fill="#ffe27a" {...OUT} strokeWidth={7} /><circle cx={86} cy={0} r={8} fill={INK} /><Txt x={-10} y={3} size={36} fill={INK} stroke="none" sw={0}>INFLACIÓN</Txt></g>
			<Paw a={aL} /><Paw a={aR} />
		</g>
	);
};
