import type * as React from "react";

/**
 * What a style adds to the shared hero: layers behind and in front of the page,
 * and its own drawing of the kite where new colors are not enough. A style that
 * is missing here is only CSS. Ids start with `sty-`, because a page may use
 * the plain slug as an anchor (`/styles#duo`).
 */
export type Art = {
	back?: React.ReactNode;
	kite?: React.ReactNode;
	front?: React.ReactNode;
};

/** Behind the whole page, 456 by 257 like the preview itself. */
export const Sheet = ({
	children,
	className = "sheet",
}: {
	children: React.ReactNode;
	className?: string;
}) => (
	<svg
		className={className}
		viewBox="0 0 456 257"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		{children}
	</svg>
);

/** The beach: a stand-in for a photo, in greys or in color. */
export function Beach({ grey }: { grey?: boolean }) {
	const [top, low, sea, far, sand, near, coat] = grey
		? ["#6d6d6d", "#f4f4f4", "#5b5b5b", "#8d8d8d", "#c4c4c4", "#777", "#161616"]
		: [
				"#2f7fc4",
				"#ffe2b8",
				"#2a6f97",
				"#6f8fb0",
				"#dcb888",
				"#a87f55",
				"#26263a",
			];
	const id = grey ? "sty-beach-grey" : "sty-beach";
	return (
		<Sheet className="sheet beach">
			<defs>
				<linearGradient id={`${id}-sky`} x2="0" y2="1">
					<stop stopColor={top} />
					<stop offset="1" stopColor={low} />
				</linearGradient>
				<linearGradient id={`${id}-sand`} x2="0" y2="1">
					<stop stopColor={sand} />
					<stop offset="1" stopColor={near} />
				</linearGradient>
				<filter id={`${id}-soft`} x="-20%" y="-60%" width="140%" height="220%">
					<feGaussianBlur stdDeviation="7" />
				</filter>
			</defs>
			<path d="M-20 0H480V190H-20Z" fill={`url(#${id}-sky)`} />
			<g fill="#fff" opacity=".7" filter={`url(#${id}-soft)`}>
				<ellipse cx="90" cy="60" rx="70" ry="11" />
				<ellipse cx="140" cy="76" rx="60" ry="9" />
				<ellipse cx="410" cy="112" rx="80" ry="12" />
				<ellipse cx="280" cy="142" rx="90" ry="8" />
			</g>
			<path
				d="M-20 178L40 164L96 172L170 156L230 171L300 163L380 174L480 160V200H-20Z"
				fill={far}
			/>
			<path d="M-20 180H480V212H-20Z" fill={sea} />
			<path
				d="M-20 207Q120 196 240 206T480 200V270H-20Z"
				fill={`url(#${id}-sand)`}
			/>
			<g fill={coat}>
				<circle cx="292" cy="187" r="5" />
				<path d="M286 194Q292 190 298 194L309 184L311 187L299 200L300 215L304 238H298L293 219L287 238H281L286 214Z" />
			</g>
		</Sheet>
	);
}

/** Smooth volume and light for soft or shiny material, drawn by filters. */
export const Puff = ({
	id,
	dark,
	blur = 5,
	shine = 0.8,
	children,
}: {
	id: string;
	dark: string;
	blur?: number;
	/** How bright the lit edge is, 0 to 1. */
	shine?: number;
	children?: React.ReactNode;
}) => (
	<filter id={id} x="-30%" y="-30%" width="160%" height="160%">
		<feGaussianBlur in="SourceAlpha" stdDeviation={blur} result="soft" />
		<feOffset in="soft" dx="-4" dy="-6" result="up" />
		<feComposite in="SourceAlpha" in2="up" operator="out" result="low" />
		<feFlood floodColor={dark} />
		<feComposite in2="low" operator="in" result="shade" />
		<feOffset in="soft" dx="4" dy="5" result="down" />
		<feComposite in="SourceAlpha" in2="down" operator="out" result="high" />
		<feFlood floodColor="#fff" floodOpacity={shine} />
		<feComposite in2="high" operator="in" result="shine" />
		<feMerge result="body">
			<feMergeNode in="SourceGraphic" />
			<feMergeNode in="shade" />
			<feMergeNode in="shine" />
		</feMerge>
		{children}
	</filter>
);

/** Repeatable "random" numbers, so the server and the browser draw the same. */
export function dice(seed: number) {
	let s = seed;
	return () => {
		s = (s * 16807) % 2147483647;
		return s / 2147483647;
	};
}

/** The middle of a flower and its petals, around 0 0. */
export const Flower = ({
	x,
	y,
	r,
	fill,
	heart = "#ffd34d",
	petals = 6,
	className,
}: {
	x: number;
	y: number;
	r: number;
	fill: string;
	heart?: string;
	petals?: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y})`}>
		<g className={className}>
			{Array.from({ length: petals }, (_, i) => (
				<ellipse
					// biome-ignore lint/suspicious/noArrayIndexKey: static list
					key={i}
					cy={-r * 0.6}
					rx={(r * 2.1) / petals}
					ry={r * 0.48}
					fill={fill}
					transform={`rotate(${(i * 360) / petals})`}
				/>
			))}
			<circle r={r * 0.28} fill={heart} />
		</g>
	</g>
);

const round = (n: number) => Number(n.toFixed(1));

/** A point on a circle; 0 degrees is at the top. */
export const at = (x: number, y: number, r: number, degrees: number) => {
	const a = ((degrees - 90) * Math.PI) / 180;
	return [round(x + r * Math.cos(a)), round(y + r * Math.sin(a))];
};

/** The outline of a gear around 0 0, with a hole in the middle. */
export function gear(r: number, teeth: number) {
	const step = 360 / teeth;
	const points = Array.from({ length: teeth }, (_, i) =>
		[
			[r * 0.82, 0],
			[r, 0.14],
			[r, 0.42],
			[r * 0.82, 0.56],
		].map(([radius, part]) => at(0, 0, radius, (i + part) * step).join(" ")),
	).flat();
	const hole = round(r * 0.3);
	return `M${points.join("L")}ZM${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z`;
}
