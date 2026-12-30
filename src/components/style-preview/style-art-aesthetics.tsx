import type * as React from "react";
import {
	BOW,
	BOWS,
	EDGE,
	Kite,
	KiteShape,
	kiteAt,
	PANELS,
	POSE,
	TAIL,
} from "./style-kite";
import { type Art, at, dice, Flower, gear, Sheet } from "./style-parts";

/** The drawings of two groups of styles: eras and movements, moods and aesthetics. */

/** One corner of a Victorian frame, drawn for the top left. */
const CORNER =
	"M0 34V8Q0 0 8 0H34M5 30Q5 14 16 14Q24 14 23 21Q21 27 15 24M30 5Q14 5 14 16Q14 24 21 23Q27 21 24 15M8 8L15 15";
const CORNERS = [
	"translate(8 8)",
	"translate(448 8) scale(-1 1)",
	"translate(8 249) scale(1 -1)",
	"translate(448 249) scale(-1 -1)",
];

/** Books on two shelves: x, width, height, color, gold bands or not. */
const BOOKS = [0, 1].map((shelf) => {
	const roll = dice(shelf ? 31 : 19);
	const colors = [
		"#5c2321",
		"#2f4034",
		"#6b4a26",
		"#27303f",
		"#7a5a34",
		"#432a3a",
	];
	const out: {
		x: number;
		w: number;
		h: number;
		fill: string;
		bands: boolean;
	}[] = [];
	for (let x = 268; x < 456; ) {
		const w = Math.round(8 + roll() * 11);
		out.push({
			x,
			w,
			h: Math.round(62 + roll() * 24),
			fill: colors[Math.floor(roll() * colors.length)],
			bands: roll() > 0.35,
		});
		x += w + 1;
	}
	return out;
});

/** Dirt, scratches and spots. */
const DIRT = (() => {
	const roll = dice(41);
	let scratches = "";
	for (let i = 0; i < 26; i++) {
		const x = roll() * 456;
		const y = roll() * 257;
		scratches += `M${x.toFixed(0)} ${y.toFixed(0)}l${(roll() * 60 - 20).toFixed(0)} ${(roll() * 26 - 8).toFixed(0)}`;
	}
	const spots = Array.from({ length: 60 }, () => [
		Math.round(roll() * 456),
		Math.round(roll() * 257),
		Number((0.5 + roll() ** 5 * 7).toFixed(1)),
	]);
	return { scratches, spots };
})();

