import "@fontsource/oswald/500.css";
import "@fontsource/oswald/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/playfair-display/900-italic.css";
import React from "react";
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	Sequence,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from "remotion";
import timeline from "./timeline.json";

/* ---------------- palette & type ---------------- */
const NAVY = "#141a2e";
const PAPER = "#f3ead8";
const YELLOW = "#ffd23f";
const PINK = "#ff4f8b";
const TEAL = "#2ec4b6";
const HEAD = "'Playfair Display', serif";
const COND = "'Oswald', sans-serif";

type Scene = (typeof timeline.scenes)[number];
const FPS = timeline.fps;
const sec = (s: number) => Math.round(s * FPS);
const scene = (id: string) => timeline.scenes.find((s) => s.id === id)!;

// Vertical (9:16) vs horizontal (16:9) layout
const useV = () => {
	const {width, height} = useVideoConfig();
	return height > width;
};
// pick a style for the current orientation
const useL = () => {
	const v = useV();
	return <T,>(h: T, vert: T): T => (v ? vert : h);
};

/* ---------------- building blocks ---------------- */

// Slow Ken Burns move on the generated collage
const KenBurns: React.FC<{src: string; dur: number; dir?: 1 | -1; flip?: boolean}> = ({src, dur, dir = 1, flip = false}) => {
	const f = useCurrentFrame();
	const p = f / Math.max(dur, 1);
	const scale = interpolate(p, [0, 1], [1.06, 1.17]);
	const x = interpolate(p, [0, 1], [0, -28 * dir]);
	const y = interpolate(p, [0, 1], [0, -12]);
	return (
		<AbsoluteFill style={{overflow: "hidden", backgroundColor: NAVY}}>
			<Img
				src={staticFile(src)}
				style={{
					width: "100%",
					height: "100%",
					objectFit: "cover",
					transform: `scale(${scale}) translate(${x}px, ${y}px)${flip ? " scaleX(-1)" : ""}`,
				}}
			/>
		</AbsoluteFill>
	);
};

// Paper grain + vignette, re-seeded every 2 frames for a printed feel
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	const seed = Math.floor(f / 2) % 8;
	return (
		<AbsoluteFill style={{pointerEvents: "none"}}>
			<svg width="100%" height="100%" style={{position: "absolute", opacity: 0.13, mixBlendMode: "overlay"}}>
				<filter id={`n${seed}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
				</filter>
				<rect width="100%" height="100%" filter={`url(#n${seed})`} />
			</svg>
			<AbsoluteFill
				style={{
					background:
						"radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(10,12,25,0.55) 100%)",
				}}
			/>
		</AbsoluteFill>
	);
};

// Vox-style highlighter swipe behind a word
const Highlight: React.FC<{children: React.ReactNode; delay?: number; color?: string}> = ({
	children,
	delay = 0,
	color = YELLOW,
}) => {
	const f = useCurrentFrame();
	const w = interpolate(f - delay, [0, 10], [0, 100], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.out(Easing.cubic),
	});
	return (
		<span style={{position: "relative", display: "inline-block", padding: "0 10px"}}>
			<span
				style={{
					position: "absolute",
					left: 0,
					bottom: "8%",
					height: "48%",
					width: `${w}%`,
					background: color,
					zIndex: 0,
					transform: "skewX(-6deg)",
				}}
			/>
			<span style={{position: "relative", zIndex: 1}}>{children}</span>
		</span>
	);
};

// Pop-in for cards and stickers
const usePop = (delay: number, damping = 11) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: f - delay, fps, config: {damping, stiffness: 160}});
};

const Card: React.FC<{
	children: React.ReactNode;
	delay?: number;
	style?: React.CSSProperties;
	rotate?: number;
}> = ({children, delay = 0, style, rotate = -2}) => {
	const s = usePop(delay);
	return (
		<div
			style={{
				position: "absolute",
				background: PAPER,
				color: NAVY,
				padding: "26px 36px",
				boxShadow: "10px 12px 0 rgba(0,0,0,0.35)",
				transform: `scale(${s}) rotate(${rotate}deg)`,
				opacity: Math.min(1, s * 1.5),
				...style,
			}}
		>
			{children}
		</div>
	);
};

