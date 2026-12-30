import type * as React from "react";
import { BOW, BOWS, EDGE, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, dice, Sheet } from "../../style-parts";

/** Slices of the kite: top, height and how far they jump. */
const SLICES = [
	[-10, 44, 0],
	[34, 12, -13],
	[46, 26, 3],
	[72, 7, 24],
	[79, 30, -4],
	[109, 13, 15],
	[122, 34, -2],
	[156, 10, -16],
	[166, 60, 4],
];

/** Blocks of a picture that got stuck: x, y, width and color. */
const STUCK = (() => {
	const roll = dice(29);
	const inks = ["#ff1f4b", "#00f06a", "#2b4dff", "#fff", "#fff200", "#8a8f9c"];
	const out: { x: number; y: number; w: number; ink: string }[] = [];
	for (const [y, from, to] of [
		[44, 292, 456],
		[52, 330, 420],
		[132, 262, 352],
		[140, 280, 456],
		[204, 300, 456],
		[212, 262, 400],
		[220, 340, 456],
		[244, 0, 210],
	])
		for (let x = from; x < to; ) {
			const w = 8 * Math.ceil(roll() * 4);
			if (roll() > 0.34)
				out.push({
					x,
					y,
					w: Math.min(w, to - x),
					ink: inks[Math.floor(roll() ** 1.4 * inks.length)],
				});
			x += w;
		}
	return out;
})();

export const art: Art = {
	back: (
		<Sheet>
			<g className="stuck">
				{STUCK.map(({ x, y, w, ink }) => (
					<path key={`${x} ${y}`} d={`M${x} ${y}h${w}v8h${-w}Z`} fill={ink} />
				))}
			</g>
		</Sheet>
	),
	kite: (
		<svg viewBox="0 0 172 206" aria-hidden="true">
			<defs>
				{["#ff0033", "#00ff66", "#1a3cff"].map((ink, i) => (
					<g key={ink} id={`sty-gun${i}`} fill={ink} transform={POSE}>
						<path d={PANELS[1]} />
						<path d={PANELS[2]} />
						<path d={PANELS[0]} opacity=".42" />
						<path d={PANELS[3]} opacity=".42" />
						<path d={TAIL} fill="none" stroke={ink} strokeWidth="2.4" />
						{BOWS.map((y) => (
							<path key={y} d={BOW} transform={`translate(0 ${y})`} />
						))}
						<path d={EDGE} fill="none" stroke={ink} strokeWidth="2.4" />
					</g>
				))}
			</defs>
			{SLICES.map(([top, tall, jump], i) => (
				<g key={top}>
					<clipPath id={`sty-slice${i}`}>
						<path d={`M-60 ${top}H260V${top + tall}H-60Z`} />
					</clipPath>
					<g clipPath={`url(#sty-slice${i})`}>
						<g
							className="slice"
							style={{ "--x": `${jump}px`, "--i": i } as React.CSSProperties}
						>
							<use className="gun" href="#sty-gun0" x="-3.5" />
							<use className="gun" href="#sty-gun1" />
							<use className="gun" href="#sty-gun2" x="3.5" />
						</g>
					</g>
				</g>
			))}
		</svg>
	),
	front: <div className="scan" />,
};
