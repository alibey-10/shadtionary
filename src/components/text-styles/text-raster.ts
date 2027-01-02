import * as React from "react";
import {
	applyCanvasFont,
	type FittedLayout,
	type FontSpec,
	splitGraphemes,
} from "./text-layout";

const W = 240;
const H = 120;
const MAX_CACHE = 240;

const r1 = (v: number) =>
	String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");

function makeRng(seedStart: number) {
	let seed = seedStart;
	return (a = 0, b = 1) => {
		seed = (seed * 16807) % 2147483647;
		return a + ((seed - 1) / 2147483646) * (b - a);
	};
}

/** Increments once document.fonts finishes loading self-hosted display faces. */
export function useFontsReady(): number {
	const [rev, setRev] = React.useState(0);
	React.useEffect(() => {
		const fonts = typeof document !== "undefined" ? document.fonts : undefined;
		if (!fonts) return;
		let alive = true;
		const bump = () => {
			if (alive) setRev((n) => n + 1);
		};
		void fonts.ready.then(bump);
		fonts.addEventListener?.("loadingdone", bump);
		return () => {
			alive = false;
			fonts.removeEventListener?.("loadingdone", bump);
		};
	}, []);
	return rev;
}

const cache = new Map<string, unknown>();

function memo<T>(key: string, compute: () => T): T {
	const hit = cache.get(key);
	if (hit !== undefined) {
		cache.delete(key);
		cache.set(key, hit);
		return hit as T;
	}
	const value = compute();
	if (cache.size >= MAX_CACHE) {
		const oldest = cache.keys().next().value;
		if (oldest !== undefined) cache.delete(oldest);
	}
	cache.set(key, value);
	return value;
}

let sharedCanvas: HTMLCanvasElement | null | undefined;
let sharedCtx: CanvasRenderingContext2D | null = null;

function rasterizeLayout(
	layout: FittedLayout,
	font: FontSpec,
	overrideX?: number,
	overrideY?: number,
): Uint8ClampedArray | null {
	if (typeof document === "undefined") return null;
	if (sharedCanvas === undefined) {
		try {
			const c = document.createElement("canvas");
			c.width = W;
			c.height = H;
			sharedCtx = c.getContext("2d", { willReadFrequently: true });
			sharedCanvas = sharedCtx ? c : null;
		} catch {
			sharedCanvas = null;
			sharedCtx = null;
		}
	}
	if (!sharedCanvas || !sharedCtx) return null;
	const ctx = sharedCtx;
	ctx.clearRect(0, 0, W, H);
	ctx.fillStyle = "#000";
	ctx.textBaseline = "alphabetic";
	ctx.textAlign = "center";
	ctx.direction = layout.rtl ? "rtl" : "ltr";

	const stretchFallback = applyCanvasFont(ctx, font, layout.fontSize);
	const dx = overrideX !== undefined ? overrideX - layout.bounds.cx : 0;
	const dy = overrideY !== undefined ? overrideY - layout.bounds.cy : 0;
	const trackPx = (font.track ?? 0) * layout.fontSize;

	for (const line of layout.lines) {
		const x = layout.bounds.cx + dx;
		const y = line.y + dy;
		if (stretchFallback !== 1) {
			ctx.save();
			ctx.translate(x, y);
			ctx.scale(stretchFallback, 1);
			drawTrackedLine(ctx, line.text, 0, 0, trackPx, layout.rtl);
			ctx.restore();
		} else {
			drawTrackedLine(ctx, line.text, x, y, trackPx, layout.rtl);
		}
	}

	try {
		return ctx.getImageData(0, 0, W, H).data;
	} catch {
		return null;
	}
}

function drawTrackedLine(
	ctx: CanvasRenderingContext2D,
	text: string,
	cx: number,
	y: number,
	trackPx: number,
	rtl: boolean,
) {
	if (Math.abs(trackPx) < 0.05 || rtl) {
		ctx.fillText(text, cx, y);
		return;
	}
	const glyphs = splitGraphemes(text);
	const widths = glyphs.map((g) => ctx.measureText(g).width);
	const total =
		widths.reduce((a, b) => a + b, 0) +
		trackPx * Math.max(0, glyphs.length - 1);
	let cursor = cx - total / 2;
	ctx.textAlign = "left";
	for (let i = 0; i < glyphs.length; i++) {
		ctx.fillText(glyphs[i], cursor, y);
		cursor += widths[i] + trackPx;
	}
	ctx.textAlign = "center";
}

