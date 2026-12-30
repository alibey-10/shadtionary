import {
	BOW,
	BOWS,
	EDGE,
	Kite,
	kiteAt,
	PANELS,
	POSE,
	TAIL,
} from "./style-kite";
import { type Art, at, dice, Flower, Sheet } from "./style-parts";

/** The drawings of styles that imitate a material or a craft. */

/* ---------- Stained glass ---------- */
/** Panes between two rings around the kite, some of them split differently. */
const PANES = (() => {
	const [x, y] = [366, 128];
	const roll = dice(17);
	const out: { d: string; fill: string }[] = [];
	const ring = (
		from: number,
		to: number,
		count: number,
		turn: number,
		pick: (degrees: number) => string[],
	) => {
		for (let i = 0; i < count; i++) {
			const [a, b] = [i, i + 1].map((n) => turn + (n * 360) / count);
			const corners = [
				at(x, y, from, a),
				at(x, y, to, a),
				at(x, y, to, b),
				at(x, y, from, b),
			].map((p) => p.join(" "));
			const inks = pick((a + b) / 2);
			out.push({
				d: `M${corners[0]}L${corners[1]}A${to} ${to} 0 0 1 ${corners[2]}L${corners[3]}A${from} ${from} 0 0 0 ${corners[0]}Z`,
				fill: inks[Math.floor(roll() * inks.length)],
			});
		}
	};
	const ground = (degrees: number) =>
		Math.cos((degrees * Math.PI) / 180) < -0.3;
	ring(116, 260, 20, 4, (a) =>
		ground(a)
			? ["#1c7a52", "#2f9e5b", "#135c48"]
			: ["#1c4fb4", "#2a6fd6", "#173a8c", "#3d8fe0"],
	);
	ring(84, 116, 16, 10, (a) =>
		ground(a) ? ["#7cc04a", "#4fa84f"] : ["#7fc4f0", "#5aa7e6", "#a3dbf5"],
	);
	ring(0.1, 84, 12, 0, () => ["#ffd25c", "#ffbf3a", "#ffe08a", "#ffab2e"]);
	return out;
})();

/* ---------- Mosaic ---------- */
const TILE = 5.2;
/** One layer of small stones: `ink` says which colors may lie at a place. */
function lay(
	cols: number,
	rows: number,
	seed: number,
	ink: (x: number, y: number) => string[] | undefined,
) {
	const roll = dice(seed);
	const paths = new Map<string, string>();
	for (let row = 0; row < rows; row++)
		for (let col = 0; col < cols; col++) {
			const inks = ink((col + 0.5) * TILE, (row + 0.5) * TILE);
			// Crooked by up to a fifth of a stone.
			const [a, b, c, d] = [roll(), roll(), roll(), roll()].map((v) =>
				Math.round(v * 9),
			);
			const pick = roll();
			if (!inks) continue;
			const fill = inks[Math.floor(pick * inks.length)];
			const [x, y] = [col, row].map((v) => Math.round(v * TILE * 10));
			paths.set(
				fill,
				`${paths.get(fill) ?? ""}M${x + a} ${y + b}l${45 - a} ${c - b}l${d - 8} ${44 - c}l${a - 38} ${b - 7}z`,
			);
		}
	return [...paths].map(([fill, d]) => (
		<path key={fill} d={d} fill={fill} transform="scale(.1)" />
	));
}

