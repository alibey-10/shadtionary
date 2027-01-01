import { describe, expect, it } from "vitest";
import {
	assignSides,
	between,
	blends,
	both,
	boxPath,
	brightness,
	common,
	cornerPath,
	dropPath,
	fitView,
	holePath,
	landing,
	overlaps,
	pagePinSpot,
	partAt,
	pinSpot,
	type Rect,
	spread,
	type Target,
	toScreen,
	untangle,
} from "./label-layout";

const rect = (x: number, y: number, w: number, h: number): Rect => ({
	x,
	y,
	w,
	h,
});
const page = { w: 1120, h: 860 };

describe("spread", () => {
	it("keeps names at their anchors when there is room", () => {
		const items = [
			{ at: 100, size: 20 },
			{ at: 200, size: 20 },
		];
		expect(spread(items, 0, 500)).toEqual([90, 190]);
	});

	it("never overlaps and stays inside", () => {
		const items = [5, 6, 7, 390, 395].map((at) => ({ at, size: 40 }));
		const pos = spread(items, 10, 400);
		expect(pos[0]).toBeGreaterThanOrEqual(10);
		expect((pos.at(-1) ?? 0) + 40).toBeLessThanOrEqual(400);
		for (let i = 1; i < pos.length; i++)
			expect(pos[i] - pos[i - 1]).toBeGreaterThanOrEqual(40);
	});
});

describe("assignSides", () => {
	const own = rect(0, 0, 400, 300);

	it("puts each name on the nearer side", () => {
		const parts = new Map([
			["a", rect(10, 10, 50, 20)],
			["b", rect(330, 10, 50, 20)],
		]);
		expect(assignSides(own, parts, false)).toEqual(
			expect.arrayContaining([
				{ key: "a", side: "left" },
				{ key: "b", side: "right" },
			]),
		);
	});

	it("shares names between the sides", () => {
		const parts = new Map(
			["a", "b", "c", "d", "e", "f", "g", "h"].map((key, i) => [
				key,
				rect(10, i * 30, 60, 20),
			]),
		);
		const left = assignSides(own, parts, false).filter(
			(l) => l.side === "left",
		);
		expect(left.length).toBeLessThanOrEqual(6);
	});

	it("writes above and below when flat", () => {
		const parts = new Map([
			["a", rect(10, 5, 50, 10)],
			["b", rect(200, 85, 50, 10)],
		]);
		expect(assignSides(rect(0, 0, 1000, 100), parts, true)).toEqual(
			expect.arrayContaining([
				{ key: "a", side: "top" },
				{ key: "b", side: "bottom" },
			]),
		);
	});

	it("obeys a side that the scene asks for", () => {
		const parts = new Map([["a", rect(10, 10, 50, 20)]]);
		const forced = new Map([["a", "bottom" as const]]);
		expect(assignSides(own, parts, false, forced)).toEqual([
			{ key: "a", side: "bottom" },
		]);
	});

	it("goes round writing when the other side is about as near", () => {
		const part = rect(150, 100, 60, 20);
		const text = rect(20, 100, 90, 20);
		const sides = assignSides(
			own,
			new Map([["a", part]]),
			false,
			undefined,
			(r, side) => between(r, own, side, [text]),
		);
		expect(sides).toEqual([{ key: "a", side: "right" }]);
	});
});

