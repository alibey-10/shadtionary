import type * as React from "react";
import { AESTHETICS } from "./style-art-aesthetics";
import { CRAFTS } from "./style-art-crafts";
import { SCREENS } from "./style-art-screens";
import { DITHER_H, DITHER_W } from "./style-dither";
import {
	BOW,
	BOWS,
	EDGE,
	gridKite,
	Kite,
	KiteShape,
	kiteAt,
	PANELS,
	POSE,
	TAIL,
} from "./style-kite";
import { type Art, at, Beach, dice, Flower, Puff, Sheet } from "./style-parts";

/** A box seen from the isometric angle; x and y are the middle of its top. */
function Box({
	x,
	y,
	w,
	h,
	fill,
}: {
	x: number;
	y: number;
	w: number;
	h: number;
	fill: [top: string, left: string, right: string];
}) {
	const d = w * 0.577;
	return (
		<g transform={`translate(${x} ${y})`} strokeLinejoin="round">
			<path d={`M0 ${-d}L${w} 0L0 ${d}L${-w} 0Z`} fill={fill[0]} />
			<path d={`M${-w} 0L0 ${d}V${d + h}L${-w} ${h}Z`} fill={fill[1]} />
			<path d={`M0 ${d}L${w} 0V${h}L0 ${d + h}Z`} fill={fill[2]} />
		</g>
	);
}

/** Puts a flat drawing upright on the side of an isometric room. */
const ISO_WALL = "matrix(.866 -.5 0 1 0 0)";

/** The kite as a thick board, seen from the isometric angle. */
function IsoKite({ depth, side }: { depth: number; side: string }) {
	return (
		<>
			{Array.from({ length: depth }, (_, i) => (
				<path
					// biome-ignore lint/suspicious/noArrayIndexKey: static list
					key={i}
					d={EDGE}
					fill={side}
					stroke={side}
					className="k-side"
					transform={`translate(${-0.866 * (depth - i)} ${-0.5 * (depth - i)}) ${ISO_WALL}`}
				/>
			))}
			<g transform={ISO_WALL}>
				<KiteShape />
			</g>
		</>
	);
}

const mix = (a: number[], b: number[], t: number) =>
	a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c: number[]) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;

/** A field of flat triangles that goes from dusk at the top to sunset. */
const FACETS = (() => {
	const roll = dice(7);
	const [cols, rows] = [11, 7];
	const sky = [
		[44, 40, 92],
		[122, 66, 122],
		[214, 98, 104],
		[250, 170, 104],
	];
	const at = Array.from({ length: rows + 1 }, (_, r) =>
		Array.from({ length: cols + 1 }, (_, c) => [
			(c + (c % cols ? (roll() - 0.5) * 0.7 : 0)) * (456 / cols),
			(r + (r % rows ? (roll() - 0.5) * 0.7 : 0)) * (257 / rows),
		]),
	);
	const out: { d: string; fill: string }[] = [];
	const add = (...p: number[][]) => {
		const y = ((p[0][1] + p[1][1] + p[2][1]) / 3 / 257) * 2.999;
		const base = mix(sky[Math.floor(y)], sky[Math.floor(y) + 1], y % 1);
		out.push({
			d: `M${p.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`,
			fill: rgb(
				mix(base, roll() > 0.5 ? [255, 255, 255] : [20, 14, 50], roll() * 0.13),
			),
		});
	};
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			const [a, b, d, e] = [
				at[r][c],
				at[r][c + 1],
				at[r + 1][c],
				at[r + 1][c + 1],
			];
			if (roll() > 0.5) {
				add(a, b, d);
				add(b, e, d);
			} else {
				add(a, b, e);
				add(a, e, d);
			}
		}
	return out;
})();
/** The kite cut into facets, like a gem. */
const GEM: [string, string][] = [
	["0,-64 -20,-28 -46,-14", "#ffe29a"],
	["0,-64 0,-14 -20,-28", "#ffc46b"],
	["-20,-28 0,-14 -46,-14", "#f79a55"],
	["0,-64 18,-30 0,-14", "#ff9d7a"],
	["0,-64 46,-14 18,-30", "#ef6f6c"],
	["18,-30 46,-14 0,-14", "#d9536a"],
	["-46,-14 0,-14 -14,12", "#e85f73"],
	["-46,-14 -14,12 0,60", "#c43d6b"],
	["0,-14 0,60 -14,12", "#a5316a"],
	["0,-14 46,-14 16,10", "#8f3a86"],
	["46,-14 0,60 16,10", "#5d2a78"],
	["0,-14 16,10 0,60", "#75307f"],
];

const PIXELS = gridKite(6);
const DOTS = gridKite(6, true);

/** The kite in characters, a different one for each panel. */
const ASCII = Array.from({ length: 27 }, (_, row) =>
	Array.from({ length: 40 }, (_, col) => {
		const at = kiteAt((col + 0.5) * 4.3, (row + 0.5) * 7.6);
		return " @::@~"[at];
	})
		.join("")
		.trimEnd(),
).join("\n");