const Sticker: React.FC<{children: React.ReactNode; delay: number; style?: React.CSSProperties; bg?: string; rotate?: number}> = ({
	children,
	delay,
	style,
	bg = PINK,
	rotate = 4,
}) => {
	const s = usePop(delay, 9);
	return (
		<div
			style={{
				position: "absolute",
				background: bg,
				color: "white",
				fontFamily: COND,
				fontWeight: 700,
				fontSize: 46,
				textTransform: "uppercase",
				padding: "14px 26px",
				border: "5px solid white",
				boxShadow: "8px 8px 0 rgba(0,0,0,0.35)",
				transform: `scale(${s}) rotate(${rotate}deg)`,
				opacity: Math.min(1, s * 2),
				...style,
			}}
		>
			{children}
		</div>
	);
};

// Animated counter, Spanish thousands separator
const Counter: React.FC<{to: number; delay: number; frames?: number; suffix?: string}> = ({
	to,
	delay,
	frames = 24,
	suffix = "",
}) => {
	const f = useCurrentFrame();
	const v = interpolate(f - delay, [0, frames], [0, to], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.out(Easing.cubic),
	});
	return (
		<span>
			{Math.round(v).toLocaleString("es-AR")}
			{suffix}
		</span>
	);
};

/* ---------------- rank layout ---------------- */
const RankBlock: React.FC<{
	rank: string;
	country: string;
	flag: [string, string, string];
	copies?: number;
	copiesLabel?: string;
	delay?: number;
}> = ({rank, country, flag, copies, copiesLabel, delay = 4}) => {
	const L = useL();
	const sRank = usePop(delay, 10);
	const sName = usePop(delay + 5);
	return (
		<div style={{position: "absolute", left: L(90, 70), top: L(110, 250)}}>
			<div
				style={{
					fontFamily: COND,
					fontWeight: 700,
					fontSize: 250,
					lineHeight: 0.85,
					color: YELLOW,
					WebkitTextStroke: `6px ${NAVY}`,
					textShadow: `12px 12px 0 ${NAVY}`,
					transform: `scale(${sRank}) rotate(-4deg)`,
					transformOrigin: "left bottom",
				}}
			>
				{rank}
			</div>
			<div
				style={{
					marginTop: 18,
					display: "flex",
					alignItems: "stretch",
					transform: `translateX(${(1 - sName) * -80}px)`,
					opacity: sName,
				}}
			>
				<div style={{display: "flex", flexDirection: "column", width: 22, marginRight: 0}}>
					{flag.map((c, i) => (
						<div key={i} style={{flex: 1, background: c}} />
					))}
				</div>
				<div
					style={{
						background: NAVY,
						color: PAPER,
						fontFamily: HEAD,
						fontWeight: 800,
						fontSize: 92,
						padding: "4px 30px 10px 24px",
						boxShadow: "10px 10px 0 rgba(0,0,0,0.35)",
					}}
				>
					{country}
				</div>
			</div>
			{copies !== undefined || copiesLabel ? (
				<Card delay={delay + 14} rotate={-1.5} style={{position: "relative", marginTop: 26, display: "inline-block"}}>
					<div style={{fontFamily: COND, fontWeight: 700, fontSize: 96, lineHeight: 1}}>
						{copies !== undefined ? <Counter to={copies} delay={delay + 16} /> : copiesLabel}
					</div>
					<div style={{fontFamily: COND, fontWeight: 500, fontSize: 30, letterSpacing: 2, opacity: 0.75}}>
						COPIAS ESTIMADAS · 4 DÍAS
					</div>
				</Card>
			) : null}
		</div>
	);
};