function alphaAt(data: Uint8ClampedArray, x: number, y: number): number {
	const ix = Math.round(x);
	const iy = Math.round(y);
	if (ix < 0 || ix >= W || iy < 0 || iy >= H) return 0;
	return data[(iy * W + ix) * 4 + 3];
}

function layoutKey(
	kind: string,
	layout: FittedLayout,
	font: FontSpec,
	fontRev: number,
): string {
	return `${kind}|${font.family}|${font.weight}|${font.stretch ?? 100}|${fontRev}|${layout.fontSize.toFixed(2)}|${layout.lines.map((l) => l.text).join("\n")}`;
}

export interface LedDotsResult {
	litPath: string;
	offPath: string;
	dotRadius: number;
	glowWidth: number;
}

export function sampleLedDots(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): LedDotsResult {
	return memo(layoutKey("led", layout, font, fontRev), () => {
		const [cols, rows] =
			layout.fontSize >= 28
				? [27, 11]
				: layout.fontSize >= 16
					? [38, 15]
					: [48, 20];
		const left = 32;
		const top = 28;
		const boardW = 176;
		const boardH = 64;
		const stepX = boardW / (cols - 1);
		const stepY = boardH / (rows - 1);
		const dotRadius = Math.min(stepX, stepY) * 0.64;

		const data = rasterizeLayout(layout, font);
		let litPath = "";
		let offPath = "";

		if (!data) {
			// Safe fallback for SSR/jsdom without Canvas 2D.
			for (let r = 0; r < rows; r++) {
				const py = top + r * stepY;
				for (let c = 0; c < cols; c++) {
					const px = left + c * stepX;
					offPath += `M${r1(px)} ${r1(py)}h0`;
					if (
						px >= layout.bounds.left &&
						px <= layout.bounds.right &&
						py >= layout.bounds.top &&
						py <= layout.bounds.bottom &&
						(r + c) % 2 === 0
					) {
						litPath += `M${r1(px)} ${r1(py)}h0`;
					}
				}
			}
			return { litPath, offPath, dotRadius, glowWidth: dotRadius * 1.3 };
		}

		for (let r = 0; r < rows; r++) {
			const py = top + r * stepY;
			for (let c = 0; c < cols; c++) {
				const px = left + c * stepX;
				// Sample small cross inside each cell so thin strokes don't miss the grid.
				const hit =
					alphaAt(data, px, py) +
					alphaAt(data, px - stepX * 0.22, py) +
					alphaAt(data, px + stepX * 0.22, py) +
					alphaAt(data, px, py - stepY * 0.22) +
					alphaAt(data, px, py + stepY * 0.22);
				const seg = `M${r1(px)} ${r1(py)}h0`;
				if (hit >= 260) litPath += seg;
				else offPath += seg;
			}
		}
		return { litPath, offPath, dotRadius, glowWidth: dotRadius * 1.32 };
	});
}

export interface ParticlesResult {
	buckets: [string, string, string, string];
	loose: string;
	sizes: [number, number, number, number];
}

