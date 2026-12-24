import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {DURATION, E, FONT, FPS, INK, LINES, S, W, clamp, easeOut, lerp, rnd, smooth} from './kit';
import {S1, S2, S3, S4, S5, S6, S7, S8, S9} from './scenesA';
import {S10, S11, S12, S13, S14, S15, S16, S17, S18} from './scenesB';

loadFont({family: FONT, url: staticFile('baloo2-800.woff2'), weight: '800'});

export const TOTAL = Math.round(DURATION * FPS);
const END = TOTAL / FPS;
type Tr = 'cut' | 'slash' | 'whip' | 'iris' | 'flash';
/** [inicio, escena, transición de entrada] */
export const CUTS: [number, React.FC<{t: number}>, Tr][] = [
	[0, S1, 'cut'],
	[S('hook2') - 0.05, S2, 'flash'],
	[S('hook3') - 0.02, S3, 'cut'],
	[S('ctx1') - 0.14, S4, 'slash'],
	[S('ctx2') - 0.04, S5, 'whip'],
	[W('ctx2', 4) - 0.05, S6, 'cut'],
	[E('rod2') + 0.31, S7, 'cut'],
	[S('naf') - 0.05, S8, 'whip'],
	[S('sue') - 0.08, S9, 'slash'],
	[S('asc1') - 0.08, S10, 'whip'],
	[S('gon') - 0.08, S11, 'slash'],
	[S('hue1') - 0.1, S12, 'whip'],
	[S('hue2') - 0.03, S13, 'flash'],
	[S('cae') - 0.08, S14, 'slash'],
	[S('inf1') - 0.08, S15, 'whip'],
	[S('inf2') - 0.08, S16, 'slash'],
	[S('cta') - 0.1, S17, 'whip'],
	[S('loop') - 0.06, (p) => <S18 {...p} end={END} />, 'iris'],
];
const COL = ['#ffd23c', '#e5322d', '#1c1226'];
const Transition: React.FC<{t: number}> = ({t}) => (
	<>
		{CUTS.slice(1).map(([c, , k], i) => {
			const u = (t - c) / 0.2; // -1..1 alrededor del corte
			if (u <= -1 || u >= 1.4 || k === 'cut') return null;
			if (k === 'flash') return <rect key={i} width={1080} height={1920} fill="#fff7dc" opacity={u < 0 ? 0 : clamp(1 - u / 1.2)} />;
			if (k === 'iris') {
				const r = u < 0 ? lerp(1250, 0, smooth(1 + u)) : lerp(0, 1250, smooth(clamp(u / 1.4)));
				return <path key={i} fillRule="evenodd" fill={INK} d={`M-10 -10 H1090 V1930 H-10Z M${540 - r} 960 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`} />;
			}
			if (k === 'slash') return <g key={i}>{COL.map((q, j) => { const x = lerp(-2300, 1700, clamp((u + 1) / 2 - (j - 1) * 0.06)); return <path key={q} d={`M${x + 500} -20 H${x + 2100 - j * 130} L${x + 1600 - j * 130} 1940 H${x}Z`} fill={q} stroke={INK} strokeWidth={10} />; })}</g>;
			const a = clamp(1 - Math.abs(u) / 1.1);
			return <g key={i} opacity={a}>{Array.from({length: 22}).map((_, j) => <rect key={j} x={lerp(1500, -2600, clamp((u + 1) / 2)) + rnd(j + i) * 700} y={j * 90 - 20} width={1700} height={50 + rnd(j) * 70} rx={40} fill={['#fff7dc', '#ffd98a', '#ff9d5c', '#fff'][j % 4]} opacity={0.9} />)}</g>;
		})}
	</>
);

/* ── subtítulos ── */
type Word = (typeof LINES)[number]['words'][number];
const PAGES: Word[][] = LINES.flatMap((l) => {
	const out: Word[][] = [[]];
	let n = 0;
	l.words.forEach((w, i) => {
		const cur = out[out.length - 1];
		const prev = cur[cur.length - 1];
		if (cur.length && (n + w.t.length > 33 || (/[.?!]$/.test(prev.t) || /[,:]$/.test(prev.t) && n > 11 && l.words.length - i > 1))) { out.push([w]); n = w.t.length; } else { cur.push(w); n += w.t.length + 1; }
	});
	// sin palabras huérfanas: reparte las dos últimas páginas
	const z = out[out.length - 1], y = out[out.length - 2];
	if (y && z.length === 1 && y.length > 3 && !/[.,:?!]$/.test(y[y.length - 1].t)) {
		const all = [...y, ...z], h = Math.floor(all.length / 2);
		out.splice(-2, 2, all.slice(0, h), all.slice(h));
	}
	return out;
});
const Captions: React.FC<{t: number}> = ({t}) => {
	let idx = -1;
	PAGES.forEach((p, i) => { if (t >= p[0].s - 0.04) idx = i; });
	if (idx < 0) return null;
	const p = PAGES[idx];
	if (t > p[p.length - 1].e + 0.35) return null;
	const inn = easeOut(clamp((t - p[0].s + 0.04) / 0.13));
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 1452, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(0.86, 1, inn)})`}}>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 86, lineHeight: 1.06, textAlign: 'center', color: '#fff', WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textWrap: 'balance', filter: `drop-shadow(0 8px 0 ${INK}aa)`}}>
				{p.map((w, i) => {
					const on = t >= w.s - 0.03, act = on && t < w.e + 0.05;
					return <React.Fragment key={i}><span style={{display: 'inline-block', margin: '0 0.09em', color: w.hi && on ? '#ffd92e' : '#fff', transform: `scale(${act ? (w.hi ? 1.12 : 1.05) : 1}) translateY(${act ? -5 : 0}px)`}}>{w.t}</span>{' '}</React.Fragment>;
				})}
			</div>
		</div>
	);
};

export const Rodrigazo: React.FC<{audio?: boolean}> = ({audio = true}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	let i = 0;
	CUTS.forEach(([c], j) => { if (t >= c) i = j; });
	const Scene = CUTS[i][1];
	return (
		<AbsoluteFill style={{background: INK}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
				<Scene t={t} />
				<defs><radialGradient id="vig" cx="0.5" cy="0.46" r="0.78"><stop offset="0.55" stopColor="#12061f" stopOpacity={0} /><stop offset="1" stopColor="#12061f" stopOpacity={0.55} /></radialGradient></defs>
				<rect width={1080} height={1920} fill="url(#vig)" />
				<Transition t={t} />
			</svg>
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.07}} />
			<Captions t={t} />
			{audio && <Html5Audio src={staticFile('audio/mix.wav')} />}
		</AbsoluteFill>
	);
};