/* ---------------- captions ---------------- */
const Captions: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const all = timeline.scenes.flatMap((s) => s.captions);
	const cur = all.find((c) => t >= c.from && t < c.to + 0.12);
	const v = useV();
	if (!cur) return null;
	const local = (t - cur.from) * FPS;
	const o = interpolate(local, [0, 3], [0, 1], {extrapolateRight: "clamp"});
	const y = interpolate(local, [0, 4], [14, 0], {extrapolateRight: "clamp"});
	return (
		<AbsoluteFill style={{justifyContent: "flex-end", alignItems: "center", paddingBottom: v ? 380 : 70}}>
			<div
				style={{
					maxWidth: v ? 940 : 1500,
					textAlign: "center",
					fontFamily: COND,
					fontWeight: 700,
					fontSize: v ? 66 : 58,
					lineHeight: 1.15,
					color: "white",
					background: "rgba(14,17,32,0.82)",
					padding: "10px 28px 14px",
					opacity: o,
					transform: `translateY(${y}px)`,
					textShadow: "0 2px 0 rgba(0,0,0,0.4)",
				}}
			>
				{cur.text}
			</div>
		</AbsoluteFill>
	);
};

/* ---------------- top ranking tracker ---------------- */
const Tracker: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const order = ["03_misterio", "04_colombia", "05_chile", "06_argentina", "07_brasil"];
	const labels = ["5", "4", "3", "2", "1"];
	const first = scene(order[0]).from;
	const last = scene("08_outro").from;
	const v = useV();
	if (t < first || t >= last) return null;
	const active = order.findIndex((id, i) => {
		const s = scene(id);
		return t >= s.from && t < s.from + s.dur + (i === 4 ? 0 : 0);
	});
	const o = interpolate(t, [first, first + 0.3], [0, 1], {extrapolateRight: "clamp"});
	return (
		<div style={{position: "absolute", top: v ? 110 : 40, right: v ? 70 : 60, display: "flex", gap: 12, opacity: o}}>
			{labels.map((l, i) => (
				<div
					key={l}
					style={{
						width: 62,
						height: 62,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontFamily: COND,
						fontWeight: 700,
						fontSize: 34,
						background: i === active ? YELLOW : i < active ? NAVY : "rgba(20,26,46,0.55)",
						color: i === active ? NAVY : PAPER,
						border: `3px solid ${i === active ? NAVY : "rgba(243,234,216,0.6)"}`,
						transform: i === active ? "scale(1.15)" : "none",
					}}
				>
					#{l}
				</div>
			))}
		</div>
	);
};

/* ---------------- scenes ---------------- */
const SceneWrap: React.FC<{s: Scene; children?: React.ReactNode; img: string; dir?: 1 | -1; flip?: boolean}> = ({
	s,
	children,
	img,
	dir,
	flip,
}) => {
	const dur = sec(s.dur);
	const f = useCurrentFrame();
	const v = useV();
	// quick push-in at the cut, Vox-style
	const inS = interpolate(f, [0, 8], [1.04, 1], {extrapolateRight: "clamp", easing: Easing.out(Easing.quad)});
	const inO = interpolate(f, [0, 4], [0, 1], {extrapolateRight: "clamp"});
	return (
		<AbsoluteFill style={{transform: `scale(${inS})`, opacity: inO}}>
			<KenBurns src={v ? img.replace("img/", "img9x16/") : img} dur={dur} dir={dir} flip={v ? false : flip} />
			<AbsoluteFill
				style={{background: v ? "linear-gradient(180deg, rgba(14,17,32,0.6) 0%, rgba(14,17,32,0.0) 45%, rgba(14,17,32,0.0) 70%, rgba(14,17,32,0.45) 100%)" : "linear-gradient(90deg, rgba(14,17,32,0.55) 0%, rgba(14,17,32,0.0) 55%)"}}
			/>
			{children}
		</AbsoluteFill>
	);
};

