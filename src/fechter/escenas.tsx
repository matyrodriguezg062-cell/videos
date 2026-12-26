import React from 'react';
import {Alambre, Calle, Cam, Cielo, ESTE, Grad, Guardia, Haz, Muro, Paloma, Polvo, Rayos, Suelo, Torre, Vecinos} from './escenarios';
import {Cabeza, HELMUT, PETER, Personaje, correr, VECINOS, type Cara, type Look, type Pose} from './rig';
import {H, O, W, back, inn, k, lin, mix, osc, out, rnd, shake} from './util';

/** t = tiempo interno de la escena (ver mapa.json); r = segundo real del video. */
export type P = {t: number; r: number};
export const DUR = 45;
const FUENTE = 'Baloo';

const Rotulo: React.FC<{x: number; y: number; s: number; children: React.ReactNode; fill?: string; op?: number; rot?: number; esc?: number}> = ({x, y, s, children, fill = '#fff', op = 1, rot = 0, esc = 1}) => (
	<text transform={`translate(${x},${y}) rotate(${rot}) scale(${esc})`} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={s} fill={fill} stroke={O} strokeWidth={s * 0.2} paintOrder="stroke" strokeLinejoin="round" opacity={op}>{children}</text>
);

const Vineta: React.FC<{c?: string; op?: number; id: string}> = ({c = '#0a0d18', op = 0.65, id}) => (
	<g>
		<radialGradient id={id} cx="0.5" cy="0.45" r="0.75"><stop offset="0.45" stopColor={c} stopOpacity={0} /><stop offset="1" stopColor={c} stopOpacity={op} /></radialGradient>
		<rect width={W} height={H} fill={`url(#${id})`} />
	</g>
);

const ACOSTADO: Pose = {lean: 6, cabeza: 14, brI: [28, 62], brD: [44, 48], piI: [34, -58], piD: [10, -30]};
/** Peter caído de lado, cabeza a la derecha. Origen: suelo bajo la cadera. */
const Caido: React.FC<{t: number; cara: Cara; pose?: Pose; abierta?: boolean; l?: Look}> = ({t, cara, pose, abierta, l = PETER}) => (
	<g>
		<ellipse cx={60} cy={6} rx={330} ry={30} fill="#000" opacity={0.35} />
		<g transform="translate(0,-46) rotate(78)">
			<Personaje l={l} t={t} pose={{...ACOSTADO, ...pose}} cara={cara} giro={0.6} manoAbierta={abierta} />
		</g>
	</g>
);

/* ───────── 1a / 11 · Primer plano (continuo en tt para que el loop no se note) ───────── */
export const Retrato: React.FC<{tt: number}> = ({tt}) => {
	const t = tt + 10;
	const z = 4.35 + tt * 0.42;
	const lat = Math.max(0, Math.sin(t * Math.PI * 2 * 1.4)) ** 6;
	return (
		<g>
			<Cam t={t} z={1} mano={5}>
				<g transform="translate(-60,-120) scale(1.12)"><Muro y={1950} h={1900} id="r" b={170} alambre={false} t={t} c="#7d8a8c" s="#4c5a60" /></g>
				<rect x={-200} y={-200} width={1500} height={2300} fill="#16324a" opacity={0.42} />
				<Haz x={1250} y={-160} ang={40 + osc(t, 0.12, 5)} id="rh" op={0.75} ancho={520} largo={2500} c="#ffd58a" />
				<g transform={`translate(520,${830 + osc(t, 0.75, 9)}) scale(${z}) rotate(${osc(t, 0.4, 1.4)})`}>
					<path d="M-150,230 C-140,130 -70,104 -34,96 L-30,60 H34 L38,96 C80,104 140,130 150,230 V400 H-150Z" fill={PETER.top} stroke={O} strokeWidth={5} />
					<path d="M-150,230 C-140,130 -70,104 -34,96 L-10,150 -30,400 H-150Z" fill={PETER.topS} />
					<path d="M-34,96 L-28,58 H34 L38,96 L6,156Z" fill={PETER.pielS} stroke={O} strokeWidth={4} />
					<path d="M-36,94 L-62,128 L4,186 L66,128 L40,94 L6,156Z" fill="#f4ead6" stroke={O} strokeWidth={4} strokeLinejoin="round" />
					<Cabeza l={PETER} t={t} sw={4.2} detalle giro={0.35} luz="#ffd08a" sinParpadeo cara={{boca: 'triste', ceja: 1.25, ojo: 1.22, miraX: osc(t, 1.1, 0.3) + 0.2, miraY: -0.35}} viento={osc(t, 0.8, 5)} />
					{[[-58, -34, 0], [70, -20, 0.5]].map(([x, y, f], i) => { const q = (t * 0.55 + f) % 1; return <path key={i} transform={`translate(${x},${y + q * 70})`} d="M0,-9 C6,0 7,4 0,8 C-7,4 -6,0 0,-9Z" fill="#bfe9f5" stroke={O} strokeWidth={2.6} opacity={k(q, 0, 0.1) * k(q, 0.8, 1, 1, 0)} />; })}
				</g>
				<Polvo t={t} seed="ret" />
			</Cam>
			<Vineta id="rv" op={0.85} c="#1c0409" />
			<rect width={W} height={H} fill="#c0101c" opacity={0.05 + lat * 0.16} />
		</g>
	);
};

/* ───────── 1b · A la vista de todos ───────── */
const FrenteEste: React.FC<{t: number; cabezas: (i: number) => number; caido?: React.ReactNode; cara: Cara; atardecer?: number}> = ({t, cabezas, caido, cara, atardecer = 0}) => (
	<g>
		<Cielo a={ESTE.cielo1} b="#e9c98f" id="fc" t={t} sol={[830, 330, '#ffdf9a']} />
		<rect x={-900} y={-700} width={2900} height={2200} fill="#e0643a" opacity={atardecer * 0.45} />
		<Calle y={960} seed={7} esc={0.85} niebla={0.25} />
		<Vecinos t={t} y={795} xs={[-40, 135, 320, 500, 690, 870, 1050, 1220]} sube={cabezas} cara={cara} mirar={0.05} luz="#ffc777" />
		<Muro y={1420} h={440} id="fm" t={t} c="#98a09b" s="#67716f" />
		<Suelo y={1420} c="#8b8d7c" s="#4f5650" id="fs" />
		<path d="M-900,1420 H2000 V1540 C1300,1590 200,1500 -900,1570Z" fill="#1d2b36" opacity={0.35} />
		{caido}
	</g>
);

export const Todos: React.FC<P> = ({t}) => {
	const z = k(t, 1.42, 4.2, 2.0, 1.0, out);
	return (
		<g>
			<Cam t={t} z={z} fx={mix(560, 540, k(t, 1.4, 3.4))} fy={mix(1420, 1170, k(t, 1.4, 3.4, 0, 1, out))} sx={shake(t, 1.42, 22)}>
				<FrenteEste t={t} cabezas={(i) => k(t, 2.45 + rnd(`q${i}`) * 0.5, 2.85 + rnd(`q${i}`) * 0.5, 0, 1, back)} cara={{boca: 'o', ceja: 1, ojo: 1.2, miraX: 0, miraY: 1}} caido={<g transform="translate(500,1530)"><Caido t={t} cara={{boca: 'dientes', ceja: 1, ojo: 0.1}} pose={{brD: [44 + osc(t, 0.6, 5), 48]}} /></g>} />
			</Cam>
			<Haz x={830} y={-50} ang={14} id="th" op={0.55} ancho={360} largo={1800} />
			<Vineta id="tv" c="#3d0a12" op={0.8} />
		</g>
	);
};

