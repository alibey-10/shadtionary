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
import { type Art, at, dice, Sheet } from "./style-parts";
import { VOXEL, voxels, type World } from "./style-voxel";

/** The drawings of styles that were made on a screen, for a screen. */

/* ---------- Voxel ---------- */
const CUBES = [
	["", "", ""],
	["#7ccf4f", "#5aa838", "#478f2c"], // grass
	["#b07a4a", "#8f5f38", "#754b2b"], // earth
	["#5cc3f2", "#3a9fd6", "#2b86bd"], // water
	["#8a5a34", "#6d4526", "#57361d"], // trunk
	["#3f9e4d", "#2f8340", "#256c34"], // leaves
	["#ff7a5c", "#e8503a", "#c93d2b"], // red
	["#ffe07a", "#ffc93c", "#eaa91f"], // yellow
	["#fff", "#dcecf7", "#c3dcee"], // cloud
	["#f4e2b0", "#e0c98d", "#cdb474"], // sand
];

const Voxels = ({
	x,
	y,
	world,
	children,
	className,
}: {
	x: number;
	y: number;
	world: ReturnType<typeof voxels>;
	children?: React.ReactNode;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) scale(${VOXEL.join(" ")})`}>
		<g className={className}>
			{world.map(({ color, side, d }) => (
				<path
					key={`${color} ${side}`}
					d={d}
					fill={CUBES[color][side]}
					stroke={CUBES[color][side]}
					strokeWidth=".12"
				/>
			))}
			{children}
		</g>
	</g>
);

const inBall = (x: number, y: number, z: number, r: number) =>
	x * x + y * y + z * z < r * r;

const ISLAND = voxels(
	(x, y, z) => {
		const far = Math.hypot(x - 7.5, y - 7.5) + Math.sin(x * 1.7 + y) * 0.6;
		if (z < 5) {
			if (far > 4.6 + z * 0.85) return 0;
			if (z < 4) return z === 3 && far > 6 ? 1 : 2;
			const pond = Math.hypot(x - 10, y - 9);
			return pond < 2.9 ? 3 : pond < 4 ? 9 : 1;
		}
		// Two trees and a few flowers.
		for (const [tx, ty, tall] of [
			[3, 11, 4],
			[5, 4, 3],
		]) {
			if (x === tx && y === ty && z < 5 + tall) return 4;
			if (inBall(x - tx, y - ty, z - 5 - tall, 2.3)) return 5;
		}
		if (z === 5)
			return (x === 12 && y === 5) || (x === 7 && y === 12)
				? 6
				: x === 8 && y === 3
					? 7
					: 0;
		return 0;
	},
	[16, 16, 13],
);

/** The kite stands upright, 13 cubes wide and 17 tall, with its tail below. */
const KITE_CUBES = voxels(
	(x, y, z) => {
		if (x > 1) return 0;
		const across = 6 - y;
		const up = z - 19;
		const wide = up > 0 ? 7 - up : 7 + up * 0.7;
		if (up > -10 && Math.abs(across) < wide) {
			if (across === 0 || up === 0) return x ? 8 : 0;
			return up > 0 === across > 0 ? 7 : 6;
		}
		if (up > -10 || x) return 0;
		const swing = Math.round(Math.sin(z * 0.9));
		if (across === swing) return 8;
		return z % 4 === 2 && Math.abs(across - swing) === 1 ? 6 : 0;
	},
	[2, 13, 27],
);

const CLOUD: World = (x, y, z) =>
	inBall(x - 3, y - 4, (z - 1) * 1.6, 3.2) ||
	inBall(x - 3, y - 8, (z - 1) * 1.3, 4) ||
	inBall(x - 3, y - 12, (z - 1) * 1.7, 3)
		? 8
		: 0;
const CLOUD_CUBES = voxels(CLOUD, [7, 16, 5]);

/* ---------- Anaglyph ---------- */
/** One drawing in both inks; `shift` is how near it is. */
const Twice = ({
	shift,
	children,
}: {
	shift: number;
	children: React.ReactNode;
}) => (
	<g style={{ "--d": `${shift}px` } as React.CSSProperties}>
		<g className="red">{children}</g>
		<g className="cyan">{children}</g>
	</g>
);
const HILLS = Array.from({ length: 9 }, (_, i) => {
	const y = 176 + i * i * 1.1;
	const points = Array.from({ length: 25 }, (_, j) => {
		const x = 244 + j * 9.4;
		const lift =
			Math.exp(-(((x - 330) / 70) ** 2)) * (34 - i * 3) +
			Math.sin(x / 34 + i) * 3;
		return `${x} ${(y - lift).toFixed(1)}`;
	});
	return `M${points.join("L")}`;
}).join("");

/* ---------- Liquid Glass ---------- */
/** The wallpaper: sharp ribbons, so that one can see the glass bend them. */
const Ribbons = () => (
	<g>
		<path d="M-60 -60H520V320H-60Z" fill="#1a1450" />
		<path
			d="M-60 170C60 60 150 250 280 120S420 20 520 -60V320H-60Z"
			fill="#3b2bb0"
		/>
		<path
			d="M-60 238C80 140 180 290 300 160S430 70 520 0V320H-60Z"
			fill="#7a2fd0"
		/>
		<path
			d="M150 320C210 260 260 270 320 190S440 120 520 60V320Z"
			fill="#e2368f"
		/>
		<path
			d="M220 320C270 280 300 270 350 214S450 160 520 120V320Z"
			fill="#ff7a3d"
		/>
		<path
			d="M290 320C330 290 350 270 390 238S470 200 520 180V320Z"
			fill="#ffc83d"
		/>
		<path
			d="M150 306C210 250 260 258 320 178S440 108 520 48M230 300C276 262 306 252 356 198S456 144 520 104"
			fill="none"
			stroke="#fff"
			strokeOpacity=".55"
			strokeWidth="2"
		/>
	</g>
);

/** Clear glass over the wallpaper. Its edge shows a squeezed picture. */
const Lens = ({
	id,
	x,
	y,
	bend,
	shape,
	className,
}: {
	id: string;
	x: number;
	y: number;
	/** How the picture is squeezed at the edge and enlarged in the middle. */
	bend: [edge: string, middle: string];
	shape: (inset: number) => React.ReactNode;
	className?: string;
}) => (
	<g className={className}>
		{[0, 1, 2].map((step) => (
			<g key={step}>
				<clipPath id={`${id}-${step}`}>{shape(step * 3.4)}</clipPath>
				<g clipPath={`url(#${id}-${step})`}>
					<g
						transform={`translate(${x} ${y}) scale(${bend[step ? 1 : 0]}) translate(${-x} ${-y})`}
					>
						<use href="#sty-ribbons" />
					</g>
				</g>
			</g>
		))}
		<g className="body">{shape(0)}</g>
		<g className="rim">{shape(0.6)}</g>
		<g className="rim in">{shape(4)}</g>
	</g>
);

