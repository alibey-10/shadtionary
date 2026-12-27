import * as React from "react";

import { cn } from "@/lib/utils";

export type StyleItem = {
	slug: string;
	category: string;
	base: number;
	cls?: string;
	name: string;
	aka: string;
	desc: string;
	/** For an AI animation or video tool. */
	prompt: string;
	/** For restyling a web page. */
	pagePrompt: string;
	html: string;
};

type StyleStageProps = {
	item: StyleItem;
	rate: number;
	paused: boolean;
	className?: string;
};

/**
 * Looping, non-interactive preview of a visual style. Most styles are pure CSS
 * (see `style-preview.css`); `dither` and `led` draw to a canvas each frame.
 * The markup is static, authored content from `styles.json`.
 */
export function StyleStage({ item, rate, paused, className }: StyleStageProps) {
	const ref = React.useRef<HTMLDivElement>(null);
	/** Seconds the canvas has played, kept while it is paused. */
	const played = React.useRef(0);
	// React writes the markup again for every new object, which would start all
	// animations over whenever the speed or the pause changes.
	const markup = React.useMemo(
		() => ({ __html: ownIds(item.html) }),
		[item.html],
	);

	React.useEffect(() => {
		const canvas = ref.current?.querySelector<HTMLCanvasElement>("canvas.cv");
		const kind = canvas?.dataset.kind as CanvasKind | undefined;
		if (!canvas || !kind || !(kind in DRAW)) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		DRAW[kind](ctx, played.current);
		if (paused) return;

		let raf = 0;
		let last = 0;
		const frame = (now: number) => {
			played.current += Math.max(0, Math.min(0.1, (now - last) / 1000)) * rate;
			last = now;
			DRAW[kind](ctx, played.current);
			raf = requestAnimationFrame(frame);
		};

		const observer = new IntersectionObserver((entries) => {
			cancelAnimationFrame(raf);
			if (!entries[entries.length - 1].isIntersecting) return;
			last = performance.now();
			raf = requestAnimationFrame(frame);
		});
		observer.observe(canvas);

		return () => {
			observer.disconnect();
			cancelAnimationFrame(raf);
		};
	}, [rate, paused]);

	return (
		<div
			ref={ref}
			role="img"
			aria-label={`${item.name} example`}
			className={cn("sty", `s-${item.slug}`, item.cls, className)}
			style={{ "--base": `${item.base}s` } as React.CSSProperties}
			// biome-ignore lint/security/noDangerouslySetInnerHtml: static, authored preview markup
			dangerouslySetInnerHTML={markup}
		/>
	);
}

/**
 * Filters and patterns are found by id. A page may use the plain slug as an
 * anchor (`/styles#duo`), so the ones in here get a prefix.
 */
const ownIds = (html: string) => html.replace(/( id="|url\(#)/g, "$1sty-");

type CanvasKind = "dither" | "led";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** 5x7 letters, one string per row, spelling the sign's message. */
const LED_FONT: Record<string, string[]> = {
	S: [".###.", "#...#", "#....", ".###.", "....#", "#...#", ".###."],
	H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
	D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
	T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
	I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
	O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
	N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
	R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
	Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
	"*": [".....", "..#..", ".###.", "#####", ".###.", "..#..", "....."],
};
const LED_ROWS = Array.from({ length: 7 }, (_, r) =>
	[..."SHADTIONARY*"]
		.map((c) => LED_FONT[c][r] + (c === "Y" || c === "*" ? "..." : "."))
		.join(""),
);

const DRAW: Record<
	CanvasKind,
	(x: CanvasRenderingContext2D, t: number) => void
> = {
	dither(x, t) {
		const W = 160;
		const H = 90;
		const img = x.createImageData(W, H);
		const d = img.data;
		let lx = Math.cos(t * 0.9);
		let ly = -0.55;
		let lz = Math.sin(t * 0.9) * 0.6 + 0.6;
		const n = Math.hypot(lx, ly, lz);
		lx /= n;
		ly /= n;
		lz /= n;
		const r = 24;
		const cx = 80;
		const cy = 44 - Math.abs(Math.sin(t * 1.8)) * 14;
		for (let y = 0; y < H; y++) {
			for (let X = 0; X < W; X++) {
				const dx = (X - cx) / r;
				const dy = (y - cy) / r;
				const q = dx * dx + dy * dy;
				let v: number;
				if (q < 1) {
					const nz = Math.sqrt(1 - q);
					v = Math.max(0, dx * lx + dy * ly + nz * lz) * 0.95 + 0.04;
				} else if (y > 68) {
					const sx = (X - cx) / (r * (1.25 - (68 - cy) / 60));
					const sy = (y - 72) / 4;
					v = sx * sx + sy * sy < 1 ? 0.12 : 0.72 - (y - 68) * 0.012;
				} else {
					v = 0.96 - y * 0.004;
				}
				const on = v > (BAYER[(y & 3) * 4 + (X & 3)] + 0.5) / 16;
				const i = (y * W + X) * 4;
				const c = on ? [233, 230, 218] : [24, 24, 24];
				d[i] = c[0];
				d[i + 1] = c[1];
				d[i + 2] = c[2];
				d[i + 3] = 255;
			}
		}
		x.putImageData(img, 0, 0);
	},
	led(x, t) {
		const cols = 40;
		const rows = 22;
		const cell = 32;
		if (x.canvas.width !== cols * cell) {
			x.canvas.width = cols * cell;
			x.canvas.height = 720;
		}
		x.fillStyle = "#120905";
		x.fillRect(0, 0, 1280, 720);
		const off = Math.floor(t * 12);
		for (let i = 0; i < cols; i++) {
			for (let r = 0; r < rows; r++) {
				const row = LED_ROWS[r - 7];
				const on = row?.[(i + off) % row.length] === "#";
				x.beginPath();
				x.arc((i + 0.5) * cell, (r + 0.75) * cell, on ? 13 : 9, 0, 7);
				x.fillStyle = on ? "#ffa23a" : "#3a1c0b";
				x.fill();
			}
		}
	},
};