/** A calla lily on a long stem, growing up from its own 0 0. */
const Lily = ({
	turn,
	x,
	y,
	s = 1,
}: {
	turn: number;
	x: number;
	y: number;
	s?: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<path
			d="M0 0C-13-8-15-26-3-38C1-32 5-34 10-40C17-24 13-7 0 0Z"
			fill="#fbf4df"
		/>
		<path d="M0-4C-5-14-4-24-3-38M0-4C6-14 9-26 10-40" fill="none" />
		<path d="M1-8L3-26" stroke="#d99a2b" strokeWidth="3.4" />
	</g>
);

const Heart = ({
	x,
	y,
	s,
	className,
}: {
	x: number;
	y: number;
	s: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			className={className}
			d="M0 6C-10-1-7-9-2-8Q0-7 0-5Q0-7 2-8C7-9 10-1 0 6Z"
			fill="#ff7fa8"
		/>
	</g>
);

const Gear = ({
	x,
	y,
	r,
	teeth,
	className,
}: {
	x: number;
	y: number;
	r: number;
	teeth: number;
	className: string;
}) => (
	<g transform={`translate(${x} ${y})`}>
		<g className={`gear ${className}`}>
			<path d={gear(r, teeth)} fillRule="evenodd" />
			<circle r={r * 0.62} className="rim" />
			<circle r={r * 0.4} className="rim" />
		</g>
	</g>
);

/* ---------- Industrial ---------- */
/** Along the edges of the steel kite, and on both sides of its crossbars. */
const RIVETS = [
	[0, -55],
	[-14, -39],
	[14, -39],
	[-28, -23.5],
	[28, -23.5],
	[-37, -14],
	[37, -14],
	[-19, -14],
	[19, -14],
	[-26, 14],
	[26, 14],
	[-13, 33],
	[13, 33],
	[0, 50],
	[0, 18],
];

/* ---------- Op Art ---------- */
/** A checkerboard; inside the circle it swells like a ball. */
const CHECKS = [false, true].map((ball) => {
	const [cx, cy, r, size] = [360, 136, 92, 13];
	const place = (col: number, row: number) => {
		const [dx, dy] = [col * size, row * size];
		if (!ball) return `${cx + dx} ${cy + dy}`;
		const far = Math.hypot(dx, dy) / r;
		const k =
			far < 0.001 ? 1.7 : Math.sin(Math.min(1, far) * (Math.PI / 2)) / far;
		return `${(cx + dx * k).toFixed(1)} ${(cy + dy * k).toFixed(1)}`;
	};
	let d = "";
	for (let col = -8; col < 8; col++)
		for (let row = -11; row < 10; row++) {
			if ((col + row) % 2 || (ball && Math.hypot(col, row) > 8.5)) continue;
			const half = ball ? 0.5 : 1;
			const corners = [
				[0, 0],
				[half, 0],
				[1, 0],
				[1, half],
				[1, 1],
				[half, 1],
				[0, 1],
				[0, half],
			].filter((_, i) => ball || i % 2 === 0);
			d += `M${corners.map(([x, y]) => place(col + x, row + y)).join("L")}Z`;
		}
	return d;
});

/* ---------- Impressionism and Pointillism ---------- */
type Mark = { x: number; y: number; ink: string; long: number; lean: number };
/** Collects marks of one color into one path. */
function paint(marks: Mark[]) {
	const paths = new Map<string, string>();
	for (const { x, y, ink, long, lean } of marks) {
		const [dx, dy] = [Math.cos(lean) * long, Math.sin(lean) * long];
		paths.set(
			ink,
			`${paths.get(ink) ?? ""}M${x.toFixed(0)} ${y.toFixed(0)}${long ? `l${dx.toFixed(0)} ${dy.toFixed(0)}` : "h0"}`,
		);
	}
	return [...paths];
}

const HARBOR = (() => {
	const roll = dice(37);
	const marks: Mark[] = [];
	const pick = (inks: string[]) => inks[Math.floor(roll() * inks.length)];
	for (let y = -2; y < 262; y += 5.6)
		for (let x = -8; x < 460; x += 9.5) {
			const [px, py] = [x + roll() * 7, y + roll() * 5];
			const calm = px < 250 + roll() * 26 || py < 33 + roll() * 9;
			const sun = Math.hypot(px - 304, py - 76);
			const glow = Math.abs(px - 304) < 7 + (py - 176) * 0.24 + roll() * 9;
			const long = 6 + roll() * 6;
			if (calm)
				marks.push({
					x: px,
					y: py,
					long: long + 5,
					lean: -0.25 + roll() * 0.3,
					ink: pick(
						py > 196 && px < 262
							? ["#c9d3ec", "#d5dcf1", "#dfd9ee", "#c3d6e8"]
							: ["#e4e0f2", "#efe3ea", "#dbe4f3", "#f5e6dc", "#e9e4f4"],
					),
				});
			else if (sun < 15)
				marks.push({
					x: px,
					y: py,
					long: 6,
					lean: 0.6,
					ink: pick(["#ff7a2f", "#ff9440", "#ffab52"]),
				});
			else if (py < 168)
				marks.push({
					x: px,
					y: py,
					long,
					lean: -0.5 + roll() * 0.5,
					ink: pick(
						sun < 48
							? ["#ffc48a", "#ffd9a8", "#f7b7a0", "#f3c7c0"]
							: py < 70
								? ["#8fa3dc", "#a9b4e6", "#b8a6dc", "#9fc0e8"]
								: ["#b9b2e2", "#d6b9d8", "#a7bfe6", "#ecc6c6", "#c8d3ee"],
					),
				});
			else
				marks.push({
					x: px,
					y: py,
					long: long + 2,
					lean: -0.08 + roll() * 0.16,
					ink:
						glow && roll() > 0.35
							? pick(["#ff9440", "#ffb867", "#ff7a2f"])
							: pick([
									"#4d6fb5",
									"#3f8fb0",
									"#6a63b0",
									"#7fb0cf",
									"#5a86c4",
									"#2f6f8f",
								]),
				});
		}
	// Far masts and a small boat.
	for (const [x, y] of [
		[286, 166],
		[330, 168],
		[430, 164],
		[444, 167],
	])
		for (let i = 0; i < 5; i++)
			marks.push({
				x: x + roll() * 3,
				y: y - i * 6,
				long: 5,
				lean: 1.5,
				ink: "#6a5f9c",
			});
	for (let i = 0; i < 9; i++)
		marks.push({
			x: 402 + i * 3,
			y: 208 + roll() * 4,
			long: 7,
			lean: 0.1,
			ink: "#2b2f63",
		});
	return paint(marks);
})();

const KITE_INKS = [
	["#e8452c", "#f4683a", "#d23a4a", "#ff8a4a"],
	["#ffd45c", "#ffe48f", "#f7b63a", "#fff0bd"],
	["#ffcf4f", "#f3a93a", "#ffe07e", "#f0c4a0"],
	["#c93046", "#e8452c", "#9c2f6a", "#f06a3e"],
	["#3a3f8c", "#5a4fa8"],
];
const KITE_STROKES = (() => {
	const roll = dice(43);
	const marks: Mark[] = [];
	for (let y = 0; y < 206; y += 4)
		for (let x = 40; x < 160; x += 5.4) {
			const [px, py] = [x + roll() * 4, y + roll() * 3];
			const on = kiteAt(px, py);
			if (!on || (on < 5 && !kiteAt(px + 3, py + 3))) continue;
			const inks = KITE_INKS[on - 1];
			marks.push({
				x: px,
				y: py,
				ink: inks[Math.floor(roll() * inks.length)],
				long: on === 5 ? 3 : 6,
				lean: on % 2 ? 1.05 + roll() * 0.4 : 0.2 + roll() * 0.4,
			});
		}
	return paint(marks);
})();

const RIVERSIDE = (() => {
	const roll = dice(61);
	const marks: Mark[] = [];
	const pick = (inks: string[]) => inks[Math.floor(roll() * inks.length)];
	for (let y = 0; y < 262; y += 5)
		for (let x = 0; x < 462; x += 5) {
			const [px, py] = [x + roll() * 3.4 - 1.7, y + roll() * 3.4 - 1.7];
			const quiet = px < 262 + Math.sin(py / 30) * 5;
			// The painter's border of dots, in the opposite colors.
			const rim = px < 7 || px > 449 || py < 5 || py > 251;
			const tree =
				Math.hypot((px - 428) / 1.1, py - 118) < 32 ||
				Math.hypot(px - 446, py - 90) < 24;
			const bank = 214 + (px - 262) * -0.12 + Math.sin(px / 18) * 2;
			let inks: string[];
			if (rim) inks = ["#2f4fa8", "#e8742c", "#24408c", "#5b3f9c"];
			else if (quiet) {
				if ((Math.round(x / 5) + Math.round(y / 5)) % 2) continue;
				inks = ["#fbe6b8", "#f7dcc0", "#e3e8e6", "#fdedc9", "#efe3ee"];
			} else if (tree)
				inks = ["#2f8a4a", "#1f6b4a", "#5fae4a", "#2f5fa0", "#e8a63a"];
			else if (py > bank)
				inks = [
					"#7fbf4a",
					"#a8d05a",
					"#4f9e4a",
					"#f2c53d",
					"#3f8f6a",
					"#ef8a3c",
				];
			else if (py > 160)
				inks = [
					"#3f7fc4",
					"#5fa3dc",
					"#2f5fae",
					"#8fc4e8",
					"#f4b268",
					"#6f6fc0",
				];
			else if (py > 153) inks = ["#5f9e6a", "#7a7fc0", "#4f8a5a"];
			else
				inks =
					py < 70
						? ["#8fc0ea", "#a9d2f0", "#6fa8de", "#f6cfa8", "#b6b4e4"]
						: ["#b9dcf2", "#d6e8f0", "#fbdcae", "#a3c9ec", "#f7c9b4"];
			marks.push({ x: px, y: py, ink: pick(inks), long: 0, lean: 0 });
		}
	return paint(marks);
})();
const KITE_DOTS = (() => {
	const roll = dice(71);
	const marks: Mark[] = [];
	const inks = [
		["#e23b2e", "#f0603a", "#d12a5a", "#ff9a3c"],
		["#ffd23f", "#ffe27a", "#ffb52e", "#fff3c4"],
		["#ffd23f", "#ffc02e", "#ffe99a", "#ff9a3c"],
		["#d12f2e", "#b52a5c", "#ef5a34", "#7a3fa0"],
		["#24307c", "#3a3f9c"],
	];
	for (let y = 0; y < 206; y += 3.7)
		for (let x = 40; x < 160; x += 3.7) {
			const [px, py] = [x + roll() * 1.4, y + roll() * 1.4];
			const on = kiteAt(px, py);
			if (!on) continue;
			const edge =
				on < 5 &&
				[3.4, -3.4].some(
					(d) => !kiteAt(px + d, py) || kiteAt(px, py + d) === 0,
				);
			const all = inks[edge ? 4 : on - 1];
			marks.push({
				x: px,
				y: py,
				ink: all[Math.floor(roll() * all.length)],
				long: 0,
				lean: 0,
			});
		}
	return paint(marks);
})();

/** The kite without a slanted line: four quarters with stepped edges. */
const QUARTERS: [d: string, fill: string][] = [
	["M91 64V8H81V22H69V36H56V50H42V64Z", "#fff"],
	["M91 64V8H101V22H113V36H126V50H140V64Z", "#e3261b"],
	["M91 64V144H83V126H73V108H62V92H52V78H42V64Z", "#1747a6"],
	["M91 64V144H99V126H109V108H120V92H130V78H140V64Z", "#f6c915"],
];

/** A bow of satin around its knot at 0 0. */
const Ribbon = ({
	x,
	y,
	s,
	turn = 0,
	className,
}: {
	x: number;
	y: number;
	s: number;
	turn?: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<g className={className} stroke="#c9577f" strokeWidth=".7">
			<path
				d="M-2 2C-8 12-10 22-17 30L-9 29L-6 35C-2 24 1 14 1 3Z"
				fill="#f59ab8"
			/>
			<path d="M2 2C8 12 10 22 17 30L9 29L6 35C2 24-1 14-1 3Z" fill="#f08cae" />
			<path d="M0 0C-8-13-26-16-28-6S-16 13 0 1Z" fill="#fbb4cb" />
			<path d="M0 0C8-13 26-16 28-6S16 13 0 1Z" fill="#fbb4cb" />
			<path
				d="M-3-1C-11-7-20-9-23-5C-18 0-10 2-3 1ZM3-1C11-7 20-9 23-5C18 0 10 2 3 1Z"
				fill="#e8759a"
				stroke="none"
			/>
			<path d="M-4-4Q0-6 4-4Q6 0 4 4Q0 6-4 4Q-6 0-4-4Z" fill="#ffd0de" />
		</g>
	</g>
);

const Rose = ({ x, y, r }: { x: number; y: number; r: number }) => (
	<g transform={`translate(${x} ${y}) scale(${r / 10})`}>
		<path
			d="M-8 6Q-17 8-16 0Q-9-2-8 6ZM8 6Q17 8 16 0Q9-2 8 6Z"
			fill="#9dba93"
		/>
		<circle r="10" fill="#f7a8c0" />
		<path d="M-10 0A10 10 0 0 0 10 0Q6 6 0 6T-10 0Z" fill="#ea86a6" />
		<circle r="6" cy="-1" fill="#fbc3d3" />
		<path
			d="M-6-1Q-3 4 2 3T5-3Q2-7-2-5T-3 0Q0 2 2-1"
			fill="none"
			stroke="#d9658c"
			strokeWidth="1.200"
			strokeLinecap="round"
		/>
	</g>
);

/** Half circles side by side: the edge of a piece of lace. */
const scallops = (x: number, y: number, count: number, r: number) =>
	`M${x} ${y}${`a${r} ${r} 0 0 0 ${r * 2} 0`.repeat(count)}Z`;

/** Something growing: a mound of leaves in the sun. */
const Bush = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			d="M-14 0A7 7 0 0 1-10-9A8 8 0 0 1 3-12A7 7 0 0 1 13-5A5 5 0 0 1 14 0Z"
			fill="#3f9a4d"
		/>
		<path
			d="M-9-5A5 5 0 0 1 0-9A5 5 0 0 1 8-6"
			fill="none"
			stroke="#8fd05f"
			strokeWidth="2.400"
			strokeLinecap="round"
		/>
	</g>
);

export const AESTHETICS: Record<string, Art> = {
	nouveau: {
		back: (
			<Sheet>
				<path
					d="M280 257V132A82 92 0 0 1 444 132V257Z"
					fill="#a9bfa0"
					stroke="#4a3a20"
					strokeWidth="7"
				/>
				<path
					d="M280 257V132A82 92 0 0 1 444 132V257Z"
					fill="none"
					stroke="#cf9a3d"
					strokeWidth="3"
				/>
				<circle cx="362" cy="122" r="60" fill="#ecc565" />
				<circle cx="362" cy="122" r="68" fill="none" stroke="#ecc565" />
				<path d="M283 224Q330 196 372 222T441 212V257H283Z" fill="#6d8a68" />
				<g className="stems" fill="none" stroke="#4f6438" strokeWidth="3.4">
					<path
						pathLength={1}
						d="M22 257C92 214 160 268 214 238S266 190 262 138S232 76 254 58S270 46 282 52"
					/>
					<path
						pathLength={1}
						d="M214 238C244 224 250 204 236 196S212 206 224 216M254 58C244 36 222 34 220 46S234 58 238 50"
					/>
					<path
						pathLength={1}
						d="M120 238C120 222 100 220 98 232S110 246 116 240"
					/>
				</g>
				<g stroke="#4a3a20" strokeWidth="1.5">
					<Lily x={262} y={150} turn={-28} />
					<Lily x={282} y={52} turn={110} s={0.8} />
					<Lily x={236} y={250} turn={66} s={0.7} />
				</g>
			</Sheet>
		),
	},
	deco: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-gilt" x2=".4" y2="1">
						<stop stopColor="#fbe7a8" />
						<stop offset=".5" stopColor="#c8963e" />
						<stop offset="1" stopColor="#f1d07c" />
					</linearGradient>
				</defs>
				<g className="fan" stroke="url(#sty-gilt)" fill="none">
					{Array.from({ length: 25 }, (_, i) => {
						const [x1, y1] = at(360, 236, 34, i * 7.5 - 90);
						const aside = Math.abs(Math.sin(((i * 7.5 - 90) * Math.PI) / 180));
						const room = (i < 12 ? 100 : 78) / (aside || 0.01);
						const [x2, y2] = at(
							360,
							236,
							Math.min(i % 2 ? 150 : 192, room),
							i * 7.5 - 90,
						);
						return (
							<path
								key={x1}
								pathLength={1}
								d={`M${x1} ${y1}L${x2} ${y2}`}
								strokeWidth={i % 2 ? 0.8 : 1.6}
							/>
						);
					})}
				</g>
				<g fill="none" stroke="url(#sty-gilt)" strokeWidth="1.6">
					<path d="M326 236a34 34 0 0 1 68 0M316 236a44 44 0 0 1 88 0" />
					<path d="M8 24H16V16H24V8H432V16H440V24H448V233H440V241H432V249H24V241H16V233H8Z" />
					<path
						d="M13 27H19V19H27V13H429V19H437V27H443V230H437V238H429V244H27V238H19V230H13Z"
						strokeWidth=".7"
					/>
				</g>
			</Sheet>
		),
	},
	midc: {
		back: (
			<Sheet>
				<path
					className="lean"
					d="M286 76C330 26 446 34 440 104S402 214 340 206S250 122 286 76Z"
					fill="#e9b44c"
				/>
				<path
					className="lean back"
					d="M262 214C282 180 330 226 372 214S444 172 452 200S396 252 340 246S244 244 262 214Z"
					fill="#2a8c82"
				/>
				<path
					d="M-10 226C34 206 80 246 132 236S210 262 150 268H-10Z"
					fill="#e9b44c"
				/>
				{[
					[262, 62, 17],
					[430, 214, 13],
					[232, 236, 10],
				].map(([x, y, r]) => (
					<g key={x} transform={`translate(${x} ${y})`}>
						<g
							className="atom"
							stroke="#3b2a20"
							strokeWidth="1.5"
							fill="#d9572b"
						>
							{Array.from({ length: 8 }, (_, i) => {
								const [px, py] = at(0, 0, i % 2 ? r * 0.7 : r, i * 45);
								return (
									<g key={`${px} ${py}`}>
										<path d={`M0 0L${px} ${py}`} />
										<circle cx={px} cy={py} r="2.2" stroke="none" />
									</g>
								);
							})}
						</g>
					</g>
				))}
			</Sheet>
		),
	},
	seventies: {
		back: (
			<Sheet>
				{["#7a3b1f", "#c9431f", "#ec7f26", "#f4b63c", "#f6e3bd"].map(
					(ink, i) => {
						const r = 98 - i * 15;
						return (
							<path
								key={ink}
								className="stripe"
								d={`M${356 - r} 270V128A${r} ${r} 0 0 1 ${356 + r} 128V270Z`}
								fill={ink}
							/>
						);
					},
				)}
			</Sheet>
		),
	},
	vict: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-damask"
						width="30"
						height="38"
						patternUnits="userSpaceOnUse"
					>
						<path
							d="M15 3Q21 11 15 18Q9 11 15 3ZM15 18Q25 17 24 26Q18 27 15 18Q12 27 6 26Q5 17 15 18ZM15 26V35M0 0Q3 6 0 11M30 0Q27 6 30 11"
							fill="#7b1e2b"
							stroke="#7b1e2b"
							strokeWidth=".6"
						/>
					</pattern>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-damask)" opacity=".1" />
				<g fill="none" stroke="#6a1522">
					<path
						d="M44 8H412M44 249H412M8 44V213M448 44V213"
						strokeWidth="2.6"
					/>
					<path
						d="M44 13H412M44 244H412M13 44V213M443 44V213"
						strokeWidth=".8"
					/>
					{CORNERS.map((place) => (
						<path key={place} d={CORNER} transform={place} strokeWidth="1.7" />
					))}
				</g>
				<ellipse cx="358" cy="134" rx="72" ry="92" fill="#f8efdb" />
				<ellipse
					cx="358"
					cy="134"
					rx="72"
					ry="92"
					fill="none"
					stroke="#6a1522"
					strokeWidth="2.4"
				/>
				<ellipse
					className="beads"
					cx="358"
					cy="134"
					rx="78"
					ry="98"
					fill="none"
					stroke="#6a1522"
					strokeWidth="5"
					strokeLinecap="round"
					strokeDasharray="0 9.3"
				/>
				<path
					d="M300 188Q330 178 358 186T417 182M306 196Q336 187 362 195T411 192M314 205Q340 197 364 204T403 202M326 214Q346 208 366 213T391 212"
					fill="none"
					stroke="#2b1a14"
					strokeWidth=".9"
				/>
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					{[
						["a", 45, 2.4, 1],
						["b", -45, 3.4, 0.8],
					].map(([name, turn, gap, ink]) => (
						<pattern
							key={name}
							id={`sty-etch-${name}`}
							width={gap}
							height="6"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<path d="M0 0H9V6H0Z" fill="#f8efdb" />
							<path d="M.5 0V6" stroke="#2b1a14" strokeWidth={ink} />
						</pattern>
					))}
				</defs>
			</Kite>
		),
	},
	ukiyo: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-bokashi" x2="0" y2="1">
						<stop stopColor="#2d4a7c" />
						<stop offset=".2" stopColor="#8fa9b8" />
						<stop offset=".42" stopColor="#efe2c4" />
					</linearGradient>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-bokashi)" />
				<circle cx="312" cy="112" r="34" fill="#c93a2b" />
				<g stroke="#1d2b4f" strokeWidth="2" strokeLinejoin="round">
					<path d="M190 214L256 162Q264 156 272 162L346 214Z" fill="#7f97ad" />
					<path
						d="M242 173L256 162Q264 156 272 162L287 173L278 171L271 178L264 171L256 178L250 171Z"
						fill="#fbf5e4"
					/>
					<g className="wave">
						<path
							d="M-20 214Q30 196 66 216T150 212T232 216T312 206Q366 204 386 166Q400 138 440 138Q470 140 480 150V270H-20Z"
							fill="#3f6b9c"
						/>
						<path
							d="M386 166Q400 138 440 138Q462 139 476 148Q462 146 456 152Q448 147 441 154Q432 150 427 159Q418 156 414 166Q405 165 402 176Q394 176 392 186Q384 188 376 192Q383 180 386 166Z"
							fill="#fbf5e4"
						/>
					</g>
					<g className="wave back">
						<path
							d="M-20 236Q10 214 40 232Q60 244 84 230Q112 216 140 234Q162 246 190 232Q222 216 252 234Q276 246 306 230Q338 214 366 232Q390 244 416 228Q444 216 480 232V270H-20Z"
							fill="#1f3f73"
						/>
						<path
							d="M-20 243Q10 221 40 239Q60 251 84 237Q112 223 140 241Q162 253 190 239Q222 223 252 241Q276 253 306 237Q338 221 366 239Q390 251 416 235Q444 223 480 239"
							fill="none"
							stroke="#fbf5e4"
							strokeWidth="2.4"
						/>
					</g>
				</g>
			</Sheet>
		),
		front: (
			<>
				<svg className="seal" viewBox="0 0 24 36" aria-hidden="true">
					<path d="M1 2Q12 0 23 1.500V34.500Q12 36 1 34.500Z" fill="#c93a2b" />
					<path
						d="M12 5L18 11L12 20L6 11ZM12 5V20M6 11H18M12 20Q16 23 12 26T12 32"
						fill="none"
						stroke="#fbf5e4"
						strokeWidth="1.6"
					/>
				</svg>
				<i className="noise" />
			</>
		),
	},
	goth: {
		back: (
			<Sheet>
				<defs>
					<radialGradient id="sty-moon">
						<stop stopColor="#e8dcd2" />
						<stop offset=".3" stopColor="#b1445a" />
						<stop offset="1" stopColor="#2a0a18" />
					</radialGradient>
				</defs>
				<path
					d="M276 257V130Q282 58 360 18Q438 58 444 130V257Z"
					fill="url(#sty-moon)"
				/>
				<circle className="moon" cx="360" cy="112" r="40" fill="#efe4d6" />
				<g fill="none" stroke="#08060a" strokeWidth="5">
					<path
						d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
						strokeWidth="10"
					/>
					<path
						d="M318 257V170Q320 140 339 124Q358 140 360 170V257M360 170Q362 140 381 124Q400 140 402 170V257"
						strokeWidth="3.4"
					/>
					<path
						d="M276 150Q280 128 297 118Q314 128 318 170M444 150Q440 128 423 118Q406 128 402 170"
						strokeWidth="3.4"
					/>
				</g>
				<path
					d="M276 257V130Q282 58 360 18Q438 58 444 130V257"
					fill="none"
					stroke="#5a4650"
					strokeWidth="1.2"
				/>
				<g fill="#b8364a">
					<path
						className="bat"
						d="M286 62q6-6 9 0q2-3 4 0q3-6 9 0q-5 0-7 5q-4-3-8 0q-2-5-7-5Z"
					/>
					<path
						className="bat back"
						d="M416 76q5-5 7 0q2-2 3 0q2-5 7 0q-4 0-5 4q-4-2-7 0q-1-4-5-4Z"
					/>
				</g>
			</Sheet>
		),
		front: <div className="fog" />,
	},
	kawaii: {
		back: (
			<Sheet>
				<circle cx="360" cy="136" r="92" fill="#fff" opacity=".6" />
				<path
					d="M-10 240q12-18 30-10q10-18 32-8q16-14 32 2q20-10 32 8q18-8 28 8q20-10 34 6q22-12 38 4q20-14 40 0q18-14 38-2q18-14 36 0q20-12 36 2q18-12 34 2q20-10 34 4q18-8 30 8V270H-10Z"
					fill="#fff"
				/>
				<Heart x={286} y={72} s={1.5} className="pop" />
				<Heart x={440} y={104} s={1} className="pop back" />
				<g fill="#ffd45e">
					<path
						className="pop back"
						d="M430 176l3 7 7 .6-5.4 5 1.7 7.4-6.3-4-6.3 4 1.7-7.4-5.4-5 7-.600Z"
					/>
					<path
						className="pop"
						d="M264 156l2.4 5.6 5.6.5-4.3 4 1.3 5.9-5-3.2-5 3.2 1.3-5.9-4.3-4 5.6-.500Z"
					/>
				</g>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<KiteShape />
					<g className="face" transform="translate(0 -4)">
						<circle cx="-13" cy="0" r="4.6" fill="#5b3a4a" />
						<circle cx="13" cy="0" r="4.6" fill="#5b3a4a" />
						<circle cx="-11.5" cy="-1.6" r="1.6" fill="#fff" />
						<circle cx="14.5" cy="-1.6" r="1.6" fill="#fff" />
						<path
							d="M-5 4Q-2.5 9 0 4Q2.5 9 5 4"
							fill="none"
							stroke="#5b3a4a"
							strokeWidth="2"
							strokeLinecap="round"
						/>
						<ellipse cx="-21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
						<ellipse cx="21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
					</g>
				</g>
			</svg>
		),
	},
	cottage: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-gingham"
						width="16"
						height="16"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(14)"
					>
						<path d="M0 0H16V16H0Z" fill="#fffaf0" />
						<path d="M0 0H8V16H0ZM0 0H16V8H0Z" fill="#d98c8c" opacity=".55" />
					</pattern>
				</defs>
				<circle cx="358" cy="120" r="86" fill="#fbe3a6" />
				<path d="M150 257Q240 196 330 214T456 190V257Z" fill="#b9c795" />
				<path d="M-10 244Q120 214 260 238T466 222V270H-10Z" fill="#8ba36b" />
				<g stroke="#5f7a48" strokeWidth="1.6" fill="none">
					<path d="M276 246V218M296 250V212M318 250V224M404 250V214M424 250V200M444 250V220M20 256V236M40 257V242M236 252V230" />
				</g>
				{(
					[
						[276, 216, 9, "#fff"],
						[296, 210, 11, "#e79aa0"],
						[318, 222, 8, "#fff"],
						[404, 212, 10, "#fff"],
						[424, 198, 12, "#e79aa0"],
						[444, 218, 9, "#b9a3d6"],
						[20, 236, 8, "#e79aa0"],
						[40, 242, 7, "#fff"],
						[236, 230, 8, "#b9a3d6"],
					] as const
				).map(([x, y, r, fill], i) => (
					<Flower
						key={x}
						x={x}
						y={y}
						r={r}
						fill={fill}
						heart="#e9b949"
						className={i % 2 ? "nod" : "nod back"}
					/>
				))}
			</Sheet>
		),
		front: <i className="linen" />,
	},
	academia: {
		back: (
			<>
				<Sheet>
					<path d="M262 0H456V257H262Z" fill="#1b120c" />
					{BOOKS.map((books, shelf) => {
						const floor = shelf ? 246 : 124;
						return (
							<g key={floor}>
								{books.map(({ x, w, h, fill, bands }) => (
									<g key={x}>
										<path d={`M${x} ${floor}v${-h}h${w}v${h}Z`} fill={fill} />
										<path
											d={`M${x + 1.5} ${floor}v${-h}`}
											stroke="#fff"
											opacity=".12"
											strokeWidth="1.5"
										/>
										{bands ? (
											<path
												d={`M${x} ${floor - h + 9}h${w}M${x} ${floor - h + 13}h${w}M${x} ${floor - 12}h${w}`}
												stroke="#c79a4e"
												strokeWidth="1.2"
											/>
										) : null}
									</g>
								))}
								<path d={`M262 ${floor}H456v8H262Z`} fill="#54361f" />
							</g>
						);
					})}
					<path d="M256 0H264V257H256Z" fill="#54361f" />
				</Sheet>
				<i className="card" />
			</>
		),
		front: <div className="glow" />,
	},
	boho: {
		back: (
			<Sheet>
				<g className="rug">
					<path d="M286 40H440V222H286Z" fill="#c8643f" />
					<path d="M286 52H440V62H286ZM286 200H440V210H286Z" fill="#f3e3cf" />
					<path d="M286 66H440V84H286ZM286 178H440V196H286Z" fill="#7d8f69" />
					<path
						d={`M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 68 : 82}`).join("L")}M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 180 : 194}`).join("L")}`}
						fill="none"
						stroke="#f3e3cf"
						strokeWidth="2.6"
					/>
					{[0, 1, 2, 3].map((i) => (
						<path
							key={i}
							d={`M${305.5 + i * 38.5} 92l19 39l-19 39l-19-39Z`}
							fill={i % 2 ? "#e3a857" : "#8c3b25"}
						/>
					))}
					{[0, 1, 2, 3].map((i) => (
						<path
							key={i}
							d={`M${305.5 + i * 38.5} 110l10 21l-10 21l-10-21Z`}
							fill="#f3e3cf"
						/>
					))}
					<path
						d={Array.from(
							{ length: 26 },
							(_, i) =>
								`M${289 + i * 6} 222v${i % 2 ? 13 : 16}M${289 + i * 6} 40v-7`,
						).join("")}
						stroke="#a9512f"
						strokeWidth="2"
					/>
				</g>
				<g
					className="sunny"
					fill="none"
					stroke="#c8643f"
					strokeWidth="2"
					strokeLinecap="round"
				>
					<circle cx="236" cy="54" r="7" fill="#e3a857" />
					<path
						d={Array.from({ length: 12 }, (_, i) => {
							const [a, b] = at(236, 54, 11, i * 30);
							const [c, d] = at(236, 54, i % 2 ? 15 : 18, i * 30);
							return `M${a} ${b}L${c} ${d}`;
						}).join("")}
					/>
				</g>
				<path
					d="M266 257Q262 222 246 206M264 240Q252 236 246 226M264 232Q272 224 272 212M258 218Q258 206 264 200"
					fill="none"
					stroke="#7d8f69"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					<pattern
						id="sty-weave"
						width="12"
						height="12"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H12V12H0Z" fill="#fff6e8" />
						<path
							d="M0 4L3 0L6 4L9 0L12 4M0 10H12"
							fill="none"
							stroke="#8c3b25"
							strokeWidth="1.8"
						/>
					</pattern>
				</defs>
			</Kite>
		),
	},
	wabi: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-dry" x="-10%" y="-10%" width="120%" height="120%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".035 .3"
							numOctaves="3"
							seed="2"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="11" />
					</filter>
				</svg>
				<Sheet>
					<g
						filter="url(#sty-dry)"
						fill="none"
						stroke="#5a5046"
						strokeLinecap="round"
					>
						<path
							className="enso"
							pathLength={1}
							d="M330 216A90 90 0 1 1 398 209"
							strokeWidth="11"
						/>
						<path
							className="enso"
							pathLength={1}
							d="M334 210A84 84 0 1 1 392 204"
							strokeWidth="3"
							opacity=".6"
						/>
					</g>
				</Sheet>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="k-tail" d={TAIL} />
					{BOWS.map((y) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y})`}
						/>
					))}
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					<path
						className="gold"
						d="M-22 -40L-14 -26L-20 -14L-6 -4L-12 14L2 26L-3 46M-14 -26L4 -30L10 -18L30 -12M-6 -4L12 4L18 18M10 -18L14 -38"
					/>
				</g>
			</svg>
		),
		front: <i className="noise" />,
	},
	steam: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-brass" x2=".5" y2="1">
						<stop stopColor="#f6d98b" />
						<stop offset=".5" stopColor="#b57b2c" />
						<stop offset="1" stopColor="#6e4313" />
					</linearGradient>
					<linearGradient id="sty-copper" x2="0" y2="1">
						<stop stopColor="#7a3414" />
						<stop offset=".35" stopColor="#f0a274" />
						<stop offset="1" stopColor="#5e240c" />
					</linearGradient>
				</defs>
				<path d="M0 240H456V252H0Z" fill="url(#sty-copper)" />
				<path
					d="M60 236h10v20h-10ZM246 236h10v20h-10ZM420 236h10v20h-10Z"
					fill="url(#sty-brass)"
				/>
				<g fill="url(#sty-brass)">
					<Gear x={362} y={132} r={88} teeth={24} className="slow" />
					<Gear x={278} y={212} r={34} teeth={11} className="back" />
					<Gear x={440} y={222} r={38} teeth={12} className="back" />
					<Gear x={284} y={56} r={20} teeth={8} className="" />
				</g>
				<circle cx="362" cy="132" r="62" fill="#20130a" opacity=".85" />
				<g transform="translate(432 74)">
					<circle r="19" fill="url(#sty-brass)" />
					<circle r="14.5" fill="#f3e6c6" />
					<path
						d="M-10 4L-7.5 3M-8-7L-6-5M0-11V-8M8-7L6-5M10 4L7.5 3"
						stroke="#3a2210"
						strokeWidth="1.4"
					/>
					<path
						className="needle"
						d="M0 3V-9"
						stroke="#a3271a"
						strokeWidth="1.8"
					/>
					<circle r="2" fill="#3a2210" />
				</g>
			</Sheet>
		),
		front: (
			<>
				<i className="puff" />
				<i className="puff late" />
			</>
		),
	},
	indus: {
		back: (
			<>
				<i className="cast" />
				<Sheet>
					<path
						className="joint"
						d="M0 156H456M286 38V156M250 156V243M400 156V243"
					/>
					<g className="ties">
						{[
							[272, 52],
							[300, 52],
							[236, 229],
							[264, 229],
							[386, 229],
							[414, 229],
						].map(([x, y]) => (
							<circle key={`${x} ${y}`} cx={x} cy={y} r="2.600" />
						))}
					</g>
				</Sheet>
				<i className="hazard" />
				<i className="beam" />
				<Sheet>
					<g className="bolts">
						{[9, 447].flatMap((x) =>
							[15, 27].map((y) => (
								<path
									key={`${x} ${y}`}
									d="M-3 0L-1.500 -2.600H1.500L3 0L1.500 2.600H-1.500Z"
									transform={`translate(${x} ${y})`}
								/>
							)),
						)}
					</g>
				</Sheet>
			</>
		),
		kite: (
			<svg className="rig" viewBox="0 0 172 206" aria-hidden="true">
				<defs>
					{[
						["a", "#ffc928", "#dd9a06"],
						["b", "#5d6368", "#2d3134"],
					].map(([name, light, dark]) => (
						<linearGradient
							key={name}
							id={`sty-plate-${name}`}
							gradientUnits="userSpaceOnUse"
							x1="-30"
							y1="-60"
							x2="30"
							y2="60"
						>
							<stop stopColor={light} />
							<stop offset="1" stopColor={dark} />
						</linearGradient>
					))}
				</defs>
				<g className="swing">
					<path className="hanger" d="M90 1H106L102 8H94Z" />
					<path className="chain wide" d="M98 6V22" />
					<path className="chain" d="M98 5V22" />
					<path
						className="hook"
						d="M98 21V28M98 28C106 29 107 40 98 40C93 40 91 37 91.500 34"
					/>
					<g transform="translate(98 100)">
						<path className="k-tail" d="M0 60Q12 68 0 76T0 94" />
						{[76, 94].map((y, i) => (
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
						<path className="k-spar" d="M0 -64V60M-46 -14H46" />
						<path className="k-edge" d={EDGE} />
						<g className="rivets">
							{RIVETS.map(([x, y]) => (
								<circle key={`${x} ${y}`} cx={x} cy={y} r="1.700" />
							))}
						</g>
					</g>
				</g>
			</svg>
		),
	},
	grunge: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-worn" x="-5%" y="-5%" width="110%" height="110%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".09"
							numOctaves="3"
							seed="8"
							result="n"
						/>
						<feDisplacementMap
							in="SourceGraphic"
							in2="n"
							scale="2.4"
							result="rough"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -13 8.7"
							result="holes"
						/>
						<feComposite in="rough" in2="holes" operator="in" />
					</filter>
				</svg>
				<Sheet>
					<path
						d="M270 30L300 34L330 28L372 35L410 29L446 34L440 90L448 140L441 196L446 238L400 232L360 240L318 233L276 239L280 180L272 120L279 74Z"
						fill="#cfc6b2"
					/>
					<circle
						cx="312"
						cy="196"
						r="27"
						fill="none"
						stroke="#6b4a2a"
						strokeWidth="4"
						opacity=".5"
						filter="url(#sty-worn)"
					/>
					<g fill="#100f0e">
						{DIRT.spots.map(([x, y, r]) => (
							<circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
						))}
					</g>
				</Sheet>
			</>
		),
		front: (
			<>
				<Sheet className="sheet scratches">
					<path d={DIRT.scratches} />
				</Sheet>
				<i className="strip" />
				<i className="noise" />
			</>
		),
	},
	construct: {
		back: (
			<Sheet>
				<circle cx="370" cy="116" r="78" fill="#c9211e" />
				<path
					d="M222 257L456 74V122L290 257Z"
					fill="#17130f"
					className="beam"
				/>
				<path
					d="M322 257L456 150V170L348 257Z"
					fill="#c9211e"
					className="beam late"
				/>
				<path
					d="M372 257L456 190V198L384 257Z"
					fill="#17130f"
					className="beam"
				/>
				<path d="M250 40L292 62L266 98Z" fill="#17130f" className="beam late" />
				<g stroke="#17130f" strokeWidth="2.400">
					<path d="M412 58L430 44M418 66L448 43M428 71L460 46" />
				</g>
			</Sheet>
		),
	},
	stijl: {
		back: (
			<Sheet>
				<path d="M262 40H456V257H262Z" fill="#fbfaf4" />
				<g className="fields">
					<path d="M0 0H12V40H0Z" fill="#e3261b" />
					<path d="M262 40H300V88H262Z" fill="#f6c915" />
					<path d="M422 172H456V257H422Z" fill="#e3261b" />
					<path d="M262 210H300V257H262Z" fill="#1747a6" />
					<path d="M0 236H168V257H0Z" fill="#f6c915" />
				</g>
				<path
					d="M0 40H456M262 40V257M300 40V257M262 88H300M262 210H300M422 40V257M422 172H456M0 236H262M168 236V257M422 102H456"
					stroke="#111"
					strokeWidth="6"
					fill="none"
				/>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g stroke="#111" strokeWidth="3.600">
					<path d="M91 140V204" />
					<path d="M79 154H103V163H79Z" fill="#e3261b" />
					<path d="M79 173H103V182H79Z" fill="#f6c915" />
					<path d="M79 192H103V201H79Z" fill="#1747a6" />
					{QUARTERS.map(([d, fill]) => (
						<path key={fill} d={d} fill={fill} />
					))}
				</g>
			</svg>
		),
	},
	op: {
		back: (
			<Sheet>
				<path d={CHECKS[0]} fill="#000" />
				<clipPath id="sty-ball">
					<circle cx="360" cy="136" r="92" />
				</clipPath>
				<circle cx="360" cy="136" r="92" fill="#fff" />
				<g clipPath="url(#sty-ball)">
					<path className="swell" d={CHECKS[1]} fill="#000" />
				</g>
				<path d="M0 0H456V40H0ZM0 0H256V257H0Z" fill="#fff" />
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<defs>
					{[
						["a", 0],
						["b", 90],
					].map(([name, turn]) => (
						<pattern
							key={name}
							id={`sty-ray-${name}`}
							width="5"
							height="5"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<path d="M0 0H5V5H0Z" fill="#fff" />
							<path d="M0 0H2.500V5H0Z" fill="#000" />
						</pattern>
					))}
				</defs>
				<g transform={POSE}>
					<path className="gap" d={EDGE} />
					<path className="gap thin" d={TAIL} />
					<KiteShape />
				</g>
			</svg>
		),
	},
	surreal: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-dusk" x2="0" y2="1">
						<stop stopColor="#7fb0b8" />
						<stop offset=".42" stopColor="#cfd9c6" />
						<stop offset=".68" stopColor="#f6dcae" />
					</linearGradient>
					<linearGradient id="sty-dune" x2="0" y2="1">
						<stop stopColor="#e0b071" />
						<stop offset="1" stopColor="#a8683a" />
					</linearGradient>
					<linearGradient id="sty-stone" x1="1" x2="0" y2="1">
						<stop stopColor="#e6dfcf" />
						<stop offset="1" stopColor="#5f5a58" />
					</linearGradient>
					<linearGradient id="sty-day" x2="0" y2="1">
						<stop stopColor="#2f78c4" />
						<stop offset="1" stopColor="#bfe0f3" />
					</linearGradient>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-dusk)" />
				<path
					d="M222 226L256 186L286 160L306 168L340 150L372 170L456 162V200Z"
					fill="#a99a9c"
				/>
				<path
					d="M-4 248C120 247 196 242 236 214S312 184 456 182V257H-4Z"
					fill="url(#sty-dune)"
				/>
				{/* The shadow of the kite, far too long. */}
				<path
					d="M456 236L380 220L318 232L388 240Z"
					fill="#5a2f22"
					opacity=".45"
				/>
				{/* A door that leads to a day somewhere else. */}
				<path
					d="M298 212L252 226L262 231L318 216Z"
					fill="#5a2f22"
					opacity=".5"
				/>
				<path d="M286 142H318V214H286Z" fill="#7a4a2c" />
				<path d="M290 146H314V213H290Z" fill="url(#sty-day)" />
				<path d="M290 190q6-7 12 0t12-2V200H290Z" fill="#fff" opacity=".9" />
				<path d="M286 142L272 150V220L286 214Z" fill="#96603a" />
				<path
					d="M283 150L275 155V178L283 176ZM283 183L275 186V210L283 207Z"
					fill="#7a4a2c"
				/>
				<circle cx="275.500" cy="182" r="1.400" fill="#f3d489" />
				{/* A stone that has let go of the ground. */}
				<ellipse
					cx="428"
					cy="222"
					rx="22"
					ry="4"
					fill="#5a2f22"
					opacity=".45"
				/>
				<g className="adrift">
					<path
						d="M404 184Q400 170 414 164Q428 156 442 164Q454 172 450 184Q444 196 426 196Q408 196 404 184Z"
						fill="url(#sty-stone)"
					/>
					<path
						d="M414 172q8-6 14-4M438 180q4 4-2 9"
						stroke="#5f5a58"
						strokeWidth=".9"
						fill="none"
					/>
					{/* One cypress still grows on it. */}
					<path d="M426 165V158" stroke="#4a3a34" strokeWidth="1.600" />
					<path
						d="M426 134Q433 150 430 160H422Q419 150 426 134Z"
						fill="#3d5648"
					/>
				</g>
				<path d="M272 62a13 13 0 1 0 12 19a11 11 0 1 1-12-19Z" fill="#fff8e2" />
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<clipPath id="sty-window">
					<path d={EDGE} transform={POSE} />
				</clipPath>
				<g clipPath="url(#sty-window)">
					<path d="M30 0H160V150H30Z" fill="url(#sty-day)" />
					<g className="passing" fill="#fff">
						<path d="M56 58a9 9 0 0 1 16-6a11 11 0 0 1 21 3a7 7 0 0 1 1 14H60a6 6 0 0 1-4-11Z" />
						<path d="M94 34a7 7 0 0 1 12-4a8 8 0 0 1 16 2a6 6 0 0 1 0 11H98a5 5 0 0 1-4-9Z" />
						<path d="M84 98a8 8 0 0 1 14-5a10 10 0 0 1 19 3a6 6 0 0 1 1 12H88a5 5 0 0 1-4-10Z" />
					</g>
				</g>
				<g transform={POSE}>
					<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
					<path className="k-spar" d="M0 -64V60M-46 -14H46" />
					<path className="k-edge" d={EDGE} />
					<path className="k-tail" d={TAIL} />
					{BOWS.map((y, i) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
						/>
					))}
				</g>
			</svg>
		),
	},
	impress: {
		back: (
			<Sheet className="sheet brushed">
				{HARBOR.map(([ink, d], i) => (
					<path
						key={ink}
						className={i % 3 ? undefined : "shimmer"}
						d={d}
						stroke={ink}
					/>
				))}
			</Sheet>
		),
		kite: (
			<svg className="k brushed" viewBox="0 0 172 206" aria-hidden="true">
				{KITE_STROKES.map(([ink, d]) => (
					<path key={ink} d={d} stroke={ink} />
				))}
				<g transform={POSE}>
					<path
						d="M0 -62V58M-44 -14H44"
						stroke="#5a2f6a"
						strokeWidth="1.600"
						strokeDasharray="9 2"
					/>
				</g>
			</svg>
		),
	},
	point: {
		back: (
			<Sheet className="sheet dotted">
				{RIVERSIDE.map(([ink, d], i) => (
					<path
						key={ink}
						className={i % 4 ? undefined : "shimmer"}
						d={d}
						stroke={ink}
					/>
				))}
			</Sheet>
		),
		kite: (
			<svg className="k dotted" viewBox="0 0 172 206" aria-hidden="true">
				{KITE_DOTS.map(([ink, d]) => (
					<path key={ink} d={d} stroke={ink} />
				))}
			</svg>
		),
	},
	aero: {
		back: (
			<>
				<Sheet>
					<defs>
						<linearGradient id="sty-noon" x2="0" y2="1">
							<stop stopColor="#1583d8" />
							<stop offset=".5" stopColor="#7fd0f7" />
							<stop offset=".8" stopColor="#e2f8ff" />
						</linearGradient>
						<linearGradient id="sty-lawn" x2="0" y2="1">
							<stop stopColor="#c5ee4d" />
							<stop offset=".4" stopColor="#5fc22e" />
							<stop offset="1" stopColor="#1f8a1f" />
						</linearGradient>
						<linearGradient id="sty-lagoon" x2="0" y2="1">
							<stop stopColor="#7fe6f7" stopOpacity=".95" />
							<stop offset="1" stopColor="#0a86cf" />
						</linearGradient>
						<radialGradient id="sty-flare">
							<stop stopColor="#fff" />
							<stop offset=".25" stopColor="#fff" stopOpacity=".75" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</radialGradient>
						<radialGradient id="sty-bubble" cx=".5" cy=".5" r=".5">
							<stop offset=".55" stopColor="#fff" stopOpacity=".05" />
							<stop offset=".9" stopColor="#d5f6ff" stopOpacity=".5" />
							<stop offset="1" stopColor="#fff" stopOpacity=".95" />
						</radialGradient>
						{[
							["a", "#ffb43a", "#f26a00"],
							["b", "#b6ec4a", "#3f9e14"],
						].map(([name, light, dark]) => (
							<linearGradient
								key={name}
								id={`sty-candy-${name}`}
								x2=".4"
								y2="1"
							>
								<stop stopColor={light} />
								<stop offset="1" stopColor={dark} />
							</linearGradient>
						))}
					</defs>
					<path d="M0 0H456V257H0Z" fill="url(#sty-noon)" />
					<circle cx="292" cy="74" r="74" fill="url(#sty-flare)" />
					<path
						d="M0 150C120 60 250 190 456 60M0 164C130 84 260 196 456 80M0 176C130 110 270 200 456 98"
						fill="none"
						stroke="#fff"
						strokeOpacity=".5"
						strokeWidth="1.200"
					/>
					<path
						className="drift"
						d="M396 178a14 14 0 0 1 27-6a11 11 0 0 1 17 10h-49a6 6 0 0 1 5-4Z"
						fill="#fff"
						fillOpacity=".9"
					/>
					<path d="M190 257Q300 170 456 214V257Z" fill="url(#sty-lawn)" />
					<path
						d="M190 257Q300 170 456 214L456 220Q300 180 206 257Z"
						fill="#fff"
						fillOpacity=".45"
					/>
					<path
						d="M0 244Q110 226 230 242T456 236V257H0Z"
						fill="url(#sty-lagoon)"
					/>
					<path
						d="M0 244Q110 226 230 242T456 236"
						fill="none"
						stroke="#fff"
						strokeOpacity=".9"
						strokeWidth="1.600"
					/>
				</Sheet>
				<Sheet>
					{[
						[284, 196, 13],
						[308, 172, 7],
						[438, 116, 10],
						[424, 226, 8],
						[266, 226, 6],
						[448, 160, 5],
					].map(([x, y, r], i) => (
						<g
							key={x}
							className="bubble"
							style={{ "--i": i } as React.CSSProperties}
						>
							<circle cx={x} cy={y} r={r} fill="url(#sty-bubble)" />
							<ellipse
								cx={x - r * 0.3}
								cy={y - r * 0.48}
								rx={r * 0.36}
								ry={r * 0.2}
								fill="#fff"
								transform={`rotate(-28 ${x - r * 0.3} ${y - r * 0.48})`}
							/>
						</g>
					))}
				</Sheet>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<KiteShape />
					<path className="gel" d="M0 -60L41 -15Q6 -2 -28 4L-42 -14Z" />
				</g>
			</svg>
		),
	},
	luxe: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-satin" x2="1" y2=".8">
						<stop stopColor="#3b3732" />
						<stop offset=".45" stopColor="#1a1816" />
						<stop offset="1" stopColor="#100f0e" />
					</linearGradient>
					<linearGradient id="sty-satin-b" x1="1" x2="0" y2="1">
						<stop stopColor="#2b2825" />
						<stop offset=".6" stopColor="#141210" />
						<stop offset="1" stopColor="#0c0b0a" />
					</linearGradient>
				</defs>
				<path
					d="M22 40H434"
					stroke="#d8bf94"
					strokeOpacity=".28"
					strokeWidth=".6"
				/>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<KiteShape />
					<path className="glimmer" d={EDGE} pathLength={1} />
				</g>
			</svg>
		),
	},
	solar: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-morning" x2="0" y2="1">
						<stop stopColor="#bfe6e4" />
						<stop offset=".55" stopColor="#fdf3c9" />
						<stop offset="1" stopColor="#e6f0b0" />
					</linearGradient>
					<linearGradient id="sty-tower" x2="1">
						<stop stopColor="#fffdf4" />
						<stop offset="1" stopColor="#dfe3cd" />
					</linearGradient>
					<pattern
						id="sty-cells"
						width="8"
						height="8"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H8V8H0Z" fill="#1f5f8a" />
						<path d="M0 0V8M0 0H8" stroke="#a9dcf0" strokeWidth="1.100" />
					</pattern>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-morning)" />
				<circle cx="296" cy="84" r="24" fill="#ffd45c" />
				<circle cx="296" cy="84" r="34" fill="#ffd45c" opacity=".25" />
				<path
					d="M170 252C240 244 262 194 350 194T470 180V257H170Z"
					fill="#a9d487"
				/>
				<g transform="translate(276 142) scale(.8)">
					<path d="M-1.500 0L-2.600 90H2.600L1.500 0Z" fill="#fffdf4" />
					<g className="mill" fill="#fffdf4" stroke="#c9d3b8" strokeWidth=".4">
						{[0, 120, 240].map((turn) => (
							<path
								key={turn}
								d="M0 0C3-8 3-20 0-31C-2-20-2-8 0 0Z"
								transform={`rotate(${turn})`}
							/>
						))}
					</g>
					<circle r="2.400" fill="#e0a52c" />
				</g>
				{/* Round towers with a garden on every floor. */}
				<path
					d="M306 257V188Q306 172 322 172T338 188V257Z"
					fill="url(#sty-tower)"
				/>
				<path
					d="M340 257V204Q340 180 366 180T392 204V257Z"
					fill="url(#sty-tower)"
				/>
				<path
					d="M394 257V176Q394 156 412 156T430 176V257Z"
					fill="url(#sty-tower)"
				/>
				<g fill="#7fb8c9">
					<path d="M312 196h6v9h-6ZM326 196h6v9h-6ZM312 218h6v9h-6ZM326 218h6v9h-6ZM349 206h8v11h-8ZM375 206h8v11h-8ZM362 206h8v11h-8ZM400 178h6v10h-6ZM418 178h6v10h-6ZM400 204h6v10h-6ZM418 204h6v10h-6Z" />
				</g>
				<Bush x={322} y={174} s={1.05} />
				<Bush x={366} y={182} s={1.5} />
				<Bush x={412} y={158} s={1.1} />
				<Bush x={322} y={215} s={0.9} />
				<Bush x={412} y={201} s={1} />
				<Bush x={350} y={230} s={1} />
				<Bush x={382} y={231} s={1} />
				<path
					d="M262 228L298 216L304 232L268 245Z"
					fill="url(#sty-cells)"
					stroke="#fffdf4"
					strokeWidth="1.600"
				/>
				<path d="M283 238V257" stroke="#fffdf4" strokeWidth="3" />
				<path d="M-4 249Q120 232 250 247T460 240V260H-4Z" fill="#4fa352" />
				<g className="nod" fill="#2f7d43">
					<path d="M436 257C428 236 434 218 450 208C454 226 450 244 436 257ZM436 257C420 250 410 238 410 224C424 228 434 240 436 257Z" />
				</g>
			</Sheet>
		),
	},
	noir: {
		back: (
			<>
				<div className="blind" />
				<Sheet>
					<g
						className="cast"
						fill="#000"
						opacity=".82"
						transform="translate(398 146) rotate(24) scale(1.18)"
					>
						<path d={EDGE} />
						<path d={TAIL} fill="none" stroke="#000" strokeWidth="3" />
					</g>
					{/* A man in a hat, with his back to the light. */}
					<g fill="#050505">
						<path d="M250 257C250 226 262 214 278 210L282 202H294L298 210C314 214 326 226 326 257Z" />
						<path d="M279 206C275 196 276 188 281 184H296C300 190 300 200 296 206Q288 211 279 206Z" />
						<path d="M264 187Q288 178 312 187Q314 191 308 191Q288 186 268 191Q262 191 264 187Z" />
						<path d="M275 186C275 172 279 168 288 171C297 168 301 172 301 186Q288 181 275 186Z" />
					</g>
					<path
						d="M301 173C303 180 312 184 312 187M296 206L299 211C313 215 323 226 325 246M299 191Q300 198 297 203"
						fill="none"
						stroke="#e9e9e9"
						strokeWidth="1.300"
						strokeLinecap="round"
					/>
				</Sheet>
			</>
		),
		front: <div className="drizzle" />,
	},
	zine: {
		back: (
			<>
				<Sheet>
					<defs>
						<pattern
							id="sty-toner"
							width="4"
							height="4"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(38)"
						>
							<path d="M0 0H4V4H0Z" fill="#fff" />
							<circle cx="2" cy="2" r="1.350" fill="#0c0c0c" />
						</pattern>
						<filter id="sty-copied" x="-5%" y="-5%" width="110%" height="110%">
							<feTurbulence
								type="fractalNoise"
								baseFrequency=".5"
								numOctaves="2"
								seed="2"
								result="n"
							/>
							<feColorMatrix
								in="n"
								values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.050"
							/>
							<feComposite in2="SourceAlpha" operator="in" result="specks" />
							<feMerge>
								<feMergeNode in="SourceGraphic" />
								<feMergeNode in="specks" />
							</feMerge>
						</filter>
					</defs>
					<path
						className="xerox"
						filter="url(#sty-copied)"
						d="M276 44L442 38L449 236L397 241L340 236L271 243Z"
						fill="#0c0c0c"
					/>
					<path d="M284 60L436 54L441 110L282 118Z" fill="url(#sty-toner)" />
					<path d="M283 190L441 180L444 230L279 236Z" fill="#fff" />
					<path
						d="M290 200H410M290 207H432M290 214H396M290 221H424M290 228H372"
						stroke="#0c0c0c"
						strokeWidth="2.400"
						strokeDasharray="17 3 9 4 22 3"
					/>
				</Sheet>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="cutout" d="M-4 -78L56 -18L10 72L-14 70L-58 -12Z" />
					<KiteShape />
				</g>
			</svg>
		),
		front: (
			<>
				<Sheet>
					<g
						className="marker"
						fill="none"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M301 66C286 118 330 184 372 180S444 118 428 74S330 22 296 84" />
						<path d="M258 176L270 188M270 175L258 189" />
					</g>
					<g stroke="#8d949c" strokeWidth="2.400" fill="none">
						<path d="M280 52L292 48M428 46L440 47" />
					</g>
					{/* A safety pin. */}
					<g
						fill="none"
						stroke="#c9ced4"
						strokeWidth="2.200"
						strokeLinecap="round"
						transform="translate(414 214) rotate(-24)"
					>
						<path
							d="M-14 -3H16A4.500 4.500 0 1 1 16 4L-16 4"
							stroke="#6f767e"
							strokeWidth="3.600"
						/>
						<path d="M-14 -3H16A4.500 4.500 0 1 1 16 4L-16 4" />
						<path d="M-13 -5Q-21 -6 -21 .5T-14 6" strokeWidth="5" />
					</g>
				</Sheet>
				<i className="noise" />
			</>
		),
	},
	japandi: {
		back: (
			<>
				<i className="slats" />
				<Sheet>
					<defs>
						<radialGradient id="sty-lamp" cx=".45" cy=".4">
							<stop stopColor="#fffdf6" />
							<stop offset="1" stopColor="#f0e2c6" />
						</radialGradient>
						<linearGradient id="sty-oak" x2="0" y2="1">
							<stop stopColor="#cda878" />
							<stop offset="1" stopColor="#b08a5a" />
						</linearGradient>
					</defs>
					<path d="M288 0V38" stroke="#4c4238" strokeWidth=".9" />
					<ellipse cx="288" cy="66" rx="30" ry="27" fill="url(#sty-lamp)" />
					<path
						d="M260 56Q288 62 316 56M258 66Q288 73 318 66M261 77Q288 84 315 77M270 45Q288 49 306 45M270 87Q288 92 306 87"
						fill="none"
						stroke="#d5c19a"
						strokeWidth=".8"
					/>
					{/* A low bench, a vase and one branch. */}
					<path d="M0 240H456V257H0Z" fill="#d3c4ab" />
					<path d="M250 214H456V222H250Z" fill="url(#sty-oak)" />
					<path d="M262 222H270V246H262ZM438 222H446V246H438Z" fill="#a07b4c" />
					<g
						className="twig"
						fill="none"
						stroke="#5a4a3a"
						strokeLinecap="round"
					>
						<path
							d="M287 190C286 164 292 146 282 122M288 172C296 160 306 156 312 142M286 148C278 142 272 140 268 130"
							strokeWidth="1.400"
						/>
						<g fill="#7f8a6a" stroke="none">
							{[
								[282, 122, -10],
								[285, 134, 60],
								[312, 142, 30],
								[303, 155, 90],
								[268, 130, -40],
								[277, 142, -80],
								[288, 158, -70],
							].map(([x, y, turn]) => (
								<path
									key={x}
									d="M0 0C-5-4-4-10 0-14C4-10 5-4 0 0Z"
									transform={`translate(${x} ${y}) rotate(${turn})`}
								/>
							))}
						</g>
					</g>
					<path
						d="M281 188H293C292 194 300 198 300 206Q299 214 294 214H280Q275 214 274 206C274 198 282 194 281 188Z"
						fill="#3f3a35"
					/>
				</Sheet>
				<i className="window" />
			</>
		),
	},
	coquette: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-tulle"
						width="12"
						height="12"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0 0H12V12H0Z" fill="#fde3eb" />
						<circle cx="6" cy="6" r="1.300" fill="#fff" />
					</pattern>
					<linearGradient id="sty-silk" x2=".7" y2="1">
						<stop stopColor="#ffe1ea" />
						<stop offset=".45" stopColor="#f9a9c2" />
						<stop offset=".6" stopColor="#ffd3df" />
						<stop offset="1" stopColor="#ee86a8" />
					</linearGradient>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-tulle)" />
				{/* Lace along the menu. */}
				<path d="M0 0H456V38H0Z" fill="#fff" />
				<path
					d={scallops(-2, 38, 33, 7)}
					fill="#fff"
					stroke="#f3b6c8"
					strokeWidth=".7"
				/>
				<path
					d={Array.from(
						{ length: 33 },
						(_, i) =>
							`M${5 + i * 14} 41h0M${2 + i * 14} 38h0M${8 + i * 14} 38h0`,
					).join("")}
					stroke="#f3a5bc"
					strokeWidth="1.700"
					strokeLinecap="round"
				/>
				{/* An oval with a lace edge. */}
				<g>
					{Array.from({ length: 34 }, (_, i) => {
						const a = (i / 34) * Math.PI * 2;
						const [x, y] = [358 + Math.cos(a) * 76, 148 + Math.sin(a) * 90];
						return (
							<circle
								key={x + y}
								cx={x.toFixed(1)}
								cy={y.toFixed(1)}
								r="8.600"
								fill="#fff"
								stroke="#f3b6c8"
								strokeWidth=".7"
							/>
						);
					})}
					<ellipse cx="358" cy="148" rx="77" ry="91" fill="#fff" />
					<ellipse
						cx="358"
						cy="148"
						rx="79"
						ry="93"
						fill="none"
						stroke="#f3a5bc"
						strokeWidth="2"
						strokeDasharray="0 7.400"
						strokeLinecap="round"
					/>
					<ellipse
						cx="358"
						cy="148"
						rx="69"
						ry="83"
						fill="#ffeef3"
						stroke="#f3b6c8"
						strokeWidth=".8"
					/>
				</g>
				<Rose x={300} y={214} r={10} />
				<Rose x={316} y={229} r={12} />
				<Rose x={416} y={214} r={11} />
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
					<path className="k-tail" d={TAIL} />
					{PANELS.map((d, i) => (
						<path key={d} className={`k-p k${i + 1}`} d={d} />
					))}
					<path className="pearls" d={EDGE} />
					<Ribbon x={0} y={-14} s={0.62} />
					{BOWS.map((y, i) => (
						<Ribbon key={y} x={0} y={y} s={0.42} turn={i % 2 ? 18 : -18} />
					))}
				</g>
			</svg>
		),
		front: (
			<Sheet>
				<Ribbon x={358} y={56} s={0.95} className="nod" />
				<path className="string" d="M206 246Q240 260 274 240" />
			</Sheet>
		),
	},
};