const Intro: React.FC<{s: Scene}> = ({s}) => {
	const L = useL();
	return (
		<SceneWrap s={s} img="img/01_intro.png">
			<Card delay={6} rotate={-2} style={{left: L(90, 60), top: L(120, 260), maxWidth: L(1000, 960), padding: "30px 44px"}}>
				<div style={{fontFamily: COND, fontWeight: 500, fontSize: 34, letterSpacing: 4, color: PINK}}>
					GTA VI · NOV 2026
				</div>
				<div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L(84, 92), lineHeight: 1.05}}>
					¿Dónde se vendió <Highlight delay={22}>más</Highlight> en Sudamérica?
				</div>
			</Card>
			<Sticker delay={sec(s.dur) - 48} bg={PINK} rotate={-5} style={{left: L(110, 90), top: L(520, 720), fontSize: L(64, 76)}}>
				Top 5 🏆
			</Sticker>
		</SceneWrap>
	);
};

const Disclaimer: React.FC<{s: Scene}> = ({s}) => {
	const L = useL();
	return (
		<SceneWrap s={s} img="img/02_disclaimer.png" dir={-1}>
			<Card delay={6} rotate={1.5} style={{left: L(90, 60), top: L(150, 260), maxWidth: L(900, 960), padding: "30px 44px"}}>
				<div style={{fontFamily: COND, fontWeight: 700, fontSize: 40, letterSpacing: 3, color: PINK}}>
					⚠ LETRA CHICA
				</div>
				<div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L(64, 74), lineHeight: 1.1, marginTop: 6}}>
					Rockstar <Highlight delay={20}>no publica</Highlight> ventas por país
				</div>
				<div style={{fontFamily: COND, fontWeight: 500, fontSize: L(34, 38), marginTop: 18, lineHeight: 1.3}}>
					Fuente: <b>PS Store DB</b> · estimaciones PS5 + Xbox Series
					<br />
					Primeros 4 días · 19–22 nov 2026
				</div>
			</Card>
			<Sticker delay={sec(s.dur) - 40} bg={TEAL} rotate={-6} style={{left: L(700, 520), top: L(640, 880), fontSize: L(46, 56)}}>
				🤏 con pinzas
			</Sticker>
		</SceneWrap>
	);
};

const Misterio: React.FC<{s: Scene}> = ({s}) => {
	const f = useCurrentFrame();
	const L = useL();
	const glitch = f % 9 < 2 ? 6 : 0;
	return (
		<SceneWrap s={s} img="img/03_misterio.png">
			<div style={{transform: `translateX(${glitch}px)`}}>
				<RankBlock rank="#5" country="¿¿¿???" flag={["#888", "#555", "#888"]} />
			</div>
			<Card delay={34} rotate={2} style={{left: L(100, 70), top: L(560, 730), padding: "18px 30px"}}>
				<div style={{fontFamily: COND, fontWeight: 700, fontSize: L(50, 56)}}>DATO NO PUBLICADO</div>
				<div style={{fontFamily: COND, fontWeight: 500, fontSize: L(32, 36), opacity: 0.75}}>
					Sospechosos: Perú · Ecuador · Uruguay
				</div>
			</Card>
			<Sticker delay={sec(s.dur) - 70} bg={PINK} rotate={6} style={L({right: 120, top: 560}, {right: 80, top: 1080, fontSize: 56})}>
				🕵️ vigilados
			</Sticker>
		</SceneWrap>
	);
};

const Colombia: React.FC<{s: Scene}> = ({s}) => {
	const L = useL();
	return (
		<SceneWrap s={s} img="img/04_colombia.png" dir={-1} flip>
			<RankBlock rank="#4" country="Colombia" flag={["#FCD116", "#003893", "#CE1126"]} copies={310000} />
			<Sticker
				delay={sec(s.dur) - 75}
				bg={TEAL}
				rotate={-4}
				style={L({right: 110, top: 150, maxWidth: 560, fontSize: 42}, {right: 60, top: 1080, maxWidth: 700, fontSize: 50})}
			>
				“una misión más y me acuesto” 🌅
			</Sticker>
		</SceneWrap>
	);
};

