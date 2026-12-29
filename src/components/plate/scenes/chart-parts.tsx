import * as React from "react";
import "./charts.css";

export const INK = "var(--sc-chart)";
export const PAPER = "var(--pl-paper)";
export const A = "var(--pl-a)";
export const AM = "var(--pl-am)";
export const AT = "var(--pl-at)";
export const N1 = "var(--pl-n1)";
export const N2 = "var(--pl-n2)";
export const N3 = "var(--pl-n3)";

/** All chart pages use one grid: a wide and a slim chart, two halves, or one. */
export const WIDE = 660;
export const SLIM = 372;
export const HALF = 516;
export const FULL = 1068;
export const H = 164;
/** Where every x-axis sits, so charts in a row share a baseline. */
export const BASE = 138;

export const round = (n: number) => Math.round(n * 10) / 10;

/** Value to y, zero on the baseline and `max` at `top`. */
export const yScale =
	(max: number, top = 14) =>
	(v: number) =>
		round(BASE - (v / max) * (BASE - top));

/**
 * Where the line from a part's name lands: which margin the name is in, and
 * the spot on the part as fractions of its own box.
 */
export const pin = (
	side: "left" | "right" | "top" | "bottom",
	x: number,
	y: number,
) => ({ "data-side": side, "data-ax": x, "data-ay": y });
type Pin = ReturnType<typeof pin>;

/** Quiet to loud, in both themes. `t` runs from 0 to 1. */
export const ramp = (t: number) =>
	`color-mix(in oklab, var(--pl-a) ${Math.round(t * 100)}%, var(--pl-n1))`;

export function Chart({
	slug,
	title,
	w,
	legend,
	aside,
	children,
	at,
	h = H,
}: {
	slug: string;
	title: string;
	w: number;
	/** Taller than the others. Both charts of a row need the same height. */
	h?: number;
	/** Right end of the title line. */
	legend?: React.ReactNode;
	/** Beside a round chart, over its empty right side. */
	aside?: React.ReactNode;
	children: React.ReactNode;
	/** Where the page's leader line lands, as fractions of the chart. */
	at?: [number, number];
}) {
	return (
		<div className="ch" style={{ width: w }}>
			<div data-p={slug} data-ax={at?.[0]} data-ay={at?.[1]}>
				<div className="bh">
					<b>{title}</b>
					{legend}
				</div>
				<svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
					{children}
				</svg>
				{aside}
			</div>
		</div>
	);
}

type Swatch = "box" | "line" | "dot" | "hollow";
export const Legend = ({
	of,
	name = "Legend",
	column = false,
	pinned,
}: {
	of: [label: string, color: string, shape?: Swatch][];
	/** Null where the entry's anatomy has no legend. */
	name?: string | null;
	column?: boolean;
	pinned?: Pin;
}) => (
	<div
		className={column ? "key col" : "key"}
		data-s={name ?? undefined}
		{...pinned}
	>
		{of.map(([label, color, shape = "box"]) => (
			<span key={`${label}${color}`}>
				<i className={shape} style={{ color }} />
				{label}
			</span>
		))}
	</div>
);

/**
 * Which mark is being pointed at. Hovering is an extra: the drawing starts on
 * a useful one. The event tells the labelled page that something moved.
 */
export function useHot<T>(initial: T) {
	const [hot, setHot] = React.useState(initial);
	const on = (next: T) => ({
		onPointerEnter: (e: React.PointerEvent<SVGElement>) => {
			const svg = e.currentTarget.ownerSVGElement;
			setHot(next);
			requestAnimationFrame(() =>
				svg?.dispatchEvent(new Event("input", { bubbles: true })),
			);
		},
	});
	return [hot, on] as const;
}

/** A readout box with its bottom edge at `y`. `x` is its middle, or a side. */
export const Tip = ({
	x,
	y,
	from = "middle",
	max,
	lines,
	at,
}: {
	x: number;
	y: number;
	from?: "left" | "middle" | "right";
	/** Width of the chart, so the box stays inside. */
	max: number;
	lines: string[];
	at?: Pin;
}) => {
	const h = lines.length * 18 + 10;
	const w = Math.max(...lines.map((t) => t.length)) * 7.2 + 24;
	const shift = { left: 0, middle: w / 2, right: w }[from];
	const left = Math.min(max - w, Math.max(0, x - shift));
	const top = Math.max(0, y - h);
	return (
		<g data-s="Tooltip" {...at} className="tip" pointerEvents="none">
			<rect x={left} y={top} width={w} height={h} rx="6" />
			{lines.map((t, i) => (
				<text key={t} x={left + 10} y={top + 19 + i * 18}>
					{t}
				</text>
			))}
		</g>
	);
};

/** Horizontal split lines, one per tick above zero. */
export const Grid = ({
	at,
	x = 36,
	w,
	cross,
	name = "Grid",
	pinned,
}: {
	at: number[];
	x?: number;
	w: number;
	name?: string | null;
	pinned?: Pin;
	/** x positions of vertical lines, if the chart needs them. */
	cross?: number[];
}) => (
	<path
		data-s={name ?? undefined}
		{...pinned}
		d={
			at.map((y) => `M${x} ${y}H${w}`).join("") +
			(cross ?? []).map((c) => `M${c} ${at[at.length - 1]}V${BASE}`).join("")
		}
		stroke={N2}
		strokeWidth="1.5"
	/>
);
export const Baseline = ({
	x = 36,
	w,
	name,
	pinned = pin("bottom", 0.171, 0.5),
}: {
	x?: number;
	w: number;
	name?: string;
	pinned?: Pin;
}) => (
	<rect
		data-s={name}
		{...pinned}
		x={x}
		y={BASE - 1}
		width={w - x}
		height="2"
		fill={INK}
	/>
);
export const YAxis = ({
	t,
	x = 28,
	anchor = "end",
	fill,
	pinned,
}: {
	t: [label: string | number, y: number][];
	x?: number;
	anchor?: "start" | "end";
	fill?: string;
	pinned?: Pin;
}) => (
	<g
		data-s="YAxis"
		{...pinned}
		className="ax"
		textAnchor={anchor}
		style={{ fill }}
	>
		{t.map(([label, y]) => (
			<text key={label} x={x} y={y + 5}>
				{label}
			</text>
		))}
	</g>
);
export const XAxis = ({
	t,
	y = 158,
	name = "XAxis",
	pinned,
}: {
	t: [label: string | number, x: number][];
	y?: number;
	name?: string;
	pinned?: Pin;
}) => (
	<g data-s={name} {...pinned} className="ax" textAnchor="middle">
		{t.map(([label, x]) => (
			<text key={`${label}${x}`} x={x} y={y}>
				{label}
			</text>
		))}
	</g>
);

/** A smooth line through every point that never overshoots them. */
export function curve(p: [number, number][]) {
	const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0]));
	const m = p.map((_, i) => {
		if (i === 0) return d[0];
		if (i === d.length) return d[i - 1];
		const [a, b] = [d[i - 1], d[i]];
		if (a * b <= 0) return 0;
		const lim = 3 * Math.min(Math.abs(a), Math.abs(b));
		const mean = (a + b) / 2;
		return Math.sign(mean) * Math.min(Math.abs(mean), lim);
	});
	return p
		.map(([x, y], i) => {
			if (!i) return `M${x} ${y}`;
			const [x0, y0] = p[i - 1];
			const t = (x - x0) / 3;
			return `C${round(x0 + t)} ${round(y0 + m[i - 1] * t)} ${round(x - t)} ${round(y - m[i] * t)} ${x} ${y}`;
		})
		.join("");
}
