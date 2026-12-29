import {
	A,
	AM,
	AT,
	BASE,
	Baseline,
	Chart,
	Grid,
	H,
	HALF,
	INK,
	Legend,
	N1,
	N2,
	N3,
	PAPER,
	pin,
	ramp,
	round,
	SLIM,
	Tip,
	useHot,
	WIDE,
	XAxis,
	YAxis,
	yScale,
} from "./chart-parts";

/** Flights logged in 2026: 754 in all. The histogram counts the same ones. */
const FLIGHTS: [string, number][] = [
	["Jan", 22],
	["Feb", 30],
	["Mar", 48],
	["Apr", 62],
	["May", 84],
	["Jun", 108],
	["Jul", 118],
	["Aug", 102],
	["Sep", 76],
	["Oct", 50],
	["Nov", 34],
	["Dec", 20],
];

function BarChart() {
	const [hot, on] = useHot(6);
	const y = yScale(120, 22);
	const x = (i: number) => 45 + i * 51.6;
	return (
		<Chart slug="bar-chart" at={[0.1, 0.81]} title="Flights per month" w={WIDE}>
			<Grid at={[y(40), y(80), y(120)]} w={WIDE} pinned={pin("top", 0.9, 0)} />
			<YAxis
				t={[
					["0", y(0)],
					["40", y(40)],
					["80", y(80)],
					["120", y(120)],
				]}
			/>
			{FLIGHTS.map(([m, v], i) => (
				<rect
					key={m}
					data-s={i === 5 ? "Bar" : undefined}
					{...pin("top", 0.5, 0.1)}
					x={x(i)}
					y={y(v)}
					width="38"
					height={BASE - y(v)}
					fill={i === hot ? A : INK}
				/>
			))}
			<Baseline w={WIDE} />
			<text
				data-s="Label"
				x={x(hot) + 19}
				y={y(FLIGHTS[hot][1]) - 6}
				textAnchor="middle"
				className="vl halo"
			>
				{FLIGHTS[hot][1]}
			</text>
			<XAxis t={FLIGHTS.map(([m], i) => [m, x(i) + 19])} />
			{FLIGHTS.map(([m], i) => (
				<rect
					key={m}
					x={x(i) - 6}
					y="0"
					width="51"
					height={H}
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

const PLACES: [string, number][] = [
	["North beach", 286],
	["Castle hill", 204],
	["Airfield", 157],
	["Reservoir", 107],
];

function BarList() {
	const [hot, on] = useHot(0);
	return (
		<Chart
			slug="bar-list"
			at={[1, 0.6]}
			title="Favorite spots"
			w={SLIM}
			legend={
				<span data-s="Header" data-side="top" className="unit">
					Flights
				</span>
			}
		>
			{PLACES.map(([name, v], i) => (
				<g
					key={name}
					data-s={i === 0 ? "Row" : undefined}
					{...pin("right", 0.9, 0.5)}
					{...on(i)}
				>
					<path d={`M0 ${i * 40}h${SLIM}v36H0Z`} fill="transparent" />
					<rect
						data-s={i === 1 ? "BarFill" : undefined}
						{...pin("right", 0.95, 0.5)}
						y={i * 40}
						width={(v / PLACES[0][1]) * 310}
						height="34"
						rx="6"
						fill={i === hot ? AM : AT}
					/>
					<text
						data-s={i === 2 ? "Label" : undefined}
						data-side="left"
						x="12"
						y={i * 40 + 22}
						className={i === hot ? "vl" : undefined}
					>
						{name}
					</text>
					<text
						data-s={i === 3 ? "Value" : undefined}
						data-side="right"
						x={SLIM}
						y={i * 40 + 22}
						textAnchor="end"
						className="vl"
					>
						{v}
					</text>
				</g>
			))}
		</Chart>
	);
}

const SPOTS: [string, number, number][] = [
	["North beach", 7, 24],
	["Castle hill", 10, 21],
	["Airfield", 5, 17],
	["Reservoir", 4, 12],
];

function DotPlot() {
	const [hot, on] = useHot(3);
	const x = (mph: number) => Math.round(1000 + mph * 104) / 10;
	const row = (i: number) => 16 + i * 34;
	return (
		<Chart
			slug="dot-plot"
			at={[-0.02, 0.4]}
			title="Wind by spot, mph"
			w={SLIM}
			legend={
				<Legend
					name={null}
					of={[
						["Calmest", INK, "hollow"],
						["Windiest", A, "dot"],
					]}
				/>
			}
		>
			<g data-s="CategoryAxis" {...pin("left", -0.06, 0.07)} className="ax">
				{SPOTS.map(([name], i) => (
					<text key={name} x="0" y={row(i) + 5}>
						{name}
					</text>
				))}
			</g>
			{SPOTS.map(([name, lo, hi], i) => (
				<g key={name}>
					<rect
						data-s={i === 0 ? "Track" : undefined}
						{...pin("right", 1, 0.5)}
						x={x(0)}
						y={row(i) - 1}
						width={x(25) - x(0)}
						height="2"
						fill={N2}
					/>
					<rect
						data-s={i === 0 ? "Connector" : undefined}
						{...pin("right", 0.66, 0.9)}
						x={x(lo)}
						y={row(i) - 2}
						width={x(hi) - x(lo)}
						height="4"
						fill={INK}
					/>
					<circle
						cx={x(lo)}
						cy={row(i)}
						r="6.5"
						fill={PAPER}
						stroke={INK}
						strokeWidth="3.5"
					/>
					<circle
						data-s={i === 2 ? "Dot" : undefined}
						cx={x(hi)}
						cy={row(i)}
						r="8"
						fill={A}
					/>
				</g>
			))}
			<Tip
				x={
					hot > 1
						? x(SPOTS[hot][2]) + 16
						: (x(SPOTS[hot][1]) + x(SPOTS[hot][2])) / 2
				}
				from={hot > 1 ? "left" : "middle"}
				y={row(hot) + (hot > 1 ? 14 : 39)}
				max={SLIM}
				lines={[`${SPOTS[hot][1]} to ${SPOTS[hot][2]} mph`]}
			/>
			<XAxis
				name="ValueAxis"
				t={[0, 5, 10, 15, 20, 25].map((m) => [m, x(m)])}
			/>
			{SPOTS.map(([name], i) => (
				<rect
					key={name}
					x="0"
					y={row(i) - 16}
					width={SLIM}
					height="33"
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

const OPEN = [
	"8am",
	"9am",
	"10am",
	"11am",
	"noon",
	"1pm",
	"2pm",
	"3pm",
	"4pm",
	"5pm",
	"6pm",
	"7pm",
	"8pm",
];

/** People flying, by hour. */
const BUSY: [string, number[]][] = [
	["Wed", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 8, 5, 2]],
	["Thu", [1, 1, 3, 4, 6, 7, 8, 9, 11, 12, 9, 6, 3]],
	["Fri", [2, 3, 5, 7, 9, 11, 13, 16, 20, 23, 19, 12, 6]],
	["Sat", [4, 9, 16, 24, 31, 37, 42, 46, 43, 35, 26, 16, 8]],
	["Sun", [3, 8, 15, 22, 30, 36, 41, 40, 34, 27, 18, 10, 5]],
];

function Heatmap() {
	const [[r, c], on] = useHot([3, 7]);
	const x = (i: number) => Math.round(400 + i * 477) / 10;
	const y = (i: number) => i * 28;
	return (
		<Chart
			slug="heatmap"
			at={[0.97, 0.205]}
			title="Busiest hours at North beach"
			w={WIDE}
			legend={
				<div className="key" data-s="ColorScale">
					<span>1 person</span>
					{[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => (
						<i key={t} className="scale" style={{ background: ramp(t) }} />
					))}
					<span>46</span>
				</div>
			}
		>
			<g data-s="YAxis" className="ax">
				{BUSY.map(([d], i) => (
					<text key={d} x="0" y={y(i) + 18}>
						{d}
					</text>
				))}
			</g>
			{BUSY.map(([, row], i) =>
				row.map((v, j) => (
					<rect
						key={OPEN[j]}
						data-s={i === 4 && j === 11 ? "Cell" : undefined}
						{...pin("bottom", 0.5, 0.8)}
						x={x(j)}
						y={y(i)}
						width="45.7"
						height="26"
						fill={ramp((v - 1) / 45)}
						{...on([i, j])}
					/>
				)),
			)}
			<rect
				x={x(c)}
				y={y(r)}
				width="45.7"
				height="26"
				fill="none"
				stroke={INK}
				strokeWidth="3"
				pointerEvents="none"
			/>
			<Tip
				x={x(c) + 23}
				y={r > 1 ? y(r) - 6 : y(r) + 62}
				max={WIDE}
				at={pin("top", 0.08, 0.12)}
				lines={[
					`${BUSY[r][0]} ${OPEN[c]}: ${BUSY[r][1][c]} ${BUSY[r][1][c] === 1 ? "person" : "people"}`,
				]}
			/>
			<XAxis t={[0, 2, 4, 6, 8, 10, 12].map((i) => [OPEN[i], x(i) + 23])} />
		</Chart>
	);
}

const TRAITS = ["Speed", "Lift", "Control", "Strength", "Ease", "Lightness"];
/** Out of 10, in the order of TRAITS. More is better on each of them. */
const SCORES: [string, number[], string][] = [
	["Gull", [4, 9, 5, 9, 8, 4], INK],
	["Kestrel", [9, 6, 9, 6, 5, 7], A],
];
/** A corner of the web: `value` out of 10 on the trait `i`. */
const corner = (value: number, i: number) => {
	const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
	return [
		(132 + Math.cos(a) * value * 6.4).toFixed(1),
		(82 + Math.sin(a) * value * 6.4).toFixed(1),
	];
};
const web = (values: number[]) =>
	values.map((v, i) => corner(v, i).join(" ")).join(" ");

function RadarChart() {
	return (
		<Chart
			slug="radar-chart"
			at={[0.17, 0.5]}
			title="Two kites, scored out of 10"
			w={SLIM}
			aside={
				<div className="far">
					<Legend
						of={[...SCORES].reverse().map(([kite, , color]) => [kite, color])}
						column
					/>
				</div>
			}
		>
			<g
				data-s="PolarGrid"
				{...pin("right", 0.75, 0.875)}
				fill="none"
				stroke={N2}
				strokeWidth="1.5"
			>
				{[10, 7.5, 5, 2.5].map((v) => (
					<polygon key={v} points={web(Array(6).fill(v))} />
				))}
				<path
					d={TRAITS.map((_, i) => `M132 82L${corner(10, i).join(" ")}`).join(
						"",
					)}
				/>
			</g>
			{SCORES.map(([kite, scores, color], n) => (
				<g key={kite} fill={color} stroke={color}>
					<polygon
						data-s={n ? "Radar" : undefined}
						{...pin("left", 0.125, 0.68)}
						points={web(scores)}
						fillOpacity={n ? 0.24 : 0.07}
						strokeWidth={n ? 3 : 2.5}
						strokeLinejoin="round"
					/>
					{scores.map((v, i) => (
						<circle
							key={TRAITS[i]}
							data-s={n && i === 2 ? "Dot" : undefined}
							data-side="right"
							cx={corner(v, i)[0]}
							cy={corner(v, i)[1]}
							r="3.5"
							stroke="none"
						/>
					))}
				</g>
			))}
			{TRAITS.map((trait, i) => {
				const [x, y] = corner(i % 3 ? 11 : 11.6, i);
				return (
					<text
						key={trait}
						data-s={trait === "Ease" ? "PolarAngleAxis" : undefined}
						data-side="left"
						x={x}
						y={(Number(y) + 5).toFixed(1)}
						textAnchor={i % 3 ? (i < 3 ? "start" : "end") : "middle"}
					>
						{trait}
					</text>
				);
			})}
		</Chart>
	);
}

/** 72 + 40 + 18 - 38 - 28 = 64 */
const SHED: [string, number, "total" | "delta"][] = [
	["January", 72, "total"],
	["Built", 40, "delta"],
	["Donated", 18, "delta"],
	["Lost", -38, "delta"],
	["Sold", -28, "delta"],
	["December", 64, "total"],
];

function WaterfallChart() {
	const y = yScale(140);
	const x = (i: number) => 56 + i * 102;
	let sum = 0;
	const steps = SHED.map(([label, v, kind]) => {
		const from = kind === "total" ? 0 : sum;
		sum = from + v;
		return { label, v, kind, from, to: sum };
	});
	return (
		<Chart
			slug="waterfall-chart"
			at={[0.955, 0.66]}
			title="Kites in the shed, start to end of year"
			w={WIDE}
			legend={
				<Legend
					pinned={pin("top", 0.55, 0)}
					of={[
						["Total", INK],
						["Came in", N3],
						["Went out", A],
					]}
				/>
			}
		>
			<path
				d={[50, 100].map((t) => `M36 ${y(t)}H${WIDE}`).join("")}
				stroke={N2}
				strokeWidth="1.5"
			/>
			<YAxis
				t={[
					["0", y(0)],
					["50", y(50)],
					["100", y(100)],
				]}
			/>
			{steps.map(({ label, v, kind, from, to }, i) => {
				const top = y(Math.max(from, to));
				return (
					<g key={label}>
						<rect
							data-s={i === 3 ? "Bar" : undefined}
							{...pin("bottom", 0.1, 0.8)}
							x={x(i)}
							y={top}
							width="68"
							height={y(Math.min(from, to)) - top}
							fill={kind === "total" ? INK : v > 0 ? N3 : A}
						/>
						<text
							x={x(i) + 34}
							y={top - 6}
							textAnchor="middle"
							className="vl halo"
						>
							{kind === "total" ? v : v > 0 ? `+${v}` : `−${-v}`}
						</text>
						{i < steps.length - 1 ? (
							<rect
								data-s={i === 2 ? "Connector" : undefined}
								{...pin("top", 0.5, 0.5)}
								x={x(i) + 68}
								y={y(to) - 1}
								width={x(i + 1) - x(i) - 68}
								height="2"
								fill={INK}
							/>
						) : null}
					</g>
				);
			})}
			<Baseline w={WIDE} name="Baseline" />
			<XAxis
				pinned={pin("bottom", 0.835, 0.95)}
				t={SHED.map(([label], i) => [label, x(i) + 34])}
			/>
		</Chart>
	);
}

/** The longest flight of each, in minutes. */
const LONGEST: [string, number][] = [
	["Mia", 58],
	["Jonas", 54],
	["Ana", 47],
	["Li", 43],
	["Ruth", 36],
	["Omar", 29],
	["Ines", 21],
	["Theo", 12],
];

function LollipopChart() {
	const [hot, on] = useHot(0);
	const y = yScale(60, 22);
	const x = (i: number) => 68 + i * 59;
	return (
		<Chart
			slug="lollipop-chart"
			at={[0.132, 0.61]}
			title="Longest flight, minutes"
			w={HALF}
		>
			<Grid at={[y(20), y(40), y(60)]} w={HALF} name={null} />
			<YAxis
				t={[
					["0", y(0)],
					["20", y(20)],
					["40", y(40)],
					["60", y(60)],
				]}
			/>
			{LONGEST.map(([name, v], i) => (
				<g key={name} {...on(i)}>
					<rect x={x(i) - 29} y="0" width="59" height={H} fill="transparent" />
					<rect
						data-s={i === 0 ? "Stem" : undefined}
						{...pin("left", 0.5, 0.6)}
						x={x(i) - 1.5}
						y={y(v)}
						width="3"
						height={BASE - y(v)}
						fill={i === hot ? A : INK}
					/>
					<circle
						data-s={i === 5 ? "Dot" : undefined}
						data-side="right"
						cx={x(i)}
						cy={y(v)}
						r="9"
						fill={i === hot ? A : INK}
					/>
				</g>
			))}
			<text
				data-s="Label"
				{...pin("left", -0.3, 0.5)}
				x={x(hot)}
				y={y(LONGEST[hot][1]) - 14}
				textAnchor="middle"
				className="vl halo"
			>
				{LONGEST[hot][1]}
			</text>
			<Baseline w={HALF} name="Baseline" pinned={pin("bottom", 0.122, 0.5)} />
			<XAxis t={LONGEST.map(([name], i) => [name, x(i)])} />
		</Chart>
	);
}

/** Flights from each spot, and how many the club had hoped for. */
const HOPED: [string, number, number][] = [
	["North beach", 286, 260],
	["Castle hill", 204, 240],
	["Airfield", 157, 140],
	["Reservoir", 107, 130],
];

function BulletChart() {
	const x = (n: number) => round(104 + (n / 320) * (HALF - 116));
	return (
		<Chart
			slug="bullet-chart"
			at={[0.965, 0.59]}
			title="Flights against the goal"
			w={HALF}
			legend={
				<Legend
					pinned={pin("top", 0.55, 0)}
					of={[
						["Flights", INK],
						["Goal", A],
					]}
				/>
			}
		>
			{HOPED.map(([name, v, goal], i) => {
				const y = i * 34;
				return (
					<g key={name}>
						<text
							data-s={i === 0 ? "Label" : undefined}
							data-side="left"
							y={y + 19}
							className="vl"
						>
							{name}
						</text>
						<g
							data-s={i === 1 ? "Ranges" : undefined}
							{...pin("right", 0.99, 0.5)}
						>
							<rect
								x={x(0)}
								y={y}
								width={x(320) - x(0)}
								height="26"
								fill={N1}
							/>
							<rect
								x={x(0)}
								y={y}
								width={x(goal * 0.85) - x(0)}
								height="26"
								fill={N2}
							/>
							<rect
								x={x(0)}
								y={y}
								width={x(goal * 0.55) - x(0)}
								height="26"
								fill={N3}
							/>
						</g>
						<rect
							data-s={i === 3 ? "Bar" : undefined}
							{...pin("bottom", 0.46, 0.7)}
							x={x(0)}
							y={y + 8}
							width={x(v) - x(0)}
							height="10"
							fill={INK}
						/>
						<rect
							data-s={i === 3 ? "Target" : undefined}
							{...pin("right", 0.9, 0.7)}
							x={x(goal) - 2.5}
							y={y + 1}
							width="5"
							height="24"
							fill={A}
						/>
					</g>
				);
			})}
			<XAxis
				name="Scale"
				pinned={pin("bottom", 0.49, 0.95)}
				t={[0, 100, 200, 300].map((n) => [n, x(n)])}
			/>
		</Chart>
	);
}

const ZONES: [string, number, number, string][] = [
	["calm", 0, 8, N2],
	["good", 8, 22, N3],
	["strong", 22, 30, AM],
	["too much", 30, 40, A],
];

function GaugeChart() {
	const wind = 18;
	const [cx, cy, r] = [186, 142, 116];
	/** Half a turn for 0 to 40 mph, from left to right. */
	const at = (mph: number, radius: number) => {
		const a = Math.PI * (1 - mph / 40);
		return `${round(cx + Math.cos(a) * radius)} ${round(cy - Math.sin(a) * radius)}`;
	};
	return (
		<Chart
			slug="gauge-chart"
			at={[0.2, 0.67]}
			title="Wind at North beach"
			w={SLIM}
			legend={<span className="unit">mph right now, good</span>}
		>
			<g
				data-s="Track"
				{...pin("left", 0.075, 0.72)}
				fill="none"
				strokeWidth="26"
			>
				{ZONES.map(([name, from, to, fill], i) => (
					<path
						key={name}
						data-s={i === 3 ? "Zone" : undefined}
						{...pin("right", 0.86, 0.5)}
						d={`M${at(from + (i ? 0.25 : 0), r - 13)}A${r - 13} ${r - 13} 0 0 1 ${at(to - (i < 3 ? 0.25 : 0), r - 13)}`}
						stroke={fill}
					/>
				))}
			</g>
			<g data-s="Scale" {...pin("top", 0.57, 0.05)} className="ax">
				{[0, 10, 20, 30, 40].map((mph) => {
					const [x, y] = at(mph, r + 9)
						.split(" ")
						.map(Number);
					return (
						<text
							key={mph}
							x={x}
							y={y + (mph === 20 ? 4 : mph % 40 ? 2 : 0)}
							textAnchor={mph === 20 ? "middle" : mph < 20 ? "end" : "start"}
						>
							{mph}
						</text>
					);
				})}
			</g>
			<path
				data-s="Needle"
				{...pin("left", 0.4, 0.4)}
				d={`M${at(wind, 98)}L${at(wind + 20, 7)}L${at(wind - 20, 7)}Z`}
				fill={INK}
			/>
			<circle
				data-s="Pivot"
				{...pin("left", 0.1, 0.5)}
				cx={cx}
				cy={cy}
				r="10"
				fill={INK}
				stroke={PAPER}
				strokeWidth="3"
			/>
			<text
				data-s="Value"
				data-side="right"
				x={cx + 18}
				y={cy + 6}
				className="vl"
				style={{ fontSize: 24 }}
			>
				{wind}
			</text>
		</Chart>
	);
}

/** Words from the logbook: how often, then where: middle, baseline and size. */
const WORDS: [string, number, number, number, number][] = [
	["wind", 214, 330, 104, 72],
	["line", 131, 186, 76, 44],
	["beach", 118, 496, 82, 42],
	["tail", 96, 480, 124, 36],
	["launch", 84, 176, 118, 34],
	["gust", 71, 414, 34, 31],
	["sunset", 58, 268, 30, 28],
	["knot", 47, 582, 44, 26],
	["kids", 44, 570, 120, 25],
	["loop", 39, 338, 142, 24],
	["sand", 35, 90, 90, 23],
	["repair", 29, 260, 142, 21],
	["cold", 26, 120, 40, 20],
	["seagull", 22, 424, 148, 19],
	["reel", 20, 344, 30, 18],
	["dune", 18, 620, 84, 18],
	["tangle", 17, 82, 124, 17],
	["coffee", 15, 498, 28, 17],
	["rain", 13, 196, 34, 16],
	["tent", 12, 540, 148, 16],
];

function WordCloud() {
	const [hot, on] = useHot(0);
	const [word, n] = WORDS[hot];
	return (
		<Chart
			slug="word-cloud"
			at={[0.96, 0.5]}
			title="Words in the logbook"
			w={WIDE}
			legend={
				<span data-s="Count" data-side="top" className="unit">
					{word}, {n} times
				</span>
			}
		>
			<g textAnchor="middle" data-s="Cloud" {...pin("right", 0.97, 0.63)}>
				{WORDS.map(([w, , wx, wy, s], i) => (
					<text
						key={w}
						data-s={i === 0 ? "TopWord" : i === 1 ? "Word" : undefined}
						{...(i ? pin("left", 0, 0.6) : pin("bottom", 0.8, 0.8))}
						x={wx}
						y={wy}
						className={i === hot ? "vl accent" : "vl"}
						style={{ fontSize: s, opacity: i === hot ? 1 : 0.45 + s / 110 }}
						{...on(i)}
					>
						{w}
					</text>
				))}
			</g>
		</Chart>
	);
}

const GOALS: [string, number, string, number][] = [
	["Lessons", 78, A, 70],
	["Members", 60, INK, 53],
	["Kites built", 42, N3, 36],
];

function RadialChart() {
	const [hot, on] = useHot(0);
	const thick = 13;
	return (
		<Chart
			slug="radial-chart"
			at={[0.035, 0.6]}
			title="Goals for the year"
			w={SLIM}
			legend={<span className="unit">Full ring, goal met</span>}
			aside={
				<Legend
					column
					pinned={pin("right", 1.04, 0.87)}
					of={GOALS.map(([n, v, f]) => [`${n}, ${v}%`, f])}
				/>
			}
		>
			<g fill="none" strokeWidth={thick} transform="rotate(-90 88 82)">
				<g
					data-s="PolarGrid"
					{...pin("left", 0.18, 0.117)}
					stroke="color-mix(in oklab, var(--pl-n2) 50%, var(--pl-n1))"
				>
					{GOALS.map(([name, , , r]) => (
						<circle key={name} cx="88" cy="82" r={r} />
					))}
				</g>
				{GOALS.map(([name, v, f, r], i) => (
					<circle
						key={name}
						data-s={i === 0 ? "RadialBar" : undefined}
						{...pin("right", 0.7, 0.068)}
						cx="88"
						cy="82"
						r={r}
						stroke={f}
						strokeDasharray={`${((v / 100) * 2 * Math.PI * r).toFixed(1)} 999`}
						{...on(i)}
					/>
				))}
			</g>
			<text
				data-s="Label"
				data-side="left"
				x="88"
				y="88"
				textAnchor="middle"
				className="vl big"
			>
				{GOALS[hot][1]}%
			</text>
		</Chart>
	);
}

/**
 * The county of the club, which is made up. Corners first; the borders between
 * them get their bends from `border`, the same ones for both neighbors.
 */
const CORNERS: Record<string, [number, number]> = {
	a: [38, 34],
	b: [112, 8],
	c: [188, 24],
	d: [262, 6],
	e: [350, 20],
	f: [420, 12],
	g: [10, 84],
	h: [98, 74],
	i: [170, 90],
	j: [246, 66],
	k: [318, 88],
	l: [440, 70],
	m: [54, 132],
	n: [128, 146],
	o: [204, 138],
	p: [276, 158],
	q: [352, 140],
	r: [410, 122],
};
/** A border that bends: halves it four times, each middle a little off. */
function border(from: string, to: string) {
	const flip = from > to;
	const [a, b] = flip ? [to, from] : [from, to];
	let seed = a.charCodeAt(0) * 31 + b.charCodeAt(0) * 17;
	const wobble = () => {
		seed = (seed * 73 + 41) % 1009;
		return seed / 1009 - 0.5;
	};
	const bend = (
		p: [number, number],
		q: [number, number],
		depth: number,
	): [number, number][] => {
		if (!depth) return [p];
		const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
		const off = wobble() * 0.36;
		const mid: [number, number] = [
			(p[0] + q[0]) / 2 - dy * off,
			(p[1] + q[1]) / 2 + dx * off,
		];
		return [...bend(p, mid, depth - 1), ...bend(mid, q, depth - 1)];
	};
	const line = [...bend(CORNERS[a], CORNERS[b], 4), CORNERS[b]];
	return flip ? line.reverse() : line;
}
/** Name, corners in order, where its middle is, and how many members live there. */
const DISTRICTS: [string, string, [number, number], number][] = [
	["Westcliff", "abhg", [64, 52], 31],
	["Old Harbor", "bcih", [142, 50], 74],
	["Millbrook", "cdji", [216, 46], 52],
	["Fernhill", "dekj", [294, 46], 38],
	["Eastmoor", "eflk", [382, 48], 12],
	["Southport", "ghnm", [72, 110], 88],
	["Castle Hill", "hion", [150, 112], 46],
	["Lakeside", "ijpo", [224, 112], 27],
	["Greenfield", "jkqp", [298, 114], 25],
	["Pine Ridge", "klrq", [380, 106], 19],
];
const SHAPES = DISTRICTS.map(([, corners]) => {
	const line = [...corners].flatMap((c, i) =>
		border(c, corners[(i + 1) % corners.length]).slice(0, -1),
	);
	return `M${line.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
});

function ChoroplethMap() {
	const [hot, on] = useHot(5);
	const [name, , [x, y], members] = DISTRICTS[hot];
	return (
		<Chart
			slug="choropleth-map"
			at={[0.65, 0.4]}
			title="Where our 412 members live"
			w={WIDE}
		>
			<g transform="translate(20 0)">
				{DISTRICTS.map(([district, , , n], i) => (
					<path
						key={district}
						data-s={i === 1 ? "Region" : undefined}
						{...pin("left", 0.3, 0.5)}
						d={SHAPES[i]}
						fill={ramp(n / 90)}
						{...on(i)}
					/>
				))}
				<path
					data-s="Border"
					{...pin("bottom", 0.52, 0.5)}
					d={SHAPES.join("")}
					fill="none"
					stroke={PAPER}
					strokeWidth="2.5"
					strokeLinejoin="round"
					pointerEvents="none"
				/>
				<path
					d={SHAPES[hot]}
					fill="none"
					stroke={INK}
					strokeWidth="3"
					strokeLinejoin="round"
					pointerEvents="none"
				/>
				<Tip
					x={x}
					y={y > 80 ? y - 14 : y + 48}
					max={WIDE}
					at={pin("left", 0, 0.5)}
					lines={[`${name}: ${members}`]}
				/>
			</g>
			<g data-s="Legend" {...pin("right", 1, 0.6)}>
				<text x="500" y="80" className="vl">
					Members
				</text>
				{[12, 31, 50, 69, 88].map((n, i) => (
					<g key={n}>
						<rect
							x={500 + i * 32}
							y="90"
							width="32"
							height="18"
							fill={ramp(n / 90)}
						/>
						<text x={516 + i * 32} y="126" textAnchor="middle" className="soft">
							{n}
						</text>
					</g>
				))}
			</g>
		</Chart>
	);
}

/** Flights that started at each spot in 2026: 754. */
const STARTS: [string, number, number, number][] = [
	["North beach", 78, 40, 286],
	["Castle hill", 112, 110, 204],
	["Airfield", 326, 52, 157],
	["Reservoir", 296, 116, 107],
];
const reach = (n: number) => round(Math.sqrt(n) * 1.75);

function BubbleMap() {
	const [hot, on] = useHot(0);
	return (
		<Chart slug="bubble-map" at={[0.045, 0.6]} title="Where we fly" w={WIDE}>
			<g transform="translate(20 0)">
				<path
					data-s="BaseMap"
					{...pin("bottom", 0.67, 0.9)}
					d={SHAPES.join("")}
					fill={N1}
					stroke={PAPER}
					strokeWidth="2.5"
				/>
				{STARTS.map(([spot, x, y, n], i) => (
					<circle
						key={spot}
						data-s={i === 2 ? "Bubble" : undefined}
						{...pin("top", 0.5, 0.1)}
						cx={x}
						cy={y}
						r={reach(n)}
						fill={i === hot ? A : INK}
						fillOpacity={i === hot ? 0.85 : 0.35}
						stroke={i === hot ? A : INK}
						strokeWidth="2"
						{...on(i)}
					/>
				))}
				<g pointerEvents="none">
					{STARTS.map(([spot, x, y, n], i) => (
						<text
							key={spot}
							data-s={i === 3 ? "Label" : undefined}
							data-side="bottom"
							x={x + reach(n) + 7}
							y={y + 5}
							className="vl"
						>
							{spot}
							<tspan className="plain" dx="6">
								{n}
							</tspan>
						</text>
					))}
				</g>
			</g>
			<g data-s="SizeLegend" {...pin("right", 1.05, 0.5)}>
				<text x="512" y="36" className="vl">
					Flights
				</text>
				{[300, 150, 50].map((n) => {
					const r = reach(n);
					return (
						<g key={n}>
							<circle
								cx="544"
								cy={112 - r}
								r={r}
								fill="none"
								stroke={INK}
								strokeWidth="2"
							/>
							<path
								d={`M544 ${112 - r * 2}H588`}
								stroke={N3}
								strokeWidth="1.5"
							/>
							<text x="593" y={117 - r * 2} className="soft">
								{n}
							</text>
						</g>
					);
				})}
			</g>
		</Chart>
	);
}

/** Days of 2026 with the wind from there. 365 in all. */
const WINDS: [string, string, number][] = [
	["N", "north", 28],
	["NE", "northeast", 22],
	["E", "east", 18],
	["SE", "southeast", 30],
	["S", "south", 44],
	["SW", "southwest", 84],
	["W", "west", 92],
	["NW", "northwest", 47],
];

function PolarAreaChart() {
	const [hot, on] = useHot(6);
	const [cx, cy] = [112, 80];
	/** The area is the number, so the radius is its root. */
	const r = (days: number) => Math.sqrt(days) * 7;
	const at = (turn: number, radius: number) =>
		[
			round(cx + Math.sin(turn * Math.PI * 2) * radius),
			round(cy - Math.cos(turn * Math.PI * 2) * radius),
		] as const;
	return (
		<Chart
			slug="polar-area-chart"
			at={[0.36, 0.5]}
			title="Where the wind came from"
			w={SLIM}
			legend={<span className="unit">Days in 2026</span>}
		>
			<g
				data-s="Grid"
				{...pin("right", 0.93, 0.25)}
				fill="none"
				stroke={N2}
				strokeWidth="1.5"
			>
				{[100, 50, 15].map((days) => (
					<circle key={days} cx={cx} cy={cy} r={round(r(days))} />
				))}
			</g>
			{WINDS.map(([name, , days], i) => {
				const [a, b] = [(i - 0.5) / 8, (i + 0.5) / 8];
				const rad = round(r(days));
				return (
					<path
						key={name}
						data-s={i === 5 ? "Sector" : undefined}
						{...pin("left", 0.24, 0.39)}
						d={`M${cx} ${cy}L${at(a, rad).join(" ")}A${rad} ${rad} 0 0 1 ${at(b, rad).join(" ")}Z`}
						fill={i === hot ? A : INK}
						stroke={PAPER}
						strokeWidth="2.5"
						{...on(i)}
					/>
				);
			})}
			<g data-s="Labels" {...pin("left", 0.02, 0.5)} pointerEvents="none">
				{WINDS.map(([name, , days], i) => {
					const [x, y] = at(i / 8, Math.max(r(days) + 13, 50));
					return days > 80 ? (
						<text
							key={name}
							x={at(i / 8, 46)[0]}
							y={at(i / 8, 46)[1] + 5}
							textAnchor="middle"
							className={i === hot ? "vl on-a" : "vl on-paper"}
						>
							{name}
						</text>
					) : (
						<text key={name} x={x} y={y + 5} textAnchor="middle" className="vl">
							{name}
						</text>
					);
				})}
			</g>
			<g data-s="Value" {...pin("right", 1.04, 0.3)}>
				<text x="214" y="108" className="vl" style={{ fontSize: 28 }}>
					{WINDS[hot][2]} days
				</text>
				<text x="214" y="130">
					from the {WINDS[hot][1]}
				</text>
			</g>
		</Chart>
	);
}

export function Compare() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">Wind report 2026</div>
				<p>Updraft kite club, 754 flights from four spots</p>
			</div>
			<div className="chs">
				<BarChart />
				<BarList />
				<DotPlot />
				<Heatmap />
				<RadarChart />
				<WaterfallChart />
				<LollipopChart />
				<BulletChart />
				<GaugeChart />
				<WordCloud />
				<RadialChart />
				<ChoroplethMap />
				<BubbleMap />
				<PolarAreaChart />
			</div>
		</div>
	);
}
