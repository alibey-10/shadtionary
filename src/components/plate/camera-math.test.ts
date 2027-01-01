import { describe, expect, it } from "vitest";
import {
	camEase,
	hopCamera,
	hopDuration,
	nestChannels,
	ramp,
	transitionChannels,
} from "./camera-math";
import type { Rect } from "./label-layout";

const rect = (x: number, y: number, w: number, h: number): Rect => ({
	x,
	y,
	w,
	h,
});

describe("ramp", () => {
	it("guards zero-width ranges safely", () => {
		expect(ramp(0.2, 0.5, 0.5)).toBe(0);
		expect(ramp(0.5, 0.5, 0.5)).toBe(1);
		expect(ramp(0.8, 0.5, 0.5)).toBe(1);
	});
});

describe("camEase", () => {
	it("hits endpoints exactly and stays strictly monotonic", () => {
		expect(camEase(0)).toBe(0);
		expect(camEase(1)).toBe(1);
		expect(camEase(-0.5)).toBe(0);
		expect(camEase(1.5)).toBe(1);

		let prev = camEase(0);
		for (let i = 1; i <= 100; i++) {
			const val = camEase(i / 100);
			expect(val).toBeGreaterThan(prev);
			prev = val;
		}
	});

	it("starts briskly and settles gently", () => {
		expect(camEase(0.2)).toBeGreaterThan(0.1);
		expect(camEase(0.78)).toBeGreaterThan(0.9);
	});
});

describe("nestChannels", () => {
	it("never shows the page, and names the parts only at the end", () => {
		for (let i = 0; i <= 100; i++) {
			const { k, iso, part, sub } = nestChannels(i / 100);
			expect({ k, iso, part }).toEqual({ k: 1, iso: 1, part: 0 });
			if (i <= 70) expect(sub).toBe(0);
		}
		expect(nestChannels(1).sub).toBe(1);
	});
});

describe("transitionChannels", () => {
	it("runs hop exit then enter with zero part flash and sub gated behind k >= 0.9", () => {
		const initial = { k: 1, iso: 1, sub: 1, part: 0 };

		expect(transitionChannels("hop", 0, initial)).toEqual({
			phase: "exit",
			k: 1,
			iso: 1,
			sub: 0,
			part: 0,
		});

		expect(transitionChannels("hop", 0.3, initial)).toEqual({
			phase: "enter",
			k: 0,
			iso: 0,
			sub: 0,
			part: 0,
		});

		for (let i = 0; i <= 200; i++) {
			const t = i / 200;
			const ch = transitionChannels("hop", t, initial);
			expect(ch.part).toBe(0);
			if (ch.sub > 0) expect(ch.k).toBeGreaterThanOrEqual(0.9);
		}
	});

	it("gates sub behind k >= 0.9 across all initial k values for hop", () => {
		for (const k0 of [0, 0.02, 0.04, 0.05, 0.25, 0.5, 0.75, 1]) {
			const initial = { k: k0, iso: k0, sub: k0, part: 0 };
			for (let i = 0; i <= 200; i++) {
				const ch = transitionChannels("hop", i / 200, initial);
				expect(ch.part).toBe(0);
				if (ch.sub > 0) expect(ch.k).toBeGreaterThanOrEqual(0.9);
			}
		}
	});

	it("enters immediately on interrupted hop with tiny initial k", () => {
		const ch = transitionChannels("hop", 0, {
			k: 0.02,
			iso: 0,
			sub: 0,
			part: 0,
		});
		expect(ch.phase).toBe("enter");
		expect(ch.part).toBe(0);
		expect(ch.sub).toBe(0);
	});

	it("handles open endpoints and monotonicity with sub gated behind k >= 0.9", () => {
		const initial = { k: 0, iso: 0, sub: 0, part: 1 };
		expect(transitionChannels("open", 0, initial)).toEqual({
			phase: "enter",
			k: 0,
			iso: 0,
			sub: 0,
			part: 1,
		});
		expect(transitionChannels("open", 1, initial)).toEqual({
			phase: "enter",
			k: 1,
			iso: 1,
			sub: 1,
			part: 0,
		});

		let prev = transitionChannels("open", 0, initial);
		for (let i = 1; i <= 200; i++) {
			const ch = transitionChannels("open", i / 200, initial);
			expect(ch.k).toBeGreaterThanOrEqual(prev.k);
			expect(ch.iso).toBeGreaterThanOrEqual(prev.iso);
			expect(ch.sub).toBeGreaterThanOrEqual(prev.sub);
			expect(ch.part).toBeLessThanOrEqual(prev.part);
			if (ch.sub > 0) expect(ch.k).toBeGreaterThanOrEqual(0.9);
			prev = ch;
		}
	});

	it("handles close endpoints and hides sub before part rises", () => {
		const initial = { k: 1, iso: 1, sub: 1, part: 0 };
		expect(transitionChannels("close", 0, initial)).toEqual({
			phase: "exit",
			k: 1,
			iso: 1,
			sub: 1,
			part: 0,
		});
		expect(transitionChannels("close", 1, initial)).toEqual({
			phase: "exit",
			k: 0,
			iso: 0,
			sub: 0,
			part: 1,
		});

		let prev = transitionChannels("close", 0, initial);
		for (let i = 1; i <= 200; i++) {
			const ch = transitionChannels("close", i / 200, initial);
			expect(ch.sub).toBeLessThanOrEqual(prev.sub);
			expect(ch.iso).toBeLessThanOrEqual(prev.iso);
			expect(ch.k).toBeLessThanOrEqual(prev.k);
			expect(ch.part).toBeGreaterThanOrEqual(prev.part);
			if (ch.part > 0) expect(ch.sub).toBe(0);
			prev = ch;
		}
	});

	it("interpolates smoothly on settle toward rest state", () => {
		const initial = { k: 0.4, iso: 0.2, sub: 0, part: 0.5 };
		expect(transitionChannels("settle", 1, initial, true)).toEqual({
			phase: "enter",
			k: 1,
			iso: 1,
			sub: 1,
			part: 0,
		});
		expect(transitionChannels("settle", 1, initial, false)).toEqual({
			phase: "exit",
			k: 0,
			iso: 0,
			sub: 0,
			part: 1,
		});
	});
});