const KEY = ["#######.", "#.....#.", "#.###.#.", "#...#.#.", "#####.##"];
const STONE = {
	sky: ["#7db3c9", "#91c0d1", "#6ea7c0", "#9fcad6"],
	sea: ["#1f5f86", "#2b7299", "#174c6e", "#3a86a8"],
	sun: ["#e9a23b", "#f0b75a", "#df8d2c"],
	red: ["#b5442c", "#c45337", "#a13a25"],
	cream: ["#f3e6c8", "#eadab6", "#f8efd9"],
	ink: ["#17344d", "#1f4260", "#122a40"],
};
const PICTURE = lay(37, 38, 5, (x, y) => {
	const sun = Math.hypot(x - 28, y - 34);
	if (sun < 17) return STONE.sun;
	if (sun < 23.5) return STONE.cream;
	const wave = 158 + Math.sin(x / 11) * 5;
	if (y > wave + 7)
		return Math.floor((y - wave) / 14) % 2 ? STONE.cream : STONE.sea;
	if (y > wave) return STONE.ink;
	return STONE.sky;
});
const KEY_BORDER = lay(89, 5, 9, (x, y) =>
	KEY[Math.floor(y / TILE)][Math.floor(x / TILE) % 8] === "#"
		? STONE.ink
		: STONE.cream,
);
const KITE_STONES = lay(34, 38, 13, (left, top) => {
	// A little smaller, so that the tail ends above the border.
	const [x, y] = [left / 0.93 + 4, top / 0.93];
	const on = kiteAt(x, y);
	if (on === 5) return STONE.ink;
	if (on) {
		const edge = [
			[3, 0],
			[-3, 0],
			[0, 4],
			[0, -4],
		].some(([dx, dy]) => {
			const near = kiteAt(x + dx, y + dy);
			return !near || near === 5;
		});
		if (edge) return STONE.ink;
		return on === 1 || on === 4 ? STONE.red : STONE.cream;
	}
});

/* ---------- Linocut ---------- */
/** Cuts of the knife: thin at both ends, in rings around the kite. */
const GOUGES = (() => {
	const roll = dice(53);
	let d = "";
	const cut = (
		x: number,
		y: number,
		angle: number,
		long: number,
		w: number,
	) => {
		const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
		const p = (a: number, b: number) =>
			`${(x + ux * a - uy * b).toFixed(1)} ${(y + uy * a + ux * b).toFixed(1)}`;
		d += `M${p(0, 0)}Q${p(long * 0.35, w)} ${p(long, 0)}Q${p(long * 0.4, -w)} ${p(0, 0)}Z`;
	};
	for (let ring = 0; ring < 5; ring++) {
		const count = 26 + ring * 6;
		for (let i = 0; i < count; i++) {
			const a = ((i + (ring % 2) * 0.5) / count) * Math.PI * 2 + roll() * 0.05;
			const r = 74 + ring * 21 + roll() * 6;
			const [x, y] = [366 + Math.cos(a) * r, 118 + Math.sin(a) * r];
			if (y > 196 || x < 276 || x > 440 || y < 42) continue;
			cut(x, y, a, 11 + roll() * 6, 1.3 + roll() * 1.3);
		}
	}
	for (let row = 0; row < 4; row++)
		for (let i = 0; i < 8; i++)
			cut(
				278 + i * 21 + (row % 2) * 10,
				208 + row * 9 + Math.sin(i * 1.4 + row) * 2.5,
				Math.sin(i * 1.4 + row) * 0.22,
				15 + roll() * 7,
				2.4,
			);
	return d;
})();
/** Ridges that the knife left standing where nothing should print. */
const CHATTER = (() => {
	const roll = dice(67);
	return Array.from({ length: 34 }, () => {
		const x = roll() > 0.5 ? 262 + roll() * 6 : roll() * 456;
		const y = x > 256 && x < 270 ? 40 + roll() * 200 : 248 + roll() * 7;
		return `M${x.toFixed(0)} ${y.toFixed(0)}l${(roll() * 9 - 2).toFixed(1)} ${(roll() * 3 - 1.5).toFixed(1)}`;
	}).join("");
})();

/* ---------- Embroidery ---------- */
const THREADS: [name: string, turn: number, inks: string[]][] = [
	["red", 52, ["#c8383f", "#e2585c", "#a92b35"]],
	["gold", -48, ["#eeb13c", "#ffd06b", "#d7962a"]],
	["blue", 40, ["#2f6f9f", "#5495c2", "#235a85"]],
	["teal", -52, ["#2c8a7a", "#4fb09d", "#216e61"]],
];

