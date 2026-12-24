import React from 'react';
import {
	Badge, Cam, Char, Dust, EXTRAS, FONT, G, Glow, Head, INK, L, Look, Monster, OUT, Pose, RODRIGO, Rays, S, Sky, Smoke, SpeedBg, Sueldo, TITO, Txt, W,
	clamp, easeIn, easeOut, kf, lerp, pop, rnd, shake, talking, walk, wob,
} from './kit';
import {Bedroom, SP} from './scenesA';

/* productos con cara */
const Item: React.FC<{k: number; t: number; face?: boolean}> = ({k, t, face}) => {
	const n = k % 4;
	return (
		<g>
			{n === 0 && <><path d="M-70 40 Q-90 -40 -40 -56 Q0 -76 40 -56 Q90 -40 70 40Z" fill="#e0a052" {...OUT} /><path d="M-36 -50 l10 24 M-2 -58 l8 26 M32 -52 l6 22" stroke="#8a4f22" strokeWidth={7} strokeLinecap="round" /></>}
			{n === 1 && <><path d="M-34 -70 L-34 -110 H34 V-70 Q50 -56 50 -30 V40 H-50 V-30 Q-50 -56 -34 -70Z" fill="#fff" {...OUT} /><rect x={-38} y={-124} width={76} height={26} rx={8} fill="#3a86d8" {...OUT} strokeWidth={6} /><path d="M26 -66 Q46 -40 40 36 H18Z" fill="#8a9ac0" opacity={0.35} /></>}
			{n === 2 && <><rect x={-52} y={-90} width={104} height={130} rx={10} fill="#d8402f" {...OUT} /><rect x={-52} y={-90} width={104} height={34} fill="#fff3dc" stroke={INK} strokeWidth={6} /><rect x={26} y={-52} width={22} height={88} fill="#000" opacity={0.15} /></>}
			{n === 3 && <><path d="M-50 -60 H50 L56 40 H-56Z" fill="#46a86a" {...OUT} /><ellipse cy={-60} rx={50} ry={16} fill="#8fe0a4" {...OUT} strokeWidth={6} /></>}
			{face && <g transform="translate(0 -14) scale(.5)"><path d="M-54 -14 h42 M12 -14 h42" {...OUT} strokeWidth={14} /><circle cx={-32} cy={2} r={11} fill={INK} /><circle cx={34} cy={2} r={11} fill={INK} /><path d={`M-30 30 Q6 ${50 + wob(t, 1.4, 6, k)} 40 20`} fill="none" {...OUT} strokeWidth={11} /></g>}
		</g>
	);
};