/* ---------- Acid graphics ---------- */
/** A wire grid that is sucked in around a point. */
const BENT = (() => {
	const pull = (x: number, y: number) => {
		const dx = x - 362;
		const dy = y - 128;
		const far = Math.hypot(dx, dy);
		const k = 1 + 0.95 * Math.exp(-((far / 78) ** 2));
		const turn = 0.9 * Math.exp(-((far / 90) ** 2));
		const [c, s] = [Math.cos(turn), Math.sin(turn)];
		return `${(362 + (dx * c - dy * s) * k).toFixed(1)} ${(128 + (dx * s + dy * c) * k).toFixed(1)}`;
	};
	let d = "";
	for (let x = 270; x <= 500; x += 13)
		d += `M${Array.from({ length: 34 }, (_, i) => pull(x, i * 7 + 45)).join("L")}`;
	for (let y = 45; y <= 280; y += 13)
		d += `M${Array.from({ length: 34 }, (_, i) => pull(270 + i * 6.4, y)).join("L")}`;
	return d;
})();

/** A star of long thin thorns. */
const thorns = (r: number, points: number, waist: number) =>
	`M${Array.from({ length: points }, (_, i) => {
		const a = (i * 360) / points;
		const [x1, y1] = at(0, 0, i % 2 ? r * 0.55 : r, a);
		const [x2, y2] = at(0, 0, waist, a + 180 / points);
		const [x3, y3] = at(0, 0, i % 2 ? r : r * 0.55, a + 360 / points);
		return `${i ? "" : `${x1} ${y1}`}Q${x2} ${y2} ${x3} ${y3}`;
	}).join("")}Z`;