export function sampleParticles(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): ParticlesResult {
	return memo(layoutKey("particles", layout, font, fontRev), () => {
		const rnd = makeRng(19);
		const sizes: [number, number, number, number] =
			layout.fontSize >= 26
				? [2, 1.5, 1.1, 0.8]
				: layout.fontSize >= 14
					? [1.6, 1.25, 0.95, 0.7]
					: [1.3, 1.0, 0.8, 0.6];
		const buckets: [string, string, string, string] = ["", "", "", ""];
		let loose = "";

		const data = rasterizeLayout(layout, font);
		if (!data) {
			buckets[0] = `M${r1(layout.bounds.left + 8)} ${r1(layout.bounds.cy)}h0M${r1(layout.bounds.cx)} ${r1(layout.bounds.cy)}h0`;
			buckets[1] = `M${r1(layout.bounds.right - 8)} ${r1(layout.bounds.cy - 4)}h0`;
			loose = `M${r1(Math.min(232, layout.bounds.right + 10))} ${r1(Math.max(10, layout.bounds.top - 4))}h0`;
			return { buckets, loose, sizes };
		}

		const { left, top, right, bottom, width } = layout.bounds;
		const gap =
			layout.fontSize >= 26 ? 1.85 : layout.fontSize >= 14 ? 1.6 : 1.45;
		const maxDots = 850;
		const points: [number, number][] = [];

		for (
			let y = Math.max(2, top - 2);
			y <= Math.min(H - 2, bottom + 2);
			y += gap
		) {
			for (
				let x = Math.max(2, left - 2);
				x <= Math.min(W - 2, right + 2);
				x += gap
			) {
				const px = x + rnd(-0.3, 0.3);
				const py = y + rnd(-0.3, 0.3);
				if (alphaAt(data, px, py) > 105) {
					points.push([px, py]);
				}
			}
		}

		const stride = points.length > maxDots ? points.length / maxDots : 1;
		for (let i = 0; i < points.length; i += stride) {
			const [px, py] = points[Math.floor(i)];
			const normX = Math.max(
				0,
				Math.min(1, (px - (left + width * 0.35)) / Math.max(24, width * 0.65)),
			);
			const k = Math.max(
				0,
				Math.min(1, normX + (layout.bounds.cy - py) * 0.008),
			);
			const far = rnd() < k * 0.62 ? k * rnd(0.15, 1) ** 2 : 0;
			if (rnd() < k * 0.12) continue;
			const ax = px + far * 46 + rnd(-0.8, 0.8) * k;
			const ay = py - far * 30 + rnd(-7, 7) * far;
			if (ax > 236 || ax < 4 || ay < 4 || ay > 116) continue;
			const seg = `M${r1(ax)} ${r1(ay)}h0`;
			if (far > 0.14 && rnd() < 0.32) loose += seg;
			else buckets[Math.min(3, Math.floor(k * 1.6 + far * 4))] += seg;
		}

		return { buckets, loose, sizes };
	});
}

export interface AsciiResult {
	denseRows: string[];
	lightRows: string[];
	cellW: number;
	cellH: number;
	originX: number;
	originY: number;
}

export function sampleAscii(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): AsciiResult {
	return memo(layoutKey("ascii", layout, font, fontRev), () => {
		const rnd = makeRng(13);
		const [cols, rows] =
			layout.lines.length <= 1 && layout.fontSize >= 24
				? [52, 12]
				: layout.lines.length <= 2
					? [58, 14]
					: [62, 17];
		const padX = 12;
		const padY = 12;
		const boxW = W - padX * 2;
		const boxH = H - padY * 2;
		const cellW = boxW / cols;
		const cellH = boxH / rows;
		const ramp = [".", ":", "-", "=", "+", "*", "%", "#", "@"];

		const data = rasterizeLayout(layout, font);
		if (!data) {
			const fallback = layout.lines.map((l) => l.text.slice(0, cols)).join(" ");
			return {
				denseRows: [fallback.padEnd(cols, " ")],
				lightRows: ["".padEnd(cols, " ")],
				cellW,
				cellH,
				originX: padX,
				originY: padY + boxH * 0.5,
			};
		}

		const denseRows: string[] = [];
		const lightRows: string[] = [];
		for (let r = 0; r < rows; r++) {
			let dRow = "";
			let lRow = "";
			for (let c = 0; c < cols; c++) {
				let hit = 0;
				const x0 = padX + c * cellW;
				const y0 = padY + r * cellH;
				for (let sy = 0; sy < 4; sy++) {
					for (let sx = 0; sx < 4; sx++) {
						const px = x0 + ((sx + 0.5) / 4) * cellW;
						const py = y0 + ((sy + 0.5) / 4) * cellH;
						if (alphaAt(data, px, py) > 105) hit++;
					}
				}
				if (hit === 0) {
					dRow += " ";
					lRow += " ";
				} else if (hit > 13) {
					dRow += ["@", "#", "%", "@", "#"][Math.floor(rnd(0, 5))];
					lRow += " ";
				} else {
					dRow += " ";
					lRow += ramp[Math.min(6, Math.floor((hit / 16) * 7))];
				}
			}
			denseRows.push(dRow);
			lightRows.push(lRow);
		}
		return { denseRows, lightRows, cellW, cellH, originX: padX, originY: padY };
	});
}