const INKS = ["#ff2e93", "#1fd1c1", "#ffd319", "#f4f4f4"];
/** Paint that missed: x, y, size and which ink. */
const SPLATTER = (() => {
	const roll = dice(23);
	return Array.from({ length: 46 }, () => [
		Math.round(roll() * 456),
		Math.round(40 + roll() * 200),
		Number((0.6 + roll() ** 4 * 4.5).toFixed(1)),
		Math.floor(roll() * 4),
	]);
})();

/** A city at night: far towers first, then the near ones. */
const TOWERS = [false, true].flatMap((near) => {
	const roll = dice(near ? 11 : 5);
	const out: {
		x: number;
		y: number;
		w: number;
		near: boolean;
		lights: string;
	}[] = [];
	for (let x = -6; x < 456; ) {
		const w = Math.round(near ? 34 + roll() * 34 : 22 + roll() * 26);
		const y = Math.round(near ? 172 + roll() * 46 : 78 + roll() * 80);
		let lights = "";
		for (let wy = y + 7; wy < 250; wy += 8)
			for (let wx = x + 5; wx < x + w - 5; wx += 7)
				if (roll() > (near ? 0.8 : 0.62)) lights += `M${wx} ${wy}h3v3h-3Z`;
		out.push({ x, y, w, near, lights });
		x += w + (near ? 8 : 0);
	}
	return out;
});

/** A dot screen in five sizes: the sky gets darker to the right and bottom. */
const SCREEN = (() => {
	const sizes = ["", "", "", "", ""];
	for (let row = 0; row < 46; row++)
		for (let col = 0; col < 78; col++) {
			const x = col * 6 + (row % 2 ? 3 : 0);
			const y = row * 5.8;
			const far = Math.hypot(x - 352, (y - 118) * 1.05);
			const dark =
				far < 84 ? 0 : (x / 456) ** 2 * 3.4 + ((y - 150) / 107) * 2.2;
			const size = Math.min(5, Math.round(dark));
			if (size > 0 && x > 236) sizes[size - 1] += `M${x} ${y.toFixed(1)}h0`;
		}
	return sizes;
})();

const cubes: Record<string, [string, string, string]> = {
	indigo: ["#c7d2fe", "#818cf8", "#4f46e5"],
	mint: ["#a7f3d0", "#34d399", "#0f9f75"],
	peach: ["#fde0c5", "#efb68c", "#dd9a68"],
	lilac: ["#ded7fb", "#bdb2f0", "#9f92df"],
};

const Dot = ({ className }: { className: string }) => (
	<circle className={className} r="3.4" />
);