describe("hopCamera", () => {
	const from = { x: 100, y: 120, s: 2, w: 1280, h: 720 };
	const to = { x: -300, y: -200, s: 1.8, w: 1280, h: 720 };
	const fromRect = rect(100, 100, 200, 120);
	const toRect = rect(700, 420, 220, 140);
	const wholeScale = 0.85;

	it("matches endpoints and never dips below wholeScale or produces NaN", () => {
		const start = hopCamera(from, to, wholeScale, fromRect, toRect, false, 0);
		expect(start.x).toBeCloseTo(from.x, 6);
		expect(start.y).toBeCloseTo(from.y, 6);
		expect(start.s).toBeCloseTo(from.s, 6);
		expect(start.w).toBeCloseTo(from.w, 6);
		expect(start.h).toBeCloseTo(from.h, 6);

		const end = hopCamera(from, to, wholeScale, fromRect, toRect, false, 1);
		expect(end.x).toBeCloseTo(to.x, 6);
		expect(end.y).toBeCloseTo(to.y, 6);
		expect(end.s).toBeCloseTo(to.s, 6);
		expect(end.w).toBeCloseTo(to.w, 6);
		expect(end.h).toBeCloseTo(to.h, 6);

		const mid = hopCamera(from, to, wholeScale, fromRect, toRect, false, 0.5);
		for (const v of Object.values(mid)) expect(Number.isFinite(v)).toBe(true);
		expect(mid.s).toBeGreaterThanOrEqual(wholeScale - 1e-6);

		const midNarrow = hopCamera(
			from,
			to,
			wholeScale,
			fromRect,
			toRect,
			true,
			0.5,
		);
		for (const v of Object.values(midNarrow))
			expect(Number.isFinite(v)).toBe(true);
		expect(midNarrow.s).toBeGreaterThanOrEqual(wholeScale - 1e-6);
		expect(midNarrow.s).toBeGreaterThanOrEqual(mid.s - 1e-6);
	});
});

describe("hopDuration", () => {
	it("clamps duration between 540 and 720ms", () => {
		expect(hopDuration(rect(0, 0, 100, 100), rect(0, 0, 100, 100))).toBe(540);
		expect(hopDuration(rect(0, 0, 100, 100), rect(500, 0, 100, 100))).toBe(640);
		expect(hopDuration(rect(0, 0, 100, 100), rect(3000, 3000, 100, 100))).toBe(
			720,
		);
	});
});
