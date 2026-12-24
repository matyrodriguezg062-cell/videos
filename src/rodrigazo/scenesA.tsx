import React from 'react';
import {
	Badge, Burst, Cam, Char, Dolar, Dust, E, EXTRAS, Glow, G, INK, ISABEL, L, OUT, RODRIGO, Rays, S, Sky, Smoke, SpeedBg, Sueldo, TITO, TITO_PJ, Txt, W, Head,
	clamp, easeIn, easeOut, kf, lerp, pop, rnd, shake, talking, wob,
} from './kit';

export type SP = {t: number};
export const Plate: React.FC<{t: number; t0: number; x: number; y: number; name: string; sub: string; c?: string}> = ({t, t0, x, y, name, sub, c = '#1f6fb5'}) => {
	const k = pop(t, t0, 0.4);
	const w = Math.max(name.length * 34, sub.length * 24) + 70;
	return (
		<G x={x} y={y} s={k} r={-2}>
			<rect x={-w / 2} y={-62} width={w} height={124} rx={20} fill={c} {...OUT} />
			<Txt y={-20} size={56}>{name}</Txt>
			<Txt y={34} size={38} fill="#ffe27a" sw={6}>{sub}</Txt>
		</G>
	);
};

/* ── 1. Dormitorio (gancho y loop) ── */
export const Bedroom: React.FC<SP & {day?: number; cam: [number, number, number]; env: React.ReactNode; monster?: number; awake?: boolean}> = ({t, day = 0, cam, env, monster = 0, awake}) => (
	<Cam t={t} x={cam[0]} y={cam[1]} z={cam[2]}>
		<L d={0.8}>
			<Sky stops={day ? [[0, '#ffcf8a'], [0.6, '#f0a56b'], [1, '#c97a55']] : [[0, '#25305f'], [0.6, '#34427a'], [1, '#2b2f5c']]} />
			{Array.from({length: 13}).map((_, i) => <rect key={i} x={-200 + i * 120} y={-300} width={44} height={1660} fill="#fff" opacity={day ? 0.13 : 0.05} />)}
			<g transform="translate(270 560)">
				<rect x={-190} y={-240} width={380} height={480} rx={14} fill={day ? '#8fd8ff' : '#101a47'} {...OUT} strokeWidth={12} />
				{day ? <><Glow x={60} y={-40} r={260} c="#fff6c0" o={1} /><circle cx={60} cy={-40} r={64} fill="#ffe05c" /></> : <><Glow x={60} y={-90} r={190} c="#cfe0ff" /><circle cx={60} cy={-90} r={58} fill="#f7f1cf" /><circle cx={82} cy={-104} r={50} fill="#101a47" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-160 + rnd(i) * 320} cy={-200 + rnd(i + 4) * 380} r={4 + wob(t, 0.8, 2, i)} fill="#fff" />)}</>}
				<path d="M0 -240 V240 M-190 0 H190" {...OUT} stroke="#7a4a35" strokeWidth={14} />
				<rect x={-190} y={-240} width={380} height={480} rx={14} fill="none" stroke="#7a4a35" strokeWidth={18} />
				{[-1, 1].map((q) => <path key={q} d={`M${q * 250} -280 L${q * 90} -280 Q${q * (130 + wob(t, 0.4, 14, q))} 0 ${q * (190 + wob(t, 0.4, 18, q))} 290 L${q * 250} 290Z`} fill={day ? '#e8694a' : '#7a3d6b'} {...OUT} />)}
				<rect x={-280} y={-300} width={560} height={26} rx={13} fill="#7a4a35" {...OUT} />
			</g>
			<g transform="translate(860 420)">
				<rect x={-80} y={-100} width={160} height={200} fill="#e9d2a0" {...OUT} strokeWidth={14} /><path d="M-60 80 L-10 -10 L20 40 L40 10 L62 80Z" fill={day ? '#5aa36b' : '#3a5b70'} />
				<circle cx={30} cy={-50} r={18} fill="#e86a4a" />
			</g>
		</L>
		<L>
			<rect x={-800} y={1330} width={2700} height={1300} fill={day ? '#9a5a3c' : '#3a2a4f'} /><rect x={-800} y={1322} width={2700} height={16} fill={INK} />
			{[0, 1, 2, 3].map((i) => <path key={i} d={`M-800 ${1400 + i * 90} H1900`} stroke={INK} strokeWidth={5} opacity={0.3} />)}
			<ellipse cx={520} cy={1560} rx={620} ry={110} fill={day ? '#c95b52' : '#54336b'} {...OUT} /><ellipse cx={520} cy={1560} rx={540} ry={82} fill="none" stroke="#ffd98a" strokeWidth={8} opacity={0.5} strokeDasharray="30 20" />
			{/* cama */}
			<rect x={-60} y={860} width={90} height={620} rx={30} fill="#8a4f33" {...OUT} />
			<rect x={0} y={1200} width={640} height={190} fill="#6b3b2a" {...OUT} />
			<rect x={40} y={1390} width={50} height={90} fill="#6b3b2a" {...OUT} /><rect x={560} y={1390} width={50} height={90} fill="#6b3b2a" {...OUT} />
			{monster > 0 && (
				<g opacity={monster}>
					<rect x={96} y={1392} width={460} height={86} fill="#120818" />
					{[260, 370].map((x) => <g key={x}><ellipse cx={x} cy={1434} rx={36} ry={24 * (Math.abs(((t * 1.7) % 1.4) - 0.1) < 0.07 ? 0.1 : 1)} fill="#ffdf4d" stroke="#ff5a2a" strokeWidth={7} /><circle cx={x + 10} cy={1434} r={9} fill={INK} /></g>)}
					<Glow x={315} y={1434} r={170} c="#ff4a2a" o={0.5} />
				</g>
			)}
			<rect x={4} y={1120} width={630} height={120} rx={36} fill="#f3ead8" {...OUT} />
			<ellipse cx={170} cy={1090} rx={150} ry={74} fill="#fff" {...OUT} transform="rotate(-8 170 1090)" />
			<G x={206} y={1040} r={-62 + wob(t, 0.35, 1.5)} s={1.02}>
				<Head look={TITO_PJ} t={t} p={awake ? {wide: 0.8, brow: 1, mouth: 0.5, look: [1, 0]} : {lid: 1, mouth: 0.12 + Math.max(0, wob(t, 0.4, 0.35)), brow: 0.3}} />
			</G>
			<path d={`M270 1270 C240 1130 330 ${1050 + wob(t, 0.4, 8)} 440 ${1040 + wob(t, 0.4, 12)} C560 1036 650 1090 660 1290 Q470 1330 270 1270Z`} fill={day ? '#4c8fd0' : '#3c5fa8'} {...OUT} />
			<path d={`M284 1190 C330 1090 420 1080 520 1110`} fill="none" stroke="#fff" strokeWidth={12} opacity={0.3} strokeLinecap="round" />
			{[[400, 1170], [500, 1220], [580, 1150], [350, 1240]].map(([x, y], i) => <rect key={i} x={x - 24} y={y - 24} width={48} height={48} rx={8} fill={i % 2 ? '#ffd98a' : '#f07a5c'} opacity={0.75} transform={`rotate(12 ${x} ${y})`} />)}
			{!awake && !day && [0, 1, 2].map((i) => { const q = (t * 0.45 + i / 3) % 1; return <Txt key={i} x={330 + q * 130} y={930 - q * 260} size={60 + q * 50} o={Math.sin(q * Math.PI)} fill="#cfe0ff">Z</Txt>; })}
			{/* mesa de luz */}
			<rect x={690} y={1140} width={290} height={40} rx={10} fill="#a8623c" {...OUT} /><rect x={712} y={1180} width={246} height={290} fill="#8a4f33" {...OUT} />
			<rect x={736} y={1204} width={198} height={96} rx={10} fill="#a8623c" {...OUT} strokeWidth={6} /><circle cx={835} cy={1252} r={12} fill="#ffd54a" {...OUT} strokeWidth={5} />
			{env}
		</L>
		<L d={0.8}>{day ? <Rays x={300} y={320} t={t} ang={-28} o={0.5} /> : <Rays x={310} y={340} t={t} ang={-26} o={0.24} color="#bcd2ff" n={3} />}<Dust t={t} c={day ? '#fff6d0' : '#cfe0ff'} o={0.4} /></L>
	</Cam>
);
export const S1: React.FC<SP> = ({t}) => (
	<Bedroom t={t} cam={[kf(t, [[0, 235], [0.35, 235], [1.7, 30]]), kf(t, [[0, 10], [0.35, 10], [1.7, 60]]), kf(t, [[0, 1.75], [0.35, 1.75], [1.7, 1.06]])]}
		env={<>
			<Glow x={830} y={990} r={330} c="#ffe9a0" o={0.55 + wob(t, 0.6, 0.1)} />
			<G x={835} y={1150} s={0.86}><Sueldo t={t} p={{lid: 1, curve: 1, aL: [20, -40], aR: [20, -40]}} /></G>
			<Badge x={820} y={735} t={t} t0={-1} txt="US$100" size={104} c="#2d9a55" r={-5} />
		</>} />
);
export const S2: React.FC<SP> = ({t}) => {
	const h = W('hook2', 2);
	const k = clamp((t - h + 0.12) / 0.4);
	const [dx, dy] = shake(t, h, 26, 0.5);
	const v = Math.round(lerp(100, 38, easeOut(k)));
	return (
		<Bedroom t={t} day={1} awake cam={[235 + dx, 10 + dy, kf(t, [[2.3, 1.35], [h, 1.55], [h + 0.25, 1.85]])]}
			env={<>
				<G x={835} y={1150} s={lerp(0.86, 0.42, pop(t, h - 0.08))}><Sueldo t={t} p={{wide: 1, brow: 1, mouth: 0.8, curve: -1, aL: [120, 170], aR: [120, 170]}} /></G>
				<Smoke x={835} y={1010} t={t} t0={h - 0.08} d={0.7} n={8} spread={230} size={70} c="#ffe9d0" />
				<Badge x={820} y={735} t={t} t0={-1} txt={`US$${v}`} size={lerp(104, 128, k)} c={k > 0.2 ? '#e5322d' : '#2d9a55'} r={-5 + wob(t, 9, 5 * (1 - k))} />
			</>} />
	);
};
export const S3: React.FC<SP> = ({t}) => {
	const t0 = S('hook3'), n = W('hook3', 3);
	const [dx, dy] = shake(t, t0, 30, 0.45);
	return (
		<Cam t={t} x={dx} y={dy} z={kf(t, [[t0 - 0.1, 1], [t0 + 0.2, 1.12], [n, 1.14], [n + 0.2, 1.24], [n + 1.6, 1.3]])}>
			<L d={0.5}><SpeedBg t={t} a="#ff8a3c" b="#ffb14d" cy={780} /></L>
			<L>
				<G x={445} y={1890} s={2.2}>
					<Char look={TITO_PJ} t={t} p={{wide: 1, brow: 1, sweat: 1, mouth: kf(t, [[t0, 0.2], [t0 + 0.2, 1]]) * (0.8 + wob(t, 5, 0.12)), mw: 1.1, curve: -1, look: [t > n - 0.1 ? 1 : 0, t > n - 0.1 ? 0.5 : 0], head: kf(t, [[n - 0.1, -3], [n + 0.1, 7]]), aL: [52, 172 + wob(t, 6, 4)], aR: [22, 138], holdR: <G x={14} y={-14} s={0.4}><Sueldo t={t} p={{brow: 1, curve: -1, mouth: 0.3, look: [-1, -0.7], aL: [10, 0], aR: [10, 0]}} /></G>}} />
				</G>
			</L>
			<L d={1.3}><Badge x={800} y={400} t={t} t0={n - 0.05} txt="$ 0" size={120} c="#7a3db8" r={8} /></L>
		</Cam>
	);
};