const Chile: React.FC<{s: Scene}> = ({s}) => {
	const L = useL();
	return (
		<SceneWrap s={s} img="img/05_chile.png" flip>
			<RankBlock rank="#3" country="Chile" flag={["#ffffff", "#0039A6", "#D52B1E"]} copies={380000} />
			<Sticker delay={sec(s.dur) - 60} bg={PINK} rotate={5} style={L({right: 140, top: 170}, {right: 70, top: 1080, fontSize: 54})}>
				💵 pagado en dólares
			</Sticker>
		</SceneWrap>
	);
};

const Argentina: React.FC<{s: Scene}> = ({s}) => {
	const L = useL();
	return (
		<SceneWrap s={s} img="img/06_argentina.png" dir={-1} flip>
			<RankBlock rank="#2" country="Argentina" flag={["#74ACDF", "#ffffff", "#74ACDF"]} copies={690000} />
			<Sticker delay={sec(3.2)} bg={NAVY} rotate={-4} style={L({right: 120, top: 160, fontSize: 40}, {right: 40, top: 380, fontSize: 44})}>
				🏷️ de los más caros del mundo
			</Sticker>
			<Sticker delay={sec(s.dur) - 80} bg={PINK} rotate={4} style={L({right: 160, top: 300, fontSize: 40}, {right: 40, top: 870, fontSize: 46})}>
				alquiler: ❌ · Vice City: ✅
			</Sticker>
		</SceneWrap>
	);
};

const BARS = [
	{c: "Brasil", v: 2600000, col: "#009C3B"},
	{c: "Argentina", v: 690000, col: "#74ACDF"},
	{c: "Chile", v: 380000, col: "#D52B1E"},
	{c: "Colombia", v: 310000, col: "#FCD116"},
];

const BarChart: React.FC<{delay: number}> = ({delay}) => {
	const f = useCurrentFrame();
	const L = useL();
	const s = usePop(delay, 14);
	return (
		<div
			style={{
				position: "absolute",
				...L({right: 90, top: 140, width: 820}, {left: 60, top: 860, width: 960}),
				background: PAPER,
				padding: "28px 36px 22px",
				boxShadow: "12px 12px 0 rgba(0,0,0,0.35)",
				transform: `scale(${s}) rotate(1deg)`,
				opacity: Math.min(1, s * 1.5),
				boxSizing: "border-box",
			}}
		>
			<div style={{fontFamily: COND, fontWeight: 700, fontSize: 36, color: NAVY, marginBottom: 14}}>
				COPIAS ESTIMADAS · PRIMEROS 4 DÍAS
			</div>
			{BARS.map((b, i) => {
				const w = interpolate(f - delay - 6 - i * 5, [0, 22], [0, b.v / 2600000], {
					extrapolateLeft: "clamp",
					extrapolateRight: "clamp",
					easing: Easing.out(Easing.cubic),
				});
				return (
					<div key={b.c} style={{display: "flex", alignItems: "center", marginBottom: 12}}>
						<div style={{width: 170, fontFamily: COND, fontWeight: 500, fontSize: 32, color: NAVY}}>{b.c}</div>
						<div style={{flex: 1, height: 46, position: "relative"}}>
							<div
								style={{
									width: `${w * 100}%`,
									height: "100%",
									background: b.col,
									border: `3px solid ${NAVY}`,
								}}
							/>
						</div>
						<div style={{width: 150, textAlign: "right", fontFamily: COND, fontWeight: 700, fontSize: 32, color: NAVY}}>
							{b.v >= 1e6 ? `${(b.v / 1e6).toLocaleString("es-AR")} M` : `${b.v / 1000} mil`}
						</div>
					</div>
				);
			})}
			<div style={{fontFamily: COND, fontSize: 22, color: NAVY, opacity: 0.6}}>Fuente: PS Store DB (estimaciones)</div>
		</div>
	);
};

