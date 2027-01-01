import type { Art } from "../../style-parts";
import { dice, round, Sheet } from "../../style-parts";

type Point = [x: number, y: number];

/** The kite of the hero, turned a little into the depth of the page. */
const TOP: Point = [356, 46];
const RIGHT: Point = [394, 105];
const FOOT: Point = [325, 170];
const LEFT: Point = [297, 82];
const HEART: Point = [347, 94];

/**
 * A line as a designer draws it: from the shoulder, past both ends, and more
 * than once until it is right.
 */
function strokes(seed: number, a: Point, b: Point, times = 2, past = 9) {
	const roll = dice(seed);
	const off = (by: number) => (roll() - 0.5) * by;
	const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
	const [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
	return Array.from({ length: times }, () => {
		const [start, end] = [past * (0.4 + roll()), past * (0.4 + roll())];
		const from = [a[0] - ux * start + off(2.4), a[1] - uy * start + off(2.4)];
		const to = [b[0] + ux * end + off(2.4), b[1] + uy * end + off(2.4)];
		const mid = [
			(a[0] + b[0]) / 2 - uy * off(4),
			(a[1] + b[1]) / 2 + ux * off(4),
		];
		return `M${from.map(round).join(" ")}Q${mid.map(round).join(" ")} ${to.map(round).join(" ")}`;
	});
}

const INK = [
	...strokes(11, TOP, RIGHT, 3),
	...strokes(23, RIGHT, FOOT, 3),
	...strokes(37, FOOT, LEFT, 2),
	...strokes(41, LEFT, TOP, 3),
	...strokes(59, TOP, FOOT, 1, 5),
	...strokes(67, LEFT, RIGHT, 1, 5),
];

/** Blue pencil under the ink: axes, long guides and the box around the kite. */
const PENCIL = [
	...strokes(71, TOP, FOOT, 2, 22),
	...strokes(83, LEFT, RIGHT, 2, 40),
	...strokes(97, LEFT, TOP, 1, 26),
	...strokes(101, FOOT, RIGHT, 1, 30),
	...strokes(113, [290, 47], [398, 62], 1, 14),
	...strokes(127, [282, 166], [400, 184], 1, 14),
];

const area = (...points: Point[]) =>
	`M${points.map((p) => p.join(" ")).join("L")}Z`;

/** Felt-tip strokes side by side; where two meet, the color doubles. */
const bands = (x: number, y: number, count: number, long: number) =>
	Array.from(
		{ length: count },
		(_, i) => `M${x + i * 7.4} ${y + i * 2.2}l${-long * 0.42} ${long}`,
	);

/** Three quick ideas in the margin; the second one was chosen. */
const IDEAS = [
	{
		y: 50,
		ink: "M-12 6L0 -11L12 6L0 1ZM0 -11V1M-12 6Q-6 2 0 1Q6 2 12 6M0 1Q3 8 -2 13",
		shade: "M0 -11L12 6L0 1Z",
	},
	{
		y: 98,
		ink: "M1 -14L11 -3L-3 13L-10 -5ZM1 -14L-3 13M-10 -5L11 -3M-3 13Q1 16 -3 18",
		shade: "M1 -14L11 -3L-1 -4Z",
	},
	{
		y: 146,
		ink: "M-9 -9L2 -12L9 -7L-2 -4ZM-9 -9V-2L-2 3V-4M9 -7V0L-2 3M-9 5L-2 10L9 7M-9 5V11L-2 16L9 13V7M-2 10V16M-9 -2V5M-2 3V10M9 0V7",
		shade: "M-2 -4L9 -7V0L-2 3ZM-2 10L9 7V13L-2 16Z",
	},
];

export const art: Art = {
	back: (
		<Sheet>
			{/* Lettering guides, drawn before the headline was. */}
			<g className="pencil">
				<path d="M8 74.500Q130 73.500 262 75.200M6 100Q140 101 270 99.500M9 116.500Q120 115.500 226 117M7 142Q120 143 232 141.500" />
				<path d="M21 62V154M236 66L232 108" />
			</g>
		</Sheet>
	),
	kite: (
		<Sheet>
			<defs>
				<clipPath id="sty-felt">
					<path d={area(HEART, FOOT, [294, 81])} />
				</clipPath>
				<clipPath id="sty-felt-a">
					<path d={area(TOP, HEART, [294, 81])} />
				</clipPath>
				<clipPath id="sty-felt-b">
					<path d={area(HEART, [397, 105], [325, 173])} />
				</clipPath>
			</defs>

			{/* The shadow on the table, then the sail: grey first, one color last. */}
			<g className="felt grey table">
				<path d="M296 236L320 222L313 237L338 221L332 237L356 221L351 234L370 223" />
			</g>
			<g className="felt grey" clipPath="url(#sty-felt)">
				{bands(330, 70, 7, 92).map((d) => (
					<path key={d} d={d} />
				))}
				<path className="deep" d="M343 100L322 168" />
			</g>
			<g className="felt" clipPath="url(#sty-felt-a)">
				{bands(322, 36, 8, 70).map((d) => (
					<path key={d} d={d} />
				))}
			</g>
			<g className="felt" clipPath="url(#sty-felt-b)">
				{bands(356, 82, 8, 88).map((d) => (
					<path key={d} d={d} />
				))}
			</g>
			<g className="pencil">
				{PENCIL.map((d) => (
					<path key={d} d={d} pathLength={1} />
				))}
				<ellipse
					cx="346"
					cy="96"
					rx="61"
					ry="64"
					transform="rotate(12 346 96)"
				/>
				<ellipse
					cx="345"
					cy="98"
					rx="63"
					ry="66"
					transform="rotate(-8 345 98)"
				/>
			</g>
			<path className="gleam" d="M305 80L349 53M352 100L384 105" />

			<g className="ink">
				{INK.map((d, i) => (
					<path
						key={d}
						d={d}
						pathLength={1}
						style={{ animationDelay: `calc(var(--base) * ${i} * 0.008)` }}
					/>
				))}
				<path
					className="thin"
					d="M325 171Q338 184 326 196T328 217M327 170Q341 184 328 197T331 219"
					pathLength={1}
				/>
				<path
					className="thin"
					d="M331 181L343 176L341 187L329 183L319 190L320 178ZM326 201L338 204L333 213L325 203L314 207L317 196Z"
					pathLength={1}
				/>
				<path
					className="thin"
					d="M347 94Q362 150 396 214M348 94Q366 152 400 212"
					pathLength={1}
				/>
			</g>

			{IDEAS.map(({ y, ink, shade }, i) => (
				<g key={y} transform={`translate(428 ${y + 6})`}>
					<path
						className={i === 1 ? "felt-flat" : "felt-flat grey"}
						d={shade}
					/>
					<path className="idea" d={ink} />
				</g>
			))}
			<g className="pick">
				<path d="M428 82C447 80 452 98 446 112C440 126 414 126 409 111C405 97 412 83 434 84" />
			</g>
			<g className="remark">
				<path d="M304 52Q314 46 322 57M322 57L316 55.500M322 57L322.500 51" />
				<text x="270" y="50" transform="rotate(-4 270 50)">
					lighter?
				</text>
				<text x="405" y="187" transform="rotate(-3 405 187)">
					box: no
				</text>
				<text x="272" y="196" transform="rotate(-3 272 196)">
					long tail
				</text>
				<path d="M306 192Q312 190 318 193M318 193L313.500 189.500M318 193L313 195.500" />
			</g>
		</Sheet>
	),
};