export interface DripsResult {
	dripPath: string;
	glossPath: string;
	fallPath: string;
}

export function sampleDrips(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): DripsResult {
	return memo(layoutKey("drips", layout, font, fontRev), () => {
		const lastLine = layout.lines[layout.lines.length - 1];
		if (!lastLine) return { dripPath: "", glossPath: "", fallPath: "" };
		const scale = Math.max(0.32, Math.min(1, layout.fontSize / 52));
		const roomBelow = Math.max(8, H - 8 - lastLine.y);
		const data = rasterizeLayout(layout, font);

		const runs: [number, number][] = [];
		if (data) {
			const scanY = Math.min(H - 4, Math.max(2, Math.round(lastLine.y - 1.2)));
			let start = -1;
			for (let x = 0; x < W; x++) {
				const on = alphaAt(data, x, scanY) > 110;
				if (on && start < 0) start = x;
				else if (!on && start >= 0) {
					if (x - start >= 2) runs.push([start, x]);
					start = -1;
				}
			}
			if (start >= 0 && W - start >= 2) runs.push([start, W]);
		} else {
			// Fallback deterministic runs across the last line width.
			const count = Math.max(2, Math.min(6, Math.round(lastLine.width / 28)));
			for (let i = 0; i < count; i++) {
				const cx = lastLine.left + ((i + 0.5) / count) * lastLine.width;
				runs.push([cx - 6 * scale, cx + 6 * scale]);
			}
		}

		const rnd = makeRng(29);
		let dripPath = "";
		let glossPath = "";
		let fallX = layout.bounds.cx;

		const maxRuns = Math.min(14, runs.length);
		const step = runs.length > maxRuns ? runs.length / maxRuns : 1;
		for (let idx = 0; idx < maxRuns; idx++) {
			const [a, b] = runs[Math.floor(idx * step)];
			const width = b - a;
			if (width < 2) continue;
			const count = width > 28 * scale ? 2 : 1;
			for (let j = 0; j < count; j++) {
				const x =
					a + width * (count === 1 ? rnd(0.32, 0.68) : j === 0 ? 0.28 : 0.72);
				const r = Math.max(1.1, Math.min(2.7 * scale, width * 0.36));
				const len = Math.max(
					5,
					Math.min(roomBelow - r * 2.1, rnd(12, 34) * scale),
				);
				if (len < r * 2.2) continue;
				const y = lastLine.y - 1.2 * scale;
				const q = Math.min(r + 3.2 * scale, x - a, b - x);
				const c = y + len;
				dripPath += `M${r1(x - q)} ${r1(y)}Q${r1(x - r)} ${r1(y + 1.6 * scale)} ${r1(x - r)} ${r1(y + 5.5 * scale)}L${r1(x - r * 0.8)} ${r1(c - 5.5 * scale)}C${r1(x - r * 0.9)} ${r1(c - 2.6 * scale)} ${r1(x - r * 1.55)} ${r1(c - 1.8 * scale)} ${r1(x - r * 1.5)} ${r1(c + 0.8 * scale)}A${r1(r * 1.5)} ${r1(r * 1.5)} 0 0 0 ${r1(x + r * 1.5)} ${r1(c + 0.8 * scale)}C${r1(x + r * 1.55)} ${r1(c - 1.8 * scale)} ${r1(x + r * 0.9)} ${r1(c - 2.6 * scale)} ${r1(x + r * 0.8)} ${r1(c - 5.5 * scale)}L${r1(x + r)} ${r1(y + 5.5 * scale)}Q${r1(x + r)} ${r1(y + 1.6 * scale)} ${r1(x + q)} ${r1(y)}z`;
				glossPath += `M${r1(x - r * 0.72)} ${r1(c - 0.3)}q${r1(0.1 * scale)} ${r1(1.5 * scale)} ${r1(1.2 * scale)} ${r1(2.2 * scale)}`;
				if (idx === 0 && j === 0) fallX = x;
			}
		}

		const fallR = Math.max(1.4, 3.1 * scale);
		const fallTop = Math.min(
			H - fallR * 2.5 - 3,
			lastLine.y + roomBelow * 0.72,
		);
		const fallPath =
			roomBelow > 18
				? `M${r1(fallX)} ${r1(fallTop)}q${r1(fallR)} ${r1(fallR * 1.45)} ${r1(fallR)} ${r1(fallR * 2.1)}a${r1(fallR)} ${r1(fallR)} 0 0 1-${r1(fallR * 2)} 0q0-${r1(fallR * 0.65)} ${r1(fallR)}-${r1(fallR * 2.1)}z`
				: "";

		return { dripPath, glossPath, fallPath };
	});
}

