import type * as React from "react";

import { cn } from "@/lib/utils";

/** The kite's four panels and its outline, around 0 0 and hanging straight. */
export const PANELS = [
	"M0 -64V-14H-46Z",
	"M0 -64L46 -14H0Z",
	"M-46 -14H0V60Z",
	"M46 -14L0 60V-14Z",
];
export const EDGE = "M0 -64L46 -14L0 60L-46 -14Z";
export const TAIL = "M0 60Q16 72 0 84T0 108T0 132";
export const BOWS = [84, 108, 132];
export const BOW = "M0 0L-10 -6V6ZM0 0L10 -6V6Z";
/** Where the kite hangs in the hero's picture, which is 172 by 206. */
export const POSE = "translate(98 76) rotate(14)";

export const LOGO = "M6 0L12 5L6 14L0 5Z";

/** The kite of the shared hero; a style colors it with `--k1` to `--k4`. */
export function Kite({
	className,
	children,
}: {
	className?: string;
	/** Definitions, or drawings that belong behind the kite. */
	children?: React.ReactNode;
}) {
	return (
		<svg
			className={cn("k", className)}
			viewBox="0 0 172 206"
			aria-hidden="true"
		>
			{children}
			<g transform={POSE}>
				<KiteShape />
			</g>
		</svg>
	);
}

export function KiteShape() {
	return (
		<>
			<path className="k-line" d="M0 -14C8 50 30 110 76 160" pathLength={1} />
			<path className="k-tail" d={TAIL} pathLength={1} />
			{BOWS.map((y, i) => (
				<path
					key={y}
					className="k-bow"
					d={BOW}
					transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
				/>
			))}
			{PANELS.map((d, i) => (
				<path key={d} className={`k-p k${i + 1}`} d={d} />
			))}
			<path className="k-spar" d="M0 -64V60M-46 -14H46" pathLength={1} />
			<path className="k-edge" d={EDGE} pathLength={1} />
		</>
	);
}

/**
 * What is at a point of the kite's picture: a panel (1 to 4), its tail (5) or
 * nothing (0). For the styles that draw it with pixels, dots or characters.
 */
export function kiteAt(px: number, py: number): number {
	const turn = (-14 * Math.PI) / 180;
	const dx = px - 98;
	const dy = py - 76;
	const x = dx * Math.cos(turn) - dy * Math.sin(turn);
	const y = dx * Math.sin(turn) + dy * Math.cos(turn);
	const wide = y < -14 ? ((y + 64) / 50) * 46 : ((60 - y) / 74) * 46;
	if (y >= -64 && y <= 60 && Math.abs(x) <= wide)
		return (y < -14 ? 1 : 3) + (x < 0 ? 0 : 1);
	if (y > 60 && y < 138) {
		if (Math.abs(x - 7 * Math.sin(((y - 60) / 24) * Math.PI)) < 2.4) return 5;
		for (const bow of BOWS)
			if (Math.abs(x) < 10 && Math.abs(y - bow) < 1 + Math.abs(x) * 0.5)
				return 5;
	}
	return 0;
}

/** The kite on a grid of square cells: one path for each thing it is made of. */
export function gridKite(cell: number, dots = false): string[] {
	const paths = ["", "", "", "", "", ""];
	for (let y = 0; y * cell < 206; y++)
		for (let x = 0; x * cell < 172; x++) {
			const at = kiteAt((x + 0.5) * cell, (y + 0.5) * cell);
			if (!at) continue;
			paths[at] += dots
				? `M${(x + 0.5) * cell} ${(y + 0.5) * cell}h0`
				: `M${x * cell} ${y * cell}h${cell}v${cell}h${-cell}Z`;
		}
	return paths;
}