/* ---------- ASCII ---------- */
/** The whole picture in characters, 5 by 8 units each: sky, sun, kite and sea. */
const TYPED = [0, 1].map((beat) =>
	Array.from({ length: 27 }, (_, row) =>
		Array.from({ length: 40 }, (_, col) => {
			const x = (col + 0.5) * 4.3;
			const y = (row + 0.5) * 7.6;
			const on = kiteAt(x, y);
			if (on === 5) return "$";
			if (on) {
				const [left, right, above, below] = [
					kiteAt(x - 4.3, y),
					kiteAt(x + 4.3, y),
					kiteAt(x, y - 7.6),
					kiteAt(x, y + 7.6),
				].map((near) => near > 0 && near < 5);
				if (!left || !right) return !left === above ? "\\" : "/";
				if (!above || !below) return "=";
				if (kiteAt(x + 4.3, y) % 2 === 0 && on % 2) return "|";
				return ["", "@", "-", ":", beat && (col + row) % 5 === 0 ? "%" : "#"][
					on
				];
			}
			if (row > 20) {
				const swell = Math.sin(col * 0.55 + row * 1.9 + beat * 1.6);
				return swell > 0.5 ? "~" : swell > -0.2 ? "-" : row > 24 ? "=" : " ";
			}
			const sun = Math.hypot(x - 26, y - 34);
			if (sun < 17) return sun < 11 ? "O" : "o";
			if (sun < 30 && (col + row) % 3 === 0) return ".";
			const cloud =
				Math.hypot((x - 138) / 2.6, y - 128) < 8 ||
				Math.hypot((x - 24) / 2.4, y - 108) < 8;
			if (cloud) return "(::)"[col % 4];
			return (col * 13 + row * 29 + beat) % 31 === 0 ? "." : " ";
		})
			.join("")
			.trimEnd(),
	).join("\n"),
);

/* ---------- Glitch ---------- */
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

/* ---------- Tactical HUD ---------- */
/** Height lines of a map: rings that are bent the same way, inside each other. */
const contours = (x: number, y: number, r: number, seed: number) =>
	Array.from({ length: Math.floor(r / 11) }, (_, i) => {
		const size = r - i * 11;
		const points = Array.from({ length: 40 }, (_, j) => {
			const a = (j / 40) * Math.PI * 2;
			const bend =
				1 +
				0.16 * Math.sin(a * 2 + seed) +
				0.09 * Math.sin(a * 3 + seed * 2.3 + i * 0.12) +
				0.04 * Math.sin(a * 5 + seed);
			return `${(x + Math.cos(a) * size * bend * 1.3).toFixed(0)} ${(y + Math.sin(a) * size * bend).toFixed(0)}`;
		});
		return `M${points.join("L")}Z`;
	}).join("");

