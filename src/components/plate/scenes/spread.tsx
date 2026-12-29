import {
	A,
	AM,
	BASE,
	Baseline,
	Chart,
	Grid,
	H,
	HALF,
	INK,
	Legend,
	N2,
	N3,
	PAPER,
	pin,
	round,
	SLIM,
	Tip,
	useHot,
	WIDE,
	XAxis,
	YAxis,
	yScale,
} from "./chart-parts";

/** Flights in each five minutes. Adds up to the year's 754. */
const LASTED = [14, 38, 72, 110, 132, 118, 92, 68, 48, 32, 19, 11];

function Histogram() {
	const [hot, on] = useHot(8);
	const y = yScale(150);
	const x = (minutes: number) => 40 + (minutes / 60) * (HALF - 52);
	return (
		<Chart
			slug="histogram"
			at={[0.185, 0.765]}
			title="How long flights last, minutes"
			w={HALF}
		>
			<Grid
				at={[y(50), y(100), y(150)]}
				w={HALF}
				pinned={pin("right", 0.99, 0.5)}
			/>
			<YAxis
				pinned={pin("left", -0.22, 0.06)}
				t={[
					["0", y(0)],
					["50", y(50)],
					["100", y(100)],
					["150", y(150)],
				]}
			/>
			{LASTED.map((v, i) => (
				<rect
					key={v}
					data-s={i === 1 ? "Bin" : undefined}
					{...pin("left", 0.14, 0.3)}
					x={x(i * 5)}
					y={y(v)}
					width={x(5) - x(0)}
					height={BASE - y(v)}
					fill={i === hot ? INK : N2}
					stroke={INK}
					strokeWidth="2"
				/>
			))}
			<Baseline w={HALF} />
			<rect
				data-s="ReferenceLine"
				{...pin("right", 0.5, 0.03)}
				x={x(25.5) - 2}
				y="2"
				width="4"
				height={BASE - 2}
				fill={A}
			/>
			<text x={x(25.5) - 9} y="13" textAnchor="end" className="vl halo">
				Half are under 26
			</text>
			<Tip
				x={x(hot < 5 ? hot * 5 + 5 : hot * 5)}
				from={hot < 5 ? "right" : "left"}
				y={y(LASTED[hot]) - 7}
				max={HALF}
				at={pin("right", 0.96, 0.5)}
				lines={[`${hot * 5} to ${hot * 5 + 5} min`, `${LASTED[hot]} flights`]}
			/>
			<XAxis
				pinned={pin("right", 1.012, 0.5)}
				t={[0, 10, 20, 30, 40, 50, 60].map((m) => [m, x(m)])}
			/>
			{LASTED.map((v, i) => (
				<rect
					key={v}
					x={x(i * 5)}
					y="0"
					width={x(5) - x(0)}
					height={H}
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** One flight each: wind in mph, minutes in the air. */
const LOGGED: [number, number][] = [
	[4, 11],
	[5, 19],
	[5.5, 8],
	[6.5, 16],
	[7, 27],
	[7.5, 13],
	[8, 21],
	[8.5, 30],
	[9, 17],
	[9.5, 25],
	[10, 34],
	[10.5, 20],
	[11, 28],
	[11.5, 38],
	[12, 24],
	[12.5, 33],
	[13, 41],
	[13.5, 29],
	[14, 36],
	[14.5, 45],
	[15, 31],
	[15.5, 40],
	[16, 49],
	[16.5, 35],
	[17, 43],
	[18, 52],
	[18.5, 39],
	[19, 47],
	[20, 55],
	[21, 44],
	[22, 53],
	[23, 57],
];

/** Least squares, so the trend line is the real one. */
const TREND = (() => {
	const n = LOGGED.length;
	const mx = LOGGED.reduce((s, p) => s + p[0], 0) / n;
	const my = LOGGED.reduce((s, p) => s + p[1], 0) / n;
	const slope =
		LOGGED.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) /
		LOGGED.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
	return (mph: number) => my + slope * (mph - mx);
})();

function ScatterPlot() {
	const [hot, on] = useHot(29);
	const y = yScale(60);
	const x = (mph: number) => Math.round(400 + mph * 184) / 10;
	const [wind, time] = LOGGED[hot];
	return (
		<Chart
			slug="scatter-plot"
			at={[0.951, 0.21]}
			title="More wind, longer flights"
			w={HALF}
			legend={<span className="unit">Minutes up, by wind in mph</span>}
		>
			<Grid
				at={[y(20), y(40), y(60)]}
				cross={[5, 10, 15, 20, 25].map(x)}
				w={HALF}
				pinned={pin("right", 0.995, 0.334)}
			/>
			<YAxis
				pinned={pin("left", -0.22, 0.06)}
				t={[
					["0", y(0)],
					["20", y(20)],
					["40", y(40)],
					["60", y(60)],
				]}
			/>
			<Baseline w={HALF} />
			<path
				data-s="ReferenceLine"
				{...pin("right", 0.99, 0.01)}
				d={`M${x(3)} ${y(TREND(3))}L${x(24.5)} ${y(TREND(24.5))}`}
				stroke={A}
				strokeWidth="2.5"
			/>
			<g data-s="Scatter" {...pin("left", 0.17, 0.62)}>
				{LOGGED.map(([w, t], i) => (
					<circle
						key={w}
						data-s={i === 0 ? "Dot" : undefined}
						{...pin("left", 0.3, 0.5)}
						cx={x(w)}
						cy={y(t)}
						r={i === hot ? 7 : 5}
						fill={i === hot ? A : INK}
						stroke={PAPER}
						strokeWidth="1.5"
					/>
				))}
			</g>
			<Tip
				x={x(wind) + 14}
				y={y(time) + 42}
				max={HALF}
				at={pin("right", 0.95, 0.5)}
				lines={[`${wind} mph, ${time} min`]}
			/>
			<XAxis
				pinned={pin("right", 1.012, 0.5)}
				t={[0, 5, 10, 15, 20, 25].map((m) => [m, x(m)])}
			/>
			{LOGGED.map(([w, t], i) => (
				<circle
					key={w}
					cx={x(w)}
					cy={y(t)}
					r="10"
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** What half of the flights lie between, from each spot, in minutes. */
const SPOTS: [
	name: string,
	low: number,
	q1: number,
	median: number,
	q3: number,
	high: number,
	outliers: number[],
][] = [
	["North beach", 6, 19, 28, 38, 56, []],
	["Castle hill", 4, 15, 24, 33, 49, [59]],
	["Airfield", 10, 23, 31, 39, 57, []],
	["Reservoir", 3, 11, 17, 24, 37, [46, 52]],
];
const MINUTES: [string, number][] = [0, 20, 40, 60].map((m) => [
	String(m),
	yScale(60)(m),
]);
const spotX = (i: number) => 96 + i * 119;

function BoxPlot() {
	const [hot, on] = useHot(0);
	const y = yScale(60);
	return (
		<Chart
			slug="box-plot"
			at={[0.186, 0.33]}
			title="Flight times by spot"
			w={HALF}
			legend={<span className="unit">Minutes in the air</span>}
		>
			<Grid
				at={[y(20), y(40), y(60)]}
				w={HALF}
				pinned={pin("right", 0.99, 0)}
			/>
			<YAxis t={MINUTES} pinned={pin("left", -0.22, 0.8)} />
			<Baseline w={HALF} />
			{SPOTS.map(([name, low, q1, median, q3, high, outliers], i) => {
				const x = spotX(i);
				return (
					<g key={name} {...on(i)}>
						<rect x={x - 58} y="0" width="116" height={H} fill="transparent" />
						<path
							data-s={i === 0 ? "Whisker" : undefined}
							{...pin("left", 0.5, 0.06)}
							d={`M${x} ${y(high)}V${y(q3)}M${x} ${y(q1)}V${y(low)}M${x - 13} ${y(high)}h26M${x - 13} ${y(low)}h26`}
							stroke={INK}
							strokeWidth="2.5"
							fill="none"
						/>
						<rect
							data-s={i === 0 ? "Box" : undefined}
							{...pin("left", 0.05, 0.45)}
							x={x - 29}
							y={y(q3)}
							width="58"
							height={y(q1) - y(q3)}
							fill={i === hot ? AM : N2}
							stroke={INK}
							strokeWidth="2.5"
						/>
						<rect
							data-s={i === 3 ? "Median" : undefined}
							{...pin("right", 0.9, 0.5)}
							x={x - 28}
							y={y(median) - 2}
							width="56"
							height="4"
							fill={i === hot ? "var(--pl-a-text)" : INK}
						/>
						{outliers.map((m, n) => (
							<circle
								key={m}
								data-s={i === 3 && n === 1 ? "Outlier" : undefined}
								data-side="right"
								cx={x}
								cy={y(m)}
								r="4"
								fill={PAPER}
								stroke={INK}
								strokeWidth="2.5"
							/>
						))}
						<text x={x + 36} y={y(median) + 5} className="vl halo">
							{i === hot ? median : ""}
						</text>
					</g>
				);
			})}
			<XAxis t={SPOTS.map(([name], i) => [name, spotX(i)])} />
		</Chart>
	);
}

/** 80 flights from each spot that have exactly the numbers above. */
const SAMPLES = SPOTS.map(([, low, q1, median, q3, high, outliers]) => {
	const five = [low, q1, median, q3, high];
	const all = Array.from({ length: 80 }, (_, i) => {
		const t = (i / 79) * 4;
		const n = Math.min(3, Math.floor(t));
		const s = t - n;
		// Close together near the box, far apart at the ends.
		const bend = n === 0 ? Math.sqrt(s) : n === 3 ? s * s : s;
		return five[n] + (five[n + 1] - five[n]) * bend;
	});
	return [...all, ...outliers];
});
/** How crowded it is around `m` minutes. */
const density = (sample: number[], m: number) =>
	sample.reduce((sum, v) => sum + Math.exp(-(((v - m) / 4.5) ** 2) / 2), 0) /
	sample.length;
const VIOLINS = SAMPLES.map((sample, i) => {
	const y = yScale(60);
	const from = Math.max(0, SPOTS[i][1] - 5);
	const to = 66;
	const steps = Array.from({ length: 32 }, (_, n) => {
		const m = from + ((to - from) * n) / 31;
		return [round(density(sample, m) * 118), y(m)];
	});
	const x = spotX(i);
	const side = (sign: number, list: number[][]) =>
		list.map(([w, at]) => `${round(x + sign * w)} ${at}`).join("L");
	return `M${side(1, steps)}L${side(-1, [...steps].reverse())}Z`;
});

function ViolinPlot() {
	const [hot, on] = useHot(1);
	const y = yScale(60);
	return (
		<Chart
			slug="violin-plot"
			at={[0.93, 0.6]}
			title="The same times, as shapes"
			w={HALF}
			legend={<span className="unit">Wider, more flights</span>}
		>
			<Grid
				at={[y(20), y(40), y(60)]}
				w={HALF}
				pinned={pin("right", 0.99, 0)}
			/>
			<YAxis t={MINUTES} />
			{SPOTS.map(([name, , q1, median, q3], i) => {
				const x = spotX(i);
				return (
					<g key={name} {...on(i)}>
						<rect x={x - 58} y="0" width="116" height={H} fill="transparent" />
						<path
							data-s={i === 0 ? "Violin" : undefined}
							{...pin("left", 0.2, 0.62)}
							d={VIOLINS[i]}
							fill={i === hot ? AM : N2}
							stroke={INK}
							strokeWidth="2"
							strokeLinejoin="round"
						/>
						<rect
							data-s={i === 3 ? "InnerBox" : undefined}
							{...pin("right", 0.8, 0.2)}
							x={x - 4}
							y={y(q3)}
							width="8"
							height={y(q1) - y(q3)}
							rx="3"
							fill={INK}
						/>
						<circle
							data-s={i === 0 ? "Median" : undefined}
							{...pin("left", 0.2, 0.5)}
							cx={x}
							cy={y(median)}
							r="5"
							fill={PAPER}
							stroke={INK}
							strokeWidth="2.5"
						/>
					</g>
				);
			})}
			<Baseline w={HALF} />
			<XAxis t={SPOTS.map(([name], i) => [name, spotX(i)])} />
		</Chart>
	);
}

/** Kites in the shop: price in dollars, top wind in mph, how many sold. */
const SOLD: [string, number, number, number][] = [
	["Pocket", 24, 16, 96],
	["Sled", 36, 27, 22],
	["Gull", 58, 19, 74],
	["Delta", 74, 27, 40],
	["Kestrel", 98, 32, 58],
	["Box", 112, 23, 14],
	["Falcon", 132, 36, 26],
];
/** The area is the number, not the radius. */
const size = (n: number) => round(Math.sqrt(n) * 2.7);

function BubbleChart() {
	const [hot, on] = useHot(5);
	const y = (mph: number) => yScale(30, 14)(mph - 10);
	const x = (dollars: number) => round(40 + dollars * 3.05);
	const [name, price, wind, sold] = SOLD[hot];
	return (
		<Chart
			slug="bubble-chart"
			at={[0.177, 0.71]}
			title="Price, wind and what sells"
			w={HALF}
			legend={
				<div className="key" data-s="SizeLegend" data-side="top">
					<svg width="58" height="30" viewBox="0 0 58 30" aria-hidden="true">
						<circle cx="10" cy="19" r={size(10) - 1} className="ring" />
						<circle cx="40" cy="14.5" r={size(25)} className="ring" />
					</svg>
					10 and 25 sold
				</div>
			}
		>
			<Grid
				at={[y(20), y(30), y(40)]}
				w={HALF}
				pinned={pin("right", 0.99, 0)}
			/>
			<YAxis
				t={[
					["10", y(10)],
					["20", y(20)],
					["30", y(30)],
					["40", y(40)],
				]}
			/>
			<Baseline w={HALF} />
			{SOLD.map(([kite, dollars, mph, n], i) => (
				<circle
					key={kite}
					data-s={i === 4 ? "Bubble" : undefined}
					{...pin("top", 0.5, 0.1)}
					cx={x(dollars)}
					cy={y(mph)}
					r={size(n)}
					fill={i === hot ? A : INK}
					fillOpacity={i === hot ? 0.8 : 0.3}
					stroke={i === hot ? A : INK}
					strokeWidth="2"
					{...on(i)}
				/>
			))}
			<g pointerEvents="none">
				{SOLD.map(([kite, dollars, mph, n], i) => {
					const small = n < 70;
					return (
						<text
							key={kite}
							data-s={i === 0 ? "Label" : undefined}
							data-side="left"
							x={x(dollars) + (small ? size(n) + 5 : 0)}
							y={y(mph) + 5}
							textAnchor={small ? "start" : "middle"}
							className={i === hot ? (small ? "vl accent" : "vl on-a") : "vl"}
						>
							{kite}
						</text>
					);
				})}
			</g>
			<Tip
				x={x(price)}
				y={price > 70 ? y(wind) + size(sold) + 34 : y(wind) - size(sold) - 6}
				max={HALF}
				at={pin("bottom", 0.36, 0.95)}
				lines={[`${name}: $${price}, ${sold} sold`]}
			/>
			<XAxis t={[0, 30, 60, 90, 120, 150].map((d) => [`$${d}`, x(d)])} />
		</Chart>
	);
}

/** The longest flight of every beginner in 2026, in minutes, shortest first. */
const BEST = Array.from({ length: 84 }, (_, i) => {
	const t = (i + 0.5) / 84;
	const wave = Math.log(t / (1 - t));
	return Math.round(24 + wave * (wave > 0 ? 6.2 : 3.8));
}).sort((a, b) => a - b);
const DOT = 5.2;
const bestX = (m: number) => round(20 + m * 8);
/** Each dot goes to its minute, as near to the middle line as there is room. */
const SWARM = (() => {
	const done: [number, number][] = [];
	for (const m of BEST) {
		const x = bestX(m);
		const spots = Array.from(
			{ length: 60 },
			(_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2,
		);
		const free = spots.find((y) =>
			done.every(([a, b]) => Math.hypot(a - x, b - y) >= DOT * 2 + 0.8),
		);
		done.push([x, free ?? 0]);
	}
	return done;
})();

function BeeswarmPlot() {
	const [hot, on] = useHot(81);
	const middle = 72;
	const half = (BEST[41] + BEST[42]) / 2;
	return (
		<Chart
			slug="beeswarm-plot"
			at={[0.905, 0.545]}
			title="Longest flight of each beginner"
			w={HALF}
			legend={<span className="unit">One dot, one person</span>}
		>
			<path
				data-s="ReferenceLine"
				{...pin("top", 0.5, 0.02)}
				d={`M${bestX(half)} 4V${BASE}`}
				stroke={N3}
				strokeWidth="2.5"
			/>
			<text x={bestX(half) - 8} y="14" textAnchor="end" className="vl halo">
				Half are under {half}
			</text>
			<g data-s="Swarm" {...pin("left", 0.2, 0.5)}>
				{SWARM.map(([x, y], i) => (
					<circle
						key={`${x} ${y}`}
						data-s={i === 76 ? "Dot" : undefined}
						data-side="right"
						cx={x}
						cy={middle + y}
						r={i === hot ? DOT + 1.5 : DOT}
						fill={i === hot ? A : INK}
						stroke={i === hot ? PAPER : undefined}
						strokeWidth="1.5"
						{...on(i)}
					/>
				))}
			</g>
			<rect x="20" y={BASE - 1} width={HALF - 20} height="2" fill={INK} />
			<Tip
				x={SWARM[hot][0]}
				y={middle + SWARM[hot][1] - 12}
				max={HALF}
				at={pin("right", 0.95, 0.4)}
				lines={[`${BEST[hot]} minutes`]}
			/>
			<XAxis
				pinned={pin("bottom", 0.3, 0.95)}
				t={[0, 10, 20, 30, 40, 50, 60].map((m) => [m, bestX(m)])}
			/>
		</Chart>
	);
}

/** Best and worst end of each scale, and which is the good one is not said. */
const SCALES: [string, number, number, string][] = [
	["Price", 20, 140, "$"],
	["Weight", 100, 500, "g"],
	["Span", 60, 260, "cm"],
	["Top wind", 10, 40, "mph"],
	["Lift", 0, 10, ""],
	["Speed", 0, 10, ""],
];
const MODELS: [string, number[]][] = [
	["Pocket", [24, 130, 80, 16, 3, 4]],
	["Sled", [36, 190, 120, 22, 6, 2]],
	["Gull", [58, 260, 180, 19, 9, 4]],
	["Delta", [74, 300, 200, 27, 7, 6]],
	["Kestrel", [98, 210, 150, 32, 6, 9]],
	["Box", [112, 460, 140, 23, 8, 3]],
	["Falcon", [132, 350, 240, 36, 5, 10]],
];

function ParallelCoordinates() {
	const [hot, on] = useHot(4);
	const x = (i: number) => 32 + i * 110;
	const y = (v: number, i: number) => {
		const [, lo, hi] = SCALES[i];
		return round(134 - ((v - lo) / (hi - lo)) * 104);
	};
	const line = (values: number[]) =>
		`M${values.map((v, i) => `${x(i)} ${y(v, i)}`).join("L")}`;
	return (
		<Chart
			slug="parallel-coordinates"
			at={[0.05, 0.75]}
			title="Seven kites on six scales"
			w={WIDE}
			legend={
				<Legend
					pinned={pin("top", 0.8, 0)}
					of={[
						[MODELS[hot][0], A, "line"],
						["The others", N3, "line"],
					]}
				/>
			}
		>
			{SCALES.map(([name, lo, hi, unit], i) => (
				<g key={name}>
					<rect
						data-s={i === 0 ? "Axis" : undefined}
						{...pin("left", 0, 0.62)}
						x={x(i) - 1}
						y="28"
						width="2"
						height="108"
						fill={INK}
					/>
					<text
						data-s={i === 0 ? "AxisLabel" : undefined}
						data-side="left"
						x={x(i)}
						y="13"
						textAnchor="middle"
						className="vl"
					>
						{name}
					</text>
					<g
						data-s={i === 5 ? "Scale" : undefined}
						{...pin("right", 0.9, 0.95)}
						className="ax"
						textAnchor="middle"
					>
						<text x={x(i)} y="156">
							{unit === "$" ? `$${lo}` : lo}
						</text>
						<text x={x(i) + 8} y="33" textAnchor="start" className="halo">
							{unit === "$" ? `$${hi}` : `${hi} ${unit}`}
						</text>
					</g>
				</g>
			))}
			{MODELS.map(([kite, values], i) => (
				<path
					key={kite}
					data-s={i === 5 ? "Line" : undefined}
					{...pin("right", 0.93, 0.62)}
					d={line(values)}
					fill="none"
					stroke={N3}
					strokeWidth="2.5"
					strokeLinejoin="round"
				/>
			))}
			<g data-s="Highlight" {...pin("top", 0.525, 0.43)} pointerEvents="none">
				<path
					d={line(MODELS[hot][1])}
					fill="none"
					stroke={A}
					strokeWidth="4"
					strokeLinejoin="round"
				/>
				{MODELS[hot][1].map((v, i) => (
					<circle
						key={SCALES[i][0]}
						cx={x(i)}
						cy={y(v, i)}
						r="5"
						fill={A}
						stroke={PAPER}
						strokeWidth="1.5"
					/>
				))}
			</g>
			{MODELS.map(([kite, values], i) => (
				<path
					key={kite}
					d={line(values)}
					fill="none"
					stroke="transparent"
					strokeWidth="14"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** Women, then men, by age. 412 members. */
const AGES: [string, number, number][] = [
	["70+", 9, 11],
	["60s", 22, 27],
	["50s", 32, 38],
	["40s", 40, 46],
	["30s", 41, 43],
	["20s", 28, 31],
	["Under 20", 21, 23],
];

function PopulationPyramid() {
	const [hot, on] = useHot(3);
	const mid = SLIM / 2;
	const w = (n: number) => round(n * 3);
	const gap = 36;
	return (
		<Chart
			slug="population-pyramid"
			at={[0.985, 0.42]}
			title="Members by age"
			w={SLIM}
			legend={
				<Legend
					pinned={pin("top", 0.6, 0)}
					of={[
						["Women", A],
						["Men", INK],
					]}
				/>
			}
		>
			{AGES.map(([age, women, men], i) => {
				const y = i * 20;
				return (
					<g key={age} {...on(i)}>
						<rect y={y} width={SLIM} height="20" fill="transparent" />
						<rect
							data-s={i === 4 ? "Bar" : undefined}
							data-side="left"
							data-ax=".04"
							x={mid - gap - w(women)}
							y={y + 1}
							width={w(women)}
							height="17"
							fill={A}
							opacity={i === hot ? 1 : 0.75}
						/>
						<rect
							x={mid + gap}
							y={y + 1}
							width={w(men)}
							height="17"
							fill={INK}
							opacity={i === hot ? 1 : 0.85}
						/>
						{i === hot ? (
							<g data-s="Value" {...pin("right", 1.03, 0.5)} className="vl">
								<text
									x={mid - gap - w(women) - 6}
									y={y + 15}
									textAnchor="end"
									className="vl"
								>
									{women}
								</text>
								<text x={mid + gap + w(men) + 6} y={y + 15} className="vl">
									{men}
								</text>
							</g>
						) : null}
					</g>
				);
			})}
			<g
				data-s="CenterAxis"
				{...pin("bottom", 0.5, 1)}
				className="ax"
				textAnchor="middle"
			>
				{AGES.map(([age], i) => (
					<text key={age} x={mid} y={i * 20 + 15}>
						{age}
					</text>
				))}
			</g>
			<XAxis
				pinned={pin("left", -0.03, 0.5)}
				t={[40, 20, 0].flatMap((n): [number, number][] => [
					[n, mid - gap - w(n)],
					[n, mid + gap + w(n)],
				])}
			/>
		</Chart>
	);
}

export function Spread() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">What is normal, and what stands out</div>
				<p>Updraft kite club, the logbook of 2026</p>
			</div>
			<div className="chs">
				<Histogram />
				<ScatterPlot />
				<BoxPlot />
				<ViolinPlot />
				<BubbleChart />
				<BeeswarmPlot />
				<ParallelCoordinates />
				<PopulationPyramid />
			</div>
		</div>
	);
}