describe("fitView", () => {
	it("shows the whole page in the middle", () => {
		const v = fitView(1440, 700, page, null);
		const r = toScreen({ x: 0, y: 0, ...page }, v);
		expect(r.x + r.w / 2).toBeCloseTo(720);
		expect(r.y).toBeGreaterThan(0);
		expect(r.y + r.h).toBeLessThan(700);
		// Room for the names on both sides.
		expect(r.x).toBeGreaterThan(200);
	});

	it("renders scrollable desktop whole pages at width-fitted height", () => {
		const tallPage = { w: 1120, h: 1200 };
		const v = fitView(1440, 0, tallPage, null);
		const r = toScreen({ x: 0, y: 0, ...tallPage }, v);
		const expectedS = (1440 - 1440 * 0.148 * 2) / 1120;
		expect(v.s).toBeCloseTo(expectedS);
		expect(v.s).toBeLessThanOrEqual(1.05);
		expect(v.h).toBeGreaterThan(900);
		expect(r.x + r.w / 2).toBeCloseTo(720);
		expect(r.x).toBeGreaterThanOrEqual(180);
		expect(Math.abs(r.y - 12)).toBeLessThanOrEqual(1);

		const wide = fitView(1800, 0, tallPage, null);
		const wr = toScreen({ x: 0, y: 0, ...tallPage }, wide);
		expect(wide.s).toBe(1.05);
		expect(wide.h).toBeGreaterThan(900);
		expect(wr.x + wr.w / 2).toBeCloseTo(900);
		expect(wr.x).toBeGreaterThanOrEqual(180);
		expect(Math.abs(wr.y - 12)).toBeLessThanOrEqual(1);
	});

	it.each([
		[1440, 700],
		[1280, 500],
		[1024, 540],
		[860, 600],
		[700, 0],
		[340, 0],
	])("keeps any part in view at %i by %i", (W, H) => {
		for (const part of [
			rect(20, 20, 1080, 40),
			rect(700, 100, 40, 24),
			rect(300, 0, 300, 800),
			rect(0, 0, 1120, 860),
		]) {
			const v = fitView(W, H, page, part);
			const r = toScreen(part, v);
			expect(r.x).toBeGreaterThanOrEqual(10);
			expect(r.x + r.w).toBeLessThanOrEqual(v.w - 10);
			expect(r.y).toBeGreaterThanOrEqual(10);
			expect(r.y + r.h).toBeLessThanOrEqual(v.h - 10);
		}
	});

	it("lets long, thin parts be scrolled on phones, and nothing else", () => {
		expect(fitView(390, 0, page, rect(0, 0, 1120, 50)).w).toBeGreaterThan(600);
		expect(fitView(390, 0, page, rect(0, 0, 500, 400)).w).toBe(390);
		expect(fitView(390, 0, page, null).w).toBe(390);
		expect(fitView(1280, 600, page, rect(0, 0, 1120, 50)).w).toBe(1280);
	});

	it("still works from its source alone, as in the server's HTML", () => {
		const alone = new Function(`return (${fitView})`)();
		const part = rect(100, 100, 300, 200);
		for (const W of [1440, 390])
			expect(alone(W, 700, page, part)).toEqual(fitView(W, 700, page, part));
		expect(alone(1440, 0, { w: 1120, h: 1200 }, null)).toEqual(
			fitView(1440, 0, { w: 1120, h: 1200 }, null),
		);
		const hole = new Function(`return (${holePath})`)();
		expect(hole(10, 10, part, 4)).toBe(holePath(10, 10, part, 4));
	});
});

describe("landing", () => {
	it("avoids writing", () => {
		const part = rect(100, 100, 200, 100);
		const text = rect(105, 135, 60, 30);
		const p = landing(part, "left", 50, [text], []);
		const clear =
			p.x < text.x - 5 ||
			p.x > text.x + text.w + 5 ||
			p.y < text.y - 5 ||
			p.y > text.y + text.h + 5;
		expect(clear).toBe(true);
	});

	it("lands on the edge of small parts, touching them", () => {
		const p = landing(rect(100, 100, 40, 20), "right", 300, [], []);
		expect(p).toEqual({ x: 140, y: 110 });
	});

	it("does not go past the edge of the page", () => {
		const p = landing(rect(0, 100, 1000, 30), "left", 0, [], []);
		expect(p.x).toBe(0);
	});
});

describe("pinSpot", () => {
	it("keeps pins apart, in bounds and off the writing", () => {
		const bounds = rect(0, 0, 340, 200);
		const part = rect(40, 60, 120, 30);
		const taken: { x: number; y: number }[] = [];
		for (let i = 0; i < 6; i++) {
			const p = pinSpot(part, [rect(44, 62, 100, 26)], [], taken, bounds);
			for (const t of taken)
				expect(Math.hypot(t.x - p.x, t.y - p.y)).toBeGreaterThan(24);
			expect(p.x).toBeGreaterThan(11);
			expect(p.y).toBeGreaterThan(11);
			taken.push(p);
		}
	});

	it("stays off the part next to it", () => {
		const bounds = rect(0, 0, 340, 200);
		const next = rect(60, 60, 60, 30);
		const p = pinSpot(rect(120, 60, 60, 30), [], [next], [], bounds);
		expect(overlaps(next, rect(p.x - 12, p.y - 12, 24, 24))).toBe(false);
	});
});

describe("pagePinSpot", () => {
	const bounds = rect(0, 0, 360, 400);

	it("stays on its own component", () => {
		const carousel = rect(20, 60, 200, 140);
		const p = pagePinSpot(carousel, [{ x: 34, y: 74 }], bounds);
		expect(p.x).toBeGreaterThan(20);
		expect(p.x).toBeLessThan(220);
		expect(p.y).toBeGreaterThan(60);
		expect(p.y).toBeLessThan(200);
	});

	it("goes to the other end of a flat one if a pin is in the way", () => {
		const header = rect(8, 30, 340, 20);
		expect(pagePinSpot(header, [], bounds)).toEqual({ x: 11, y: 40 });
		expect(pagePinSpot(header, [{ x: 11, y: 22 }], bounds).x).toBe(348);
	});
});