/* ───────── 2a · El muro parte Berlín ───────── */
export const Berlin: React.FC<P> = ({t}) => {
	const n = 9;
	const frio = k(t, 5.0, 6.4);
	const golpe = Array.from({length: n}, (_, i) => 5.05 + i * 0.13);
	const sh = golpe.reduce((a, g) => a + shake(t, g, 7, 0.2), 0);
	return (
		<g>
			<Cam t={t} z={k(t, 4.15, 7.4, 1.16, 1.0, out)} fx={540} fy={1000} sy={sh}>
				<Cielo a="#e79a55" b="#ffe3ac" id="bc" t={t} sol={[850, 480, '#ffe9b0']} />
				<g opacity={frio}><Grad id="bf" x2={1} y2={0} c={[[0, '#3e6072', 0.95], [0.46, '#6d8a90', 0.9], [0.56, '#ffffff', 0]]} /><rect x={-900} y={-700} width={2300} height={2300} fill="url(#bf)" /></g>
				<Calle y={1060} seed={3} esc={0.8} niebla={0.35} />
				<Calle y={1240} seed={12} esc={1.05} />
				<g opacity={frio}><clipPath id="bizq"><rect x={-900} y={-700} width={1440} height={2100} /></clipPath><g clipPath="url(#bizq)"><Calle y={1060} seed={3} esc={0.8} este niebla={0.3} /><Calle y={1240} seed={12} esc={1.05} este /></g></g>
				<Suelo y={1240} c="#d3a266" s="#8a6238" id="bs" />
				<g opacity={frio}><Suelo y={1240} c="#848a7e" s="#49524f" id="bs2" x1={540} /></g>
				{/* bloques del muro en fuga hacia cámara */}
				{golpe.map((g, i) => {
					const p = i / (n - 1);
					const y = mix(1245, 2050, p ** 1.5);
					const s = mix(0.42, 2.3, p ** 1.4);
					const d = k(t, g - 0.22, g, 1, 0, inn);
					return t < g - 0.22 ? null : (
						<g key={i} transform={`translate(540,${y - d * 1500}) scale(${s})`}>
							<path d="M-70,0 V-290 L-40,-318 H100 L70,-290 V0Z" fill="#6b7370" stroke={O} strokeWidth={7} strokeLinejoin="round" />
							<path d="M-70,0 V-290 H70 V0Z" fill="#b3b5a8" stroke={O} strokeWidth={7} strokeLinejoin="round" />
							{[0, 1, 2, 3].map((r) => <path key={r} d={`M-70,${-58 - r * 58} H70 M${r % 2 ? 0 : -30},${-r * 58} v-58 ${r % 2 ? '' : `M34,${-r * 58} v-58`}`} stroke={O} strokeWidth={4} />)}
							<path d="M-70,0 V-290 H-44 V0Z" fill="#2c3d47" opacity={0.35} />
							<path d="M-60,-316 v-54 l-20,-26 M-60,-370 l20,-26 M80,-316 v-54 l-20,-26 M80,-370 l20,-26 M-80,-396 q80,24 140,0 M-60,-350 q70,22 140,0" stroke={O} strokeWidth={6} fill="none" />
							{d === 0 && t < g + 0.45 ? <g opacity={1 - (t - g) / 0.45}>{[-1, 1].map((q) => <ellipse key={q} cx={q * (90 + (t - g) * 260)} cy={-8} rx={50 + (t - g) * 90} ry={30} fill="#e9dcc0" />)}</g> : null}
						</g>
					);
				})}
			</Cam>
			<Vineta id="bv" op={0.5} />
			<Rotulo x={540} y={390} s={170} esc={k(t, 4.35, 4.7, 0, 1, back)} rot={-3}>BERLÍN</Rotulo>
			<Rotulo x={540} y={560} s={170} fill="#ffd23f" esc={k(t, 5.1, 5.4, 0, 1, back)} rot={-3}>1962</Rotulo>
			<g opacity={k(t, 6.2, 6.5)}><Rotulo x={250} y={760} s={64} fill="#bfe0ea">ESTE</Rotulo><Rotulo x={840} y={760} s={64} fill="#ffe08a">OESTE</Rotulo></g>
		</g>
	);
};

/* ───────── 2b · Peter albañil ───────── */
export const Albanil: React.FC<P> = ({t}) => {
	const c = (t - 7.3) / 0.95;
	const f = c % 1;
	const golpe = Math.sin(f * Math.PI * 2);
	return (
		<g>
			<Cam t={t} z={k(t, 7.3, 9.2, 1.0, 1.14)} fx={540} fy={940}>
				<Cielo a={ESTE.cielo1} b={ESTE.cielo2} id="ac" t={t} />
				<Calle y={1160} seed={22} este niebla={0.35} />
				<g stroke={O} strokeWidth={26}><path d="M90,1500 V300 M990,1500 V300 M0,640 H1080" /></g>
				<g stroke="#a67a48" strokeWidth={13}><path d="M90,1500 V300 M990,1500 V300 M0,640 H1080" /></g>
				<g transform="translate(430,1330) scale(2)">
					<Personaje l={PETER} t={t} giro={0.55} cara={{boca: 'sonrisa', ceja: 0.2, miraY: 0.5, miraX: 0.5}} pose={{lean: 5 + golpe * 3, cabeza: 6 + golpe * 3, brD: [36 + golpe * 16, 44 - golpe * 16], brI: [-24, 74 + golpe * 6]}}
						mano={<g transform="translate(8,18) rotate(24)"><path d="M0,0 L34,14" stroke={O} strokeWidth={18} strokeLinecap="round" /><path d="M0,0 L34,14" stroke="#8a5a30" strokeWidth={8} strokeLinecap="round" /><path d="M32,2 L112,30 L34,46Z" fill="#cfd6d8" stroke={O} strokeWidth={7} strokeLinejoin="round" /></g>} />
				</g>
				{[0, 1, 2, 3].map((r) => Array.from({length: 7}, (_, i) => {
					const x = -60 + i * 200 - (r % 2) * 100;
					const y = 1660 - r * 112;
					const t0 = 7.45 + (i - 3) * 0.42;
					const cae = r === 3 ? (i < 3 ? 0 : k(t, t0, t0 + 0.2, 1, 0, inn)) : 0;
					if (r === 3 && i >= 3 && t < t0) return null;
					return (
						<g key={`${r}${i}`} transform={`translate(${x},${y - cae * 340}) rotate(${cae * 14})`}>
							<rect width={194} height={106} rx={10} fill={['#c4674a', '#b65a40', '#cf7654'][(i + r) % 3]} stroke={O} strokeWidth={8} />
							<path d="M16,20 H120" stroke="#fff" opacity={0.35} strokeWidth={8} strokeLinecap="round" /><rect x={4} y={74} width={186} height={28} fill="#3a1410" opacity={0.28} />
						</g>
					);
				}))}
				<rect x={-300} y={1664} width={1700} height={700} fill="#6a5548" />
			</Cam>
			<Haz x={1100} y={-80} ang={35} id="ah" op={0.5} c="#ffe2a0" />
			<Polvo t={t} seed="al" />
			<g transform={`translate(${k(t, 7.4, 7.75, -900, 0, back)},0) rotate(-2 540 400)`}>
				<rect x={110} y={190} width={860} height={136} rx={22} fill="#ffd23f" stroke={O} strokeWidth={10} />
				<text x={540} y={293} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={104} fill={O}>PETER FECHTER</text>
			</g>
			<g transform={`translate(0,${k(t, 8.35, 8.6, -30, 0, back)})`} opacity={k(t, 8.35, 8.5)}><Rotulo x={540} y={412} s={70}>18 AÑOS · ALBAÑIL</Rotulo></g>
			<Vineta id="av" />
		</g>
	);
};