/* ── 7. Ascensor vs escalera ── */
export const S10: React.FC<SP> = ({t}) => {
	const t0 = S('asc1') - 0.1, a = W('asc1', 4), b = S('asc2'), c = W('asc2', 5);
	const up = kf(t, [[t0, 0], [a, 240], [c + 1.5, 1650]], (x) => x * x * 0.6 + x * 0.4);
	const st = (t - t0) * 0.62;
	const step = Math.floor(st), fr = st - step;
	const px = 560 + (step + Math.min(1, fr * 1.6)) * 92 - 60, py = 1390 - (step + clamp(fr * 2.2)) * 74 - Math.sin(clamp(fr * 2) * Math.PI) * 26;
	return (
		<Cam t={t} x={kf(t, [[t0, -240], [a, -200], [b + 0.35, 190], [c, 170], [c + 1.2, 0]])} y={kf(t, [[t0, 200], [a, 60], [b + 0.35, 250], [c, 230], [c + 1.2, 0]])} z={kf(t, [[t0, 1.45], [a, 1.4], [b + 0.35, 1.75], [c, 1.7], [c + 0.9, 1.0]])}>
			<L d={0.6}><Sky stops={[[0, '#1f3f6e'], [1, '#3a6a94']]} /></L>
			<L>
				{Array.from({length: 7}).map((_, f) => <g key={f}><rect x={440} y={1400 - f * 420 - 420} width={1200} height={400} fill={['#f2b36a', '#e8836a', '#c96a8c', '#8f6ab0'][f % 4]} stroke={INK} strokeWidth={8} /><rect x={440} y={1400 - f * 420 - 420} width={1200} height={130} fill="#fff" opacity={0.12} /><rect x={440} y={1400 - f * 420 - 22} width={1200} height={22} fill="#7a4a4a" {...OUT} strokeWidth={6} /><g transform={`translate(970 ${1400 - f * 420 - 280})`}><rect x={-54} y={-66} width={108} height={132} fill="#fff3dc" {...OUT} strokeWidth={8} /><Txt y={4} size={96} fill={INK} stroke="none" sw={0}>{f + 1}</Txt></g></g>)}
				{/* escalera */}
				<path d={`M500 1460 ${Array.from({length: 11}).map((_, i) => `L${520 + i * 92} ${1460 - i * 74} L${520 + i * 92} ${1386 - i * 74}`).join(' ')} L1700 ${1386 - 740} L1700 1460Z`} fill="#c9894f" {...OUT} strokeWidth={9} />
				{Array.from({length: 10}).map((_, i) => <g key={i}><path d={`M${520 + i * 92} ${1386 - i * 74} h92`} stroke="#ffe0a8" strokeWidth={12} /><path d={`M${566 + i * 92} ${1386 - i * 74} v-190`} stroke={INK} strokeWidth={9} opacity={0.75} /></g>)}
				<path d={`M540 ${1230} L1500 ${1230 - 772}`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M540 ${1230} L1500 ${1230 - 772}`} stroke="#d8402f" strokeWidth={10} strokeLinecap="round" />
				<G x={px} y={py} s={0.74}><Sueldo t={t} run={0.62} p={{lean: 10 + wob(t, 1.24, 4), sweat: 1, brow: 1, curve: -1, mouth: 0.5 + wob(t, 2.5, 0.3), lid: 0.35, look: [0.6, -0.9], aL: [40, 10], aR: [100, 130]}} /></G>
				{t > c && <Txt x={px - 10} y={py - 300} size={60} r={-6} s={pop(t, c)}>uff...</Txt>}
				{/* hueco del ascensor */}
				<rect x={90} y={-1900} width={330} height={3300} fill="#1b1f3a" {...OUT} strokeWidth={12} />{Array.from({length: 20}).map((_, i) => <path key={i} d={`M96 ${1400 - i * 160} H414`} stroke="#3a4470" strokeWidth={8} />)}
				<path d={`M225 -1900 V${1060 - up} M285 -1900 V${1060 - up}`} stroke="#c8d0e8" strokeWidth={8} />
				{Array.from({length: 8}).map((_, i) => <rect key={i} x={112 + rnd(i) * 280} y={1420 - up + rnd(i + 3) * 260} width={8} height={120 + rnd(i) * 160} rx={4} fill="#ffe27a" opacity={0.55} />)}
				<G x={255 + wob(t, 7, 2)} y={1390 - up}>
					<rect x={-150} y={-340} width={300} height={340} rx={16} fill="#ffe9b0" {...OUT} strokeWidth={11} /><Glow x={0} y={-290} r={190} c="#fff" o={0.9} /><rect x={-150} y={-340} width={300} height={56} rx={16} fill="#d8a52c" {...OUT} /><Txt y={-310} size={42}>PRECIOS ↑</Txt>
					<G x={-72} y={-58} s={0.95}><Item k={0} t={t} face /></G><G x={72} y={-58} s={1.05}><Item k={1} t={t} face /></G><G x={2} y={-122 + wob(t, 2, 4)} s={0.9}><Item k={2} t={t} face /></G>
					<path d="M-150 -210 H150 M-150 -14 H150" stroke={INK} strokeWidth={9} />
				</G>
				<rect x={-900} y={1400} width={2700} height={1200} fill="#4a3350" {...OUT} strokeWidth={10} />
				<rect x={-500} y={-1900} width={560} height={3310} fill="#a8504f" {...OUT} strokeWidth={10} />
			</L>
			<L d={1.2}><Dust t={t} /></L>
		</Cam>
	);
};

/* ── 8. Góndolas vacías ── */
export const S11: React.FC<SP> = ({t}) => {
	const t0 = S('gon') - 0.1, m = W('gon', 6), e = W('gon', 9);
	const gone = (i: number) => t0 + 0.35 + rnd(i + 2) * (m - t0 - 0.1);
	const price = t < m ? '$10' : t < W('gon', 7) ? '$14' : t < e - 0.05 ? '$19' : '$27';
	const [dx, dy] = shake(t, e, 24, 0.4);
	const grab = (ph: number): Pose => ({...walk(t + ph, 2.4), aL: [120 + wob(t, 2.4, 40, ph), 165], aR: [120 - wob(t, 2.4, 40, ph), 165], mouth: 0.6, brow: 1, wide: 0.5, curve: -1, sweat: 1});
	return (
		<Cam t={t} x={kf(t, [[t0, -140], [m - 0.1, 110], [m + 0.3, 0]]) + dx} y={kf(t, [[t0, 0], [m, 0], [m + 0.3, -110], [e + 0.8, -120]]) + dy} z={kf(t, [[t0, 1.18], [m - 0.1, 1.14], [m + 0.3, 1.32], [e, 1.36], [e + 0.2, 1.5]])}>
			<L d={0.8}>
				<Sky stops={[[0, '#ffe6b0'], [1, '#e8b87a']]} />
				{[0, 1, 2, 3].map((r) => (
					<g key={r}>
						<rect x={-260} y={310 + r * 230} width={1600} height={214} fill="#b5744a" stroke={INK} strokeWidth={7} /><rect x={-260} y={310 + r * 230} width={1600} height={60} fill="#3a1a2a" opacity={0.3} />
						{Array.from({length: 11}).map((_, i) => {
							const id = r * 11 + i, g = clamp((t - gone(id)) / 0.35);
							return g >= 1 && id % 17 !== 5 ? null : <G key={i} x={-170 + i * 142 + g * 60} y={476 + r * 230 - Math.sin(g * Math.PI) * 60 + (id % 17 === 5 ? 0 : g * 240)} r={id % 17 === 5 ? 0 : g * 80} s={id % 17 === 5 ? 0.92 : 0.92 * (1 - g * 0.5)}><Item k={id + r} t={t} /></G>;
						})}
						<rect x={-260} y={512 + r * 230} width={1600} height={30} fill="#fff3dc" {...OUT} strokeWidth={7} />
						{Array.from({length: 6}).map((_, i) => <rect key={i} x={-120 + i * 250} y={506 + r * 230} width={96} height={42} rx={6} fill={t > m ? '#e5322d' : '#ffe27a'} {...OUT} strokeWidth={5} />)}
						{Array.from({length: 6}).map((_, i) => <Txt key={i} x={-72 + i * 250} y={529 + r * 230} size={36} sw={0} stroke="none" fill={t > m ? '#fff' : INK}>{price}</Txt>)}
					</g>
				))}
				<rect x={-260} y={180} width={1600} height={120} fill="#2d7fb8" {...OUT} strokeWidth={10} /><Txt x={540} y={244} size={88}>ALMACÉN</Txt>
			</L>
			<L>
				<rect x={-700} y={1330} width={2600} height={1200} fill="#d8c3b0" {...OUT} />{Array.from({length: 16}).map((_, i) => <path key={i} d={`M${540 + (i - 8) * 130} 1334 L${540 + (i - 8) * 330} 2300`} stroke={INK} strokeWidth={5} opacity={0.18} />)}
				{t < m + 0.4 && [[0, -200, 1500, 0], [1, 1300, -1200, 3], [2, -520, 1500, 1]].map(([i, from, d, ph]) => <G key={i} x={from + ((t - t0) / 2) * d} y={1400 + i * 18} s={0.95}><Char look={EXTRAS[i + 1]} t={t} p={grab(ph)} seed={i} /></G>)}
				{/* almacenero con remarcadora */}
				{t > m - 0.25 && (
					<G x={kf(t, [[m - 0.25, 1400], [m + 0.15, 760]], easeOut)} y={1470} s={1.2}><Char look={{...EXTRAS[2], top: '#fff', overall: '#e9eef5', hair: '#3a2f38'}} t={t} seed={5} p={{mouth: 0.4, curve: 0.6, brow: 0.6, look: [-0.9, -0.3], aL: [96 + wob(t, 4, 22), 104 + wob(t, 4, 30)], aR: [30, 50], sweat: 0.7, holdL: <g><path d="M-80 -34 H20 V6 H6 L14 56 H-20 L-26 6 H-80Z" fill="#2f7fd0" {...OUT} /><rect x={-96} y={-26} width={26} height={24} fill="#ffe27a" {...OUT} strokeWidth={5} /></g>}} /></G>
				)}
				<G x={250} y={1470} s={1.08}><Char look={TITO} t={t} p={{wide: 0.9, brow: 1, mouth: t > m ? 0.9 : 0.4, curve: -1, look: [t > m ? 0.4 : wob(t, 1.2, 1), t > m ? -0.9 : 0], head: wob(t, 1, 5), sweat: 1, aL: [40, 150], aR: [30, 95], holdR: <g><path d="M-60 -10 H70 L54 70 H-44Z" fill="#c98a4a" {...OUT} /><path d="M-40 -10 Q4 -90 50 -10" fill="none" {...OUT} /></g>}} /></G>
			</L>
			<Badge x={540} y={kf(t, [[m, 640], [e, 600]])} t={t} t0={m} txt={price} size={kf(t, [[m, 150], [e, 210], [e + 0.12, 270]])} c="#e5322d" r={-6} />
			<L d={1.2}><Dust t={t} /></L>
		</Cam>
	);
};

/* ── 9. Huelga ── */
const Gear: React.FC<{x: number; y: number; r: number; a: number; c: string}> = ({x, y, r, a, c}) => (
	<g transform={`translate(${x} ${y}) rotate(${a})`}>
		{Array.from({length: 10}).map((_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.2} width={r * 0.32} height={r * 0.4} rx={6} fill={c} {...OUT} transform={`rotate(${i * 36})`} />)}
		<circle r={r} fill={c} {...OUT} strokeWidth={10} /><circle r={r * 0.62} fill="none" stroke={INK} strokeWidth={7} opacity={0.4} /><circle r={r * 0.26} fill={INK} /><path d={`M${-r * 0.8} ${-r * 0.3} A${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.2} ${-r * 0.82}`} fill="none" stroke="#fff" strokeWidth={12} opacity={0.35} strokeLinecap="round" />
	</g>
);
export const S12: React.FC<SP> = ({t}) => {
	const t0 = S('hue1') - 0.1, stop = W('hue1', 4);
	const ang = t < stop ? (t - t0) * 160 : (stop - t0) * 160 + 40 * easeOut(clamp((t - stop) / 0.5));
	const [dx, dy] = shake(t, stop, 22, 0.4);
	const dark = clamp((t - stop) * 4);
	return (
		<Cam t={t} x={dx} y={dy} z={kf(t, [[t0, 1.15], [stop, 1.02], [stop + 0.6, 1.1]])}>
			<L d={0.5}><Sky stops={[[0, '#33475e'], [0.7, '#56718a'], [1, '#39495c']]} />{[-40, 300, 640, 980].map((x) => <rect key={x} x={x} y={240} width={220} height={300} rx={8} fill="#ffdf9a" {...OUT} strokeWidth={11} opacity={0.95} />)}{[-40, 300, 640, 980].map((x) => <path key={x} d={`M${x + 110} 240 V540 M${x} 390 H${x + 220}`} stroke={INK} strokeWidth={8} />)}</L>
			<L d={0.75}><Rays x={400} y={300} t={t} ang={-18} o={0.4} /><Gear x={250} y={800} r={210} a={ang} c="#d8a52c" /><Gear x={655} y={690} r={150} a={-ang * 1.4 + 14} c="#8e9ab3" /><Gear x={910} y={930} r={170} a={ang * 1.24} c="#c8563a" />
				{t < stop + 0.2 && <Smoke x={980} y={420} t={t % 0.9} t0={0} d={0.9} n={6} spread={120} size={70} c="#d8d3dc" up={200} />}</L>
			<L>
				<rect x={-600} y={1160} width={2400} height={70} fill="#2b2230" {...OUT} />{Array.from({length: 12}).map((_, i) => <circle key={i} cx={-60 + i * 110} cy={1195} r={24} fill="#8e849c" {...OUT} strokeWidth={6} />)}
				{Array.from({length: 6}).map((_, i) => <G key={i} x={((i * 260 + ang * 2) % 1500) - 150} y={1118}><Item k={2} t={t} /></G>)}
				<rect x={-600} y={1400} width={2400} height={1000} fill="#3f3a50" {...OUT} />
				{[[0, 200, 4], [1, 540, -1], [2, 880, 0]].map(([i, x, l]) => <G key={i} x={x} y={1500} s={1.08}><Char look={l < 0 ? TITO : EXTRAS[l]} t={t} seed={i} p={t < stop ? {aL: [70 + wob(t, 2.5, 30, i), 110], aR: [70 - wob(t, 2.5, 30, i), 110], brow: 0.6, curve: -0.5, sweat: 1, bob: wob(t, 2.5, 6, i)} : {aL: [36, -62], aR: [36, -62], brow: -1, curve: -0.6, look: [0, 0], head: 0}} /></G>)}
				<rect x={-900} y={-900} width={3000} height={3800} fill="#1b1040" opacity={dark * 0.28} />
			</L>
			<Badge x={540} y={520} t={t} t0={stop} txt="¡BASTA!" size={150} c="#e5322d" />
		</Cam>
	);
};
const Banner: React.FC<{t: number; x: number; y: number; w: number; txt: string; c: string; size: number; s?: number; fill?: string}> = ({t, x, y, w, txt, c, size, s = 1, fill = '#fff'}) => {
	const q = wob(t, 1.4, 14), h = size * 1.55;
	return (
		<G x={x} y={y + wob(t, 1.9, 10)} s={s} r={wob(t, 0.9, 1.2)}>
			{[-1, 1].map((k) => <path key={k} d={`M${k * w * 0.5} ${-h * 0.6} V520`} stroke={INK} strokeWidth={26} />)}{[-1, 1].map((k) => <path key={k} d={`M${k * w * 0.5} ${-h * 0.6} V520`} stroke="#c98a4a" strokeWidth={12} />)}
			<path d={`M${-w / 2} ${-h / 2} Q${-w / 4} ${-h / 2 + q} 0 ${-h / 2} T${w / 2} ${-h / 2} L${w / 2} ${h / 2} Q${w / 4} ${h / 2 - q} 0 ${h / 2} T${-w / 2} ${h / 2}Z`} fill={c} {...OUT} strokeWidth={10} />
			<Txt y={4} size={size} fill={fill}>{txt}</Txt>
		</G>
	);
};
export const S13: React.FC<SP> = ({t}) => {
	const t0 = S('hue2') - 0.05, h = W('hue2', 2), p = W('hue2', 6);
	const row = (r: number, n: number, y: number, s: number) => Array.from({length: n}).map((_, i) => {
		const q = r * 13 + i, lk: Look = EXTRAS[(q * 5 + r) % 6];
		return <G key={q} x={-120 + (i + (r % 2) * 0.5) * (1320 / n)} y={y - 40 * Math.abs(wob(t, 1.5, 1, rnd(q) * 3))} s={s}><Char look={lk} t={t} seed={q} p={{brow: -0.9, mouth: 0.3 + 0.6 * Math.abs(wob(t, 1.5, 1, rnd(q) * 3)), curve: -0.4, aR: q % 3 ? [150 + wob(t, 1.5, 14, q), 176] : undefined, aL: q % 3 === 1 ? undefined : [150 + wob(t, 1.5, 14, q), 176]}} /></G>;
	});
	return (
		<Cam t={t} x={kf(t, [[t0, -70], [p + 0.9, 60]], (x) => x)} y={kf(t, [[t0, 90], [h + 0.2, 0]])} z={kf(t, [[t0, 1.35], [h + 0.25, 1.04], [p + 0.9, 1.1]])}>
			<L d={0.25}><Sky stops={[[0, '#ff7a4a'], [0.5, '#ffb45c'], [1, '#ffe0a0']]} /><Glow x={540} y={700} r={760} c="#fff3b8" o={0.9} /></L>
			<L d={0.45}>
				<rect x={-60} y={520} width={1200} height={520} fill="#f0a3a8" {...OUT} strokeWidth={10} /><path d="M380 520 V430 Q540 340 700 430 V520Z" fill="#f7c3bd" {...OUT} strokeWidth={10} />
				{Array.from({length: 7}).map((_, i) => <path key={i} d={`M${10 + i * 160} 1040 V690 A46 46 0 0 1 ${102 + i * 160} 690 V1040Z`} fill="#7a3a5a" {...OUT} strokeWidth={6} />)}<path d={`M540 385 V200`} {...OUT} strokeWidth={10} /><path d={`M544 204 Q620 ${190 + wob(t, 1.5, 14)} 690 ${210 + wob(t, 1.5, 10)} V300 Q620 ${284 + wob(t, 1.5, 14)} 544 296Z`} fill="#74c0ec" {...OUT} strokeWidth={7} /><path d={`M544 236 Q620 ${222 + wob(t, 1.5, 14)} 690 ${240 + wob(t, 1.5, 10)} V268 Q620 ${254 + wob(t, 1.5, 14)} 544 264Z`} fill="#fff" />
			</L>
			<L d={0.6}><rect x={-900} y={1080} width={3000} height={2000} fill="#c98a6a" {...OUT} />{Array.from({length: 13}).map((_, i) => <path key={i} d={`M${540 + (i - 6) * 110} 1086 L${540 + (i - 6) * 420} 2300`} stroke={INK} strokeWidth={5} opacity={0.18} />)}</L>
			<L d={0.7}>{row(0, 9, 1290, 0.6)}<rect x={-900} y={400} width={3000} height={1000} fill="#ffb060" opacity={0.2} /></L>
			<L d={0.85}>{row(1, 7, 1400, 0.78)}<G s={pop(t, h - 0.05)} x={540 * (1 - pop(t, h - 0.05))} y={800 * (1 - pop(t, h - 0.05))}><Banner t={t} x={540} y={760} w={850} txt="HUELGA GENERAL" c="#e5322d" size={101} /></G></L>
			<L>{row(2, 5, 1570, 1.0)}</L>
			<L d={1.15}>
				<G x={300} y={1790} s={1.3}><Char look={TITO} t={t} p={{brow: -1, mouth: 0.4 + 0.6 * Math.abs(wob(t, 1.5, 1)), curve: -0.3, aL: [150 + wob(t, 1.5, 16), 176], aR: [40, 60], bob: -26 * Math.abs(wob(t, 1.5, 1))}} /></G>
				<G x={800} y={1800} s={1.25}><Char look={EXTRAS[1]} t={t} seed={1} p={{brow: -1, mouth: 0.4 + 0.6 * Math.abs(wob(t, 1.5, 1, 1)), aR: [150 + wob(t, 1.5, 16, 2), 176], bob: -26 * Math.abs(wob(t, 1.5, 1, 1))}} /></G>
				<Dust t={t} c="#fff" n={30} vy={80} o={0.9} />
			</L>
			<Badge x={540} y={430} t={t} t0={W('hue2', 4)} txt="48 HORAS" size={120} c="#2f62a8" r={-4} />
		</Cam>
	);
};

/* ── 10. Cae Rodrigo ── */
export const S14: React.FC<SP> = ({t}) => {
	const t0 = S('cae') - 0.1, f = W('cae', 1), n = W('cae', 5);
	const q = clamp((t - f - 0.18) / 0.55), open = clamp((t - f) / 0.14);
	const [dx, dy] = shake(t, f + 0.05, 26, 0.5);
	const page = Math.min(49, Math.floor(kf(t, [[t0, 1], [n + 0.1, 49]], (x) => x)));
	return (
		<Cam t={t} x={dx} y={kf(t, [[t0, 40], [f, 40], [f + 0.6, -20]]) + dy} z={kf(t, [[t0, 1.35], [f, 1.3], [f + 0.4, 1.02], [n + 1, 1.08]])}>
			<L d={0.6}><Sky stops={[[0, '#5a3a4a'], [0.7, '#7f4c55'], [1, '#4a2b3a']]} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-120 + i * 230} y={150} width={200} height={1090} rx={8} fill="#8f5a52" {...OUT} strokeWidth={6} />)}
				<g transform="translate(170 0)"><rect x={330} y={230} width={420} height={330} rx={12} fill="#fff3dc" {...OUT} strokeWidth={14} /><path d={`M370 510 L450 470 L530 480 L610 400 L710 270`} fill="none" stroke="#e5322d" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /></g></L>
			<L>
				<rect x={-800} y={1330} width={2700} height={1200} fill="#6b3b2a" {...OUT} strokeWidth={10} />
				<path d="M330 1372 H750 L800 1462 H280Z" fill="#0d0714" {...OUT} strokeWidth={10} />
				<defs><clipPath id="hole"><path d="M-900 -900 H2100 V1420 H790 L760 1452 H320 L290 1420 H-900Z" /></clipPath></defs>
				{open < 1 || q < 1 ? <g clipPath="url(#hole)"><G x={540} y={1430 + 1000 * easeIn(q) - (q > 0 && q < 0.15 ? 20 : 0)} s={1.18} r={wob(t, 3, 8 * q)}><Char look={RODRIGO} t={t} seed={3} p={t < f ? {curve: 0.6, mouth: talking(t) * 0.3, brow: -0.4, look: [0, 0], aL: [30, 150], aR: [22, 8]} : {wide: 1, brow: 1, mouth: 1, curve: -1, look: [0, 0.8], aL: [140, 170], aR: [140, 170]}} /></G></g> : null}
				{/* tapas */}
				<path d={`M280 1462 L330 1372 L${lerp(540, 330, open)} ${lerp(1372, 1600, open)} L${lerp(540, 285, open)} ${lerp(1462, 1690, open)}Z`} fill="#8a4f33" {...OUT} opacity={open < 1 ? 1 : 0} /><path d={`M800 1462 L750 1372 L${lerp(540, 750, open)} ${lerp(1372, 1600, open)} L${lerp(540, 795, open)} ${lerp(1462, 1690, open)}Z`} fill="#8a4f33" {...OUT} opacity={open < 1 ? 1 : 0} />
				{q > 0.25 && <G x={540 + (t - f) * 26} y={kf(t, [[f + 0.3, 900], [f + 0.75, 560], [n + 1.6, 1120]])} r={wob(t, 0.8, 24)}><g fill="#bfe6ff" fillOpacity={0.5} {...OUT} strokeWidth={11}><rect x={-86} y={-34} width={78} height={74} rx={22} /><rect x={8} y={-34} width={78} height={74} rx={22} /><path d="M-8 -6 H8" /></g></G>}
				{q > 0 && Array.from({length: 7}).map((_, i) => <G key={i} x={300 + rnd(i) * 500 + wob(t, 0.7, 50, i)} y={kf(t, [[f + 0.2, 1300], [f + 0.8, 640 + rnd(i) * 200], [n + 2.4, 1330]])} r={wob(t, 0.9, 50, i)}><rect x={-34} y={-44} width={68} height={88} fill="#fffaf0" {...OUT} strokeWidth={5} /><path d="M-20 -20 H20 M-20 0 H20 M-20 20 H8" stroke={INK} strokeWidth={5} opacity={0.4} /></G>)}
				<Smoke x={540} y={1400} t={t} t0={f + 0.55} d={0.9} n={9} spread={260} size={90} c="#e8c8b0" up={80} />
				{/* escritorio */}
				<G x={kf(t, [[f, 880], [f + 0.4, 900]])} y={1520} s={0.75}><rect x={-120} y={-230} width={560} height={50} rx={10} fill="#a8623c" {...OUT} /><rect x={-90} y={-180} width={500} height={200} fill="#8a4f33" {...OUT} /><G x={30} y={-300}><rect x={-120} y={-34} width={240} height={90} rx={10} fill="#d8a52c" {...OUT} /><Txt y={12} size={44} sw={9}>MINISTRO</Txt></G></G>
			</L>
			<G x={215} y={440} r={-6 + wob(t, 0.8, 2)} s={pop(t, t0 + 0.15)}><rect x={-150} y={-170} width={300} height={320} rx={22} fill="#fffaf0" {...OUT} strokeWidth={10} /><rect x={-150} y={-170} width={300} height={96} rx={22} fill="#2f62a8" {...OUT} strokeWidth={10} /><Txt y={-120} size={70}>DÍA</Txt><Txt y={48} size={176} fill="#2f62a8" sw={0} stroke="none">{page}</Txt></G>
			<Badge x={600} y={860} t={t} t0={n} txt="< 50 DÍAS" size={130} c="#e5322d" r={5} />
			<L d={1.1}><Rays x={860} y={-60} t={t} ang={22} o={0.3} /><Dust t={t} /></L>
		</Cam>
	);
};

/* ── 11. 335% ── */
export const S15: React.FC<SP> = ({t}) => {
	const t0 = S('inf1') - 0.1, a = W('inf1', 4), n = W('inf1', 7);
	const v = kf(t, [[a, 40], [n, 150], [n + 0.75, 335]]);
	const g = kf(t, [[a - 0.2, 0], [a + 0.25, 0.62], [n, 0.8], [n + 0.75, 1.62]]);
	const [dx, dy] = shake(t, n + 0.75, 46, 0.6);
	const X = (t - t0) * 700;
	return (
		<Cam t={t} x={dx} y={kf(t, [[t0, 130], [a, 60], [n + 0.7, 0]]) + dy} z={kf(t, [[t0, 1.35], [a, 1.12], [n + 0.7, 1.0], [n + 0.85, 1.1]])}>
			<L d={0.3}><Sky stops={[[0, '#2a1247'], [0.5, '#8a2752'], [0.85, '#ff7a45'], [1, '#6b2440']]} /><Glow x={600} y={1000} r={900} c="#ffb04a" o={0.55} /></L>
			<L d={0.5}>{Array.from({length: 15}).map((_, i) => <Tow key={i} x={(((i * 170 - X * 0.3) % 2550) + 2550) % 2550 - 500} h={200 + rnd(i) * 360} />)}</L>
			<L>
				<G x={600} y={1400} s={g}><Monster t={t} p={{mouth: 0.6 + wob(t, 3, 0.35), look: [-0.5, 0.8], aL: [100 + wob(t, 2.4, 22), 60], aR: [110 - wob(t, 2.4, 22), 160], lean: wob(t, 2.4, 3)}} /></G>
				<rect x={-900} y={1395} width={3000} height={1200} fill="#3a1f3f" {...OUT} strokeWidth={10} />
				{Array.from({length: 9}).map((_, i) => <rect key={i} x={((((i * 260 - X) % 2340) + 2340) % 2340) - 500} y={1500} width={130} height={18} rx={9} fill="#ffb27a" opacity={0.7} />)}
				<G x={kf(t, [[t0, 540], [a, 330], [n, 280]])} y={1470} s={kf(t, [[t0, 1.35], [a, 1], [n + 0.7, 0.86]])}><Sueldo t={t} run={2.6} p={{lean: 9, wide: t > a ? 1 : 0.2, brow: 1, mouth: 0.7, curve: t > a ? -1 : 0.6, look: [t > a ? 0.9 : 0.4, t > a ? -0.8 : 0], sweat: 1, aL: [70 + wob(t, 2.6, 50), 120], aR: [70 - wob(t, 2.6, 50), 120]}} /></G>
				<Smoke x={kf(t, [[t0, 400], [a, 200]])} y={1460} t={t % 0.5} t0={0} d={0.5} n={4} spread={90} size={44} c="#ffd0a8" />
			</L>
			<Badge x={540} y={330} t={t} t0={a} txt={`${Math.round(v)}%`} size={kf(t, [[a, 130], [n + 0.75, 230], [n + 0.85, 280]])} c="#e5322d" r={-4 + wob(t, 6, t < n + 0.75 ? 2 : 0)} />
			<G x={540} y={556} s={pop(t, n + 0.75)}><rect x={-240} y={-40} width={480} height={82} rx={20} fill={INK} /><Txt size={50} fill="#ffe27a" sw={0} stroke="none">inflación de 1975</Txt></G>
		</Cam>
	);
};
const Tow: React.FC<{x: number; h: number}> = ({x, h}) => <g><rect x={x} y={1400 - h} width={150} height={h} fill="#5a1f4a" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 26 + (i % 2) * 60} y={1400 - h + 40 + Math.floor(i / 2) * 80} width={34} height={44} fill="#ffb04a" opacity={0.8} />)}</g>;

/* ── 12. El living: se quedó ── */
const HAIRS = ['#4a2b1d', '#6b5148', '#8f8480', '#c9c6cc', '#f1eff3'];
const WALLS = ['#d88a4a', '#c98f5e', '#7fa08a', '#7f9fc0', '#b59ac8'];
const oldTito = (a: number): Look => ({...TITO, hair: HAIRS[a], wrinkles: a >= 3, top: ['#f4e3c1', '#e8c89a', '#d8e0c0', '#e9d6e0', '#d9e6f2'][a], overall: undefined, suit: undefined, bottom: '#4a4a66', cap: ['#c8452f', '#b05038', '#8a5a48', '#6a6070', '#59607a'][a]});
const Living: React.FC<SP & {year: number; age: number; tv: React.ReactNode}> = ({t, year, age, tv}) => (
	<>
		<L d={0.7}>
			<rect x={-900} y={-900} width={3000} height={3800} fill={WALLS[age]} />{Array.from({length: 15}).map((_, i) => <g key={i}>{Array.from({length: 9}).map((_, j) => age < 3 ? <circle key={j} cx={-300 + i * 130} cy={-40 + j * 170 + (i % 2) * 85} r={34} fill="none" stroke="#fff" strokeWidth={14} opacity={0.16} /> : <rect key={j} x={-300 + i * 130} y={-900} width={50} height={2400} fill="#fff" opacity={0.02} />)}</g>)}
			<Rays x={1000} y={100} t={t} ang={38} o={0.38} />
			<G x={540} y={400}><rect x={-240} y={-140} width={480} height={270} rx={24} fill="#fffaf0" {...OUT} strokeWidth={11} /><rect x={-240} y={-140} width={480} height={74} rx={24} fill="#d8402f" {...OUT} strokeWidth={11} /><Txt y={-100} size={46}>AÑO</Txt><Txt y={42} size={180} fill="#d8402f" sw={0} stroke="none">{year}</Txt></G>
		</L>
		<L>
			<rect x={-900} y={1330} width={3000} height={1300} fill="#7a4a35" {...OUT} strokeWidth={10} /><ellipse cx={520} cy={1510} rx={640} ry={110} fill="#a83d4a" {...OUT} /><ellipse cx={520} cy={1510} rx={550} ry={80} fill="none" stroke="#ffd98a" strokeWidth={9} opacity={0.6} />
			<rect x={70} y={980} width={960} height={260} rx={60} fill="#3f8a7a" {...OUT} strokeWidth={10} /><rect x={90} y={1200} width={920} height={190} rx={30} fill="#4fa08e" {...OUT} strokeWidth={10} />
			{tv}
		</L>
	</>
);
export const S16: React.FC<SP> = ({t}) => {
	const t0 = S('inf2') - 0.1, go = W('inf2', 3), m = W('inf2', 4), s = W('inf2', 6), y0 = S('inf3');
	const yk = kf(t, [[y0, 0], [W('inf3', 8), 1]], (x) => x * 0.85 + x * x * 0.15);
	const year = Math.round(lerp(1975, 1991, yk)), age = Math.min(3, Math.floor(yk * 3.99));
	const mx = kf(t, [[m - 0.05, 1500], [s + 0.05, 735]], easeOut), land = clamp((t - s) / 0.2);
	const [dx, dy] = shake(t, s + 0.08, 30, 0.45);
	const h = W('inf3', 2);
	return (
		<Cam t={t} x={kf(t, [[t0, -120], [go + 0.3, -120], [m + 0.3, 40], [y0, 0]]) + dx} y={dy + kf(t, [[y0, 60], [y0 + 1, 0]])} z={kf(t, [[t0, 1.18], [m, 1.18], [s + 0.2, 1.22], [y0 + 0.4, 1.02], [y0 + 4.2, 1.12]])}>
			<Living t={t} year={year} age={age} tv={<>
				{/* puerta y ministro que se va */}
				{t < y0 + 0.2 && <g><rect x={-90} y={690} width={270} height={650} fill="#2a1a35" {...OUT} strokeWidth={12} /><Glow x={45} y={1000} r={300} c="#ffd98a" o={0.7} />
					<G x={kf(t, [[t0, 260], [go + 0.15, 20]])} y={1390} s={0.9} sx={-1} o={t > go + 0.35 ? 0 : 1}><Char look={RODRIGO} t={t} seed={3} p={{...walk(t, 2.2), brow: 1, curve: -1, look: [0.6, 0.5], holdR: <g transform="translate(10 40)"><rect x={-66} y={-10} width={132} height={92} rx={12} fill="#a8623c" {...OUT} /><path d="M-24 -10 V-34 H24 V-10" fill="none" {...OUT} strokeWidth={9} /></g>}} /></G>
					<path d={`M-90 690 L${kf(t, [[go + 0.3, -60], [go + 0.5, 180]], easeIn)} ${kf(t, [[go + 0.3, 650], [go + 0.5, 690]])} V${kf(t, [[go + 0.3, 1390], [go + 0.5, 1340]])} L-90 1340Z`} fill="#a8623c" {...OUT} strokeWidth={10} /></g>}
				<G x={kf(t, [[m - 0.1, 470], [m + 0.35, 300]])} y={1470} s={1.08}><Char look={oldTito(age)} t={t} p={{aL: [24, -20], aR: [24, -20], lL: [30, 4], lR: [30, 4], brow: 1, curve: -1, mouth: t > s && t < y0 + 0.5 ? 0.6 : 0, wide: t > m && t < y0 + 0.6 ? 0.8 : 0, lid: t > y0 + 0.8 ? 0.35 : 0, look: [t > m ? 1 : -1, t > m ? -0.4 : 0], head: t > m ? 5 : -5, sweat: t > m ? 0.8 : 0}} /></G>
				{t > m - 0.05 && <G x={mx} y={1400 - 260 * Math.sin(clamp((t - m) / (s + 0.05 - m)) * Math.PI)} s={1.0 + 0.32 * yk} sy={1 - 0.22 * Math.sin(land * Math.PI)}><Monster t={t} puff={yk} p={{mouth: 0.5 + wob(t, 1.4, 0.3), brow: -0.5, look: [-0.9, 0.2], aL: [t > s ? 78 : 130, t > s ? 92 + wob(t, 1.6, 8) : 160], aR: [60, t > s ? 150 + wob(t, 2, 14) : 160]}} /></G>}
				<Smoke x={740} y={1380} t={t} t0={s + 0.03} d={0.7} n={8} spread={330} size={70} c="#ffe0c0" />
			</>} />
			<Badge x={540} y={680} t={t} t0={h - 0.05} txt="+100% ANUAL" size={118} c="#e5322d" r={-3} />
		</Cam>
	);
};

/* ── 13. CTA ── */
const Bubble: React.FC<{t: number; t0: number; x: number; y: number; i: number; flip?: boolean}> = ({t, t0, x, y, i, flip}) => (
	<G x={x} y={y + wob(t, 0.6, 7, i)} s={pop(t, t0, 0.4)}>
		<path d={`M-210 -70 H210 Q240 -70 240 -40 V44 Q240 74 210 74 H${flip ? 150 : -90} L${flip ? 130 : -130} 116 L${flip ? 90 : -150} 74 H-210 Q-240 74 -240 44 V-40 Q-240 -70 -210 -70Z`} fill="#fff" {...OUT} strokeWidth={9} />
		<g transform="translate(-172 4)"><circle r={50} fill={['#ffd54a', '#8fdc8a', '#8ec5e8'][i]} {...OUT} strokeWidth={6} /><g transform="translate(0 6) scale(.36)"><Head look={EXTRAS[i]} t={t} p={{mouth: 0.4, curve: 1}} seed={i} /></g></g>
		<rect x={-98} y={-34} width={[290, 240, 270][i] * clamp((t - t0) * 2.5)} height={20} rx={10} fill="#b9b2c6" /><rect x={-98} y={4} width={[210, 280, 180][i] * clamp((t - t0 - 0.2) * 2.5)} height={20} rx={10} fill="#d8d3e0" />
		<path transform={`translate(196 46) scale(${1 + wob(t, 2, 0.12, i)})`} d="M0 16 C-30 -6 -18 -26 0 -12 C18 -26 30 -6 0 16Z" fill="#e5322d" {...OUT} strokeWidth={5} />
	</G>
);
export const S17: React.FC<SP> = ({t}) => {
	const t0 = S('cta') - 0.1, c = W('cta', 6);
	return (
		<Cam t={t} z={kf(t, [[t0, 1], [c, 1.05], [c + 0.25, 1.14]])}>
			<L d={0.5}><SpeedBg t={t * 0.6} a="#3a78b8" b="#4a8fd0" cy={900} /></L>
			<L>
				<G x={540} y={1960} s={1.75}><Char look={{...oldTito(4), wrinkles: true}} t={t} p={{mouth: talking(t), curve: 0.8, brow: 0.3, look: [0, t > c ? 0.7 : 0], head: wob(t, 0.7, 4), aL: t > c ? [64, 20 + wob(t, 2.4, 9)] : [40, 150 + wob(t, 1.5, 12)], aR: t > c ? [64, 20 + wob(t, 2.4, 9, 1)] : [30, 60]}} /></G>
			</L>
			<L d={1.1}>
				<Bubble t={t} t0={W('cta', 3)} x={330} y={330} i={0} /><Bubble t={t} t0={W('cta', 5)} x={760} y={520} i={1} flip /><Bubble t={t} t0={c + 0.1} x={320} y={690} i={2} />
			</L>
			{t > c && [250, 830].map((x) => <G key={x} x={x} y={1290 + Math.abs(wob(t, 1.5, 34))} s={pop(t, c)}><path d="M-34 -80 H34 V0 H76 L0 86 L-76 0 H-34Z" fill="#ffe27a" {...OUT} strokeWidth={10} /></G>)}
		</Cam>
	);
};

/* ── 14. Loop: de vuelta a «anoche» ── */
export const S18: React.FC<SP & {end: number}> = ({t, end}) => {
	const t0 = S('loop') - 0.1, n = W('loop', 5);
	const k: [number, number, number] = [kf(t, [[t0 + 0.2, -160], [n, 30], [end - 0.06, 235]]), kf(t, [[t0 + 0.2, 250], [n, 60], [end - 0.06, 10]]), kf(t, [[t0 + 0.2, 1.5], [n, 1.06], [end - 0.06, 1.75]])];
	const on = t < t0 + 0.32;
	return (
		<>
			<Bedroom t={t} cam={k} monster={clamp((t - t0 - 0.35) * 4)}
				env={<>
					<Glow x={830} y={990} r={330} c="#ffe9a0" o={0.55 + wob(t, 0.6, 0.1)} />
					<G x={835} y={1150} s={0.86}><Sueldo t={t} p={{lid: 1, curve: 1, aL: [20, -40], aR: [20, -40]}} /></G>
					<Badge x={820} y={735} t={t} t0={n - 0.1} txt="US$100" size={104} c="#2d9a55" r={-5} />
				</>} />
			{on && <rect width={1080} height={1920} fill="#ffcf7a" opacity={0.35} />}
		</>
	);
};
export const fontFamily = FONT;