describe("untangle", () => {
	it("orders names so that lines do not cross", () => {
		const row = (key: string, x: number, y: number) => ({
			key,
			x,
			y,
			at: y,
			size: 60,
		});
		// The far one is lower, but its line would run through the near one's.
		const rows = untangle(
			[row("near", 110, 100), row("far", 400, 101)],
			0,
			300,
			90,
			true,
		);
		expect(rows).toHaveLength(2);
		const again = untangle(rows, 0, 300, 90, true);
		expect(again.map((r) => r.key)).toEqual(rows.map((r) => r.key));
	});
});

describe("common", () => {
	it("is where both are, or has no size", () => {
		const page = rect(10, 10, 100, 100);
		expect(common(page, rect(0, 50, 60, 20))).toEqual(rect(10, 50, 50, 20));
		const none = common(page, rect(200, 200, 10, 10));
		expect([none.w, none.h]).toEqual([0, 0]);
	});
});

describe("boxPath", () => {
	it("is only the box, with room around it", () => {
		const d = boxPath(rect(10, 20, 30, 40), 5, 0);
		expect(d.startsWith("M5 15h40")).toBe(true);
		expect(d.match(/M/g)).toHaveLength(1);
	});
});

describe("dropPath", () => {
	const numbers = (d: string) => (d.match(/-?[\d.]+/g) ?? []).map(Number);

	it("starts on the line and goes around its end", () => {
		const d = dropPath({ x: 0, y: 50 }, { x: 100, y: 50 }, 4, 20);
		expect(numbers(d).slice(0, 2)).toEqual([80, 50]);
		expect(d).toContain("A4 4 0 1 0");
	});

	it("is no longer than its line, and can have none", () => {
		const short = dropPath({ x: 95, y: 50 }, { x: 100, y: 50 }, 4, 20);
		expect(numbers(short)[0]).toBe(95);
		expect(dropPath({ x: 1, y: 1 }, { x: 1, y: 1 })).not.toContain("NaN");
	});
});

describe("brightness", () => {
	it("reads the colors a browser computes", () => {
		expect(brightness("rgb(255, 255, 255)")).toBeCloseTo(1);
		expect(brightness("color(srgb 0 0 0)")).toBe(0);
		expect(brightness("rgba(0, 0, 0, 0)")).toBeNull();
		expect(brightness("none")).toBeNull();
	});

	it("tells when a dot would be lost", () => {
		const ink = brightness("rgb(24, 23, 18)") ?? 1;
		expect(blends(ink, brightness("rgb(24, 23, 18)") ?? 1)).toBe(true);
		expect(blends(ink, brightness("rgb(202, 53, 0)") ?? 0)).toBe(false);
	});
});

describe("partAt", () => {
	const targets: Target[] = [
		{ key: "card", rect: rect(0, 0, 400, 300), z: 0 },
		{ key: "switch", rect: rect(300, 100, 20, 10), z: 0 },
		{ key: "menu", rect: rect(50, 50, 200, 200), z: 2 },
	];

	it("picks the smallest part, or the one on top", () => {
		expect(partAt(targets, { x: 310, y: 105 })).toBe("switch");
		expect(partAt(targets, { x: 100, y: 100 })).toBe("menu");
		expect(partAt(targets, { x: 500, y: 100 })).toBeNull();
	});

	it("is forgiving with fingers", () => {
		expect(partAt(targets, { x: 325, y: 112 })).toBe("card");
		expect(partAt(targets, { x: 325, y: 112 }, 44)).toBe("switch");
	});
});

describe("cornerPath", () => {
	const outer = { x: 0, y: 0, w: 200, h: 100 };
	const arcs = (d: string) => d.match(/a/g)?.length ?? 0;

	it("is round only where the two corners meet", () => {
		expect(arcs(cornerPath({ x: 0, y: 20, w: 60, h: 80 }, outer, 10))).toBe(1);
		expect(arcs(cornerPath({ x: 0, y: 80, w: 200, h: 20 }, outer, 10))).toBe(2);
		expect(arcs(cornerPath({ x: 20, y: 20, w: 60, h: 20 }, outer, 10))).toBe(0);
	});

	it("comes back to where it starts", () => {
		expect(cornerPath({ x: 0, y: 20, w: 60, h: 80 }, outer, 10)).toBe(
			"M0 20h60v80h-50a10 10 0 0 1 -10 -10v-70Z",
		);
	});
});

describe("both", () => {
	it("holds the two", () => {
		expect(
			both({ x: 10, y: 0, w: 20, h: 20 }, { x: 0, y: 5, w: 15, h: 40 }),
		).toEqual({ x: 0, y: 0, w: 30, h: 45 });
	});
});