/* ───────── 2c · Encerrado ───────── */
export const Encerrado: React.FC<P> = ({t}) => {
	const alto = k(t, 9.15, 10.7, 360, 900, out);
	return (
		<g>
			<Cam t={t} z={k(t, 9.15, 11.15, 1.75, 1.0)} fx={540} fy={k(t, 9.15, 11.15, 1300, 980)}>
				<Cielo a="#47646f" b="#dcc48e" id="ec" t={t} sol={[560, 460, '#ffdf9a']} />
				<Torre x={920} y={1300} s={1.35} t={t} />
				<Rayos x={560} y={460} t={t} id="er" op={0.35} />
				<Muro y={1480} h={alto} id="em" b={88} t={t} c="#8d9794" s="#5d6a6b" />
				<Suelo y={1480} c="#7f8579" s="#434c4a" id="es" />
				<path d={`M-900,1480 H2000 V${1480 + alto * 0.35} H-900Z`} fill="#0f1d28" opacity={0.45} />
				<g transform="translate(500,1500) scale(.95)">
					<ellipse cx={0} cy={218} rx={120} ry={18} fill="#000" opacity={0.4} />
					<Personaje l={PETER} t={t} atras giro={0} pose={{cabeza: k(t, 9.6, 10.4, 0, -7), brI: [-10, -6], brD: [10, k(t, 10.2, 10.5, 6, -14)]}} />
				</g>
			</Cam>
			<Vineta id="ev" op={0.8} />
		</g>
	);
};

/* ───────── 3a · Escondidos ───────── */
export const Escondidos: React.FC<P> = ({t}) => {
	const sube = k(t, 11.2, 11.65, 1, 0, back);
	const mira = k(t, 12.35, 12.6);
	return (
		<g>
			<Cam t={t} z={k(t, 11.1, 13.3, 1.0, 1.13)} fy={960}>
				<rect x={-300} y={-300} width={1700} height={2600} fill="#2d2a35" />
				{Array.from({length: 11}, (_, i) => <path key={i} d={`M${-100 + i * 130},-200 V2200`} stroke="#1c1a23" strokeWidth={8} />)}
				<svg x={120} y={560} width={840} height={620} viewBox="120 560 840 620" overflow="hidden">
					<Cielo a="#7b9a9c" b="#ffe0a0" id="xc" t={t} sol={[760, 640, '#ffe6ac']} />
					<Calle y={1000} seed={5} esc={0.6} niebla={0.4} />
					<Muro y={1200} h={240} id="xm" b={52} t={t} />
				</svg>
				<g fill="none" stroke={O}><path d="M120,560 H960 V1180 H120Z" strokeWidth={54} /><path d="M120,560 H960 V1180 H120Z" stroke="#7d5734" strokeWidth={36} /></g>
				{[[370, PETER, 0], [725, HELMUT, 1]].map(([x, l, i]) => {
					const L = l as Look;
					const j = i as number;
					const dir = j ? mix(1, -1, Math.round(mira)) : 1;
					return (
						<g key={j} transform={`translate(${x},${1130 + sube * 420 + j * -30 + osc(t, 0.7, 6, j * 2)})`}>
							<path d="M-190,360 C-180,170 -100,130 0,130 C100,130 180,170 190,360 V900 H-190Z" fill={L.top} stroke={O} strokeWidth={11} />
							<path d="M-190,360 C-180,170 -100,130 -40,130 C-90,300 -80,500 -90,900 H-190Z" fill={L.topS} />
							<g transform={`scale(${1.72 * dir},1.72) rotate(${osc(t, 0.5, 2, j)})`}>
								<Cabeza l={L} t={t} seed={j + 1} sw={6.5} giro={0.6} luz="#ffd890" cara={mira > 0.5 ? {boca: j ? 'sonrisa' : 'dientes', ceja: j ? -0.3 : 0.6, miraX: 0.9} : {boca: 'neutra', ceja: 0.5, miraX: osc(t, 0.9, 1), miraY: -0.2, ojo: 1.1}} />
							</g>
						</g>
					);
				})}
				<path d="M-300,1610 H1400 V2300 H-300Z" fill="#5b4030" stroke={O} strokeWidth={12} /><path d="M-300,1640 H1400" stroke="#8a6444" strokeWidth={14} />
			</Cam>
			<Haz x={1180} y={-120} ang={36} id="xh" op={0.5} ancho={480} />
			<Polvo t={t} seed="esc" n={40} />
			<g transform={`translate(540,330) rotate(${-4 + osc(t, 0.5, 1.5)}) scale(${k(t, 11.3, 11.6, 0, 1, back)})`}>
				<rect x={-150} y={-170} width={300} height={330} rx={20} fill="#fff8e6" stroke={O} strokeWidth={11} /><path d="M-150,-150 q0,-20 20,-20 H130 q20,0 20,20 V-86 H-150Z" fill="#d8402f" stroke={O} strokeWidth={11} />
				<text y={-104} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={60} fill="#fff">AGOSTO</text>
				<text y={116} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={220} fill={O}>17</text>
			</g>
			<Vineta id="xv" op={0.75} />
		</g>
	);
};

/* ───────── 3b · Corren ───────── */
export const Corren: React.FC<P> = ({t}) => {
	const l = t - 13.3;
	const cam = l * 900;
	const f = l * Math.PI * 2 * 1.9;
	const capa = (v: number, per: number) => -((cam * v) % per);
	return (
		<g>
			<Cam t={t} z={k(t, 13.3, 15.3, 1.22, 1.02)} fx={560} fy={1190} mano={8} rot={-2}>
				<Cielo a={ESTE.cielo1} b="#f0d49a" id="cc" t={t * 3} sol={[900, 420, '#ffe3a0']} />
				<g transform={`translate(${-cam * 0.16},0)`}><Calle y={1120} seed={31} este esc={0.8} niebla={0.45} x1={2200} /></g>
				<g transform={`translate(${-cam * 0.34},0)`}><Torre x={1500} y={1330} s={1.15} t={t} /></g>
				<g transform={`translate(${capa(0.75, 1406)},0)`}><Muro x0={-500} x1={3200} y={1390} h={300} id="cm" t={t} b={74} /></g>
				<Suelo y={1390} c="#a49f86" s="#5c6056" id="cs" />
				{[{x: 760, y: 1450, l: HELMUT, p: 0}, {x: 360, y: 1520, l: PETER, p: 2.2}].map((c, i) => {
					const pose = correr(f + c.p);
					return (
						<g key={i} transform={`translate(${c.x + osc(t, 0.8, 24, i)},${c.y})`}>
							<ellipse cx={0} cy={176} rx={130 + pose.y! * 2} ry={18} fill="#000" opacity={0.35} />
							<g transform="translate(0,-20) scale(1.12)"><Personaje l={c.l} t={t} pose={pose} giro={0.9} seed={i} luz="#ffd890" cara={{boca: i ? 'dientes' : 'abierta', ceja: 0.5, miraX: 0.9, ojo: 1.1}} /></g>
							{[0, 1, 2, 3].map((j) => {
								const q = (l * 2.6 + j * 0.25 + i * 0.1) % 1;
								return <circle key={j} cx={-60 - q * 260} cy={170 - q * 70} r={18 + q * 38} fill="#e6dcc0" stroke={O} strokeWidth={5} opacity={(1 - q) * 0.75} />;
							})}
						</g>
					);
				})}
				{Array.from({length: 7}, (_, i) => {
					const x = 1500 - ((cam * 1.7 + i * 330) % 2300);
					return <path key={i} d={`M${x},${1740 + (i % 3) * 60} l20,-60 l14,44 l22,-70 l14,72 l24,-40 l4,54Z`} fill="#4c5a3c" stroke={O} strokeWidth={7} strokeLinejoin="round" />;
				})}
			</Cam>
			<g stroke="#fff" strokeLinecap="round" opacity={0.55}>{Array.from({length: 12}, (_, i) => { const x = 1300 - ((l * 3600 + i * 410) % 2400); return <path key={i} d={`M${x},${300 + rnd(`v${i}`) * 1250} h${180 + rnd(`vv${i}`) * 200}`} strokeWidth={5 + rnd(i) * 6} />; })}</g>
			<Vineta id="cv" op={0.5} />
		</g>
	);
};

