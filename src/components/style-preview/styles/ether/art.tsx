import { EDGE, PANELS, POSE } from "../../style-kite";
import { type Art, dice, round, Sheet } from "../../style-parts";

type Curve = number[];

/** Thin cloth: many fine threads between the two edges of a fold. */
const veil = (from: Curve, to: Curve, threads: number) =>
	Array.from({ length: threads }, (_, i) => {
		const t = i / (threads - 1);
		// Threads crowd together where the cloth turns.
		const e = t * t * (3 - 2 * t);
		const p = from.map((n, k) => round(n + (to[k] - n) * (k % 4 > 1 ? e : t)));
		return `M${p[0]} ${p[1]}C${p.slice(2, 8).join(" ")}S${p.slice(8).join(" ")}`;
	}).join("");

const HIGH = veil(
	[-20, 70, 90, 10, 150, 150, 260, 96, 400, 60, 480, 20],
	[-20, 150, 70, 70, 190, 40, 270, 130, 420, 30, 480, 96],
	46,
);
const LOW = veil(
	[-20, 214, 100, 250, 180, 150, 290, 196, 400, 250, 480, 150],
	[-20, 250, 120, 180, 210, 260, 300, 214, 390, 160, 480, 222],
	46,
);

/** The tail: two long ribbons of the same cloth. */
const RIBBONS = [
	veil(
		[0, 60, 20, 84, -30, 100, -12, 124, 30, 150, -8, 176],
		[0, 60, 6, 90, -14, 96, -24, 128, 8, 152, -34, 178],
		16,
	),
	veil(
		[0, 60, -10, 82, 26, 96, 14, 116, -10, 134, 26, 158],
		[0, 60, 4, 84, 12, 100, 26, 112, 10, 136, 48, 150],
		14,
	),
];

/** Folds in each sail, from the middle to the edges. */
const PLEATS =
	"M0 -14L-10 -53M0 -14L-20 -42M0 -14L-31 -31M0 -14L10 -53M0 -14L20 -42M0 -14L31 -31M0 -14L-35 4M0 -14L-23 23M0 -14L-11 42M0 -14L35 4M0 -14L23 23M0 -14L11 42";

const roll = dice(77);
const MOTES = Array.from({ length: 34 }, () => ({
	x: round(roll() * 456),
	y: round(24 + roll() * 210),
	r: round(0.5 + roll() ** 3 * 2.4),
	late: roll() > 0.5,
}));

export const art: Art = {
	back: (
		<>
			<i className="rays" />
			<i className="halo" />
			<Sheet>
				<path className="veil" d={HIGH} />
				<path className="veil late" d={LOW} />
			</Sheet>
			<i className="mist far" />
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<defs>
				{[
					["a", "#ffffff", "#c9d3f5"],
					["b", "#fbdfe6", "#ffffff"],
					["c", "#d5e6fa", "#ffffff"],
					["d", "#ffffff", "#dccff0"],
				].map(([name, from, to]) => (
					<linearGradient key={name} id={`sty-silk-${name}`} x2="1" y2="1">
						<stop stopColor={from} stopOpacity=".95" />
						<stop offset="1" stopColor={to} stopOpacity=".5" />
					</linearGradient>
				))}
				<filter id="sty-breath" x="-60%" y="-60%" width="220%" height="220%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
			</defs>
			<g transform={POSE}>
				<path d={EDGE} fill="#fff" filter="url(#sty-breath)" />
				{RIBBONS.map((d) => (
					<path key={d} className="ribbon" d={d} />
				))}
				<path className="thread" d="M0 -14C8 50 30 110 76 160" />
				{PANELS.map((d, i) => (
					<path key={d} d={d} fill={`url(#sty-silk-${"abcd"[i]})`} />
				))}
				<path className="pleats" d={PLEATS} />
				<path className="rim" d={EDGE} />
				<path className="thread" d="M0 -64V60M-46 -14H46" />
			</g>
		</svg>
	),
	front: (
		<>
			<i className="mist near" />
			<Sheet>
				<g className="motes">
					{MOTES.filter((m) => !m.late).map(({ x, y, r }) => (
						<circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
					))}
				</g>
				<g className="motes late">
					{MOTES.filter((m) => m.late).map(({ x, y, r }) => (
						<circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
					))}
				</g>
			</Sheet>
		</>
	),
};