export const STYLE_ART: Record<string, Art> = {
	flat: {
		back: (
			<Sheet>
				<circle cx="352" cy="122" r="92" fill="#ffe29c" />
				<path
					className="drift"
					d="M300 72a13 13 0 0 1 25-5a10 10 0 0 1 15 9h-44a6 6 0 0 1 4-4Z"
					fill="#fff"
				/>
				<path
					className="drift late"
					d="M402 152a13 13 0 0 1 25-5a10 10 0 0 1 15 9h-44a6 6 0 0 1 4-4Z"
					fill="#fff"
				/>
				<path d="M150 257Q290 190 456 226V257Z" fill="#06d6a0" />
				<path d="M0 240Q170 214 456 250V257H0Z" fill="#05b487" />
			</Sheet>
		),
	},
	swiss: {
		front: (
			<>
				<i className="rule" />
				<i className="square" />
			</>
		),
	},
	bau: {
		back: (
			<>
				<i className="disc" />
				<i className="half" />
				<i className="quarter" />
				<i className="bar" />
			</>
		),
	},
	memphis: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-stripes"
						width="7"
						height="7"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0 0H7V7H0Z" fill="#ffd23f" />
						<path d="M0 0H2V7H0Z" fill="#111" />
					</pattern>
				</defs>
				<path d="M306 42L446 58L430 214L292 198Z" fill="#2ec4b6" />
				<circle
					className="float"
					cx="424"
					cy="60"
					r="25"
					fill="url(#sty-stripes)"
					stroke="#111"
					strokeWidth="2.5"
				/>
				<path
					className="float back"
					d="M262 50l9-10 9 10 9-10 9 10 9-10 9 10"
					stroke="#ff4d8d"
					strokeWidth="5"
					fill="none"
				/>
				<path
					className="float"
					d="M258 222q9-14 18 0t18 0t18 0t18 0"
					stroke="#111"
					strokeWidth="5"
					strokeLinecap="round"
					fill="none"
				/>
				<path
					className="float back"
					d="M396 236a20 20 0 0 1 40 0Z"
					fill="#3a86ff"
				/>
				<path className="float" d="M272 116l14 4-3 9-14-4Z" fill="#111" />
				<path className="float back" d="M226 252l18-24 11 28Z" fill="#ffd23f" />
				<path className="float" d="M218 34l12-5 3 8-12 5Z" fill="#3a86ff" />
			</Sheet>
		),
	},
	nb: {
		front: (
			<svg className="star" viewBox="0 0 100 100" aria-hidden="true">
				<path d="M50 4L62.9 32.2L93.7 35.8L70.9 56.8L77 87.2L50 72L23 87.2L29.1 56.8L6.3 35.8L37.1 32.2Z" />
			</svg>
		),
	},
	pop: {
		back: (
			<>
				<i className="halftone" />
				<Sheet>
					<path
						className="burst"
						d={`M${Array.from({ length: 32 }, (_, i) => {
							const r = i % 2 ? 72 : i % 4 ? 94 : 104;
							const a = (i / 32) * Math.PI * 2;
							return `${(352 + Math.cos(a) * r).toFixed(1)} ${(146 + Math.sin(a) * r).toFixed(1)}`;
						}).join("L")}Z`}
						fill="#fff"
						stroke="#111"
						strokeWidth="4"
						strokeLinejoin="round"
					/>
				</Sheet>
			</>
		),
		front: <i className="boom">WHOOSH!</i>,
	},
	paper: {
		back: (
			<Sheet className="sheet cut">
				<circle cx="396" cy="66" r="30" fill="#ffd166" />
				<path
					className="slide"
					d="M-30 170Q40 140 110 164T250 160T390 150T500 160V270H-30Z"
					fill="#9cc9bb"
				/>
				<path
					className="slide back"
					d="M-30 212Q50 190 130 210T290 200T430 206T500 196V270H-30Z"
					fill="#4f9d88"
				/>
				<path
					className="slide"
					d="M-30 240Q60 224 150 240T330 232T500 238V270H-30Z"
					fill="#1f5c4d"
				/>
			</Sheet>
		),
	},
	collage: {
		back: (
			<>
				<i className="news scrap" />
				<i className="blue scrap" />
				<i className="dots scrap" />
			</>
		),
		front: (
			<>
				<i className="tape" />
				<i className="noise" />
			</>
		),
	},
	iso: {
		kite: (
			<>
				<svg className="stand" viewBox="0 0 172 206" aria-hidden="true">
					<Box x={92} y={164} w={62} h={12} fill={cubes.mint} />
					<ellipse
						cx="92"
						cy="164"
						rx="30"
						ry="13"
						fill="#0f766e"
						opacity=".3"
					/>
					<Box x={24} y={140} w={13} h={15} fill={cubes.indigo} />
					<Box x={152} y={124} w={10} h={12} fill={cubes.indigo} />
				</svg>
				<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
					<g transform="translate(94 70) scale(.88)">
						<IsoKite depth={10} side="#3730a3" />
					</g>
				</svg>
			</>
		),
	},
	toon: {
		kite: (
			<>
				<svg className="stand" viewBox="0 0 172 206" aria-hidden="true">
					<g className="inked">
						<Box x={104} y={170} w={54} h={14} fill={cubes.peach} />
						<Box x={18} y={150} w={22} h={20} fill={cubes.lilac} />
					</g>
					<path className="wire" d="M34 142L72 120" />
					<path className="wire" d="M44 164L62 174" />
					<Dot className="go up" />
					<Dot className="go down" />
				</svg>
				<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
					<g transform="translate(102 70) scale(.88)">
						<path
							d={EDGE}
							className="k-back"
							transform={`translate(-9.5 -5.5) ${ISO_WALL}`}
						/>
						<IsoKite depth={9} side="#1e1e1e" />
					</g>
				</svg>
			</>
		),
	},
	clay: {
		back: <i className="floor" />,
		kite: (
			<Kite>
				<defs>
					<Puff id="sty-clay" dark="rgb(70 30 130 / .34)" />
				</defs>
			</Kite>
		),
	},
	gloss: {
		back: <i className="floor" />,
		kite: (
			<>
				<Kite className="mirror" />
				<Kite>
					<defs>
						<Puff
							id="sty-gloss"
							dark="rgb(6 10 70 / .55)"
							blur={3}
							shine={0.35}
						>
							<feSpecularLighting
								in="soft"
								surfaceScale="4"
								specularConstant=".75"
								specularExponent="34"
								lightingColor="#fff"
								result="spec"
							>
								<feDistantLight azimuth="235" elevation="52" />
							</feSpecularLighting>
							<feComposite
								in="spec"
								in2="SourceAlpha"
								operator="in"
								result="spot"
							/>
							<feMerge>
								<feMergeNode in="body" />
								<feMergeNode in="spot" />
							</feMerge>
						</Puff>
					</defs>
				</Kite>
			</>
		),
	},
	lowpoly: {
		back: (
			<Sheet>
				{FACETS.map(({ d, fill }, i) => (
					<path
						key={d}
						className={i % 5 ? undefined : `glint g${i % 3}`}
						d={d}
						fill={fill}
						stroke={fill}
						strokeWidth=".7"
					/>
				))}
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path
						className="k-tail"
						d="M0 60L8 72L0 84L-8 96L0 108L8 120L0 132"
					/>
					{BOWS.map((y) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y})`}
						/>
					))}
					{GEM.map(([points, fill]) => (
						<polygon
							key={points}
							points={points}
							fill={fill}
							stroke={fill}
							strokeWidth=".6"
						/>
					))}
				</g>
			</svg>
		),
	},
	wire: {
		back: <div className="grid" />,
		kite: (
			<div className="holo">
				<div className="spin">
					{[-12, -4, 4, 12].map((z) => (
						<svg
							key={z}
							viewBox="-60 -76 120 220"
							style={{ transform: `translateZ(${z}px)` }}
							aria-hidden="true"
						>
							<path d={EDGE} className="skin" />
							<path d="M0 -64V60M-46 -14H46" />
							{Math.abs(z) < 5 ? <path d={TAIL} /> : null}
						</svg>
					))}
				</div>
				<i className="base" />
			</div>
		),
		front: <div className="scan" />,
	},
	cel: {
		back: <div className="speed" />,
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<KiteShape />
					<path
						className="shade"
						d="M46 -14L0 60L6 -14ZM0 -14V60L-34 5L-8 -2ZM0 -64L46 -14H30Z"
					/>
				</g>
			</svg>
		),
	},
	glass: {
		back: (
			<>
				<i className="blob b1" />
				<i className="blob b2" />
				<i className="blob b3" />
			</>
		),
	},
	aurora: {
		back: (
			<>
				<i className="veil v1" />
				<i className="veil v2" />
				<i className="veil v3" />
			</>
		),
	},
	grain: {
		back: <div className="wash" />,
		kite: (
			<Kite>
				<defs>
					<linearGradient id="sty-warm" x1="0" y1="0" x2="1" y2="1">
						<stop stopColor="#fff3d6" />
						<stop offset="1" stopColor="#ff8a5c" />
					</linearGradient>
					<linearGradient id="sty-cool" x1="1" y1="0" x2="0" y2="1">
						<stop stopColor="#ff9ec4" />
						<stop offset="1" stopColor="#7a3bff" />
					</linearGradient>
				</defs>
			</Kite>
		),
		front: <i className="noise" />,
	},
	duo: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-duo" colorInterpolationFilters="sRGB">
						<feColorMatrix
							type="matrix"
							values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"
						/>
						<feComponentTransfer>
							<feFuncR type="table" tableValues="0.11 1" />
							<feFuncG type="table" tableValues="0.09 0.42" />
							<feFuncB type="table" tableValues="0.33 0.45" />
						</feComponentTransfer>
					</filter>
				</svg>
				<div className="photo">
					<Beach grey />
				</div>
			</>
		),
	},
	goo: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-goo">
						<feGaussianBlur stdDeviation="7" />
						<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
					</filter>
					<filter id="sty-drip">
						<feGaussianBlur stdDeviation="3.2" />
						<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
					</filter>
				</svg>
				<div className="goo">
					<i className="g pool" />
					<i className="g g1" />
					<i className="g g2" />
					<i className="g g3" />
					<i className="g g4" />
				</div>
			</>
		),
	},
	wc: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-wc" x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".025"
							numOctaves="3"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="24" />
						<feGaussianBlur stdDeviation=".9" />
					</filter>
					<filter id="sty-wet" x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".04"
							numOctaves="3"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
						<feGaussianBlur stdDeviation=".5" />
					</filter>
				</svg>
				<div className="paint">
					<i className="p1" />
					<i className="p2" />
					<i className="p3" />
				</div>
			</>
		),
		front: <i className="noise" />,
	},
	y2k: {
		kite: (
			<Kite>
				<defs>
					<linearGradient id="sty-chrome" x2=".25" y2="1">
						<stop stopColor="#fff" />
						<stop offset=".3" stopColor="#c9d0e4" />
						<stop offset=".48" stopColor="#4b5474" />
						<stop offset=".54" stopColor="#f7f9ff" />
						<stop offset=".78" stopColor="#97a2c8" />
						<stop offset="1" stopColor="#fff" />
					</linearGradient>
					<linearGradient id="sty-chrome-b" x1="1" x2=".6" y2="1">
						<stop stopColor="#eef1ff" />
						<stop offset=".4" stopColor="#8c97c4" />
						<stop offset=".55" stopColor="#fff" />
						<stop offset="1" stopColor="#5a6390" />
					</linearGradient>
				</defs>
			</Kite>
		),
		front: (
			<>
				<i className="spark s1" />
				<i className="spark s2" />
				<i className="spark s3" />
			</>
		),
	},
	line: {
		back: (
			<Sheet>
				<path
					pathLength={1}
					d="M0 246H236L254 226L268 238L290 212L322 246H456"
				/>
				<path
					pathLength={1}
					d="M268 74q7-9 14 0q7-9 14 0M300 56q5-7 10 0q5-7 10 0"
				/>
			</Sheet>
		),
	},
	tech: {
		kite: (
			<Kite>
				<defs>
					<pattern
						id="sty-hatch"
						width="4.5"
						height="4.5"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0 0V4.5" stroke="#8d8d8d" strokeWidth=".9" />
					</pattern>
				</defs>
				<g transform={POSE}>
					<path className="guide" d="M0 -84V146M-68 -14H70" />
					<g className="notes">
						<path d="M62 -64V60M58 -64H66M58 60H66M2 -64H56M4 60H56" />
						<path d="M-46 -76H46M-46 -80V-72M46 -80V-72" />
						<text x="0" y="-80" textAnchor="middle">
							920
						</text>
						<text transform="translate(71 0) rotate(90)" textAnchor="middle">
							1240 mm
						</text>
						<path d="M-20 14L-52 36H-66" />
						<circle cx="-20" cy="14" r="1.6" />
						<text x="-88" y="39">
							Sail
						</text>
						<path d="M8 112L38 118H50" />
						<text x="53" y="121">
							Tail
						</text>
					</g>
				</g>
			</Kite>
		),
	},
	bp: {
		kite: (
			<Kite>
				<g transform={POSE}>
					<circle className="guide" cy="-14" r="46" />
					<g className="notes">
						<path d="M60 -64V60M56 -64H64M56 60H64" />
						<text transform="translate(69 0) rotate(90)" textAnchor="middle">
							1.24 M
						</text>
						<path d="M-46 -74H46M-46 -78V-70M46 -78V-70" />
						<text y="-79" textAnchor="middle">
							0.92 M
						</text>
					</g>
				</g>
			</Kite>
		),
		front: (
			<div className="stamp">
				<b>Kite no. 4</b>
				<b>Scale 1:10</b>
			</div>
		),
	},
	sketch: {
		back: (
			<svg className="none" aria-hidden="true">
				{[3, 8, 14].map((seed, i) => (
					<filter key={seed} id={`sty-wob${i}`}>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".035"
							numOctaves="2"
							seed={seed}
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" />
					</filter>
				))}
			</svg>
		),
		kite: (
			<Kite>
				<defs>
					<pattern
						id="sty-scribble"
						width="5"
						height="12"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(38)"
					>
						<path
							d="M1 0Q4 3 1 6T1 12"
							stroke="#ff7a59"
							strokeWidth="2"
							fill="none"
						/>
					</pattern>
				</defs>
				<path
					className="doodle"
					d="M20 66q-10-1-8-10q2-8 11-6q5-10 15-5q9 5 4 14q8 3 2 8ZM150 112q-9 0-7-8q2-6 9-5q4-7 11-3q7 5 2 11q6 3 0 6Z"
				/>
			</Kite>
		),
	},
	pixel: {
		back: (
			<>
				<i className="px-star" style={{ left: "3%", top: "64%" }} />
				<i className="px-star" style={{ left: "47%", top: "15%" }} />
				<i className="px-star" style={{ left: "57%", top: "62%" }} />
				<i className="px-star" style={{ left: "93%", top: "30%" }} />
				<i className="ground" />
			</>
		),
		kite: (
			<svg
				className="k"
				viewBox="0 0 172 206"
				shapeRendering="crispEdges"
				aria-hidden="true"
			>
				{PIXELS.map((d, i) =>
					d ? <path key={d} className={`k${i}`} d={d} /> : null,
				)}
			</svg>
		),
		front: <i className="coin" />,
	},
	synth: {
		back: (
			<>
				<i className="sun" />
				<i className="hills" />
				<div className="road" />
				<i className="edge" />
			</>
		),
	},
	vhs: {
		back: <Beach />,
		front: (
			<>
				<div className="band" />
				<div className="scan" />
				<span className="osd o1">PLAY ▶</span>
				<span className="osd o2">SP 0:12:07</span>
			</>
		),
	},
	term: { kite: <pre className="ascii">{ASCII}</pre> },
	dither: {
		kite: (
			<div className="window">
				<b>Kite</b>
				<canvas className="cv" width={DITHER_W} height={DITHER_H} />
			</div>
		),
	},
	led: {
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				{DOTS.map((d, i) =>
					d ? <path key={d} className={`k${i}`} d={d} /> : null,
				)}
			</svg>
		),
	},
	riso: {
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<defs>
					{[
						["pink", "#ff48b0", 15],
						["blue", "#0078bf", 75],
					].map(([name, ink, turn]) => (
						<pattern
							key={name}
							id={`sty-ink-${name}`}
							width="5"
							height="5"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<circle cx="2.5" cy="2.5" r="1.75" fill={String(ink)} />
						</pattern>
					))}
				</defs>
				<circle className="yellow" cx="52" cy="142" r="42" />
				<g className="ink pink" transform={POSE}>
					<path d={PANELS[0]} fill="#ff48b0" />
					<path d={PANELS[1]} fill="url(#sty-ink-pink)" />
					<path d={PANELS[3]} fill="#ff48b0" />
				</g>
				<g className="ink blue" transform={`translate(3 2) ${POSE}`}>
					<path d={PANELS[2]} fill="#0078bf" />
					<path d={PANELS[1]} fill="url(#sty-ink-blue)" />
					<path d={PANELS[3]} fill="url(#sty-ink-blue)" />
					<path d={TAIL} fill="none" stroke="#0078bf" strokeWidth="2.5" />
					{BOWS.map((y) => (
						<path
							key={y}
							d={BOW}
							transform={`translate(0 ${y})`}
							fill="#0078bf"
						/>
					))}
				</g>
			</svg>
		),
		front: <i className="noise" />,
	},
	stop: {
		back: <i className="table" />,
		kite: (
			<Kite>
				<defs>
					<Puff
						id="sty-putty"
						dark="rgb(60 20 0 / .42)"
						blur={2.5}
						shine={0.35}
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".09 .3"
							numOctaves="2"
							seed="4"
						/>
						<feColorMatrix values="0 0 0 0 .2  0 0 0 0 .08  0 0 0 0 0  0 0 0 .8 -.36" />
						<feComposite in2="SourceAlpha" operator="in" result="prints" />
						<feMerge>
							<feMergeNode in="body" />
							<feMergeNode in="prints" />
						</feMerge>
					</Puff>
				</defs>
			</Kite>
		),
		front: <span className="fps">12 fps</span>,
	},
	ui: {
		kite: (
			<div className="card">
				<div className="shot">
					<Kite />
				</div>
				{["Wind alerts", "Saturday"].map((row, i) => (
					<div key={row} className={`row r${i}`}>
						<span>
							<b>{row}</b>
							{i ? "6 places left" : "Tell me when to come"}
						</span>
						{i ? (
							<span className="pick">Pick</span>
						) : (
							<span className="toggle">
								<i />
							</span>
						)}
					</div>
				))}
			</div>
		),
		front: (
			<svg className="cursor" viewBox="0 0 14 20" aria-hidden="true">
				<path d="M1 1V16L5 12L8 19L10.5 18L7.5 11H13Z" />
			</svg>
		),
	},
	dv: {
		kite: (
			<div className="chart">
				<span className="figure">
					<b>96%</b>
					in the air on day one
				</span>
				<div className="bars">
					{[26, 40, 34, 56, 66, 96].map((height, i) => (
						<i
							key={height}
							style={{ height: `${height}%`, "--i": i } as React.CSSProperties}
						/>
					))}
				</div>
				<svg className="trend" viewBox="0 0 172 100" aria-hidden="true">
					<path pathLength={1} d="M14 70L43 56L72 62L100 40L129 30L156 2" />
				</svg>
				<Kite />
			</div>
		),
	},
	editorial: {
		back: (
			<div className="photo">
				<Beach />
			</div>
		),
		front: (
			<>
				<b className="issue">No. 14</b>
				<b className="caption">Saturday, north beach</b>
			</>
		),
	},
	brut: { back: <i className="slab" /> },
	maxi: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-petals"
						width="46"
						height="46"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H46V46H0Z" fill="#8a1258" />
						<Flower x={11} y={11} r={11} fill="#ff7ab0" />
						<Flower x={34} y={34} r={11} fill="#ff9d3c" heart="#8a1258" />
						<path
							d="M34 4q8 5 0 14q-8-9 0-14ZM11 27q8 5 0 14q-8-9 0-14Z"
							fill="#2fae8e"
						/>
					</pattern>
					<pattern
						id="sty-checks"
						width="12"
						height="12"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H12V12H0Z" fill="#fff3d6" />
						<path d="M0 0H6V6H0ZM6 6H12V12H6Z" fill="#16213f" />
					</pattern>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-petals)" />
				<path d="M0 0H456V36H0Z" fill="url(#sty-checks)" />
				<path d="M8 46H262V249H8Z" fill="url(#sty-checks)" />
				<circle cx="360" cy="146" r="88" fill="#ffc531" />
				<circle cx="360" cy="146" r="78" fill="#1c49b8" />
				{Array.from({ length: 24 }, (_, i) => {
					const [x, y] = at(360, 146, 83, i * 15);
					return (
						<circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#d81e5b" />
					);
				})}
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					<pattern
						id="sty-lines"
						width="8"
						height="8"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(30)"
					>
						<path d="M0 0H8V8H0Z" fill="#ff5da2" />
						<path d="M0 0H4V8H0Z" fill="#fff3d6" />
					</pattern>
					<pattern
						id="sty-spots"
						width="10"
						height="10"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H10V10H0Z" fill="#0f8f74" />
						<circle cx="3" cy="3" r="2" fill="#ffc531" />
						<circle cx="8" cy="8" r="2" fill="#ffc531" />
					</pattern>
				</defs>
			</Kite>
		),
		front: (
			<Sheet>
				<Flower x={438} y={226} r={30} fill="#ff5da2" className="nod" />
				<Flower x={404} y={246} r={22} fill="#ff9d3c" className="nod back" />
				<Flower
					x={282}
					y={242}
					r={24}
					fill="#ffe08a"
					heart="#d81e5b"
					className="nod"
				/>
				<Flower x={446} y={60} r={20} fill="#ff9d3c" className="nod back" />
			</Sheet>
		),
	},
	serial: {
		kite: (
			<div className="tiles">
				{Array.from({ length: 20 }, (_, i) => (
					<svg
						// biome-ignore lint/suspicious/noArrayIndexKey: static list
						key={i}
						className={`tile t${(i + Math.floor(i / 4)) % 4}`}
						viewBox="-50 -52 100 100"
						style={{ "--i": i } as React.CSSProperties}
						aria-hidden="true"
					>
						<g transform={`rotate(${i * 22.5}) scale(.62)`}>
							<path className="one" d={EDGE} />
							<path className="two" d="M0 -64L46 -14L0 60Z" />
						</g>
					</svg>
				))}
			</div>
		),
	},
	neu: {
		kite: (
			<>
				<i className="dish" />
				<i className="well" />
				<Kite />
			</>
		),
	},
	futur: {
		back: (
			<Sheet>
				<defs>
					<linearGradient id="sty-seam" x2="1">
						<stop stopColor="#7fd4ff" stopOpacity="0" />
						<stop offset=".5" stopColor="#c9efff" />
						<stop offset="1" stopColor="#7fd4ff" stopOpacity="0" />
					</linearGradient>
				</defs>
				<path d="M250 257L300 34H456V257Z" fill="#1a2430" />
				<path d="M250 257L300 34" stroke="#0a0e14" strokeWidth="3" />
				<path d="M252 257L302 34" stroke="#3a4a5c" strokeWidth=".8" />
				<g className="rings">
					<circle cx="362" cy="128" r="104" />
					<circle className="orbit" cx="362" cy="128" r="92" />
					<circle className="orbit fast" cx="362" cy="128" r="80" />
				</g>
				<path className="seam" d="M0 36H456" stroke="url(#sty-seam)" />
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					<linearGradient id="sty-hull" x2=".4" y2="1">
						<stop stopColor="#8a9bb0" />
						<stop offset=".5" stopColor="#3b4959" />
						<stop offset="1" stopColor="#1a232e" />
					</linearGradient>
					<linearGradient id="sty-hull-b" x1="1" x2=".4" y2="1">
						<stop stopColor="#e6eef7" />
						<stop offset=".5" stopColor="#7f90a5" />
						<stop offset="1" stopColor="#3a4757" />
					</linearGradient>
				</defs>
			</Kite>
		),
	},
	chrome: {
		back: (
			<Sheet>
				<defs>
					<filter
						id="sty-liquid"
						x="-20%"
						y="-20%"
						width="140%"
						height="140%"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur in="SourceGraphic" stdDeviation="5" />
						<feColorMatrix
							values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
							result="melt"
						/>
						<feGaussianBlur in="melt" stdDeviation="6" />
						<feDiffuseLighting
							surfaceScale="9"
							diffuseConstant="1.05"
							lightingColor="#fff"
						>
							<feDistantLight azimuth="250" elevation="42" />
						</feDiffuseLighting>
						<feComponentTransfer>
							<feFuncR
								type="table"
								tableValues=".05 .1 .8 .2 .06 .5 .95 .35 1 1"
							/>
							<feFuncG
								type="table"
								tableValues=".05 .11 .82 .22 .07 .53 .96 .38 1 1"
							/>
							<feFuncB
								type="table"
								tableValues=".08 .15 .88 .28 .1 .6 1 .45 1 1"
							/>
						</feComponentTransfer>
						<feComposite in2="melt" operator="in" />
					</filter>
				</defs>
				<g filter="url(#sty-liquid)" fill="#fff">
					<g className="flow">
						<circle cx="300" cy="222" r="26" />
						<path d="M280 236Q340 190 392 236T470 214V290H270Z" />
					</g>
					<circle className="flow back" cx="440" cy="66" r="24" />
					<circle className="flow" cx="410" cy="48" r="11" />
					<circle className="flow back" cx="276" cy="92" r="9" />
				</g>
			</Sheet>
		),
	},
	holo: {
		back: (
			<>
				<div className="foil sheen" />
				<div className="lines" />
			</>
		),
		kite: (
			<div className="k">
				<Kite />
				{["p1", "p2", "p3", "p4"].map((panel) => (
					<div key={panel} className={`foil ${panel}`} />
				))}
				<div className="glint" />
			</div>
		),
	},
	psych: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<filter id="sty-melt" x="-10%" y="-10%" width="120%" height="120%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".007 .011"
							numOctaves="2"
							seed="5"
						/>
						<feGaussianBlur stdDeviation="5" result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale="150" />
						<feGaussianBlur stdDeviation=".7" />
					</filter>
				</svg>
				<div className="trip">
					<Sheet>
						<g filter="url(#sty-melt)">
							{Array.from({ length: 24 }, (_, i) => (
								<circle
									// biome-ignore lint/suspicious/noArrayIndexKey: static list
									key={i}
									cx="352"
									cy="124"
									r={(24 - i) * 17}
									fill={
										["#ff5a1f", "#ffc21a", "#e5178f", "#5b1fa8", "#12b5a0"][
											i % 5
										]
									}
								/>
							))}
						</g>
					</Sheet>
				</div>
			</>
		),
	},
	graf: {
		back: (
			<Sheet>
				<defs>
					<pattern
						id="sty-bricks"
						width="38"
						height="22"
						patternUnits="userSpaceOnUse"
					>
						<path d="M0 0H38V22H0Z" fill="#33363f" />
						<path
							d="M1 1H37V10H1ZM-18 12H18V21H-18ZM20 12H56V21H20Z"
							fill="#454954"
						/>
					</pattern>
					<filter id="sty-mist" x="-50%" y="-50%" width="200%" height="200%">
						<feGaussianBlur stdDeviation="9" />
					</filter>
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-bricks)" />
				<g filter="url(#sty-mist)" opacity=".75">
					<ellipse cx="362" cy="126" rx="74" ry="82" fill="#1fd1c1" />
					<ellipse cx="130" cy="100" rx="120" ry="30" fill="#ff2e93" />
				</g>
				{SPLATTER.map(([x, y, r, ink]) => (
					<circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={INKS[ink]} />
				))}
				<g className="drips" stroke="#ff2e93">
					<path d="M44 116V148M118 112V140M196 104V146" />
				</g>
				<g className="drips late" stroke="#1fd1c1">
					<path d="M320 180V214M402 160V204M376 186V206" />
				</g>
			</Sheet>
		),
	},
	cyber: {
		back: (
			<>
				<Sheet>
					{TOWERS.map(({ x, y, w, near, lights }) => (
						<g key={`${x} ${y}`}>
							<path
								d={`M${x} ${y}h${w}V257h${-w}Z`}
								fill={near ? "#0b0618" : "#221040"}
							/>
							<path d={lights} fill={near ? "#ff3fa4" : "#5b3f9c"} />
						</g>
					))}
					<g className="signs">
						<path d="M288 96h11v54h-11Z" fill="#ff2a8a" />
						<path d="M430 128h9v62h-9Z" fill="#19e3ff" />
						<path
							d="M291 102h5v6h-5ZM291 113h5v6h-5ZM291 124h5v6h-5ZM291 135h5v6h-5Z"
							fill="#fff"
						/>
					</g>
				</Sheet>
				<div className="haze" />
			</>
		),
		front: (
			<>
				<div className="rain" />
				<span className="tag">{"Wind 14 kt // OK"}</span>
			</>
		),
	},
	vapor: {
		back: (
			<>
				<i className="sun" />
				<div className="tiles-floor" />
				<Sheet>
					<defs>
						<linearGradient id="sty-marble" x2="1">
							<stop stopColor="#fff" />
							<stop offset=".6" stopColor="#e4d3f7" />
							<stop offset="1" stopColor="#a98ad6" />
						</linearGradient>
					</defs>
					<g className="column" fill="url(#sty-marble)">
						<path d="M268 230h56v9h-56ZM273 222h46v8h-46Z" />
						<path d="M278 120L283 114L290 121L297 112L306 119L313 113L315 222H277Z" />
						<path
							d="M284 124V220M291 124V220M298 122V220M305 122V220M311 120V220"
							stroke="#a98ad6"
							strokeWidth="1.6"
						/>
					</g>
				</Sheet>
			</>
		),
		kite: (
			<Kite>
				<defs>
					<linearGradient id="sty-dream" x2=".6" y2="1">
						<stop stopColor="#ff8ad8" />
						<stop offset="1" stopColor="#9b7bff" />
					</linearGradient>
					<linearGradient id="sty-dream-b" x1="1" x2=".3" y2="1">
						<stop stopColor="#8ffcf0" />
						<stop offset="1" stopColor="#5fb8ff" />
					</linearGradient>
				</defs>
			</Kite>
		),
	},
	half: {
		back: (
			<Sheet className="sheet screen">
				{SCREEN.map((d, i) => (
					<path
						key={d}
						d={d}
						className={i % 2 ? "ink back" : "ink"}
						style={{ "--w": (i + 1) * 1.1 } as React.CSSProperties}
					/>
				))}
			</Sheet>
		),
		kite: (
			<Kite>
				<defs>
					{[
						["light", 1.5],
						["dark", 3.1],
					].map(([name, r]) => (
						<pattern
							key={name}
							id={`sty-screen-${name}`}
							width="6"
							height="6"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(31)"
						>
							<path d="M0 0H6V6H0Z" fill="#f7f2e6" />
							<circle cx="3" cy="3" r={r} fill="#1b2a86" />
						</pattern>
					))}
				</defs>
			</Kite>
		),
	},
	...SCREENS,
	...CRAFTS,
	...AESTHETICS,
};