/* ───────── Corte lateral: Este | muro | Oeste ───────── */
const Corte: React.FC<{t: number; este?: React.ReactNode; oeste?: React.ReactNode; frente?: React.ReactNode; noche?: number}> = ({t, este, oeste, frente, noche = 0}) => (
	<g>
		<Cielo a="#e88b3c" b="#ffe3a4" id="kc" t={t} sol={[960, 560, '#fff0b8']} />
		<Grad id="kf" x2={1} y2={0} c={[[0, '#33505f', 1], [0.52, '#6b8a90', 0.94], [0.62, '#cfd2b8', 0]]} />
		<rect x={-900} y={-700} width={2500} height={2300} fill="url(#kf)" />
		<Calle y={1400} seed={41} este esc={0.95} x0={-900} x1={260} niebla={0.25} />
		<Calle y={1400} seed={52} esc={0.95} x0={720} x1={1900} niebla={0.2} />
		<Suelo y={1400} c="#858a7d" s="#454e4b" id="ks1" x1={540} />
		<Suelo y={1400} c="#dca765" s="#8f6234" id="ks2" x0={540} />
		<rect x={-900} y={-700} width={2900} height={3000} fill="#7a2a3a" opacity={noche * 0.3} />
		{este}{oeste}
		<g strokeLinejoin="round">
			<path d="M500,1430 V900 H580 V1430Z" fill="#a9ab9f" stroke={O} strokeWidth={9} /><path d="M500,1430 V900 H530 V1430Z" fill="#59676b" />
			{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M500,${976 + i * 72} H580`} stroke={O} strokeWidth={5} />)}
			<rect x={488} y={876} width={104} height={32} fill="#7c817a" stroke={O} strokeWidth={9} />
			<path d="M540,876 V806 L494,756 M540,806 L586,756" stroke={O} strokeWidth={11} fill="none" />
			{[[540, 826], [512, 776], [568, 776]].map(([x, y], i) => <g key={i} stroke={O} strokeWidth={5}><circle cx={x} cy={y} r={13} fill="none" /><path d={`M${x - 18},${y - 10} l36,20 M${x + 18},${y - 10} l-36,20`} /></g>)}
		</g>
		{frente}
	</g>
);

/* ───────── 4 · Helmut salta ───────── */
export const Salto: React.FC<P> = ({t}) => {
	const p = k(t, 15.35, 16.85, 0, 1, (n) => (n < 0.42 ? n * 1.25 : n < 0.72 ? 0.525 + (n - 0.42) * 0.62 : 0.711 + (n - 0.72) * 1.032));
	const x = mix(300, 900, p);
	const y = 1190 - Math.sin(Math.min(1, p) * Math.PI) * 660 + p * 20;
	const aire = Math.sin(p * Math.PI);
	return (
		<g>
			<Cam t={t} z={mix(1.05, 1.35, aire)} fx={mix(430, 650, p)} fy={mix(1050, 800, aire)} mano={4}>
				<Corte t={t}
					oeste={<Rayos x={960} y={560} t={t} id="sr" op={0.55} />}
					este={<g transform="translate(150,1240)"><Personaje l={PETER} t={t} giro={0.9} cara={{boca: 'abierta', ceja: 0.4, miraX: 0.8, miraY: -0.8, ojo: 1.15}} pose={{...correr((t - 15.2) * 9, 0.6), cabeza: -16}} /></g>}
					frente={<g transform={`translate(${x},${y}) rotate(${mix(-14, 16, p)})`}><Personaje l={HELMUT} t={t} giro={0.9} manoAbierta luz="#ffe09a" cara={{boca: p > 0.45 ? 'sonrisa' : 'dientes', ceja: 0.2, miraX: 0.9, ojo: 1.15}} pose={{lean: 10, cabeza: -12, brD: [mix(150, 105, p), 18], brI: [mix(140, -110, p), 14], piD: [mix(60, 46, p), mix(-90, -26, p)], piI: [mix(-20, -52, p), mix(-60, -34, p)]}} /></g>} />
			</Cam>
			<Polvo t={t} seed="sa" n={34} c="#fff3c0" vy={-40} />
			<g opacity={k(t, 16.05, 16.15) * k(t, 16.35, 16.55, 1, 0)}><rect width={W} height={H} fill="#ffe9b0" opacity={0.3} /></g>
			<Vineta id="sv" op={0.45} />
		</g>
	);
};

/* ───────── 5 · A un paso (visto desde el Oeste) ───────── */
export const Paso: React.FC<P> = ({t}) => {
	const s = k(t, 17.0, 17.75, 1, 0, back);
	const miedo = t > 18.35;
	return (
		<g>
			<Cam t={t} z={k(t, 17, 18.8, 1.02, 1.32)} fx={540} fy={k(t, 17, 18.8, 960, 860)} sx={shake(t, 18.35, 10, 0.3)}>
				<Cielo a="#41606f" b="#a9bdb6" id="pc" t={t} />
				<Calle y={1250} seed={61} este niebla={0.4} />
				<Torre x={190} y={1300} s={1.0} t={t} />
				<g transform={`translate(560,${900 + s * 520})`}>
					<path d="M-250,520 C-240,230 -150,190 0,190 C150,190 240,230 250,520 V900 H-250Z" fill={PETER.top} stroke={O} strokeWidth={13} />
					<path d="M-250,520 C-240,230 -150,190 -60,190 C-120,400 -120,600 -110,900 H-250Z" fill={PETER.topS} />
					<path d="M-60,170 H70 L40,270 L0,300 L-40,270Z" fill="#f4ead6" stroke={O} strokeWidth={10} />
					<g transform={`scale(2.35) rotate(${miedo ? -5 : osc(t, 0.6, 2)})`}>
						<Cabeza l={PETER} t={t} sw={5.6} detalle luz="#ffd890" giro={miedo ? -0.5 : 0.35} cara={miedo ? {boca: 'o', ceja: 1, ojo: 1.3, miraX: -1, miraY: 0.4} : {boca: 'sonrisa', ceja: 0.5, ojo: 1.15, miraX: 0.5, miraY: -0.4}} />
					</g>
				</g>
				<Muro y={2100} h={860} id="pm" b={120} t={t} alambre={false} c="#dcb880" s="#a37c4c" />
				<Alambre x0={-300} x1={260} y={1224} t={t} sw={7} /><Alambre x0={860} x1={1500} y={1224} t={t} sw={7} />
				{[-1, 1].map((d) => {
					const h = k(t, d < 0 ? 17.1 : 17.35, d < 0 ? 17.28 : 17.53, 0, 1, back);
					return (
						<g key={d} transform={`translate(${560 + d * 250},1200) scale(${d * 1.25 * h},${1.25 * h})`}>
							{[-46, -16, 14, 44].map((x) => <rect key={x} x={x - 15} y={-14} width={31} height={72} rx={15} fill={PETER.piel} stroke={O} strokeWidth={8} />)}
							<path d="M-64,8 C-66,-34 60,-38 62,6Z" fill={PETER.piel} stroke={O} strokeWidth={8} />
						</g>
					);
				})}
			</Cam>
			<Haz x={1150} y={-100} ang={42} id="ph" op={miedo ? 0.25 : 0.65} ancho={460} largo={2100} c="#ffdc90" />
			<Vineta id="pv" op={0.6} />
		</g>
	);
};

/* ───────── 6a · Guardias ───────── */
const TIROS = [21.24, 21.36, 21.5, 21.62];
export const Guardias: React.FC<P> = ({t}) => {
	const fl = Math.max(...TIROS.map((g) => (t >= g && t < g + 0.09 ? 1 - (t - g) / 0.09 : 0)));
	return (
		<g>
			<Cam t={t} z={k(t, 18.75, 21.2, 0.98, 1.14)} fx={k(t, 18.75, 21.2, 640, 770)} fy={k(t, 18.75, 20.7, 1000, 960)} sx={TIROS.reduce((a, g) => a + shake(t, g, 26, 0.25), 0)} rot={-3}>
				<Cielo a="#2c3f4c" b="#9b5246" id="gc" t={t} />
				<Calle y={1420} seed={71} este niebla={0.15} />
				<Torre x={90} y={1440} s={1.4} t={t} />
				<Suelo y={1440} c="#5f655d" s="#2d3536" id="gs" />
				<rect x={-900} y={-700} width={2900} height={3000} fill="#5a1220" opacity={k(t, 19.6, 21.2, 0, 0.36)} />
				{[[330, 1290, 1.15, 0], [560, 1370, 1.4, 1], [330, 1500, 1.8, 2]].map(([x, y, s, i]) => {
					const a = k(t, 19.25 + i * 0.16, 19.75 + i * 0.16, 0, 1, back);
					const g = [TIROS[1], TIROS[0], TIROS[2]][i];
					const g2 = i === 1 ? TIROS[3] : g;
					const u = t >= g2 ? g2 : g;
					return (
						<g key={i} transform={`translate(${x + k(t, 18.75, 19.3, -160, 0, out)},${y})`}>
							<ellipse cx={0} cy={190 * s} rx={130 * s} ry={20 * s} fill="#000" opacity={0.45} />
							<g transform={`scale(${s})`}><Guardia t={t} seed={i} apunta={a} fuego={i > 0 && t >= u ? Math.min(1, (t - u) / 0.14) : 0} /></g>
						</g>
					);
				})}
			</Cam>
			<rect width={W} height={H} fill="#ffe7a0" opacity={fl * 0.55} />
			<Vineta id="gv" c="#12060a" op={0.85} />
		</g>
	);
};

/* ───────── 6b · Silencio en rojo ───────── */
export const Rojo: React.FC<P> = ({t}) => {
	const p = k(t, 21.74, 22.55, 0, 1, lin);
	const sil: Look = {...PETER, piel: O, pielS: O, pelo: O, peloL: O, top: O, topS: O, pant: O, bota: O, iris: O};
	return (
		<g>
			<rect width={W} height={H} fill="#d5281f" />
			<g transform="translate(540,820)">{Array.from({length: 26}, (_, i) => <path key={i} transform={`rotate(${i * 13.85 + p * 5})`} d={`M-14,${430 + rnd(i) * 170} L0,2000 L${16 + rnd(`z${i}`) * 34},2000Z`} fill={i % 2 ? '#a3130f' : '#f0573a'} />)}</g>
			<circle cx={540} cy={820} r={400 + p * 30} fill="#fff1d0" />
			<g transform={`translate(${mix(560, 480, p)},${mix(850, 990, p * p)}) rotate(${mix(-8, -40, p)}) scale(1.25)`}>
				<Personaje l={sil} t={0} giro={0.7} manoAbierta cara={{ojo: 0.1, boca: 'neutra'}} pose={{lean: mix(-8, -26, p), cabeza: mix(-10, -30, p), brD: [mix(140, 104, p), mix(10, 34, p)], brI: [mix(120, -96, p), -20], piD: [mix(20, 48, p), -40], piI: [mix(-8, 16, p), -30]}} />
			</g>
			<path d="M-20,1500 H1100 V1920 H-20Z" fill={O} /><Alambre x0={-60} x1={1200} y={1510} t={0} sw={9} />
			{[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${200 + i * 180 + p * (i - 2) * 160},${560 - p * 420 - rnd(i) * 160}) scale(${1 + Math.abs(osc(t, 5, 0.1, i))})`} d={`M-34,${osc(t, 6, 14, i)} Q-14,-14 0,4 Q14,-14 34,${osc(t, 6, 14, i)}`} stroke={O} strokeWidth={10} fill="none" strokeLinecap="round" />)}
		</g>
	);
};