const Brasil: React.FC<{s: Scene}> = ({s}) => {
	const reveal = s.firstPauseEnd ? sec(s.firstPauseEnd - s.from) : sec(1.4);
	const f = useCurrentFrame();
	const L = useL();
	const flash = interpolate(f - reveal, [0, 2, 10], [0, 0.7, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
	const dur = sec(s.dur);
	return (
		<SceneWrap s={s} img="img/07_brasil.png">
			<Sequence from={reveal} layout="none">
				<RankBlock rank="#1" country="Brasil" flag={["#009C3B", "#FFDF00", "#002776"]} copies={2600000} delay={0} />
			</Sequence>
			<Sequence from={reveal + sec(2.6)} layout="none">
				<Sticker delay={0} bg={PINK} rotate={-4} style={L({left: 600, top: 140, fontSize: 40}, {right: 70, top: 420, fontSize: 46})}>
					🌎 4.º en el mundo
				</Sticker>
			</Sequence>
			<Sequence from={Math.round(dur * 0.55)} layout="none">
				<BarChart delay={0} />
				<Sticker delay={sec(1.6)} bg={TEAL} rotate={-5} style={L({right: 160, top: 600, fontSize: 44}, {right: 70, top: 1240, fontSize: 50})}>
					🏟️ ≈ 33 Maracanás llenos
				</Sticker>
			</Sequence>
			<AbsoluteFill style={{background: YELLOW, opacity: flash, mixBlendMode: "screen"}} />
		</SceneWrap>
	);
};

const Outro: React.FC<{s: Scene}> = ({s}) => {
	const f = useCurrentFrame();
	const L = useL();
	const dur = sec(s.dur);
	const fade = interpolate(f, [dur - 18, dur], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
	return (
		<SceneWrap s={s} img="img/08_outro.png" dir={-1}>
			<Card delay={4} rotate={-2} style={{left: L(90, 60), top: L(170, 260), maxWidth: L(980, 960), padding: "30px 44px"}}>
				<div style={{fontFamily: COND, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: PINK}}>MORALEJA</div>
				<div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L(72, 82), lineHeight: 1.08}}>
					La economía falla. El gamer sudamericano, <Highlight delay={40}>nunca</Highlight>.
				</div>
			</Card>
			<div
				style={{
					position: "absolute",
					left: L(100, 60),
					right: L(undefined, 60),
					bottom: L(200, 260),
					fontFamily: COND,
					fontSize: L(26, 28),
					color: PAPER,
					opacity: 0.85,
					textAlign: L("left", "center") as React.CSSProperties["textAlign"],
				}}
			>
				Cifras: estimaciones de PS Store DB, 19–22 nov 2026. No son datos oficiales de Rockstar/Take-Two.
			</div>
			<AbsoluteFill style={{background: "black", opacity: fade}} />
		</SceneWrap>
	);
};

const SCENES: Record<string, React.FC<{s: Scene}>> = {
	"01_intro": Intro,
	"02_disclaimer": Disclaimer,
	"03_misterio": Misterio,
	"04_colombia": Colombia,
	"05_chile": Chile,
	"06_argentina": Argentina,
	"07_brasil": Brasil,
	"08_outro": Outro,
};

/* ---------------- audio ---------------- */
const MUSIC_BED = 0.34; // music alone
const MUSIC_UNDER_VO = 0.12; // ducked under the narrator

const musicVolume = (frame: number) => {
	const t = frame / FPS;
	// distance (s) to the nearest speech span; 0 while speaking
	let dist = Infinity;
	for (const s of timeline.scenes) {
		for (const [a, b] of s.speech) {
			const d = t < a ? a - t : t > b ? t - b : 0;
			dist = Math.min(dist, d);
		}
	}
	// ramp: fully ducked while speaking, back up over 0.35 s of silence
	const k = interpolate(dist, [0.05, 0.4], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
	const fadeOut = interpolate(t, [timeline.total - 1.5, timeline.total], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	return (MUSIC_UNDER_VO + (MUSIC_BED - MUSIC_UNDER_VO) * k) * fadeOut;
};

type Sfx = {at: number; file: string; vol: number};
const buildSfx = (): Sfx[] => {
	const out: Sfx[] = [];
	const S = (id: string) => scene(id);
	// whoosh on every cut after the first
	timeline.scenes.slice(1).forEach((s) => out.push({at: s.from - 0.12, file: "sfx_whoosh.wav", vol: 0.32}));
	out.push({at: S("01_intro").from + 0.75, file: "sfx_pop.wav", vol: 0.35});
	out.push({at: S("01_intro").from + S("01_intro").dur - 1.6, file: "sfx_pop.wav", vol: 0.4});
	out.push({at: S("02_disclaimer").from + 0.2, file: "sfx_pop.wav", vol: 0.35});
	out.push({at: S("02_disclaimer").from + S("02_disclaimer").dur - 1.33, file: "sfx_pop.wav", vol: 0.4});
	out.push({at: S("03_misterio").firstPauseEnd ?? S("03_misterio").from + 1.4, file: "sfx_scratch.wav", vol: 0.38});
	out.push({at: S("03_misterio").from + S("03_misterio").dur - 2.33, file: "sfx_pop.wav", vol: 0.4});
	// cash register when each counter lands (counter starts 20 frames after scene start, lasts 24)
	for (const id of ["04_colombia", "05_chile", "06_argentina"]) {
		out.push({at: S(id).from + 1.45, file: "sfx_cash.wav", vol: 0.3});
		out.push({at: S(id).from + S(id).dur - (id === "06_argentina" ? 2.67 : id === "05_chile" ? 2.0 : 2.5), file: "sfx_pop.wav", vol: 0.4});
	}
	out.push({at: S("06_argentina").from + 3.2, file: "sfx_pop.wav", vol: 0.4});
	// big hit on "¡Brasil!"
	const b = S("07_brasil");
	const reveal = b.firstPauseEnd ?? b.from + 1.4;
	out.push({at: reveal - 0.05, file: "sfx_hit.wav", vol: 0.45});
	out.push({at: reveal + 1.4, file: "sfx_cash.wav", vol: 0.3});
	out.push({at: b.from + b.dur * 0.55, file: "sfx_whoosh.wav", vol: 0.25});
	out.push({at: S("08_outro").from + 0.15, file: "sfx_pop.wav", vol: 0.35});
	return out;
};

/* ---------------- root ---------------- */
export const GtaVideo: React.FC = () => {
	const sfx = buildSfx();
	return (
		<AbsoluteFill style={{backgroundColor: NAVY}}>
			{timeline.scenes.map((s) => {
				const C = SCENES[s.id];
				return (
					<Sequence key={s.id} from={sec(s.from)} durationInFrames={sec(s.dur) + 1} name={s.id}>
						<C s={s} />
					</Sequence>
				);
			})}
			<Tracker />
			<Captions />
			<Grain />

			<Audio src={staticFile("audio/music.wav")} volume={musicVolume} />
			{timeline.scenes.map((s) => (
				<Sequence key={`vo-${s.id}`} from={sec(s.voFrom)} name={`vo ${s.id}`} layout="none">
					<Audio src={staticFile(`audio/vo_${s.id}.wav`)} volume={1} />
				</Sequence>
			))}
			{sfx.map((x, i) => (
				<Sequence key={`sfx-${i}`} from={Math.max(0, sec(x.at))} durationInFrames={sec(2)} layout="none" name={`sfx ${x.file}`}>
					<Audio src={staticFile(`audio/${x.file}`)} volume={x.vol} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
