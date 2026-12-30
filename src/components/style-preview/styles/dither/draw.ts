import { kiteAt } from "../../style-kite";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Pixels of the canvas; each is two units of the kite's 172 by 206 picture. */
export const DITHER_W = 86;
export const DITHER_H = 90;
/** How dark each panel is, before the light passes over it. */
const TONE = [0, 0.62, 0.2, 0.34, 0.74];

/** The kite in two colors, shaded with an ordered pattern of dots. */
export function drawDither(ctx: CanvasRenderingContext2D, t: number) {
	const img = ctx.createImageData(DITHER_W, DITHER_H);
	const light = Math.sin(t * 1.2) * 0.22;
	const sway = Math.round(Math.sin(t * 1.6) * 3);
	for (let y = 0; y < DITHER_H; y++)
		for (let x = 0; x < DITHER_W; x++) {
			const at = kiteAt(x * 2 + 1, (y - sway) * 2 + 9);
			const lean = (x / DITHER_W - y / DITHER_H) * 0.5;
			// The sky gets darker toward the top.
			let v = 1.02 - (1 - y / DITHER_H) ** 2 * 0.24;
			const under = kiteAt(x * 2 + 1, (y - sway) * 2 + 11);
			const beside = kiteAt(x * 2 + 3, (y - sway) * 2 + 9);
			// The tail, and a line around every panel.
			if (at === 5 || at !== under || at !== beside) v = 0;
			else if (at) v = TONE[at] + lean * 0.5 + light;
			const on = v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
			const i = (y * DITHER_W + x) * 4;
			img.data.set(on ? [240, 238, 228, 255] : [20, 20, 20, 255], i);
		}
	ctx.putImageData(img, 0, 0);
}