/* ───────── 7a · Cae ───────── */
export const Cae: React.FC<P> = ({t}) => {
	const q = k(t, 22.45, 22.8, 1, 0, inn);
	const d = t - 22.8;
	return (
		<g>
			<Cam t={t} z={k(t, 22.45, 24.75, 1.15, 1.5)} fx={540} fy={k(t, 22.45, 24.75, 1130, 1340)} sy={shake(t, 22.8, 34)}>
				<FrenteEste t={t} cabezas={(i) => k(t, 23.2 + rnd(`q${i}`) * 0.7, 23.6 + rnd(`q${i}`) * 0.7, 0, 1, back)} cara={{boca: 'o', ceja: 1, ojo: 1.2, miraX: 0, miraY: 1}}
					caido={<g>
						<g transform={`translate(${500 - q * 40},${1530 - q * 620}) rotate(${-q * 70})`}><Caido t={t} cara={{boca: 'dientes', ceja: 1, ojo: t > 23.6 ? 0.7 : 0.1, miraX: 0.6, miraY: -0.6}} pose={{brD: [44 + osc(t, 0.5, 4), 48], piD: [10 + osc(t, 0.35, 4), -30]}} /></g>
						{d > 0 && d < 1.1 ? [-3, -2, -1, 1, 2, 3].map((i) => <circle key={i} cx={520 + i * (90 + d * 130)} cy={1530 - d * 70 * (1 + rnd(i))} r={40 + d * 70} fill="#d9d2ba" stroke={O} strokeWidth={6} opacity={(1 - d / 1.1) * 0.85} />) : null}
					</g>} />
			</Cam>
			<Vineta id="cav" c="#160a12" op={0.75} />
		</g>
	);
};