/* ── 2. Buenos Aires, junio de 1975 ── */
const Tower: React.FC<{x: number; y: number; w: number; h: number; c: string; lit?: string; seed: number}> = ({x, y, w, h, c, lit = '#ffd98a', seed}) => (
	<g>
		<rect x={x} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={6} />
		<rect x={x + w * 0.72} y={y - h} width={w * 0.28} height={h} fill="#000" opacity={0.15} />
		<rect x={x - 6} y={y - h - 14} width={w + 12} height={18} fill={c} stroke={INK} strokeWidth={6} />
		{Array.from({length: Math.floor(h / 74)}).map((_, r) => Array.from({length: Math.floor(w / 52)}).map((_, q) => <rect key={`${r}-${q}`} x={x + 20 + q * 50} y={y - h + 30 + r * 72} width={26} height={38} rx={4} fill={rnd(seed + r * 7 + q * 3) > 0.45 ? lit : '#4a3a63'} />))}
	</g>
);
const Bus: React.FC<{t: number}> = ({t}) => (
	<g transform={`translate(0 ${-Math.abs(wob(t, 3, 5))})`}>
		<path d="M-300 -30 L-300 -210 Q-300 -260 -250 -260 L200 -260 Q250 -260 270 -200 L310 -130 L310 -30Z" fill="#2f7fd0" {...OUT} strokeWidth={10} />
		<path d="M-300 -110 H310 V-70 H-300Z" fill="#fff" /><path d="M-300 -70 H310 V-30 H-300Z" fill="#d8402f" /><path d="M-300 -30 L-300 -210 Q-300 -260 -250 -260 L200 -260 Q250 -260 270 -200 L310 -130 L310 -30Z" fill="none" {...OUT} strokeWidth={10} />
		{[-260, -160, -60, 40].map((x, i) => <g key={x}><rect x={x} y={-230} width={80} height={90} rx={10} fill="#bfe9ff" {...OUT} strokeWidth={7} /><G x={x + 40} y={-166} s={0.3}><Head look={EXTRAS[i]} t={t} p={{}} seed={i} /></G></g>)}
		<path d="M150 -230 L198 -230 Q236 -226 262 -150 L150 -150Z" fill="#bfe9ff" {...OUT} strokeWidth={7} />
		<rect x={-90} y={-292} width={150} height={44} rx={8} fill="#ffe27a" {...OUT} strokeWidth={6} /><Txt x={-15} y={-268} size={34} fill={INK} sw={0} stroke="none">CENTRO</Txt>
		<circle cx={296} cy={-86} r={15} fill="#fff3b0" {...OUT} strokeWidth={5} />
		{[-190, 190].map((x) => <g key={x} transform={`translate(${x} -24) rotate(${t * 500})`}><circle r={48} fill="#2b2230" {...OUT} /><circle r={22} fill="#d8d3dc" /><path d="M-20 0 H20 M0 -20 V20" stroke={INK} strokeWidth={6} /></g>)}
	</g>
);
export const S4: React.FC<SP> = ({t}) => {
	const t0 = S('ctx1') - 0.15, m = W('ctx1', 1), y = W('ctx1', 3);
	const c = kf(t, [[t0, 0], [t0 + 2.8, 1]], (x) => x);
	const drop = pop(t, m - 0.1, 0.5), flip = clamp((t - y) / 0.25);
	return (
		<Cam t={t} x={lerp(-60, 60, c)} y={kf(t, [[t0, -260], [t0 + 0.8, 0]], easeOut)} z={lerp(1.02, 1.1, c)}>
			<L d={0.2}><Sky stops={[[0, '#ff9d5c'], [0.45, '#ffc87a'], [0.75, '#ffe3a8'], [1, '#d88a6a']]} /><Glow x={760} y={820} r={620} c="#fff2b0" o={0.9} /><circle cx={760} cy={820} r={120} fill="#fff0b8" />
				{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${((i * 420 + t * 22) % 1700) - 300} ${200 + i * 110}) scale(${0.8 + i * 0.12})`} opacity={0.8}><path d="M-120 30 Q-130 -20 -70 -24 Q-40 -76 20 -50 Q70 -70 90 -20 Q140 -16 130 30Z" fill="#fff1dc" /></g>)}
			</L>
			<L d={0.4}>{Array.from({length: 11}).map((_, i) => <Tower key={i} x={-260 + i * 150} y={1330} w={140} h={260 + rnd(i) * 330} c="#d9826e" seed={i} />)}</L>
			<L d={0.65}>
				<g transform="translate(-385 0)"><path d="M500 1340 L512 560 L540 500 L568 560 L580 1340Z" fill="#fbeedb" {...OUT} /><path d="M548 520 L568 560 L580 1340 L550 1340Z" fill="#b98c86" opacity={0.6} /><rect x={526} y={580} width={14} height={26} fill={INK} /></g>
				{[-200, -20, 160, 690, 860, 1050].map((x, i) => <Tower key={x} x={x} y={1350} w={170} h={330 + rnd(i + 30) * 300} c={['#8d5a8c', '#b0607a', '#7a5296', '#a4577e', '#7d4f90', '#b56a6f'][i]} seed={i + 40} />)}
			</L>
			<L>
				<rect x={-900} y={1340} width={2900} height={70} fill="#c9b3b0" {...OUT} /><rect x={-900} y={1410} width={2900} height={1300} fill="#55465f" />
				{Array.from({length: 12}).map((_, i) => <rect key={i} x={-600 + i * 220} y={1600} width={120} height={18} rx={8} fill="#ffe9b8" opacity={0.8} />)}
				<G x={150} y={1395} s={0.55}><Char look={EXTRAS[1]} t={t} p={{lean: wob(t, 1.5, 2)}} seed={1} /></G><G x={900} y={1395} s={0.55}><Char look={EXTRAS[4]} t={t} p={{lean: wob(t, 1.4, 2)}} seed={4} /></G>
				<G x={lerp(-520, 1050, clamp((t - t0) / 3))} y={1570} s={1.15}><Bus t={t} /></G>
			</L>
			<Rays x={900} y={200} t={t} ang={35} o={0.35} />
			<G x={660} y={lerp(-300, 560, drop)} r={wob(t, 0.8, 3) * drop} s={1.15}>
				<path d="M-120 -250 L0 -330 L120 -250" fill="none" {...OUT} strokeWidth={6} />
				<rect x={-216} y={-236} width={450} height={440} rx={26} fill={INK} opacity={0.35} /><rect x={-230} y={-250} width={460} height={440} rx={26} fill="#fffaf0" {...OUT} strokeWidth={11} />
				<path d="M-230 -130 V-224 Q-230 -250 -204 -250 H204 Q230 -250 230 -224 V-130Z" fill="#d8402f" {...OUT} strokeWidth={11} /><Txt y={-186} size={92}>JUNIO</Txt>
				<G y={30} sy={flip < 1 ? Math.max(0.05, Math.abs(Math.cos(flip * Math.PI))) : 1}><Txt size={190} fill="#d8402f" sw={0} stroke="none">{flip < 0.5 ? '1974' : '1975'}</Txt></G>
			</G>
		</Cam>
	);
};
export const S5: React.FC<SP> = ({t}) => {
	const t0 = S('ctx2');
	return (
		<Cam t={t} y={kf(t, [[t0, 120], [t0 + 1.4, 0]], easeOut)} z={kf(t, [[t0, 1.25], [t0 + 1.4, 1.06]], easeOut)}>
			<L d={0.6}>
				<Sky stops={[[0, '#ef9aa0'], [1, '#d97a88']]} />
				{Array.from({length: 18}).map((_, r) => <path key={r} d={`M-400 ${-60 + r * 90} H1500`} stroke="#8c3a55" strokeWidth={5} opacity={0.25} />)}
				{[60, 1020].map((x) => <g key={x}><rect x={x - 60} y={-100} width={120} height={1500} fill="#f7c3bd" {...OUT} /><path d={`M${x - 24} -100 V1400 M${x + 20} -100 V1400`} stroke="#b0566b" strokeWidth={8} opacity={0.4} /><rect x={x - 84} y={210} width={168} height={50} fill="#fbdcd2" {...OUT} /></g>)}
				<path d="M210 1300 V560 A330 330 0 0 1 870 560 V1300Z" fill="#fbdcd2" {...OUT} strokeWidth={10} /><path d="M260 1300 V570 A280 280 0 0 1 820 570 V1300Z" fill="#4b2348" {...OUT} />
				<Glow x={540} y={800} r={420} c="#ffb36a" o={0.6} />
				<path d={`M260 330 Q${340 + wob(t, 0.4, 16)} 800 300 1300 L250 1300 L250 420Z M820 330 Q${740 - wob(t, 0.4, 16)} 800 780 1300 L830 1300 L830 420Z`} fill="#a82f45" {...OUT} />
				<g transform="translate(540 300)"><circle r={62} fill="#ffd54a" {...OUT} />{Array.from({length: 12}).map((_, i) => <path key={i} d="M0 -72 L10 -96 L-10 -96Z" transform={`rotate(${i * 30 + t * 14})`} fill="#ffd54a" {...OUT} strokeWidth={5} />)}<path d="M-20 -8 h8 M12 -8 h8 M-16 16 Q0 28 16 16" {...OUT} fill="none" strokeWidth={6} /></g>
			</L>
			<L>
				<G x={540} y={1470} s={1.28}><Char look={ISABEL} t={t} seed={2} p={{mouth: talking(t) * 0.6, curve: 0.4, brow: 0.8, look: [wob(t, 0.5, 0.8), 0.2], aR: [118, 172 + wob(t, 2.2, 20)], aL: [30, 60], sweat: 0.8, head: wob(t, 0.8, 4)}} /></G>
				<rect x={-300} y={1130} width={1700} height={56} rx={12} fill="#fff1e2" {...OUT} /><rect x={-300} y={1186} width={1700} height={210} fill="#c4647a" />
				{Array.from({length: 13}).map((_, i) => <path key={i} d={`M${-90 + i * 105} 1186 q-34 60 -8 100 q-26 50 0 106 h44 q26 -56 0 -106 q26 -40 -8 -100Z`} fill="#fbdcd2" {...OUT} strokeWidth={7} />)}
				<rect x={-300} y={1390} width={1700} height={900} fill="#e79a9c" {...OUT} />
				{[410, 540, 670].map((x, i) => <g key={x}><path d={`M${x} 1136 Q${x + (i - 1) * 10} 1080 ${x + (1 - i) * 30} 1040`} fill="none" {...OUT} strokeWidth={9} /><ellipse cx={x + (1 - i) * 32} cy={1030} rx={19} ry={25} fill="#6b6478" {...OUT} strokeWidth={7} /></g>)}
				<Plate t={t} t0={W('ctx2', 1)} x={540} y={1296} name="ISABEL PERÓN" sub="Presidenta" />
			</L>
			<L d={1.2}><Rays x={120} y={-80} t={t} ang={-24} o={0.35} /><Dust t={t} /></L>
		</Cam>
	);
};

/* ── 3. La olla a presión ── */
const Pot: React.FC<{t: number; heat: number; lid: number; lidFly?: number}> = ({t, heat, lid, lidFly = 0}) => {
	const j = heat * 7;
	return (
		<g transform={`translate(${wob(t, 11, j)} ${wob(t, 14, j * 0.5)}) rotate(${wob(t, 8, heat * 1.2)})`}>
			{[-1, 1].map((q) => <path key={q} d={`M${q * 270} -270 h${q * 74} q${q * 20} 0 ${q * 20} 26 v30 q0 26 ${q * -20} 26 h${q * -74}`} fill="#3a2f45" {...OUT} strokeWidth={10} />)}
			<path d="M-280 -360 L-262 -30 Q-256 0 -220 0 H220 Q256 0 262 -30 L280 -360Z" fill="#b9c3d6" {...OUT} strokeWidth={11} />
			<path d="M120 -360 L100 0 H220 Q256 0 262 -30 L280 -360Z" fill="#4a3a78" opacity={0.28} /><path d="M-240 -340 L-226 -50" stroke="#fff" strokeWidth={22} opacity={0.6} strokeLinecap="round" />
			<path d="M-262 -40 Q-256 0 -220 0 H220 Q256 0 262 -40Z" fill="#ff6a2a" opacity={0.25 + heat * 0.5} />
			<rect x={-206} y={-226} width={412} height={106} rx={18} fill="#ffe27a" {...OUT} /><Txt y={-170} size={76} fill="#c22f2a" sw={0} stroke="none">ECONOMÍA</Txt>
			<g transform="translate(0 -300)"><path d="M-50 20 A50 50 0 0 1 50 20Z" fill="#fff" {...OUT} strokeWidth={6} /><path d="M20 -26 A50 50 0 0 1 50 20 L26 20Z" fill="#e5322d" /><path d={`M0 18 L${Math.cos((180 - heat * 175 + wob(t, 7, 6)) * 0.01745) * 40} ${18 - Math.sin((180 - heat * 175) * 0.01745) * 40}`} stroke={INK} strokeWidth={7} strokeLinecap="round" /></g>
			{lid > 0 && (
				<g transform={`translate(${lidFly * 330} ${-360 - lidFly * 1700 + wob(t, 12, heat * 5)}) rotate(${lidFly * 420})`}>
					<path d="M-292 8 Q-280 -120 0 -130 Q280 -120 292 8Z" fill="#d3dbe8" {...OUT} strokeWidth={11} /><path d="M80 -126 Q270 -110 292 8 H150 Q150 -80 80 -126Z" fill="#4a3a78" opacity={0.25} /><rect x={-306} y={-8} width={612} height={34} rx={15} fill="#8e9ab3" {...OUT} />
					<rect x={-34} y={-186} width={68} height={62} rx={12} fill="#d8402f" {...OUT} /><rect x={-66} y={-216} width={132} height={40} rx={18} fill="#d8402f" {...OUT} />
				</g>
			)}
		</g>
	);
};
const Steam: React.FC<{t: number; x: number; y: number; o: number; dir?: number}> = ({t, x, y, o, dir = 0}) => (
	<>{Array.from({length: 7}).map((_, i) => { const q = (t * 1.6 + i / 7) % 1; return <circle key={i} cx={x + dir * q * 190 + wob(t, 1.5, 16 * q, i)} cy={y - q * 260} r={(16 + q * 58) * o} fill="#fff" opacity={(1 - q) * 0.75 * o} />; })}</>
);
const Kitchen: React.FC<{hot: number}> = ({hot}) => (
	<>
		<Sky stops={[[0, '#2f6a78'], [0.6, '#43909a'], [1, '#2c5a68']]} />
		{Array.from({length: 11}).map((_, r) => Array.from({length: 11}).map((_, c) => <rect key={`${r}-${c}`} x={-300 + c * 160} y={-300 + r * 160} width={152} height={152} rx={8} fill={(r + c) % 2 ? '#56a7ac' : '#4b9aa3'} />))}
		<rect x={-300} y={250} width={420} height={330} rx={16} fill="#e0a04a" {...OUT} /><rect x={980} y={250} width={420} height={330} rx={16} fill="#e0a04a" {...OUT} /><path d="M-60 260 V570 M1190 260 V570" stroke={INK} strokeWidth={7} />
		<rect x={-600} y={-300} width={2400} height={2300} fill="#ff4a2a" opacity={hot * 0.28} />
	</>
);
export const S6: React.FC<SP> = ({t}) => {
	const a = W('ctx2', 4), b = S('rod1'), c = W('rod1', 5), x = S('rod2');
	const heat = kf(t, [[a, 0.35], [b, 0.7], [x, 1]], (q) => q);
	const boom = t >= x;
	const [dx, dy] = shake(t, x, 70, 0.9);
	const fly = clamp((t - x) / 0.7);
	return (
		<Cam t={t} x={kf(t, [[b - 0.1, 20], [b + 0.5, -60], [c, -60], [x, 0]]) + dx} y={kf(t, [[a, 160], [b - 0.1, 110], [b + 0.5, 0], [x, 60]]) + dy} z={kf(t, [[a, 1.6], [b - 0.1, 1.4], [b + 0.5, 1.06], [c, 1.08], [x - 0.05, 1.28], [x + 0.1, 1.05]])}>
			<L d={0.5}><Kitchen hot={heat} /></L>
			<L>
				<Glow x={620} y={1330} r={560} c="#ff7a2a" o={0.35 + heat * 0.35} />
				<rect x={-400} y={1330} width={1900} height={1100} fill="#5a4356" {...OUT} strokeWidth={10} /><rect x={300} y={1296} width={640} height={40} rx={8} fill="#2b2230" {...OUT} />
				{Array.from({length: 9}).map((_, i) => { const h = 60 + 50 * Math.abs(wob(t, 3 + rnd(i), 1, i)) * (0.6 + heat); return <path key={i} d={`M${350 + i * 60} 1300 Q${356 + i * 60} ${1300 - h * 0.5} ${380 + i * 60} ${1300 - h} Q${402 + i * 60} ${1300 - h * 0.5} ${410 + i * 60} 1300Z`} fill={i % 2 ? '#ffb02e' : '#ff6a2a'} stroke={INK} strokeWidth={5} />; })}
				{!boom && <><Steam t={t} x={340} y={860} o={heat} dir={-1} /><Steam t={t} x={900} y={860} o={heat} dir={1} /></>}
				{t > b - 0.1 && (
					<G x={kf(t, [[b - 0.1, -260], [b + 0.45, 150], [x, 150], [x + 0.45, -420]], easeOut)} y={1420} s={1.18} r={boom ? -30 * fly : 0}>
						<Char look={RODRIGO} t={t} seed={3} p={boom ? {wide: 1, mouth: 1, brow: 1, aL: [120, 160], aR: [120, 160]} : {mouth: talking(t) * 0.4, curve: 0.9, brow: -0.4, look: [t > c ? 0.9 : 0, t > c ? -0.2 : 0.1], lean: t > c ? kf(t, [[c, 0], [c + 0.35, 7]]) : 0, aL: t < c ? [30, 150] : [20, 40], aR: [kf(t, [[c, 20], [c + 0.35, 104]]), kf(t, [[c, 12], [c + 0.35, 98 + wob(t, 6, 3)]])], bob: t < b + 0.5 ? -Math.abs(wob(t, 3, 18)) : 0}} />
					</G>
				)}
				<G x={620} y={1296}><Pot t={t} heat={boom ? 0.4 : heat} lid={1} lidFly={boom ? fly : 0} /></G>
				{!boom && <Plate t={t} t0={W('rod1', 3)} x={450} y={1366} name="CELESTINO RODRIGO" sub="Ministro de Economía" c="#a3243b" />}
				{boom && (
					<g>
						<Burst x={620} y={820} r={kf(t, [[x, 80], [x + 0.18, 760], [x + 0.6, 1100]], easeOut)} c1="#ff5a2a" rot={t * 40} n={16} /><Burst x={620} y={820} r={kf(t, [[x, 40], [x + 0.18, 520], [x + 0.6, 800]], easeOut)} c1="#ffd23c" rot={-t * 50} n={14} /><Burst x={620} y={820} r={kf(t, [[x, 20], [x + 0.18, 300], [x + 0.6, 480]], easeOut)} c1="#fffbe0" n={12} line={false} />
						{Array.from({length: 16}).map((_, i) => { const q = clamp((t - x) / 0.9), an = -Math.PI * (0.08 + 0.84 * rnd(i)), v = 700 + 700 * rnd(i + 8); return <G key={i} x={620 + Math.cos(an) * v * easeOut(q)} y={820 + Math.sin(an) * v * easeOut(q) + 700 * q * q} r={t * 400 * (rnd(i) - 0.5) + i * 40} s={0.8 + rnd(i + 2) * 0.6}><rect x={-46} y={-26} width={92} height={52} rx={6} fill={i % 2 ? '#8fdc8a' : '#ffb27a'} {...OUT} strokeWidth={6} /><Txt size={36} sw={7}>$</Txt></G>; })}
						<Smoke x={620} y={900} t={t} t0={x + 0.12} d={1.1} n={14} spread={620} size={190} c="#fff0dc" />
						<G x={620} y={kf(t, [[x + 0.2, 900], [x + 0.95, -700]], easeIn)} s={kf(t, [[x + 0.2, 0.4], [x + 0.6, 1.5]])}><Dolar t={t} p={{mouth: 1}} /></G>
						<rect x={-900} y={-900} width={3000} height={4000} fill="#fff" opacity={kf(t, [[x, 0.95], [x + 0.22, 0]])} />
					</g>
				)}
			</L>
			<L d={1.2}><Dust t={t} c="#ffd98a" vy={-60 - heat * 80} n={26} /></L>
		</Cam>
	);
};

/* ── 4. El dólar se dispara ── */
export const S7: React.FC<SP> = ({t}) => {
	const t0 = E('rod2') + 0.3, a = W('dol', 2), n1 = W('dol', 4), n2 = W('dol', 6);
	const v = kf(t, [[a, 10], [n1, 10], [n2 + 0.15, 26]]);
	const h = kf(t, [[t0, 0], [a, 60], [n1, 160], [n2 + 0.2, 1500], [n2 + 1, 1580]]);
	const [dx, dy] = shake(t, n2 + 0.1, 40, 0.5);
	return (
		<Cam t={t} x={dx} y={dy} z={kf(t, [[t0, 1.15], [n1, 1], [n2 + 0.1, 1.02], [n2 + 0.3, 1.1]])} r={kf(t, [[n1, 0], [n2, -4]])}>
			<L d={0.3}><Sky stops={[[0, '#2456b8'], [0.5, '#4c9fe8'], [1, '#bfe9ff']]} />
				{Array.from({length: 7}).map((_, i) => <g key={i} transform={`translate(${rnd(i) * 1150 - 40} ${((i * 330 + h * 1.4) % 2300) - 200}) scale(${0.9 + rnd(i + 4)})`}><path d="M-120 30 Q-130 -20 -70 -24 Q-40 -76 20 -50 Q70 -70 90 -20 Q140 -16 130 30Z" fill="#fff" {...OUT} strokeWidth={6} /><path d="M-100 26 Q0 6 124 26" stroke="#7fb4e0" strokeWidth={12} fill="none" opacity={0.5} /></g>)}
			</L>
			<L d={0.6}><G y={h * 0.75}>{[-120, 60, 760, 930].map((x, i) => <Tower key={x} x={x} y={1900} w={190} h={700 + rnd(i) * 420} c={['#8d5a8c', '#b0607a', '#5a62a8', '#a4577e'][i]} seed={i + 60} />)}</G></L>
			<L>
				{/* regla de cotización */}
				<rect x={838} y={-400} width={130} height={3000} fill="#fffaf0" {...OUT} strokeWidth={10} />
				{Array.from({length: 17}).map((_, i) => { const n = 10 + i; const y = 960 - (n - v) * 190; return y < -300 || y > 2300 ? null : <g key={n}><path d={`M838 ${y} h36`} {...OUT} /><Txt x={918} y={y + 2} size={56} fill={n === 26 ? '#e5322d' : INK} stroke="none" sw={0}>{n}</Txt></g>; })}
				<path d="M790 960 l60 -40 v80Z" fill="#e5322d" {...OUT} />
				{t > n1 && Array.from({length: 9}).map((_, i) => <rect key={i} x={rnd(i) * 760} y={((rnd(i + 5) * 2200 + t * 3600) % 2400) - 300} width={9} height={220} rx={5} fill="#fff" opacity={0.5 * clamp((n2 + 0.4 - t) * 3)} />)}
				{/* estela */}
				<path d={`M250 1120 Q${330 + wob(t, 4, 30)} 1500 ${300 + wob(t, 3, 40)} 2300 L${520 + wob(t, 3, 40, 1)} 2300 Q${480 + wob(t, 4, 30, 1)} 1500 560 1120Z`} fill="#ff8a2a" {...OUT} opacity={clamp((t - a) * 5)} />
				<path d={`M320 1120 Q${370 + wob(t, 5, 20)} 1400 400 1900 Q${450 + wob(t, 5, 20)} 1400 490 1120Z`} fill="#ffe27a" opacity={clamp((t - a) * 5)} />
				<Smoke x={400} y={1500} t={(t * 1.4) % 0.7} t0={0} d={0.7} n={7} spread={190} size={90} up={-200} />
				<G x={405 + wob(t, 6, 5)} y={960 + kf(t, [[t0, 260], [a, 0], [n1, 40], [n1 + 0.2, -20]])} s={1.25} r={kf(t, [[n1, 0], [n1 + 0.2, -9]]) + wob(t, 2, 3)}><Dolar t={t} p={{aL: [150, 172], aR: [60, 150], mouth: 0.9}} /></G>
			</L>
			<Badge x={420} y={440} t={t} t0={n1 - 0.25} txt={`$${Math.round(v)}`} size={kf(t, [[n1, 150], [n2 + 0.1, 210]])} c="#2d9a55" />
			<Badge x={430} y={690} t={t} t0={n2 + 0.2} txt="+160%" size={118} c="#e5322d" r={5} />
		</Cam>
	);
};

/* ── 5. La nafta ── */
export const S8: React.FC<SP> = ({t}) => {
	const t0 = S('naf') - 0.1, a = W('naf', 1), n = W('naf', 5);
	const k = kf(t, [[a, 0], [n + 0.15, 1]]);
	const [dx, dy] = shake(t, n + 0.1, 36, 0.5);
	const roll = (d: number) => Math.floor(k < 1 ? (t * (9 + d * 5) + d * 3) % 10 : 9);
	return (
		<Cam t={t} x={kf(t, [[t0, 120], [a + 0.5, 0], [n, 20]]) + dx} y={dy} z={kf(t, [[t0, 1.2], [a + 0.5, 1.02], [n, 1.06], [n + 0.2, 1.16]])}>
			<L d={0.35}><Sky stops={[[0, '#5a3d8c'], [0.5, '#e0658a'], [0.8, '#ffb36a'], [1, '#c9705a']]} /><Glow x={300} y={1100} r={600} c="#ffe0a0" o={0.8} />{Array.from({length: 9}).map((_, i) => <Tower key={i} x={-200 + i * 170} y={1300} w={150} h={150 + rnd(i + 11) * 260} c="#a34a7a" seed={i} />)}</L>
			<L d={0.75}>
				<path d="M-300 330 H1400 V480 H-300Z" fill="#fff3dc" {...OUT} strokeWidth={10} /><path d="M-300 430 H1400 V480 H-300Z" fill="#e5322d" {...OUT} /><rect x={120} y={480} width={60} height={860} fill="#d8cfe0" {...OUT} /><Txt x={360} y={382} size={84} fill="#e5322d" sw={0} stroke="none">NAFTA</Txt>
				{[380, 760].map((x) => <g key={x}><rect x={x - 70} y={480} width={140} height={20} fill="#fff7c0" {...OUT} strokeWidth={5} /><Rays x={x} y={495} t={t} o={0.35} n={1} len={860} /></g>)}
			</L>
			<L>
				<rect x={-600} y={1330} width={2400} height={1200} fill="#6a5a70" {...OUT} />
				{/* auto */}
				<G x={150} y={1420} s={1.15}><g transform={`translate(0 ${wob(t, 2, 2)})`}><path d="M-330 -60 Q-330 -150 -250 -160 L-190 -170 Q-150 -270 -60 -270 H60 Q130 -270 170 -168 Q250 -160 256 -60Z" fill="#f2c84b" {...OUT} strokeWidth={10} /><path d="M-160 -172 Q-124 -240 -60 -240 H-20 V-172Z M10 -172 V-240 H54 Q104 -240 134 -172Z" fill="#c8efff" {...OUT} strokeWidth={7} /><path d="M-320 -90 H252" stroke="#fff" strokeWidth={10} opacity={0.6} /><circle cx={236} cy={-118} r={18} fill="#fff" {...OUT} strokeWidth={6} />{[-200, 140].map((x) => <g key={x}><circle cx={x} cy={-48} r={56} fill="#2b2230" {...OUT} /><circle cx={x} cy={-48} r={26} fill="#d8d3dc" {...OUT} strokeWidth={5} /></g>)}</g></G>
				{/* surtidor */}
				<G x={800} y={1430} s={1 + 0.05 * k} r={wob(t, 9, 2 * k * (1 - clamp((t - n - 0.2) * 3)))}>
					<rect x={-150} y={-20} width={300} height={40} rx={8} fill="#8e849c" {...OUT} /><rect x={-130} y={-620} width={260} height={604} rx={34} fill="#e5322d" {...OUT} strokeWidth={11} /><path d="M60 -616 H96 Q130 -616 130 -586 V-50 Q130 -18 96 -18 H60Z" fill="#4a1040" opacity={0.28} />
					<circle cx={0} cy={-690} r={78} fill="#fff7dc" {...OUT} strokeWidth={10} /><path d="M0 -742 C40 -690 40 -650 0 -648 C-40 -650 -40 -690 0 -742Z" fill="#ffb02e" {...OUT} strokeWidth={6} />
					<rect x={-104} y={-570} width={208} height={136} rx={14} fill="#1b1426" {...OUT} />
					{[0, 1, 2].map((d) => <g key={d}><rect x={-94 + d * 64} y={-556} width={58} height={106} rx={8} fill="#fffaf0" /><Txt x={-65 + d * 64} y={-502} size={82} fill={k > 0.6 ? '#e5322d' : INK} sw={0} stroke="none">{t < a ? '0' : roll(d)}</Txt></g>)}
					<Txt y={-385} size={54}>$ x LITRO</Txt><rect x={-90} y={-330} width={180} height={230} rx={18} fill="#fff3dc" {...OUT} /><Txt y={-216} size={120} fill="#e5322d" sw={0} stroke="none">↑</Txt>
				</G>
				<path d={`M690 1180 C560 ${1420 + wob(t, 0.8, 20)} 540 1240 500 1140`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M690 1180 C560 ${1420 + wob(t, 0.8, 20)} 540 1240 500 1140`} fill="none" stroke="#4f4560" strokeWidth={14} strokeLinecap="round" />
				<G x={410} y={1450} s={1.1}><Char look={TITO} t={t} p={{wide: 0.3 + 0.7 * k, brow: 1, curve: -1, mouth: 0.15 + 0.85 * k, look: [0.9, -0.4], hatY: -70 * kf(t, [[n, 0], [n + 0.12, 1], [n + 0.45, 0]]), aR: [58, 66], aL: [50, kf(t, [[a, 90], [n, 165]])], sweat: k, head: 5, holdR: <path d="M-10 -14 H56 V10 H20 V40 H-10Z" fill="#d8d3dc" {...OUT} strokeWidth={7} />}} /></G>
			</L>
			<Badge x={390} y={600} t={t} t0={n - 0.05} txt="+170%" size={176} c="#e5322d" r={-7} />
		</Cam>
	);
};

