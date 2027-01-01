/** Pure transition math and camera curves. No DOM imports. */

import { mix, type Rect } from "./label-layout";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const ramp = (t: number, a: number, b: number) => {
	if (b === a) return t >= b ? 1 : 0;
	return clamp01((t - a) / (b - a));
};

export const smoothstep = (x: number) => {
	const c = clamp01(x);
	return c * c * (3 - 2 * c);
};

/**
 * Evaluate a CSS-style cubic-bezier(x1, y1, x2, y2) easing curve on [0, 1]
 * using Newton-Raphson with bisection fallback for guaranteed convergence.
 */
export function cubicBezier(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
): (x: number) => number {
	const cx = 3 * x1;
	const bx = 3 * (x2 - x1) - cx;
	const ax = 1 - cx - bx;

	const cy = 3 * y1;
	const by = 3 * (y2 - y1) - cy;
	const ay = 1 - cy - by;

	const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
	const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
	const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

	return (x: number) => {
		if (x <= 0) return 0;
		if (x >= 1) return 1;
		let lo = 0;
		let hi = 1;
		let u = x;
		for (let i = 0; i < 16; i++) {
			const err = sampleX(u) - x;
			if (Math.abs(err) < 1e-7) return sampleY(u);
			if (err < 0) lo = u;
			else hi = u;
			const dx = sampleDX(u);
			if (Math.abs(dx) > 1e-6) {
				const next = u - err / dx;
				if (next > lo && next < hi) {
					u = next;
					continue;
				}
			}
			u = (lo + hi) * 0.5;
		}
		return sampleY(u);
	};
}

export const camEase = cubicBezier(0.32, 0.08, 0.18, 1);

export type TransitionMode = "open" | "close" | "hop" | "nest" | "settle";

export type Channels = {
	k: number;
	iso: number;
	sub: number;
	part: number;
};

/** Between two levels of close-up the page stays out of sight. */
export const nestChannels = (t: number) => ({
	phase: "enter" as const,
	k: 1,
	iso: 1,
	sub: smoothstep(ramp(t, 0.7, 1)),
	part: 0,
});

export function transitionChannels(
	mode: Exclude<TransitionMode, "nest">,
	t: number,
	initial: Channels,
	targetOpen = false,
): { phase: "exit" | "enter" } & Channels {
	const ct = clamp01(t);

	if (mode === "hop") {
		const swapAt = initial.k > 0.04 ? 0.3 * initial.k : 0;
		if (ct < swapAt) {
			const p = ramp(ct, 0, swapAt);
			return {
				phase: "exit",
				k: initial.k * (1 - smoothstep(p)),
				iso:
					initial.iso *
					(1 - smoothstep(ramp(ct, 0, Math.max(0.001, swapAt * 0.75)))),
				sub: 0,
				part: 0,
			};
		}
		const enterStart = swapAt > 0 ? swapAt + 0.1 : 0.12;
		return {
			phase: "enter",
			k:
				swapAt > 0
					? smoothstep(ramp(ct, enterStart, 0.86))
					: mix(initial.k, 1, smoothstep(ramp(ct, enterStart, 0.84))),
			iso: smoothstep(ramp(ct, 0.68, 0.94)),
			sub: smoothstep(ramp(ct, 0.78, 1)),
			part: 0,
		};
	}

	if (mode === "open") {
		return {
			phase: "enter",
			part: initial.part * (1 - smoothstep(ramp(ct, 0, 0.26))),
			k: mix(initial.k, 1, smoothstep(ramp(ct, 0.08, 0.84))),
			iso: mix(initial.iso, 1, smoothstep(ramp(ct, 0.66, 0.94))),
			sub: smoothstep(ramp(ct, 0.78, 1)),
		};
	}

	if (mode === "close") {
		return {
			phase: "exit",
			sub: initial.sub * (1 - smoothstep(ramp(ct, 0, 0.22))),
			iso: initial.iso * (1 - smoothstep(ramp(ct, 0.04, 0.32))),
			k: initial.k * (1 - smoothstep(ramp(ct, 0.06, 0.82))),
			part: mix(initial.part, 1, smoothstep(ramp(ct, 0.64, 1))),
		};
	}

	const e = smoothstep(ct);
	const target: Channels = targetOpen
		? { k: 1, iso: 1, sub: 1, part: 0 }
		: { k: 0, iso: 0, sub: 0, part: 1 };
	return {
		phase: targetOpen ? "enter" : "exit",
		k: mix(initial.k, target.k, e),
		iso: mix(initial.iso, target.iso, e),
		sub: mix(initial.sub, target.sub, e),
		part: mix(initial.part, target.part, e),
	};
}

export type CameraState = {
	x: number;
	y: number;
	s: number;
	w: number;
	h: number;
};

/**
 * Compute an intermediate camera pose during an A -> B hop, dipping scale out
 * in log space so both parts breathe into view without zooming past the whole page.
 */
export function hopCamera(
	from: CameraState,
	to: CameraState,
	wholeScale: number,
	fromRect: Rect,
	toRect: Rect,
	narrow: boolean,
	e: number,
): CameraState {
	const fcx = (from.w / 2 - from.x) / from.s;
	const fcy = (from.h / 2 - from.y) / from.s;
	const tcx = (to.w / 2 - to.x) / to.s;
	const tcy = (to.h / 2 - to.y) / to.s;

	const spanW = Math.abs(tcx - fcx) + (fromRect.w + toRect.w) * 0.5;
	const spanH = Math.abs(tcy - fcy) + (fromRect.h + toRect.h) * 0.5;
	const fitSpanS = Math.min(
		to.w / Math.max(1, spanW * 1.25),
		to.h / Math.max(1, spanH * 1.25),
	);
	const floorS = Math.max(wholeScale, fitSpanS);
	const baseMidS = Math.sqrt(Math.max(1e-6, from.s * to.s));
	const maxDip = narrow ? 0.25 : 0.55;
	const dip = Math.max(
		0,
		Math.min(maxDip, Math.log(baseMidS / Math.max(0.001, floorS))),
	);

	const s = Math.exp(
		mix(Math.log(from.s), Math.log(to.s), e) - dip * Math.sin(Math.PI * e),
	);
	const cx = mix(fcx, tcx, e);
	const cy = mix(fcy, tcy, e);
	const w = mix(from.w, to.w, e);
	const h = mix(from.h, to.h, e);
	return { s, x: w / 2 - cx * s, y: h / 2 - cy * s, w, h };
}

export function hopDuration(fromRect: Rect, toRect: Rect): number {
	const dist = Math.hypot(
		toRect.x + toRect.w / 2 - (fromRect.x + fromRect.w / 2),
		toRect.y + toRect.h / 2 - (fromRect.y + fromRect.h / 2),
	);
	return Math.round(540 + Math.min(180, dist * 0.2));
}
