import { EDGE, PANELS } from "../../style-kite";
import { type Art, at, dice, round, Sheet } from "../../style-parts";

/** Copper paths come in from the edge: straight, half a corner, then a pad. */
const roll = dice(2003);
const TRACES = [
	...Array.from({ length: 13 }, (_, i) => {
		const y = 46 + i * 16;
		const run = 440 - roll() * 26;
		const drop = (roll() > 0.5 ? 1 : -1) * (4 + roll() * 9);
		const [bend, end] = [run - Math.abs(drop), run - 26 - roll() * 60];
		return {
			d: `M460 ${y}H${round(run)}L${round(bend)} ${round(y + drop)}H${round(end)}`,
			x: round(end),
			y: round(y + drop),
		};
	}),
	...Array.from({ length: 22 }, (_, i) => {
		const x = 14 + i * 11;
		const y = 250 - roll() * 10;
		return { d: `M${x} 260V${round(y)}`, x, y: round(y) };
	}),
];

/** The same under the see-through sails, in the kite's own space. */
const INNER = [
	"M-6 -20H-14L-20 -26V-34",
	"M-6 -25L-11 -30V-42",
	"M6 -20H18L24 -26",
	"M4 -27V-38L9 -43",
	"M-6 -8H-22L-28 -2H-33",
	"M-4 -4V12L-12 20",
	"M4 -4V22L10 28",
	"M6 -8H16L26 2",
	"M0 -4V40",
];
const PADS = [
	[-20, -34],
	[-11, -42],
	[24, -26],
	[9, -43],
	[-33, -2],
	[-12, 20],
	[10, 28],
	[26, 2],
	[0, 40],
];

const TICKS = Array.from({ length: 60 }, (_, i) => {
	const [a, b] = at(0, 0, 84, i * 6);
	const [c, d] = at(0, 0, i % 5 ? 88 : 92, i * 6);
	return `M${a} ${b}L${c} ${d}`;
}).join("");

/** A flat cable with four wires, and the plugs on it. */
const WIRES = [-4.5, -1.5, 1.5, 4.5].map(
	(x) =>
		`M${x} 60C${x + 18} 80 ${x - 18} 92 ${x} 108S${x + 14} 128 ${x + 2} 140`,
);
const PLUGS: [x: number, y: number, turn: number][] = [
	[2, 84, -14],
	[0, 108, 12],
	[2, 138, -8],
];

export const art: Art = {
	back: (
		<>
			<Sheet>
				<g className="traces">
					{TRACES.map(({ d }) => (
						<path key={d} d={d} />
					))}
				</g>
				<g className="pads">
					{TRACES.map(({ d, x, y }) => (
						<circle key={d} cx={x} cy={y} r="2" />
					))}
				</g>
				<g className="pulses">
					{TRACES.filter((_, i) => i % 3 === 1).map(({ d }) => (
						<path key={d} d={d} pathLength={1} />
					))}
				</g>
				<g transform="translate(362 124)">
					<circle className="disc" r="96" />
					<circle className="groove" r="96" />
					<circle className="groove" r="72" />
					<circle className="groove" r="69.500" />
					<g className="dial">
						<path d={TICKS} />
						<path className="arc" d="M0 -78A78 78 0 0 1 67.500 -39" />
						<path className="arc" d="M0 78A78 78 0 0 1 -67.500 39" />
					</g>
				</g>
			</Sheet>
			<div className="win one">
				<span>wind.exe</span>
				<svg viewBox="0 0 62 30" aria-hidden="true">
					<path
						className="mesh"
						d="M0 10H62M0 20H62M15.500 0V30M31 0V30M46.500 0V30"
					/>
					<path
						className="wave"
						d="M0 19L6 17L10 21L15 9L20 24L25 14L30 17L35 6L40 22L45 13L50 16L55 10L62 14"
					/>
				</svg>
			</div>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<defs>
				<linearGradient id="sty-shell" x2=".8" y2="1">
					<stop stopColor="#d9fbff" stopOpacity=".92" />
					<stop offset=".45" stopColor="#3fc0dc" stopOpacity=".78" />
					<stop offset="1" stopColor="#0b7ba6" stopOpacity=".88" />
				</linearGradient>
				<linearGradient id="sty-shell-b" x2=".8" y2="1">
					<stop stopColor="#fff" stopOpacity=".92" />
					<stop offset="1" stopColor="#9fc4d3" stopOpacity=".72" />
				</linearGradient>
				<linearGradient id="sty-metal" x2="0" y2="1">
					<stop stopColor="#fff" />
					<stop offset=".48" stopColor="#a9bcc7" />
					<stop offset=".52" stopColor="#6d8492" />
					<stop offset="1" stopColor="#dce8ee" />
				</linearGradient>
			</defs>
			<g transform="translate(96 78) rotate(14)">
				<path className="cable" d="M0 -8C10 40 26 92 74 128" />
				<path className="cable core" d="M0 -8C10 40 26 92 74 128" />
				<g className="wires">
					{WIRES.map((d) => (
						<path key={d} d={d} />
					))}
				</g>
				{PLUGS.map(([x, y, turn]) => (
					<g key={y} transform={`translate(${x} ${y}) rotate(${turn})`}>
						<path
							className="plug"
							d="M-12 -5.500H12L9.500 5.500H-9.500Z"
							fill="url(#sty-metal)"
						/>
						<path
							className="pins"
							d="M-7 -1.800H8M-5.500 1.800H7"
							strokeDasharray="1.400 2"
						/>
					</g>
				))}

				<path className="glow" d={EDGE} />
				{PANELS.map((d, i) => (
					<path
						key={d}
						d={d}
						fill={`url(#sty-shell${i === 0 || i === 3 ? "" : "-b"})`}
					/>
				))}
				<g className="inner">
					{INNER.map((d) => (
						<path key={d} d={d} />
					))}
					{PADS.map(([x, y]) => (
						<circle key={`${x} ${y}`} cx={x} cy={y} r="1.700" />
					))}
				</g>
				<path className="seam" d="M0 -64V60M-46 -14H46" />
				<path className="gloss" d="M-3 -57L-39 -17Q-20 -22 -9 -34T-3 -57Z" />
				<path className="rim" d={EDGE} />
				<path className="rim inside" d="M0 -58L40.500 -14L0 52L-40.500 -14Z" />
				<g>
					<path
						className="legs"
						d="M-13 -19.500H13M-13 -14H13M-13 -8.500H13M-5.500 -27V-1M0 -27V-1M5.500 -27V-1"
					/>
					<rect
						className="chip"
						x="-9.500"
						y="-23.500"
						width="19"
						height="19"
						rx="1.500"
					/>
					<path className="mark" d="M0 -19.500L4 -15L0 -8.500L-4 -15Z" />
				</g>
			</g>
		</svg>
	),
	front: (
		<>
			<div className="win two">
				<span>link</span>
				<p>
					56.6 kbps
					<br />
					14 kt NW
					<br />
					<b>online</b>
				</p>
			</div>
			<Sheet>
				<path
					className="marks"
					d="M250 60H258M254 56V64M440 52H448M444 48V56M246 240H254M250 236V244"
				/>
			</Sheet>
			<i className="scan" />
		</>
	),
};