export interface FuzzyResult {
	paths: [string, string, string, string, string];
	strokeWidth: number;
}

export function sampleFuzzyHairs(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): FuzzyResult {
	return memo(layoutKey("fuzzy", layout, font, fontRev), () => {
		const rnd = makeRng(23);
		const paths: [string, string, string, string, string] = [
			"",
			"",
			"",
			"",
			"",
		];
		const scale = Math.max(0.32, Math.min(1, layout.fontSize / 52));
		const strokeWidth = Math.max(0.45, 0.75 * scale);
		const data = rasterizeLayout(layout, font);

		if (!data) {
			paths[2] = `M${r1(layout.bounds.left)} ${r1(layout.bounds.cy)}q2 -2 4 -1`;
			return { paths, strokeWidth };
		}

		const edges: [number, number, number, number][] = [];
		const inside: [number, number][] = [];
		const x0 = Math.max(2, Math.floor(layout.bounds.left - 3));
		const x1 = Math.min(W - 3, Math.ceil(layout.bounds.right + 3));
		const y0 = Math.max(2, Math.floor(layout.bounds.top - 3));
		const y1 = Math.min(H - 3, Math.ceil(layout.bounds.bottom + 3));
		const step = layout.fontSize >= 26 ? 2 : 2.5;

		for (let y = y0; y <= y1; y += step) {
			for (let x = x0; x <= x1; x += step) {
				const a = alphaAt(data, x, y);
				if (a <= 115) continue;
				const gx =
					alphaAt(data, x - 2, y - 1) +
					2 * alphaAt(data, x - 2, y) +
					alphaAt(data, x - 2, y + 1) -
					(alphaAt(data, x + 2, y - 1) +
						2 * alphaAt(data, x + 2, y) +
						alphaAt(data, x + 2, y + 1));
				const gy =
					alphaAt(data, x - 1, y - 2) +
					2 * alphaAt(data, x, y - 2) +
					alphaAt(data, x + 1, y - 2) -
					(alphaAt(data, x - 1, y + 2) +
						2 * alphaAt(data, x, y + 2) +
						alphaAt(data, x + 1, y + 2));
				const mag = Math.hypot(gx, gy);
				if (mag > 220) {
					edges.push([x, y, gx / mag, gy / mag]);
				} else {
					inside.push([x, y]);
				}
			}
		}

		const addHair = (
			px: number,
			py: number,
			angleDeg: number,
			len: number,
			tone: number,
		) => {
			const rad = ((angleDeg + rnd(-24, 24)) * Math.PI) / 180;
			const vx = Math.cos(rad) * len;
			const vy = Math.sin(rad) * len + len * 0.2;
			const bowAng = (rnd(-30, 30) * Math.PI) / 180;
			const bx = (vx * Math.cos(bowAng) - vy * Math.sin(bowAng)) * 0.55;
			const by = (vx * Math.sin(bowAng) + vy * Math.cos(bowAng)) * 0.55;
			paths[tone] +=
				`M${r1(px)} ${r1(py)}q${r1(bx)} ${r1(by)} ${r1(vx)} ${r1(vy)}`;
		};

		const edgeBudget = 420;
		const edgeStride =
			edges.length > edgeBudget ? edges.length / edgeBudget : 1;
		for (let i = 0; i < edges.length; i += edgeStride) {
			const [x, y, nx, ny] = edges[Math.floor(i)];
			const lit = -(nx * 0.5 + ny * 0.85);
			const tone = lit > 0.45 ? 3 : lit > -0.3 ? 2 : lit > -0.75 ? 1 : 0;
			const ang = (Math.atan2(ny, nx) * 180) / Math.PI;
			addHair(
				x - nx * 1.2 * scale,
				y - ny * 1.2 * scale,
				ang,
				rnd(3.8, 6.2) * scale,
				tone,
			);
		}

		const insideBudget = 180;
		const inStride =
			inside.length > insideBudget ? inside.length / insideBudget : 1;
		for (let i = 0; i < inside.length; i += inStride) {
			const [x, y] = inside[Math.floor(i)];
			const k =
				(y - layout.bounds.top) / Math.max(8, layout.bounds.height) +
				rnd(-0.2, 0.2);
			const tone =
				k < 0.22 ? 4 : k < 0.45 ? 3 : k < 0.72 ? 2 : k < 0.95 ? 1 : 0;
			addHair(x, y, rnd(40, 140), rnd(3.0, 5.2) * scale, tone);
		}

		return { paths, strokeWidth };
	});
}