/* ── 6. El techo al sueldo ── */
export const S9: React.FC<SP> = ({t}) => {
	const t0 = S('sue') - 0.1, a = W('sue', 3), b = W('sue', 6), n = W('sue', 7);
	const grow = kf(t, [[t0, 1.25], [a, 1.75]]);
	const top = kf(t, [[a, -300], [b, 420], [b + 0.12, 760], [n, 780], [n + 0.12, 905]], easeIn);
	const full = 1420 - 330 * grow;
	const sq = clamp((1420 - (top + 90)) / (330 * grow), 0.2, 1);
	const [dx, dy] = shake(t, t > n ? n + 0.1 : b + 0.1, 34, 0.45);
	const pressed = top + 90 > full;
	return (
		<Cam t={t} x={dx} y={kf(t, [[t0, 200], [a, 100], [b, 0]]) + dy} z={kf(t, [[t0, 1.35], [a, 1.15], [b, 1.02], [n + 0.1, 1.02], [n + 1.1, 1.1]])}>
			<L d={0.5}><Sky stops={[[0, '#3b2a6b'], [0.7, '#7a4a9a'], [1, '#563478']]} />{Array.from({length: 9}).map((_, i) => <rect key={i} x={-200 + i * 170} y={-300} width={80} height={1700} fill="#fff" opacity={0.05} />)}
				<g transform="translate(200 700)"><rect x={-110} y={-140} width={220} height={280} fill="#efe0c0" {...OUT} strokeWidth={12} /><path d="M-80 90 L-30 30 L20 50 L80 -70" {...OUT} fill="none" stroke="#2d9a55" strokeWidth={14} /></g></L>
			<L>
				<rect x={-600} y={1420} width={2400} height={1200} fill="#8a5a4a" {...OUT} strokeWidth={10} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-600 ${1500 + i * 90} H1800`} stroke={INK} strokeWidth={5} opacity={0.3} />)}
				<ellipse cx={540} cy={1430} rx={300 * grow * 0.8} ry={30} fill="#000" opacity={0.3} />
				<G x={540} y={1420} s={grow} sx={pressed ? 1 + (1 - sq) * 0.5 : 1} sy={pressed ? sq : 1}>
					<Sueldo t={t} p={pressed ? {wide: 0.8, brow: 1, curve: -1, mouth: 0.6, look: [0, -1], sweat: 1, aL: [120, 178], aR: [120, 178], lean: wob(t, 8, 1)} : {curve: 1, mouth: t < a ? 0.4 : 0.1, look: [0, t < a ? 0 : -1], brow: t < a ? 0 : 1, aL: [100, 60 + wob(t, 2, 20)], aR: [100, 60 - wob(t, 2, 20)], bob: -Math.abs(wob(t, 1.6, 14))}} />
				</G>
				{!pressed && t < a && [0, 1, 2, 3, 4].map((i) => <G key={i} x={540 + Math.cos(i * 1.26 + 0.3) * 360} y={1000 + Math.sin(i * 1.26 + 0.3) * 330} s={0.6 + wob(t, 1.5, 0.4, i)} r={t * 60}><path d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10Z" fill="#ffe27a" {...OUT} strokeWidth={5} /></G>)}
				{/* losa */}
				<G y={top}>
					<rect x={440} y={-1900} width={200} height={1800} fill="#8e9ab3" {...OUT} strokeWidth={10} /><rect x={466} y={-1900} width={30} height={1800} fill="#fff" opacity={0.4} />
					<rect x={30} y={-150} width={1020} height={240} rx={18} fill="#c9b7a0" {...OUT} strokeWidth={12} /><path d="M30 30 H1050 V72 Q1050 90 1032 90 H48 Q30 90 30 72Z" fill="#7a5a5a" opacity={0.5} />
					<path d="M90 -150 L130 -90 L110 -40 M960 90 L930 30 L970 -10" fill="none" stroke={INK} strokeWidth={6} opacity={0.6} />
					<Txt x={t > n - 0.05 ? 330 : 540} y={-28} size={150} fill="#fff">TECHO</Txt>
					<Badge x={810} y={-34} t={t} t0={n - 0.05} txt="38%" size={150} c="#e5322d" r={4} />
					<G x={210} y={-146} s={0.92}><Char look={RODRIGO} t={t} seed={3} p={{curve: 0.9, mouth: 0.1 + talking(t) * 0.3, brow: -0.6, look: [0.6, 1], aL: [35, -40], aR: [35, -40], bob: -30 * Math.abs(wob(t, 1.3, 1)) * (t > b ? 1 : 0)}} /></G>
				</G>
				<Smoke x={160} y={1400} t={t} t0={b + 0.1} d={0.7} n={5} spread={170} size={60} c="#f3dcc0" /><Smoke x={920} y={1400} t={t} t0={b + 0.1} d={0.7} n={5} spread={170} size={60} c="#f3dcc0" seed={9} />
			</L>
			<L d={1.2}><Rays x={900} y={-100} t={t} ang={24} o={0.25} color="#ffd0f0" /><Dust t={t} /></L>
		</Cam>
	);
};
