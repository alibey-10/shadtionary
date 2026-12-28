import {
	A,
	BASE,
	Baseline,
	Chart,
	curve,
	Grid,
	H,
	HALF,
	INK,
	Legend,
	N2,
	N3,
	PAPER,
	pin,
	ramp,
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
const HOURS = ["6am", "8am", "10am", "noon", "2pm", "4pm", "6pm", "8pm"];
const STEADY = [6, 7, 11, 16, 18, 15, 9, 7];
const GUSTS = [9, 10, 15, 21, 23, 20, 13, 10];

function LineChart() {
	const [hot, on] = useHot(4);
	const y = yScale(24);
	const x = (i: number) => 48 + i * 44;
	return (
		<Chart
			slug="line-chart"
			at={[0.957, 0.59]}
			title="Wind by hour, mph"
			w={SLIM}
			legend={
				<Legend
					of={[
						["Gusts", N3, "line"],
						["Steady", INK, "line"],
					]}
				/>
			}
		>
			<Grid at={[y(8), y(16), y(24)]} w={SLIM} pinned={pin("right", 0.99, 0)} />
			<YAxis
				pinned={pin("left", -0.22, 0.06)}
				t={[
					["0", y(0)],
					["8", y(8)],
					["16", y(16)],
					["24", y(24)],
				]}
			/>
			<Baseline w={SLIM} />
			<path d={`M${x(hot)} ${BASE}V${y(GUSTS[hot])}`} stroke={N3} />
			<path
				d={curve(GUSTS.map((v, i) => [x(i), y(v)]))}
				fill="none"
				stroke={N3}
				strokeWidth="3"
			/>
			<path
				data-s="Line"
				{...pin("left", 0, 0.99)}
				d={curve(STEADY.map((v, i) => [x(i), y(v)]))}
				fill="none"
				stroke={INK}
				strokeWidth="3.5"
			/>
			<circle
				cx={x(hot)}
				cy={y(GUSTS[hot])}
				r="5"
				fill={PAPER}
				stroke={N3}
				strokeWidth="3"
			/>
			<circle data-s="Dot" cx={x(hot)} cy={y(STEADY[hot])} r="7" fill={A} />
			<Tip
				x={x(hot)}
				y={STEADY[hot] > 10 ? 128 : y(GUSTS[hot]) - 14}
				max={SLIM}
				lines={[
					`${HOURS[hot]}: ${STEADY[hot]} mph`,
					`gusts up to ${GUSTS[hot]}`,
				]}
			/>
			<XAxis
				t={[
					["6am", x(0)],
					["10am", x(2)],
					["2pm", x(4)],
					["6pm", x(6)],
				]}
			/>
			{HOURS.map((h, i) => (
				<rect
					key={h}
					x={x(i) - 22}
					y="0"
					width="44"
					height={H}
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** One week in July. Two units, so two scales that share the split lines. */
const WEEK: [string, number, number][] = [
	["Mon", 12, 11],
	["Tue", 18, 12],
	["Wed", 26, 15],
	["Thu", 21, 13],
	["Fri", 30, 14],
	["Sat", 54, 20],
	["Sun", 45, 17],
];

function ComboChart() {
	const [hot, on] = useHot(5);
	const flights = yScale(60);
	const mph = yScale(24);
	const x = (i: number) => 43 + i * 43;
	return (
		<Chart
			slug="combo-chart"
			at={[0.155, 0.8]}
			title="Flights and wind"
			w={SLIM}
			legend={
				<Legend
					of={[
						["Flights", N3],
						["Wind, mph", A, "line"],
					]}
				/>
			}
		>
			<Grid
				at={[flights(20), flights(40), flights(60)]}
				w={SLIM - 32}
				name={null}
			/>
			<YAxis
				pinned={pin("left", -0.22, 0.06)}
				t={[
					["0", flights(0)],
					["20", flights(20)],
					["40", flights(40)],
					["60", flights(60)],
				]}
			/>
			<YAxis
				x={SLIM}
				fill="var(--pl-a-text)"
				t={[
					["0", mph(0)],
					["8", mph(8)],
					["16", mph(16)],
					["24", mph(24)],
				]}
			/>
			{WEEK.map(([d, v], i) => (
				<rect
					key={d}
					data-s={i === 0 ? "Bar" : undefined}
					{...pin("left", 0.14, 0.4)}
					x={x(i)}
					y={flights(v)}
					width="31"
					height={BASE - flights(v)}
					fill={N3}
				/>
			))}
			<Baseline w={SLIM - 32} />
			{[PAPER, A].map((c, n) => (
				<path
					key={c}
					data-s={n ? "Line" : undefined}
					{...pin("left", 0, 0.99)}
					d={curve(WEEK.map(([, , v], i) => [x(i) + 15.5, mph(v)]))}
					fill="none"
					stroke={c}
					strokeWidth={n ? 3.5 : 8}
				/>
			))}
			<circle
				cx={x(hot) + 15.5}
				cy={mph(WEEK[hot][2])}
				r="6"
				fill={A}
				stroke={PAPER}
				strokeWidth="2"
			/>
			<Tip
				x={x(hot) + (hot > 3 ? -56 : 16)}
				y={51}
				max={SLIM - 32}
				lines={[`${WEEK[hot][1]} flights`, `${WEEK[hot][2]} mph`]}
			/>
			<XAxis t={WEEK.map(([d], i) => [d, x(i) + 15.5])} />
			{WEEK.map(([d], i) => (
				<rect
					key={d}
					x={x(i) - 6}
					y="0"
					width="43"
					height={H}
					fill="transparent"
					{...on(i)}
				/>
			))}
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

export function Charts() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">Wind report 2026</div>
				<p>Updraft kite club, 754 flights from four spots</p>
			</div>
			<div className="chs">
				<BarChart />
				<LineChart />
				<ComboChart />
				<WaterfallChart />
				<Histogram />
				<ScatterPlot />
				<DotPlot />
				<Heatmap />
			</div>
		</div>
	);
}