/* ───────── 7b · Casi una hora ───────── */
export const Hora: React.FC<P> = ({t}) => {
	const p = k(t, 24.95, 26.8, 0, 1, (n) => n);
	const min = 15 + p * 50;
	const br = k(t, 24.75, 25.1, 0, 1, back);
	const venda = k(t, 25.6, 26.25, 0, 1, lin);
	return (
		<g>
			<Cam t={t} z={k(t, 24.7, 27.05, 1.5, 1.68)} fx={620} fy={1365}>
				<FrenteEste t={t} atardecer={p} cabezas={() => 1} cara={{boca: 'triste', ceja: 1, ojo: 1.1, miraX: 0, miraY: 1}}
					caido={<g>
						<path d={`M-900,1420 H2000 V${1540 + p * 330} C1300,${1590 + p * 330} 200,${1500 + p * 330} -900,${1570 + p * 330}Z`} fill="#2a1830" opacity={0.3} />
						<g transform="translate(480,1530)"><Caido t={t} abierta cara={{boca: t < 26.2 ? 'abierta' : 'triste', ceja: 1, ojo: 0.95 - p * 0.35, miraX: 0.9, miraY: -0.4}} pose={{cabeza: -10 + p * 18, brD: [mix(44, -98 + p * 22, br) + osc(t, 1.3, 5), mix(48, -8 - p * 30, br)]}} /></g>
						{venda > 0 ? <g transform={`translate(${mix(1080, 985, venda)},${mix(900, 1580, venda * venda)}) rotate(${venda * 330})`}><rect x={-34} y={-24} width={68} height={48} rx={10} fill="#fff" stroke={O} strokeWidth={8} /><path d="M0,-13 V13 M-13,0 H13" stroke="#d8402f" strokeWidth={10} /></g> : null}
					</g>} />
			</Cam>
			<g transform={`translate(540,${470 + osc(t, 0.4, 6)}) scale(${k(t, 24.95, 25.25, 0, 1, back)})`}>
				<circle r={210} fill={O} /><circle r={194} fill="#fff6dd" /><path d="M0,0 V-168" stroke="none" />
				<path d={(() => { const a0 = (15 * 6 * Math.PI) / 180; const a1 = (min * 6 * Math.PI) / 180; return `M0,0 L${Math.sin(a0) * 186},${-Math.cos(a0) * 186} A186,186 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${Math.sin(a1) * 186},${-Math.cos(a1) * 186}Z`; })()} fill="#e2402f" opacity={0.85} />
				{Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0,-184 V-156" stroke={O} strokeWidth={i % 3 ? 8 : 15} strokeLinecap="round" />)}
				<path transform={`rotate(${(2 + min / 60) * 30})`} d="M0,16 V-96" stroke={O} strokeWidth={22} strokeLinecap="round" />
				<path transform={`rotate(${min * 6})`} d="M0,20 V-150" stroke={O} strokeWidth={14} strokeLinecap="round" /><circle r={17} fill="#ffd23f" stroke={O} strokeWidth={8} />
			</g>
			{[24.98, 25.7].map((g, i) => { const q = (t - g) / 1.1; return q < 0 || q > 1 ? null : <Rotulo key={i} x={i ? 790 : 300} y={900 - q * 70} s={96} rot={i ? 7 : -7} esc={k(q, 0, 0.18, 0, 1, back)} op={1 - k(q, 0.6, 1)}>¡AYUDA!</Rotulo>; })}
			<Vineta id="hv" c="#1c0812" op={0.75} />
		</g>
	);
};

/* ───────── 8 · Nadie cruza ───────── */
export const Nadie: React.FC<P> = ({t}) => (
	<g>
		<Cam t={t} z={k(t, 27.02, 28.9, 1.5, 0.86, out)} fx={k(t, 27.02, 28.9, 440, 540)} fy={k(t, 27.02, 28.9, 1400, 1200)} mano={2}>
			<Corte t={t} noche={0.9}
				este={<g>
					{[-70, 80].map((x, i) => <g key={i} transform={`translate(${x},${1250 + i * 20})`}><Guardia t={t * 0.4} seed={i} apunta={0} /></g>)}
					<g transform="translate(212,1540) scale(.8)"><Caido t={t} abierta cara={{boca: 'triste', ceja: 1, ojo: k(t, 27.6, 28.3, 0.6, 0.05), miraX: 0.8}} pose={{cabeza: 10, brD: [mix(-80, 34, k(t, 27.5, 28.05, 0, 1, inn)), mix(-30, 30, k(t, 27.5, 28.05))]}} /></g>
				</g>}
				oeste={<g>{[[700, 1215], [850, 1250], [1000, 1222], [1130, 1256]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) scale(-.95,.95)`}><Personaje l={VECINOS[i]} t={t * 0.5} seed={i + 4} giro={0.7} cara={{boca: i === 1 ? 'o' : 'triste', ceja: 1, miraX: 0.7, miraY: 0.6}} pose={{cabeza: 8, brD: i === 1 ? [40, 118] : [8, 12]}} /></g>)}</g>} />
		</Cam>
		<Vineta id="nv" c="#0c0610" op={0.9} />
	</g>
);

/* ───────── 9 · Libre: la paloma y el muro que cae ───────── */
export const Libre: React.FC<P> = ({t, r}) => {
	const p = k(t, 28.95, 31.0, 0, 1, (n) => n * n * 0.6 + n * 0.4);
	const px = 540 + Math.sin(p * 5) * 170 * (1 - p * 0.4);
	const py = mix(1560, 520, p);
	const cae = 30.98;
	const luz = k(t, 30.9, 31.7);
	const cols = 8, filas = 11, b = 150, h = 118;
	return (
		<g>
			<Cam t={t} z={k(t, 28.9, 33.1, 1.22, 1.0)} fx={540} fy={k(t, 28.9, 31, 1240, 960)} sx={shake(t, cae, 26, 0.9)}>
				<Cielo a="#f08a3a" b="#ffe9b2" id="lc" t={t} sol={[540, 700, '#fff4c8']} />
				<Rayos x={540} y={700} t={t} id="lr" op={0.7} n={12} largo={1500} />
				<Calle y={1420} seed={81} esc={0.8} niebla={0.3} />
				<Suelo y={1420} c="#e2ad68" s="#9c6a38" id="ls" />
				<g opacity={k(t, 31.35, 31.8)}>
					{[[-10, 0], [190, 1], [890, 2], [1080, 3]].map(([x, i]) => <g key={i} transform={`translate(${x},1330) scale(.8)`}><Personaje l={[HELMUT, {...PETER, pelo: '#e3b04f', peloL: '#f7d582', peinado: 'corto', top: '#5b8f77', topS: '#3e6754'} as Look, {...HELMUT, top: '#b84d6a', topS: '#86344a', prenda: 'abrigo'} as Look, {...HELMUT, peinado: 'corto', pelo: '#8d8780'} as Look][i]} t={t} seed={i} giro={0.1} manoAbierta cara={{boca: 'sonrisa', ceja: 0.2, miraY: -0.5}} pose={{brD: [150 + osc(t, 1.6, 14, i), 10], brI: [-150 + osc(t, 1.4, 14, i), -10], y: -Math.abs(osc(t, 1.4, 16, i))}} /></g>)}
				</g>
				{Array.from({length: filas * cols}, (_, i) => {
					const f = Math.floor(i / cols), c = i % cols;
					const x = -90 + c * b * 1.02 + (f % 2 ? 75 : 0), y = 1420 - (f + 1) * h;
					const dist = Math.hypot(x + 75 - 540, y - 800) / 900;
					const d = Math.max(0, t - cae - dist * 0.55);
					const vx = (x + 75 - 540) * 1.5 + (rnd(`k${i}`) - 0.5) * 300;
					const yy = y - d * 260 * rnd(`g${i}`) + 1500 * d * d;
					if (yy > 2300) return null;
					const q = rnd(`lq${i}`);
					return (
						<g key={i} transform={`translate(${x + vx * d + b / 2},${yy + h / 2}) rotate(${d * (rnd(`rr${i}`) - 0.5) * 420})`}>
							<rect x={-b / 2} y={-h / 2} width={b} height={h - 2} rx={8} fill={q > 0.5 ? '#7f8c8c' : '#8c9693'} stroke={O} strokeWidth={8} />
							<path d={`M${-b / 2 + 14},${-h / 2 + 18} h80`} stroke="#fff" opacity={0.3} strokeWidth={6} strokeLinecap="round" />
							<rect x={-b / 2 + 4} y={8} width={b - 8} height={h / 2 - 14} fill="#0d2433" opacity={0.3} />
						</g>
					);
				})}
				{t < cae ? <g>
					<rect x={-300} y={0} width={1700} height={1420} fill="#14303f" opacity={0.3} />
					<path d={`M540,800 l${-60 * luzGrieta(t)},-90 l${40 * luzGrieta(t)},-80 M540,800 l${90 * luzGrieta(t)},70 l${-20 * luzGrieta(t)},110 M540,800 l${-110 * luzGrieta(t)},60 l${-60 * luzGrieta(t)},100 M540,800 l${80 * luzGrieta(t)},-60 l${90 * luzGrieta(t)},-20`} stroke="#fff3b8" strokeWidth={18} fill="none" strokeLinejoin="round" opacity={r > 36.5 ? luzGrieta(t) : 0} />
				</g> : null}
				{t < 31.2 ? <g opacity={k(t, 30.5, 31.0, 1, 0)}><rect x={-900} y={1424} width={2900} height={900} fill="#2b4048" opacity={0.6} />
					{/* mano abierta de Peter */}
					<g transform="translate(540,1700) scale(2.5) rotate(180)"><path d="M0,60 V-180" stroke={O} strokeWidth={64} /><path d="M0,60 V-180" stroke={PETER.top} strokeWidth={50} />
						{[-34, -12, 10, 32].map((a, i) => <g key={i} transform={`rotate(${a + osc(t, 0.6, 2, i)} 0 80)`}><path d="M0,82 V126" stroke={O} strokeWidth={27} strokeLinecap="round" /><path d="M0,82 V126" stroke={PETER.piel} strokeWidth={16} strokeLinecap="round" /></g>)}
						<path d="M26,66 L56,84" stroke={O} strokeWidth={27} strokeLinecap="round" /><circle cy={70} r={34} fill={PETER.piel} stroke={O} strokeWidth={5.5} /><path d="M26,66 L56,84" stroke={PETER.piel} strokeWidth={16} strokeLinecap="round" />
					</g></g> : null}
				<g transform={`translate(${px + k(t, 31, 33.1, 0, 60)},${py + k(t, 31, 31.8, 0, 190) + k(t, 31.8, 33.1, 0, -60) + osc(t, 0.6, 14)}) rotate(${-14 + osc(t, 0.5, 5)})`}><circle r={190} fill="#fff6d0" opacity={0.28} /><Paloma t={r} s={mix(0.75, 1.7, p)} /></g>
			</Cam>
			<rect width={W} height={H} fill="#fff6d8" opacity={k(t, cae, cae + 0.12) * k(t, cae + 0.12, cae + 0.8, 1, 0) * 0.85} />
			<Polvo t={t} seed="li" n={40} c="#fff" vy={-50} />
			<Rotulo x={540} y={330} s={210} fill="#ffd23f" esc={k(t, 31.75, 32.05, 0, 1, back)} rot={-3}>1989</Rotulo>
			{r > 34.1 && r < 36.1 ? <g>
				<rect width={W} height={H} fill="#fff1c0" opacity={k(r, 34.18, 34.75, 0.8, 0) * (r > 34.18 ? 1 : 0)} />
				<Rotulo x={540} y={420} s={250} fill="#ffd23f" rot={-4} esc={k(r, 34.18, 34.42, 0, 1, back) * (1 + osc(r, 1.2, 0.025))} op={k(r, 35.6, 35.9, 1, 0)}>¡LIBRE!</Rotulo>
			</g> : null}
			<Vineta id="lv" c="#1a0f1c" op={0.7 - luz * 0.45} />
		</g>
	);
};
const luzGrieta = (t: number) => k(t, 29.7, 30.95);

/* ───────── 10 · Memorial + CTA ───────── */
export const Memorial: React.FC<P> = ({t}) => {
	const zoom = k(t, 35.75, 36.2, 0, 1, inn);
	return (
		<g>
			<Cam t={t} z={k(t, 33.1, 35.75, 1.0, 1.08) + zoom * 3.4} fx={540} fy={mix(960, 742, zoom)}>
				<Cielo a="#26355e" b="#f0a067" id="mc" t={t} nube="#ffd0b0" sol={[540, 1050, '#ffc98a']} />
				<Calle y={1330} seed={91} esc={0.75} niebla={0.12} />
				<rect x={-400} y={200} width={1900} height={1140} fill="#2a2450" opacity={0.42} />
				<Rayos x={540} y={760} t={t} id="mr" op={0.35} />
				<Suelo y={1330} c="#6d5a5e" s="#2f2838" id="ms" />
				<g strokeLinejoin="round"><path d="M340,1400 V500 Q340,420 420,420 H660 Q740,420 740,500 V1400Z" fill="#9a5a3a" stroke={O} strokeWidth={11} /><path d="M340,1400 V500 Q340,420 420,420 H440 V1400Z" fill="#6d3b28" /><rect x={280} y={1380} width={520} height={70} fill="#7a4630" stroke={O} strokeWidth={11} /></g>
				<circle cx={540} cy={742} r={176} fill={O} /><circle cx={540} cy={742} r={162} fill="#4c6a78" />
				<clipPath id="mk"><circle cx={540} cy={742} r={162} /></clipPath>
				<g clipPath="url(#mk)"><g transform="translate(540,748) scale(1.05)"><path d="M-150,230 C-140,130 -70,104 0,100 C80,104 140,130 150,230Z" fill={PETER.top} stroke={O} strokeWidth={7} /><Cabeza l={PETER} t={t} sw={6} giro={0.35} cara={{boca: 'neutra', ceja: 0.5, miraX: 0.2, miraY: -0.3}} luz="#ffd08a" /></g></g>
				<g textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fill="#ffe7c0"><text x={540} y={1010} fontSize={62}>PETER</text><text x={540} y={1076} fontSize={62}>FECHTER</text><text x={540} y={1150} fontSize={50} fill="#ffc46a">1944–1962</text></g>
				{[130, 235, 860, 960, 330, 760].map((x, i) => {
					const y = 1500 + (i % 3) * 52;
					const f = osc(t, 2.4, 5, i) + osc(t, 3.7, 3, i * 2);
					const on = k(t, 33.15 + i * 0.12, 33.35 + i * 0.12, 0, 1, back);
					return (<g key={i} transform={`translate(${x},${y})`}><circle cy={-120} r={130} fill="#ffb84a" opacity={0.22 * on} /><rect x={-24} y={-78} width={48} height={90} rx={8} fill="#fbeed2" stroke={O} strokeWidth={8} /><g transform={`translate(0,-84) scale(${on})`}><path d={`M-18,0 C-24,-30 ${f},-40 ${f * 1.6},-72 C${10 + f},-44 26,-28 18,0Z`} fill="#ff9b2f" stroke={O} strokeWidth={6} /><path d={`M-8,-2 C-10,-18 0,-24 ${f},-36 C6,-22 12,-14 8,-2Z`} fill="#fff3b0" /></g></g>);
				})}
				{[430, 500, 575, 650].map((x, i) => <g key={i} transform={`translate(${x},1500) rotate(${-16 + i * 11 + osc(t, 0.4, 2, i)})`}><path d="M0,30 V-60" stroke={O} strokeWidth={14} /><path d="M0,30 V-60" stroke="#4e8a4a" strokeWidth={6} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} transform={`translate(0,-72) rotate(${a})`} cx={0} cy={-19} r={17} fill={i % 2 ? '#fff' : '#e2402f'} stroke={O} strokeWidth={6} />)}<circle cy={-72} r={12} fill="#ffd23f" stroke={O} strokeWidth={5} /></g>)}
			</Cam>
			<Polvo t={t} seed="me" c="#ffcf7a" n={34} vy={-34} />
			<Vineta id="mv" op={0.65} />
			<g opacity={1 - zoom} transform={`translate(540,255) scale(${k(t, 33.2, 33.5, 0, 1, back) * (1 + Math.max(0, osc(t, 1.6, 0.05)))})`}>
				<rect x={-330} y={-78} width={660} height={156} rx={78} fill="#e2402f" stroke={O} strokeWidth={11} />
				<path d="M-268,34 C-262,-20 -226,-32 -196,-32 V-62 L-134,-8 L-196,44 V12 C-226,10 -250,16 -268,34Z" fill="#fff" stroke={O} strokeWidth={8} strokeLinejoin="round" />
				<text x={88} y={28} textAnchor="middle" fontFamily={FUENTE} fontWeight={800} fontSize={82} fill="#fff">COMPARTE</text>
			</g>
		</g>
	);
};

/* ───────── 4b · Helmut aterriza y llama a Peter ───────── */
export const Aterriza: React.FC<P> = ({t}) => {
	const cae = k(t, 19.2, 19.42, 1, 0, inn);
	const ag = k(t, 19.4, 19.52) * k(t, 19.62, 19.9, 1, 0);
	const gira = t > 19.85;
	const d = t - 19.42;
	const sube = k(t, 19.5, 20.75);
	return (
		<g>
			<Cam t={t} z={k(t, 19.2, 20.75, 1.3, 1.12)} fx={k(t, 19.2, 20.75, 800, 610)} fy={k(t, 19.2, 20.75, 1130, 1160)} sy={shake(t, 19.42, 20, 0.3)} mano={5}>
				<Corte t={t}
					este={<g transform={`translate(400,${1290 - sube * 190 + Math.abs(osc(t, 1.6, 12))})`}><Personaje l={PETER} t={t} giro={0.9} manoAbierta cara={{boca: 'dientes', ceja: 0.6, miraX: 0.8, miraY: -0.8, ojo: 1.15}} pose={{lean: 8, cabeza: -14, brD: [150 + osc(t, 1.6, 14), 14], brI: [150 - osc(t, 1.6, 14), 10], piD: [48 + osc(t, 1.6, 22), -70], piI: [20 - osc(t, 1.6, 22), -50]}} /></g>}
					oeste={<g><Rayos x={960} y={560} t={t} id="atr" op={0.45} />{[[1010, 1225], [1140, 1255]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) scale(-.92,.92)`}><Personaje l={VECINOS[i + 3]} t={t} seed={i + 8} giro={0.7} cara={{boca: 'abierta', ceja: 0.6, miraX: 0.7}} pose={{brD: [120 + osc(t, 1.8, 16, i), 20], brI: [100 + osc(t, 1.6, 16, i), 30]}} /></g>)}</g>}
					frente={<g>
						<ellipse cx={790} cy={1452} rx={130 - cae * 60} ry={18} fill="#000" opacity={0.35} />
						<g transform={`translate(790,${1262 - cae * 150 + ag * 60}) scale(${gira ? -1 : 1},1)`}><Personaje l={HELMUT} t={t} giro={0.85} manoAbierta cara={gira ? {boca: 'abierta', ceja: 0.7, miraX: 0.9, miraY: -0.3, ojo: 1.15} : {boca: 'sonrisa', ceja: 0.2, ojo: 1.1}} pose={gira ? {lean: 8, cabeza: -6, brD: [112 + osc(t, 2.4, 10), 34 + osc(t, 2.4, 38)], brI: [-26, 24], piD: [16, -8], piI: [-14, 0]} : {lean: 8 + ag * 22, brD: [70 + cae * 50, 20], brI: [-60 - cae * 40, 20], piD: [22 + ag * 50, -20 - ag * 84], piI: [-16 + ag * 62, -18 - ag * 84]}} /></g>
						{d > 0 && d < 0.8 ? [-2, -1, 1, 2].map((i) => <circle key={i} cx={790 + i * (70 + d * 130)} cy={1450 - d * 60} r={26 + d * 56} fill="#f0dcb0" stroke={O} strokeWidth={6} opacity={(1 - d / 0.8) * 0.85} />) : null}
					</g>} />
			</Cam>
			<Polvo t={t} seed="at" c="#fff3c0" />
			<Rotulo x={700} y={600} s={120} rot={-6} esc={k(t, 19.95, 20.15, 0, 1, back)}>¡PETER!</Rotulo>
			<Vineta id="atv" op={0.45} />
		</g>
	);
};