export interface MarqueeResult {
	bulbsPath: string;
	bulbSize: number;
	glowSize: number;
}

export function sampleMarqueeBulbs(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): MarqueeResult {
	return memo(layoutKey("marquee", layout, font, fontRev), () => {
		const step = Math.max(3.2, Math.min(9.2, layout.fontSize * 0.17));
		const bulbSize = Math.max(1.25, Math.min(4.2, step * 0.48));
		const glowSize = bulbSize * 1.55;
		const data = rasterizeLayout(layout, font);

		if (!data) {
			let d = "";
			for (const line of layout.lines) {
				const count = Math.max(2, Math.floor(line.width / step));
				for (let i = 0; i <= count; i++) {
					const x = line.left + (i / count) * line.width;
					d += `M${r1(x)} ${r1(line.y - layout.ascent * 0.5)}h0`;
				}
			}
			return { bulbsPath: d, bulbSize, glowSize };
		}

		// 2-pass Chamfer distance transform to find stroke centerlines.
		const dist = new Float32Array(W * H);
		for (let i = 0; i < W * H; i++) {
			dist[i] = data[i * 4 + 3] > 120 ? 999 : 0;
		}
		for (let y = 1; y < H - 1; y++) {
			for (let x = 1; x < W - 1; x++) {
				const idx = y * W + x;
				if (dist[idx] === 0) continue;
				const m = Math.min(
					dist[idx],
					dist[idx - 1] + 1,
					dist[idx - W] + 1,
					dist[idx - W - 1] + 1.4,
					dist[idx - W + 1] + 1.4,
				);
				dist[idx] = m;
			}
		}
		for (let y = H - 2; y >= 1; y--) {
			for (let x = W - 2; x >= 1; x--) {
				const idx = y * W + x;
				if (dist[idx] === 0) continue;
				const m = Math.min(
					dist[idx],
					dist[idx + 1] + 1,
					dist[idx + W] + 1,
					dist[idx + W + 1] + 1.4,
					dist[idx + W - 1] + 1.4,
				);
				dist[idx] = m;
			}
		}

		const ridge: [number, number, number][] = [];
		const minDist = Math.max(1.0, layout.fontSize * 0.025);
		for (let y = 2; y < H - 2; y++) {
			for (let x = 2; x < W - 2; x++) {
				const idx = y * W + x;
				const d = dist[idx];
				if (d < minDist) continue;
				// Local maximum along either horizontal or vertical axis = ridge.
				const ridgeH = d >= dist[idx - 1] && d >= dist[idx + 1];
				const ridgeV = d >= dist[idx - W] && d >= dist[idx + W];
				if (ridgeH || ridgeV) ridge.push([x, y, d]);
			}
		}
		ridge.sort((a, b) => b[2] - a[2]);

		const bulbs: [number, number][] = [];
		const minGapSq = (step * 0.85) ** 2;
		for (const [x, y] of ridge) {
			if (bulbs.length >= 220) break;
			let tooClose = false;
			for (let i = 0; i < bulbs.length; i++) {
				const dx = bulbs[i][0] - x;
				const dy = bulbs[i][1] - y;
				if (dx * dx + dy * dy < minGapSq) {
					tooClose = true;
					break;
				}
			}
			if (!tooClose) bulbs.push([x, y]);
		}

		const bulbsPath = bulbs.map(([x, y]) => `M${r1(x)} ${r1(y)}h0`).join("");
		return { bulbsPath, bulbSize, glowSize };
	});
}

export interface VectorAnchorsResult {
	nodesPath: string;
	armsPath: string;
	endsPath: string;
	nodeSize: number;
}