export const SCREENS: Record<string, Art> = {
	corp: {
		back: (
			<Sheet>
				<path
					d="M300 58C356 10 452 28 470 104S452 250 380 246S262 262 262 196S256 96 300 58Z"
					fill="#ded6ff"
				/>
				<path d="M250 246H456V257H250Z" fill="#3a2a8c" />
				<g transform="translate(-10 0)">
					<g className="nod" style={{ transformOrigin: "50% 100%" }}>
						<path
							d="M432 248C428 214 438 186 430 160"
							stroke="#1f9e8c"
							strokeWidth="4"
							fill="none"
							strokeLinecap="round"
						/>
						<path
							d="M432 206C414 206 404 194 404 180C422 180 432 190 432 206ZM433 222C450 220 460 206 458 192C442 194 434 206 433 222ZM430 180C416 178 410 166 412 154C426 156 432 168 430 180ZM430 168C444 164 448 152 444 140C432 146 428 156 430 168Z"
							fill="#1f9e8c"
						/>
					</g>
				</g>
				{/* The runner: a small head, a big body and very long limbs. */}
				<g className="runner" fill="none" strokeLinecap="round">
					<path
						d="M322 142C296 142 278 156 272 176S284 200 298 194"
						stroke="#f08a5d"
						strokeWidth="12"
						strokeLinejoin="round"
					/>
					<g strokeWidth="19" strokeLinejoin="round">
						<path d="M318 194C318 226 306 236 276 232" stroke="#2a1f66" />
						<path
							d="M328 192C352 190 378 196 380 210S372 232 370 238"
							stroke="#3f33a8"
						/>
					</g>
					<path
						d="M278 221Q268 220 266 232T258 246Q268 250 276 242Z"
						fill="#ffb52e"
						stroke="none"
					/>
					<path
						d="M360 236H380Q396 240 396 247H360Z"
						fill="#ffb52e"
						stroke="none"
					/>
					<path
						d="M314 136C296 150 298 190 306 206Q324 212 344 202C346 180 350 156 338 138Q326 130 314 136Z"
						fill="#ff6b4a"
						stroke="none"
					/>
					<path
						className="reach"
						d="M334 148C352 158 372 158 384 146S392 118 388 108"
						stroke="#f08a5d"
						strokeWidth="12"
						strokeLinejoin="round"
					/>
					<path d="M327 138V126" stroke="#f08a5d" strokeWidth="8" />
					<circle cx="330" cy="119" r="9" fill="#f08a5d" />
					<path
						d="M338 112C334 104 320 104 319 114C310 112 304 122 311 128C318 132 324 124 324 118C330 118 336 118 338 112Z"
						fill="#2a1f66"
					/>
				</g>
			</Sheet>
		),
		kite: (
			<Kite>
				<path className="wire" d="M86 80C74 100 70 116 56 118" />
			</Kite>
		),
	},
	voxel: {
		back: (
			<Sheet>
				<Voxels x={432} y={66} world={CLOUD_CUBES} className="drift" />
				<Voxels x={286} y={196} world={CLOUD_CUBES} className="drift late" />
			</Sheet>
		),
		kite: (
			<>
				<svg viewBox="0 0 172 206" aria-hidden="true">
					<Voxels x={88} y={134} world={ISLAND} />
				</svg>
				<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
					<Voxels x={108} y={128} world={KITE_CUBES} />
				</svg>
			</>
		),
	},
	ana: {
		back: (
			<Sheet>
				<g fill="none" strokeWidth="1.3">
					<Twice shift={0.8}>
						<circle cx="366" cy="118" r="86" />
						<circle cx="366" cy="118" r="70" />
						<path d="M280 118H452M366 32V204" />
						<ellipse cx="366" cy="118" rx="42" ry="86" />
						<ellipse cx="366" cy="118" rx="86" ry="42" />
					</Twice>
					<Twice shift={2.2}>
						<path d={HILLS} />
					</Twice>
				</g>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<Twice shift={5}>
					<g transform={POSE}>
						<KiteShape />
					</g>
				</Twice>
			</svg>
		),
	},
	liquid: {
		back: (
			<Sheet>
				<defs>
					<g id="sty-ribbons">
						<Ribbons />
					</g>
				</defs>
				<Ribbons />
				<Lens
					id="sty-pill"
					x={228}
					y={25}
					bend={[".94 -.9", "1.02 1.15"]}
					shape={(inset) => (
						<rect
							x={12 + inset}
							y={10 + inset}
							width={432 - inset * 2}
							height={30 - inset * 2}
							rx={15 - inset}
						/>
					)}
				/>
				<Lens
					id="sty-bead"
					x={292}
					y={214}
					bend={["-4", "-2.6"]}
					className="bead"
					shape={(inset) => <circle cx={292} cy={214} r={23 - inset} />}
				/>
				<Lens
					id="sty-drop"
					x={432}
					y={78}
					bend={["-4", "-2.6"]}
					className="bead late"
					shape={(inset) => <circle cx={432} cy={78} r={14 - inset} />}
				/>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="270 40 172 206" aria-hidden="true">
				<Lens
					id="sty-sail"
					x={362}
					y={110}
					bend={["-3.4", "-2.1"]}
					shape={(inset) => (
						<path
							transform={`translate(368 116) rotate(14) scale(${1 - inset / 34})`}
							d="M-5 -60Q0 -67 5 -60L42 -20Q47 -14 43 -8L5 55Q0 62 -5 55L-43 -8Q-47 -14 -42 -20Z"
						/>
					)}
				/>
				<g transform="translate(270 40)">
					<g transform={POSE}>
						<path className="k-spar" d="M0 -56V52M-39 -14H39" />
						<path className="gleam" d="M-34 -18L-3 -52M8 48L36 0" />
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
				</g>
			</svg>
		),
	},
	acid: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-steel" x2=".3" y2="1">
						<stop stopColor="#fff" />
						<stop offset=".34" stopColor="#8d96a3" />
						<stop offset=".46" stopColor="#15181d" />
						<stop offset=".52" stopColor="#f4f7fb" />
						<stop offset=".74" stopColor="#6d7682" />
						<stop offset="1" stopColor="#e9edf3" />
					</linearGradient>
				</defs>
				<path className="bent" d={BENT} />
				<g transform="translate(368 134)">
					<path
						className="thorn"
						d={thorns(100, 8, 16)}
						fill="url(#sty-steel)"
						stroke="#0a0b08"
						strokeWidth="1.5"
					/>
				</g>
				<g transform="translate(262 226)">
					<path d={thorns(17, 4, 2)} fill="#c8ff00" />
				</g>
			</Sheet>
		),
		front: (
			<>
				<span className="mark m1">140 BPM</span>
				<span className="mark m2">23:00 / 06:00</span>
				<i className="code" />
			</>
		),
	},
	ascii: {
		kite: (
			<>
				<pre className="typed t1">{TYPED[0]}</pre>
				<pre className="typed t2">{TYPED[1]}</pre>
			</>
		),
	},
	glitch: {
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
	},
	bento: {
		back: (
			<>
				{["top", "head", "text", "keys", "pic", "sun", "wind"].map((box, i) => (
					<i
						key={box}
						className={`box ${box}`}
						style={{ "--i": i } as React.CSSProperties}
					/>
				))}
				<Sheet>
					<g className="sunny">
						<circle cx="319.500" cy="221" r="9" fill="#5c3200" />
						<path
							d={Array.from({ length: 8 }, (_, i) => {
								const [a, b] = [13, 17.5].map((r) => at(319.5, 221, r, i * 45));
								return `M${a.join(" ")}L${b.join(" ")}`;
							}).join("")}
							stroke="#5c3200"
							strokeWidth="2.6"
							strokeLinecap="round"
						/>
					</g>
					<g
						fill="none"
						stroke="#bff0dc"
						strokeWidth="2.6"
						strokeLinecap="round"
					>
						<path
							className="gust"
							d="M386 214H412a5.500 5.500 0 1 0-5.500-5.500"
						/>
						<path
							className="gust late"
							d="M386 221H424a5.500 5.500 0 1 1-5.500 5.500"
						/>
						<path className="gust" d="M386 228H406a5 5 0 1 1-5 5" />
					</g>
				</Sheet>
			</>
		),
	},
	material: {
		back: (
			<>
				<i className="appbar" />
				<i className="card" />
				<div className="tray">
					<i className="s1" />
					<i className="s2" />
					<i className="s3" />
				</div>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="long" d="M0 -64L46 -14L0 60L96 150L150 60Z" />
					<KiteShape />
				</g>
			</svg>
		),
		front: (
			<svg className="fab" viewBox="0 0 40 40" aria-hidden="true">
				<circle cx="20" cy="20" r="20" fill="#03dac6" />
				<path d="M20 12V28M12 20H28" stroke="#003c36" strokeWidth="2.6" />
			</svg>
		),
	},
	hud: {
		back: (
			<Sheet>
				<path
					d={contours(330, 200, 150, 1) + contours(60, 20, 100, 4)}
					fill="none"
					stroke="#b9cc8f"
					strokeOpacity=".16"
					strokeWidth=".8"
				/>
				<g stroke="#b9cc8f" fill="none" strokeWidth="1">
					<path d="M8 20V8H20M436 8H448V20M448 237V249H436M20 249H8V237" />
					<path d="M446 60V222M10 60V222" strokeOpacity=".35" />
					<path
						d={Array.from(
							{ length: 28 },
							(_, i) => `M446 ${60 + i * 6}h${i % 4 ? -4 : -8}`,
						).join("")}
						strokeOpacity=".7"
					/>
				</g>
				<path className="level" d="M436 0L428 -4V4Z" fill="#ffb020" />
				{/* Radar */}
				<g transform="translate(290 214)">
					<circle r="26" fill="#10160c" stroke="#b9cc8f" strokeWidth="1" />
					<path
						d="M0 -26V26M-26 0H26M17 0A17 17 0 1 1 -17 0A17 17 0 1 1 17 0M8 0A8 8 0 1 1 -8 0A8 8 0 1 1 8 0"
						fill="none"
						stroke="#b9cc8f"
						strokeOpacity=".4"
						strokeWidth=".7"
					/>
					<path
						className="sweep"
						d="M0 0L0 -26A26 26 0 0 1 22.500 -13Z"
						fill="#b9cc8f"
						fillOpacity=".5"
					/>
					<circle className="blip" cx="11" cy="-12" r="2.4" fill="#ffb020" />
				</g>
			</Sheet>
		),
		kite: (
			<>
				<Kite />
				<svg className="aim" viewBox="0 0 172 206" aria-hidden="true">
					<g className="lock">
						<path d="M30 26V8H48M148 8H166V26M166 128V146H148M48 146H30V128" />
						<path d="M98 3V14M98 140V151M20 77H40M156 77H168" />
					</g>
					<circle cx="98" cy="77" r="30" />
					<circle cx="98" cy="77" r="2" className="dot" />
					<path d="M98 57V71M98 83V97M78 77H92M104 77H118" />
				</svg>
				<span className="read r1">TGT 01 LOCK</span>
				<span className="read r2">ALT 124 M</span>
				<span className="read r3">RNG 0.38 KM</span>
			</>
		),
	},
};
