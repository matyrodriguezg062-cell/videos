import {Easing, interpolate, random} from 'remotion';

export const O = '#15110f';
export const W = 1080;
export const H = 1920;

/** Interpola t entre a y b (segundos), siempre acotado. */
export const k = (
	t: number,
	a: number,
	b: number,
	from = 0,
	to = 1,
	ease: (n: number) => number = Easing.inOut(Easing.cubic),
) =>
	interpolate(t, [a, b], [from, to], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: ease,
	});
export const out = Easing.out(Easing.cubic);
export const inn = Easing.in(Easing.cubic);
export const back = Easing.out(Easing.back(1.8));
export const lin = (n: number) => n;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const rnd = (s: string | number) => random(s);
export const sin = Math.sin;
export const osc = (t: number, hz: number, amp = 1, ph = 0) =>
	Math.sin(t * hz * Math.PI * 2 + ph) * amp;
/** Temblor orgánico, para cámara en mano. */
export const drift = (t: number, amp: number, s = 0) =>
	(Math.sin(t * 1.7 + s) + Math.sin(t * 2.9 + s * 2.1) * 0.6) * amp;
export const shake = (t: number, t0: number, amp: number, dur = 0.5) =>
	t < t0 || t > t0 + dur
		? 0
		: Math.sin((t - t0) * 95) * amp * (1 - (t - t0) / dur) ** 2;