export function sampleVectorAnchors(
	layout: FittedLayout,
	font: FontSpec,
	fontRev = 0,
): VectorAnchorsResult {
	return memo(layoutKey("vector", layout, font, fontRev), () => {
		const scale = Math.max(0.42, Math.min(1, layout.fontSize / 52));
		const nodeSize = Math.max(1.8, 3.6 * scale);
		const half = nodeSize / 2;
		const data = rasterizeLayout(layout, font);

		let nodesPath = "";
		let armsPath = "";
		let endsPath = "";

		if (!data) {
			const { left, right, top, bottom, cx } = layout.bounds;
			const pts: [number, number][] = [
				[left, top],
				[right, top],
				[left, bottom],
				[right, bottom],
				[cx, top],
				[cx, bottom],
			];
			for (const [x, y] of pts) {
				nodesPath += `M${r1(x - half)} ${r1(y - half)}h${r1(nodeSize)}v${r1(nodeSize)}h-${r1(nodeSize)}z`;
			}
			armsPath = `M${r1(cx - 12 * scale)} ${r1(top)}L${r1(cx + 12 * scale)} ${r1(top)}`;
			endsPath = `M${r1(cx - 12 * scale)} ${r1(top)}h0M${r1(cx + 12 * scale)} ${r1(top)}h0`;
			return { nodesPath, armsPath, endsPath, nodeSize };
		}

		const corners: [number, number, number, number][] = [];
		const x0 = Math.max(2, Math.floor(layout.bounds.left - 2));
		const x1 = Math.min(W - 3, Math.ceil(layout.bounds.right + 2));
		const y0 = Math.max(2, Math.floor(layout.bounds.top - 2));
		const y1 = Math.min(H - 3, Math.ceil(layout.bounds.bottom + 2));

		for (let y = y0; y <= y1; y += 2) {
			for (let x = x0; x <= x1; x += 2) {
				if (alphaAt(data, x, y) < 120) continue;
				// Boundary check.
				const n = alphaAt(data, x, y - 2) < 90;
				const s = alphaAt(data, x, y + 2) < 90;
				const w = alphaAt(data, x - 2, y) < 90;
				const e = alphaAt(data, x + 2, y) < 90;
				if (!n && !s && !w && !e) continue;
				// Local curvature proxy via 8-neighbor fill count.
				let filled = 0;
				let tx = 0;
				let ty = 0;
				for (let dy = -3; dy <= 3; dy += 2) {
					for (let dx = -3; dx <= 3; dx += 2) {
						if (dx === 0 && dy === 0) continue;
						if (alphaAt(data, x + dx, y + dy) >= 120) {
							filled++;
							tx += dx;
							ty += dy;
						}
					}
				}
				const isCorner = filled <= 7 || (n && (w || e)) || (s && (w || e));
				if (!isCorner) continue;
				// Tangent perpendicular to inward vector.
				const mag = Math.hypot(tx, ty) || 1;
				corners.push([x, y, -ty / mag, tx / mag]);
			}
		}

		const kept: [number, number, number, number][] = [];
		const minGap = Math.max(6, 10 * scale);
		const minGapSq = minGap * minGap;
		for (const pt of corners) {
			if (kept.length >= 34) break;
			let close = false;
			for (const prev of kept) {
				const dx = prev[0] - pt[0];
				const dy = prev[1] - pt[1];
				if (dx * dx + dy * dy < minGapSq) {
					close = true;
					break;
				}
			}
			if (!close) kept.push(pt);
		}

		const armLen = Math.max(6, 13 * scale);
		kept.forEach(([x, y, ux, uy], i) => {
			nodesPath += `M${r1(x - half)} ${r1(y - half)}h${r1(nodeSize)}v${r1(nodeSize)}h-${r1(nodeSize)}z`;
			if (i % 5 === 0 && i < 20) {
				const x1a = x - ux * armLen;
				const y1a = y - uy * armLen;
				const x2a = x + ux * armLen;
				const y2a = y + uy * armLen;
				armsPath += `M${r1(x1a)} ${r1(y1a)}L${r1(x2a)} ${r1(y2a)}`;
				endsPath += `M${r1(x1a)} ${r1(y1a)}h0M${r1(x2a)} ${r1(y2a)}h0`;
			}
		});

		return { nodesPath, armsPath, endsPath, nodeSize };
	});
}