/** A leaf in satin stitch around 0 0, pointing up. */
const Leaf = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${turn})`}>
		<path d="M0 0C-7-6-7-15 0-23C7-15 7-6 0 0Z" fill="url(#sty-thread-teal)" />
		<path d="M0 0V-21" stroke="#1d5c51" strokeWidth=".9" />
	</g>
);

/* ---------- Botanical ---------- */
/** A leaf with veins, drawn from its stalk at 0 0 upward. */
const Blade = ({
	x,
	y,
	turn,
	s = 1,
	tint = "#9fb57a",
}: {
	x: number;
	y: number;
	turn: number;
	s?: number;
	tint?: string;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<path
			d="M0 0C-12-8-13-24 0-42C13-24 12-8 0 0Z"
			fill={tint}
			fillOpacity=".62"
		/>
		<path d="M0 0V-41" />
		<path
			d="M0-7L-7-14M0-7L7-14M0-13L-9-21M0-13L9-21M0-19L-8.500-27M0-19L8.500-27M0-25L-6-32M0-25L6-32M0-31L-3.500-36M0-31L3.500-36"
			strokeWidth=".4"
		/>
	</g>
);

const Poppy = ({
	x,
	y,
	s,
	turn,
}: {
	x: number;
	y: number;
	s: number;
	turn: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<g fill="#d9715a" fillOpacity=".7">
			<path d="M0 2C-20 6-26-12-16-22C-8-28-2-18 0 2Z" />
			<path d="M0 2C20 6 26-12 16-22C8-28 2-18 0 2Z" />
			<path d="M0 3C-14-2-13-26 0-28C13-26 14-2 0 3Z" fill="#e58a70" />
		</g>
		<path
			d="M0 0V-22M-3 0C-6-8-7-14-6-21M3 0C6-8 7-14 6-21M-6 0C-12-6-15-10-16-17M6 0C12-6 15-10 16-17"
			fill="none"
			strokeWidth=".4"
		/>
		<path d="M-4 3Q0 7 4 3L3-2H-3Z" fill="#8fa568" />
	</g>
);

export const CRAFTS: Record<string, Art> = {
	skeuo: {
		back: (
			<>
				<svg className="none" aria-hidden="true">
					<defs>
						<linearGradient id="sty-lath" x1="0" x2="1">
							<stop stopColor="#f0cf98" />
							<stop offset=".5" stopColor="#b98346" />
							<stop offset="1" stopColor="#7d5226" />
						</linearGradient>
						{[
							["a", "#d8412f", "#b52c1e"],
							["b", "#f6ead0", "#e3d2ae"],
						].map(([name, light, dark]) => (
							<pattern
								key={name}
								id={`sty-cloth-${name}`}
								width="3"
								height="3"
								patternUnits="userSpaceOnUse"
							>
								<path d="M0 0H3V3H0Z" fill={light} />
								<path
									d="M0 0H1.500V1.500H0ZM1.500 1.500H3V3H1.500Z"
									fill={dark}
								/>
							</pattern>
						))}
					</defs>
				</svg>
				<Sheet>
					<rect className="seam" x="7" y="44" width="442" height="206" rx="9" />
				</Sheet>
				<i className="bar" />
				<i className="screw a" />
				<i className="screw b" />
				<i className="note" />
				<i className="knob">
					<i />
				</i>
			</>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
					<path className="k-tail" d={TAIL} />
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
					<path className="hem" d="M0 -58L40 -14L0 52L-40 -14Z" />
					<path d="M-2 -66H2V62H-2Z" fill="url(#sty-lath)" />
					<path d="M-48 -16H48V-12H-48Z" fill="url(#sty-lath)" />
					<path className="shine" d="M0 -64L46 -14H20L-10 -53Z" />
					<circle cy="-14" r="5" fill="#8a5f16" />
					<circle cx="-.6" cy="-14.800" r="4.200" fill="#e9bd55" />
					<circle cx="-1.800" cy="-16" r="1.400" fill="#fff6d8" />
				</g>
			</svg>
		),
	},
	stained: {
		back: (
			<>
				<Sheet>
					<g stroke="#17131c" strokeWidth="3.4" strokeLinejoin="round">
						{PANES.map(({ d, fill }) => (
							<path key={d} d={d} fill={fill} />
						))}
						{["#c42f3b", "#2a6fd6", "#f0a92c", "#2f9e5b", "#7a3aa8"].flatMap(
							(ink, i, all) => [
								<path
									key={`${ink} left`}
									d={`M-3 ${36 + i * 45}h14v45h-14Z`}
									fill={ink}
								/>,
								<path
									key={`${ink} foot`}
									d={`M${10 + i * 50} 246h50v14h-50Z`}
									fill={all[(i + 2) % 5]}
								/>,
							],
						)}
						<path d="M11 36H262V246H11Z" fill="#fdf0cf" />
						<path d="M0 0H456V34H0Z" fill="#17131c" />
					</g>
				</Sheet>
				<div className="light" />
			</>
		),
	},
	mosaic: {
		back: (
			<Sheet>
				<g transform="translate(268 36)">{PICTURE}</g>
				<g transform="translate(-2 232)">{KEY_BORDER}</g>
			</Sheet>
		),
		kite: (
			<svg viewBox="0 0 172 206" aria-hidden="true">
				<g>{KITE_STONES}</g>
			</svg>
		),
		front: <div className="glare" />,
	},
	lino: {
		back: (
			<Sheet>
				<defs>
					<filter id="sty-rough" x="-5%" y="-5%" width="110%" height="110%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".09"
							numOctaves="2"
							seed="6"
							result="n"
						/>
						<feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
					</filter>
				</defs>
				<g className="print" filter="url(#sty-rough)">
					<path d="M272 38L446 41L443 246L275 243Z" fill="#17130f" />
					<path d={GOUGES} fill="#f1e7d0" />
				</g>
				<path
					d={CHATTER}
					stroke="#17130f"
					strokeWidth="1.1"
					strokeLinecap="round"
				/>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE} filter="url(#sty-rough)">
					<path className="k-halo" d={EDGE} />
					<path className="k-halo thin" d={TAIL} />
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					<path
						className="cuts"
						d="M-6 -48L-9 -20M-13 -40L-17 -19M-21 -32L-26 -18M-30 -24L-33 -18M6 -4L7 38M13 -5L13 26M21 -6L19 14M29 -7L26 3M37 -9L34 -6"
					/>
					<path
						className="cuts dark"
						d="M6 -46L10 -20M13 -38L18 -19M21 -30L27 -18M-6 -4L-7 36M-14 -5L-14 24M-22 -6L-20 12M-31 -8L-28 0"
					/>
					<path className="k-spar" d="M0 -64V60M-46 -14H46" />
					<path className="k-edge" d={EDGE} />
					<path className="k-tail" d={TAIL} />
					{BOWS.map((y, i) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18}) scale(1.15)`}
						/>
					))}
				</g>
			</svg>
		),
	},
	stitch: {
		back: (
			<Sheet>
				<defs>
					{THREADS.map(([name, turn, inks]) => (
						<pattern
							key={name}
							id={`sty-thread-${name}`}
							width="4.2"
							height="26"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<path d="M0 0H4.200V26H0Z" fill={inks[0]} />
							<path d="M.5 0V26M2.600 0V26" stroke={inks[1]} strokeWidth=".8" />
							<path
								d="M1.700 0V26M3.800 0V26"
								stroke={inks[2]}
								strokeWidth=".6"
							/>
						</pattern>
					))}
					<linearGradient id="sty-hoop" x2="1" y2="1">
						<stop stopColor="#e9c48c" />
						<stop offset=".5" stopColor="#c08d4f" />
						<stop offset="1" stopColor="#8f6230" />
					</linearGradient>
				</defs>
				<path className="running" d="M22 36H434" />
				<circle cx="354" cy="142" r="93" fill="#f7f1e2" />
				<g strokeLinecap="round" fill="none">
					<path
						className="sewn"
						d="M290 194C312 178 324 214 346 206S386 214 416 188"
						stroke="#2c8a7a"
						strokeWidth="2.4"
						strokeDasharray="5 2"
					/>
				</g>
				<Leaf x={308} y={194} turn={-34} />
				<Leaf x={326} y={204} turn={28} />
				<Leaf x={388} y={208} turn={-24} />
				<Leaf x={402} y={200} turn={40} />
				<g className="blooms">
					<Flower
						x={294}
						y={190}
						r={14}
						fill="url(#sty-thread-red)"
						heart="#eeb13c"
						petals={5}
					/>
					<Flower
						x={415}
						y={184}
						r={13}
						fill="url(#sty-thread-gold)"
						heart="#c8383f"
						petals={5}
					/>
					<Flower
						x={368}
						y={216}
						r={11}
						fill="url(#sty-thread-blue)"
						heart="#ffd06b"
						petals={5}
					/>
				</g>
				<g fill="none">
					<circle
						cx="354"
						cy="144"
						r="94"
						stroke="rgb(70 45 15 / .3)"
						strokeWidth="9"
					/>
					<circle
						cx="354"
						cy="142"
						r="94"
						stroke="url(#sty-hoop)"
						strokeWidth="8"
					/>
					<circle
						cx="354"
						cy="142"
						r="94"
						stroke="#7a5226"
						strokeOpacity=".55"
						strokeWidth=".9"
					/>
				</g>
				<path d="M418 66l12-9 7 9-12 9Z" fill="#b9b4a8" stroke="#77736a" />
			</Sheet>
		),
		front: (
			<svg className="needle" viewBox="0 0 60 16" aria-hidden="true">
				<path d="M0 8Q28 4 56 6.500Q60 8 56 9.500Q28 11 0 8Z" fill="#c9ced6" />
				<path d="M44 8H53" stroke="#6b7280" strokeWidth="1.600" />
				<path
					d="M49 8C58 -4 70 14 82 4"
					fill="none"
					stroke="#c8383f"
					strokeWidth="1.500"
				/>
			</svg>
		),
	},
	chalk: {
		back: (
			<>
				<i className="wipe a" />
				<i className="wipe b" />
				<Sheet className="sheet dusty">
					<g className="lines" fill="none" strokeLinecap="round">
						<path
							pathLength={1}
							d="M24 156C70 150 130 154 176 149"
							stroke="#ffe08a"
						/>
						<path
							pathLength={1}
							d="M286 214C300 204 312 224 326 214S350 224 364 214S390 224 404 214S424 222 434 214"
							stroke="#9fd6f2"
						/>
						<path
							pathLength={1}
							d="M296 226C308 219 318 233 332 225S356 233 370 225S396 232 410 225"
							stroke="#9fd6f2"
						/>
						<path
							pathLength={1}
							d="M268 136C282 129 292 142 308 133M301 127L309 133L302 140M262 158C274 152 284 163 296 156M289 150L297 156L290 162"
							stroke="#f4f1e6"
						/>
						<path
							pathLength={1}
							d="M278 60a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M289 42V36M289 78V84M271 60H265M307 60H313M276 47L272 43M302 47L306 43M276 73L272 77M302 73L306 77"
							stroke="#ffe08a"
						/>
					</g>
				</Sheet>
			</>
		),
		kite: (
			<Kite className="dusty">
				<defs>
					{[
						["a", "#ff9d94", 38],
						["b", "#ffe08a", -34],
					].map(([name, ink, turn]) => (
						<pattern
							key={name}
							id={`sty-chalk-${name}`}
							width="4"
							height="14"
							patternUnits="userSpaceOnUse"
							patternTransform={`rotate(${turn})`}
						>
							<path d="M0 0H4V14H0Z" fill={String(ink)} fillOpacity=".28" />
							<path
								d="M1.500 0Q3 4 1.500 7T1.500 14"
								stroke={String(ink)}
								strokeWidth="2"
								fill="none"
							/>
						</pattern>
					))}
				</defs>
			</Kite>
		),
		front: (
			<>
				<i className="frame" />
				<i className="stick a" />
				<i className="stick b" />
			</>
		),
	},
	botanic: {
		back: (
			<Sheet>
				<g fill="none" stroke="#5b4a2e">
					<path d="M8 8H448V249H8Z" strokeWidth="1.2" />
					<path d="M11.500 11.500H444.500V245.500H11.500Z" strokeWidth=".5" />
				</g>
				<g stroke="#4a4026" strokeWidth=".8" strokeLinecap="round">
					<g transform="translate(-11 0)">
						<g className="plant">
							<path
								d="M426 246C420 204 436 170 424 128S430 82 434 66"
								fill="none"
								strokeWidth="1.500"
							/>
							<path d="M424 128C416 112 414 108 412 98" fill="none" />
							<Blade x={428} y={218} turn={-58} s={0.9} />
							<Blade x={429} y={194} turn={48} s={0.42} />
							<Blade x={429} y={166} turn={-52} s={0.72} />
							<Blade x={425} y={138} turn={44} s={0.5} />
							<Poppy x={434} y={64} s={0.62} turn={4} />
							<path
								d="M412 98C406 94 406 84 411 80C417 84 418 94 412 98Z"
								fill="#9fb57a"
								fillOpacity=".7"
							/>
						</g>
					</g>
					{/* A fern on the other side, and a cut seed head. */}
					<path d="M268 246C264 222 270 196 284 174" fill="none" />
					{Array.from({ length: 8 }, (_, i) => {
						const [x, y] = [268 + i * i * 0.24, 236 - i * 8];
						return (
							<g key={y}>
								<Blade x={x} y={y} turn={-68 + i * 6} s={0.46 - i * 0.035} />
								<Blade x={x} y={y} turn={84 + i * -4} s={0.46 - i * 0.035} />
							</g>
						);
					})}
					<g transform="translate(368 224)">
						<circle r="13" fill="#d9c58c" fillOpacity=".6" />
						<circle r="4" fill="#9fb57a" fillOpacity=".7" />
						{Array.from({ length: 8 }, (_, i) => {
							const [a, b] = [4, 13].map((r) => at(0, 0, r, i * 45));
							const [sx, sy] = at(0, 0, 9, i * 45 + 22);
							return (
								<g key={sx + sy}>
									<path d={`M${a.join(" ")}L${b.join(" ")}`} strokeWidth=".5" />
									<circle
										cx={sx}
										cy={sy}
										r="1.600"
										fill="#6b4a26"
										stroke="none"
									/>
								</g>
							);
						})}
					</g>
				</g>
				<g className="figs">
					<text x="384" y="239">
						Fig. 2.
					</text>
					<text x="298" y="52">
						Fig. 1.
					</text>
				</g>
			</Sheet>
		),
		kite: (
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g
					transform={`${POSE} scale(.9)`}
					stroke="#4a4026"
					strokeWidth=".8"
					strokeLinejoin="round"
				>
					<path d={TAIL} fill="none" strokeWidth="1.300" />
					{BOWS.map((y, i) => (
						<g key={y}>
							<Blade x={0} y={y} turn={i % 2 ? 62 : 108} s={0.4} />
							<Blade x={0} y={y} turn={i % 2 ? -108 : -62} s={0.4} />
						</g>
					))}
					{PANELS.map((d, i) => (
						<path key={d} className={`k${i + 1}`} d={d} />
					))}
					{/* Veins, as in a leaf. */}
					<path
						d="M0 -64V60M-46 -14H46"
						strokeWidth="1.300"
						strokeLinecap="round"
					/>
					<path
						d={[1, -1]
							.map((side) =>
								[
									[-52, 10, -53.1],
									[-44, 17, -45.5],
									[-36, 25, -36.8],
									[-27, 33, -28.1],
									[-4, 34, 3],
									[8, 27, 16],
									[20, 19, 29],
									[32, 12, 40],
									[43, 5, 51],
								]
									.map(
										([from, x, to]) =>
											`M0 ${from}Q${side * x * 0.5} ${from - 1} ${side * x} ${to}`,
									)
									.join(""),
							)
							.join("")}
						fill="none"
						strokeWidth=".45"
					/>
				</g>
			</svg>
		),
	},
};