/* ───────── 9b · La paloma sobrevuela el muro ───────── */
export const Vuelo: React.FC<P> = ({t}) => {
	const l = t - 36;
	const s = k(t, 36, 38.3, 0, 1, (n) => n * (0.55 + n * 0.45));
	return (
		<g>
			<Cam t={t} z={k(t, 36, 38.2, 1.22, 1.0)} fx={540} fy={960} mano={9} rot={k(t, 36, 38.2, -5, 3)}>
				<Cielo a="#ea7f3c" b="#ffe2a0" id="vc" t={t * 6} sol={[830, 480, '#fff2c0']} />
				<Rayos x={830} y={480} t={t} id="vr" op={0.5} n={11} />
				<g transform={`translate(${-l * 60},${s * 260})`}><Calle y={1330} seed={33} esc={0.7} niebla={0.45} x1={1900} /></g>
				<g transform={`translate(${-l * 150},${s * 520})`}>
					<Calle y={1500} seed={35} este esc={1.0} niebla={0.15} x1={2200} />
					<Torre x={1080} y={1560} s={1.1} t={t} />
				</g>
				<g transform={`translate(${-l * 280},${s * 900})`}>
					<rect x={-900} y={1560} width={3600} height={1600} fill="#5f6d69" />
					{[330, 640].map((x, i) => <g key={i} transform={`translate(${x},${1500 + i * 30}) scale(1.05)`}><Personaje l={{...PETER, piel: '#cfa588', pielS: '#8d6a58', pelo: '#3b352e', peloL: '#5b5346', peinado: 'casco', top: '#6d7562', topS: '#4b5245', prenda: 'uniforme', pant: '#5a614f', bota: '#1f1d1c'}} t={t} seed={i} giro={0.6} cara={{boca: 'o'}} pose={{cabeza: -26, lean: -4, brD: [i ? 128 : 14, i ? 74 : 16]}} /></g>)}
					<Muro x0={-900} x1={2700} y={2350} h={620} id="vm" b={100} t={t} c="#8d9794" s="#5d6a6b" />
				</g>
				<g transform={`translate(${mix(400, 600, s) + osc(t, 0.5, 30)},${mix(1020, 720, s) + osc(t, 0.8, 22)}) rotate(${-16 + osc(t, 0.6, 6)})`}>
					<circle r={270} fill="#fff6d0" opacity={0.3} /><Paloma t={t} s={2.5} />
				</g>
				{[0, 1, 2, 3].map((i) => { const q = (l * 0.55 + i * 0.27) % 1; return <path key={i} transform={`translate(${320 - q * 260 + i * 30},${1000 + q * 700}) rotate(${q * 260 + i * 60}) scale(1.3)`} d="M0,-34 C22,-16 20,18 0,36 C-20,18 -22,-16 0,-34Z M0,-24 V44" fill="#fff" stroke={O} strokeWidth={5} opacity={1 - q * q} />; })}
			</Cam>
			<g stroke="#fff" strokeLinecap="round" opacity={0.4}>{Array.from({length: 9}, (_, i) => { const y = ((l * 1500 + i * 290) % 2500) - 300; return <path key={i} d={`M${60 + rnd(`q${i}`) * 960},${y} l-50,${170 + rnd(i) * 160}`} strokeWidth={5 + rnd(i) * 5} />; })}</g>
			<Polvo t={t} seed="vu" c="#fff" vy={50} />
			<Vineta id="vv" op={0.45} />
		</g>
	);
};
