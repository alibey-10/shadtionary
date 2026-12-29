import { useDrawn } from "./bento";
import {
	A,
	AM,
	AT,
	BASE,
	Baseline,
	Chart,
	curve,
	FULL,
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

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** Members who flew at least once in each month of 2026. */
const ACTIVE = [12, 18, 31, 44, 63, 82, 108, 104, 71, 43, 22, 14];

function AreaChart() {
	const [hot, on] = useHot(6);
	const y = yScale(120, 22);
	const x = (i: number) => 52 + i * 53.6;
	const line = curve(ACTIVE.map((v, i) => [x(i), y(v)]));
	return (
		<Chart
			slug="area-chart"
			at={[0.02, 0.6]}
			title="Members who flew each month"
			w={WIDE}
			legend={<span className="unit">Most of them in July</span>}
		>
			<path
				data-s="Area"
				{...pin("left", 0.3, 0.85)}
				d={`${line}V${BASE}H${x(0)}Z`}
				fill={AT}
			/>
			<Grid at={[y(40), y(80), y(120)]} w={WIDE} pinned={pin("top", 0.9, 0)} />
			<YAxis
				t={[
					["0", y(0)],
					["40", y(40)],
					["80", y(80)],
					["120", y(120)],
				]}
			/>
			<path d={line} fill="none" stroke={INK} strokeWidth="3.5" />
			<Baseline w={WIDE} />
			<circle
				data-s="Dot"
				data-side="top"
				cx={x(hot)}
				cy={y(ACTIVE[hot])}
				r="7"
				fill={A}
			/>
			<Tip
				x={x(hot) + (hot > 8 ? -16 : 16)}
				y={y(ACTIVE[hot]) + 14}
				from={hot > 8 ? "right" : "left"}
				max={WIDE}
				lines={[`${MONTHS[hot]}: ${ACTIVE[hot]}`]}
				at={pin("right", 0.95, 0.5)}
			/>
			<XAxis t={MONTHS.map((m, i) => [m, x(i)])} />
			{MONTHS.map((m, i) => (
				<rect
					key={m}
					x={x(i) - 27}
					y="0"
					width="54"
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

/** Days since 1 March: start, end, share done. Today is 17 April. */
const TASKS: [string, number, number, number][] = [
	["Repair sails", 0, 33, 1],
	["Order line", 14, 38, 1],
	["Train guides", 38, 76, 0.4],
	["Open lessons", 80, 121, 0],
];

const TODAY = 47;

function GanttChart() {
	const x = (day: number) => Math.round(1080 + day * 45.2) / 10;
	const row = (i: number) => 30 + i * 34;
	const mid = (i: number) => row(i) + 11;
	return (
		<Chart
			slug="gantt-chart"
			at={[1.01, 0.353]}
			title="Getting ready for spring"
			w={WIDE}
		>
			<path
				d={`${[0, 31, 61, 92].map((d) => `M${x(d)} 4V${H}`).join("")}`}
				stroke={N2}
				strokeWidth="1.5"
			/>
			<g data-s="TimeAxis" {...pin("top", 0.655, -0.15)} className="ax">
				{[
					["March", 0],
					["April", 31],
					["May", 61],
					["June", 92],
				].map(([m, d]) => (
					<text key={m} x={x(d as number) + 7} y="14">
						{m}
					</text>
				))}
			</g>
			<g data-s="TaskList" {...pin("bottom", 0.3, 1.06)}>
				{TASKS.map(([t], i) => (
					<text key={t} x="0" y={mid(i) + 5}>
						{t}
					</text>
				))}
			</g>
			{TASKS.map(([t, from, to, done], i) => (
				<g key={t}>
					<rect
						data-s={i === 3 ? "TaskBar" : undefined}
						{...pin("top", 0.74, 0.25)}
						x={x(from)}
						y={row(i)}
						width={x(to) - x(from)}
						height="22"
						rx="5"
						fill={N2}
					/>
					{done ? (
						<rect
							data-s={i === 0 ? "ProgressFill" : undefined}
							{...pin("top", 0.72, 0.2)}
							x={x(from)}
							y={row(i)}
							width={(x(to) - x(from)) * done}
							height="22"
							rx="5"
							fill={INK}
						/>
					) : null}
				</g>
			))}
			<path
				d={`M${x(38)} ${mid(1)}h12v17H${x(38) - 14}V${mid(2)}h6`}
				fill="none"
				stroke={INK}
				strokeWidth="2"
				data-s="DependencyLink"
				{...pin("bottom", 0.75, 17 / (mid(2) - mid(1)))}
			/>
			<path d={`M${x(38) - 1} ${mid(2)}l-9 -5.5v11Z`} fill={INK} />
			<rect
				data-s="TodayLine"
				{...pin("bottom", 0.5, 0.985)}
				x={x(TODAY) - 1.5}
				y="20"
				width="3"
				height={H - 20}
				fill={A}
			/>
			<text x={x(TODAY)} y="14" textAnchor="middle" className="vl accent">
				Today
			</text>
			<path
				data-s="Milestone"
				{...pin("bottom", 0.5, 0.92)}
				d={`M${x(80)} ${mid(3) - 13}l13 13l-13 13l-13 -13Z`}
				fill={INK}
				stroke={PAPER}
				strokeWidth="2"
			/>
		</Chart>
	);
}

const FIGURES: [string, string, number[]][] = [
	["Flights", "148", [6, 8, 9, 12, 14, 17, 21, 19, 15, 12, 8, 7]],
	["Hours in the air", "61", [2, 3, 4, 5, 6, 7, 9, 8, 6, 5, 3, 3]],
	["Strongest wind", "23", [9, 12, 11, 16, 14, 19, 23, 18, 21, 15, 17, 12]],
];

function Sparklines() {
	return (
		<Chart
			slug="sparkline"
			at={[0.36, 0.4]}
			title="Mia in short"
			w={HALF}
			legend={<span className="unit">Month by month</span>}
		>
			{FIGURES.map(([name, total, data], n) => {
				const [low, high] = [Math.min(...data), Math.max(...data)];
				const y = (v: number) =>
					Number((40 - ((v - low) / (high - low)) * 34).toFixed(1));
				const mean = y(data.reduce((a, b) => a + b) / data.length);
				const main = n === 0;
				return (
					<g key={name} transform={`translate(0 ${n * 56})`}>
						<path
							data-s={main ? "Baseline" : undefined}
							{...pin("top", 0.9, 0.5)}
							d={`M2 ${mean}H176`}
							stroke={N3}
							strokeWidth="1.5"
						/>
						<path
							data-s={main ? "Series" : undefined}
							{...pin("left", 0.12, 0.72)}
							d={`M${data.map((v, i) => `${4 + i * 15.4} ${y(v)}`).join("L")}`}
							fill="none"
							stroke={INK}
							strokeWidth="3"
							strokeLinejoin="round"
							strokeLinecap="round"
						/>
						<circle
							data-s={main ? "EndDot" : undefined}
							data-side="bottom"
							cx={4 + 11 * 15.4}
							cy={y(data[11])}
							r="5"
							fill={A}
						/>
						<text
							data-s={main ? "Label" : undefined}
							data-side="right"
							x="212"
							y="33"
							className="vl"
							style={{ fontSize: 28 }}
						>
							{total}
						</text>
						<text x="282" y="31">
							{name}
						</text>
					</g>
				);
			})}
		</Chart>
	);
}

/** People still flying, counted at the start and each month after. */
const COHORTS: [string, number[]][] = [
	["Jan", [84, 60, 48, 41, 36, 33]],
	["Feb", [96, 70, 55, 46, 41]],
	["Mar", [112, 78, 62, 53]],
	["Apr", [120, 87, 68]],
	["May", [138, 102]],
];

const share = (n: number, of: number) => Math.round((n / of) * 100);

function CohortGrid() {
	const [[r, c], on] = useHot([1, 3]);
	const x = (i: number) => 96 + i * 70;
	const y = (i: number) => 21 + i * 24;
	const all = COHORTS[0][1].map((_, i) => {
		const rows = COHORTS.filter(([, n]) => n[i] !== undefined);
		return share(
			rows.reduce((s, [, n]) => s + n[i], 0),
			rows.reduce((s, [, n]) => s + n[0], 0),
		);
	});
	const [month, counts] = COHORTS[r];
	return (
		<Chart
			slug="cohort-grid"
			at={[0.984, 0.305]}
			title="New members still flying"
			w={HALF}
			legend={
				<span className="unit">
					Joined in {month}, {c ? `month ${c}` : "start"}: {counts[c]} of{" "}
					{counts[0]}
				</span>
			}
		>
			<text x="0" y="13" className="soft">
				Joined
			</text>
			<g
				data-s="PeriodHeader"
				{...pin("right", 1.015, 0.5)}
				className="ax"
				textAnchor="middle"
			>
				{["Start", "1 mo", "2 mo", "3 mo", "4 mo", "5 mo"].map((t, i) => (
					<text key={t} x={x(i) + 34} y="13">
						{t}
					</text>
				))}
			</g>
			{COHORTS.map(([m, n], i) => (
				<g
					key={m}
					data-s={i === 1 ? "CohortRow" : undefined}
					{...pin("left", -0.012, 0.5)}
				>
					<text x="0" y={y(i) + 16}>
						{m}
					</text>
					<text x="82" y={y(i) + 16} textAnchor="end" className="soft">
						{n[0]}
					</text>
					{n.map((v, j) => {
						const pct = share(v, n[0]);
						return (
							<g
								key={v}
								data-s={i === 2 && j === 3 ? "RetentionCell" : undefined}
								{...pin("right", 0.95, 0.75)}
								{...on([i, j])}
							>
								<rect
									x={x(j)}
									y={y(i)}
									width="68"
									height="22"
									fill={ramp(Math.max(0, (pct - 30) / 70))}
								/>
								<text
									x={x(j) + 34}
									y={y(i) + 16}
									textAnchor="middle"
									className={`vl ${pct > 90 ? "on-a" : ""}`}
								>
									{pct}%
								</text>
							</g>
						);
					})}
				</g>
			))}
			<rect
				x={x(c)}
				y={y(r)}
				width="68"
				height="22"
				fill="none"
				stroke={INK}
				strokeWidth="3"
				pointerEvents="none"
			/>
			<path d={`M0 142H${HALF}`} stroke={INK} strokeWidth="2" />
			<g data-s="SummaryRow" {...pin("left", -0.012, 0.5)}>
				<text x="0" y="159" className="vl">
					Average
				</text>
				{all.map((v, i) => (
					<text
						key={v}
						x={x(i) + 34}
						y="159"
						textAnchor="middle"
						className="vl"
					>
						{v}%
					</text>
				))}
			</g>
		</Chart>
	);
}

const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** How busy each month is, from 0 to 1. */
const BUSY_MONTH = [
	0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9, 0.85, 0.65, 0.4, 0.2, 0.15,
];
/** Flights on each day of 2026, from 0 to 3. January 1 is a Thursday. */
const DAYS = DAYS_IN.flatMap((length, m) =>
	Array.from({ length }, (_, d) => {
		const day = DAYS_IN.slice(0, m).reduce((a, b) => a + b, 0) + d;
		// Whole numbers only, so that every browser gets the same year.
		const roll = ((Math.imul(day * 97 + 5, 2654435761) >>> 8) % 100) / 100;
		const weekend = [0, 6].includes((day + 4) % 7);
		const chance = BUSY_MONTH[m] * (weekend ? 1 : 0.45);
		return roll > chance ? 0 : 1 + Math.floor((1 - roll / chance) * 2.99);
	}),
);
const HEAT = ["var(--pl-n1)", AT, AM, A];
const STEP = 19.45;

function ActivityHeatmap() {
	const [hot, on] = useHot(-1);
	const col = (day: number) => Math.floor((day + 4) / 7);
	const label = (day: number) => {
		let [m, d] = [0, day];
		while (d >= DAYS_IN[m]) d -= DAYS_IN[m++];
		return `${MONTHS[m]} ${d + 1}: ${DAYS[day] || "no"} flight${DAYS[day] === 1 ? "" : "s"}`;
	};
	return (
		<Chart
			slug="activity-heatmap"
			at={[0, 0.3]}
			title="Days Mia flew this year"
			w={FULL}
			legend={
				<div className="fxr">
					<span className="unit">{hot < 0 ? null : label(hot)}</span>
					<Legend
						name="ScaleLegend"
						of={[
							["", HEAT[0]],
							["", HEAT[1]],
							["", HEAT[2]],
							["Fewer to more", HEAT[3]],
						]}
					/>
				</div>
			}
		>
			<g data-s="MonthAxis" {...pin("top", 0.5, 0.2)} className="ax">
				{MONTHS.map((m, i) => (
					<text
						key={m}
						x={
							38 +
							STEP *
								Math.ceil(
									(DAYS_IN.slice(0, i).reduce((a, b) => a + b, 0) + 4) / 7,
								)
						}
						y="13"
					>
						{m}
					</text>
				))}
			</g>
			<g data-s="WeekdayAxis" data-side="left" className="ax">
				{["Mon", "Wed", "Fri"].map((d, i) => (
					<text key={d} x="0" y={57 + i * 2 * STEP}>
						{d}
					</text>
				))}
			</g>
			{DAYS.map((v, i) => (
				<rect
					// biome-ignore lint/suspicious/noArrayIndexKey: one per day of the year
					key={i}
					data-s={i === 297 ? "Cell" : undefined}
					data-side="bottom"
					x={38 + col(i) * STEP}
					y={24 + ((i + 4) % 7) * STEP}
					width="16.4"
					height="16.4"
					rx="3.5"
					fill={HEAT[v]}
					stroke={i === hot ? INK : undefined}
					strokeWidth="2"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** The 754 flights of the year, by kite. Adds up month by month. */
const BY_KITE: [string, string, string, number[]][] = [
	["Pocket", N3, "", [5, 6, 10, 13, 18, 25, 30, 26, 17, 10, 7, 4]],
	["Kestrel", A, "on-a", [7, 11, 19, 26, 35, 44, 47, 38, 28, 17, 11, 6]],
	["Gull", INK, "on-paper", [6, 8, 12, 15, 20, 24, 24, 23, 20, 15, 10, 7]],
	["Others", N2, "", [4, 5, 7, 8, 11, 15, 17, 15, 11, 8, 6, 3]],
];
const streamX = (i: number) => 6 + i * 45.8;
/** Every band sits on the one before, and all of them around one middle line. */
const STREAMS = BY_KITE.map((_, n) => {
	const edge = (count: number) =>
		MONTHS.map((__, i): [number, number] => {
			const all = BY_KITE.reduce((sum, k) => sum + k[3][i], 0);
			const above = BY_KITE.slice(0, count).reduce((s, k) => s + k[3][i], 0);
			return [
				streamX(i),
				Math.round((70 + (above - all / 2) * 1.12) * 10) / 10,
			];
		});
	return `${curve(edge(n))}${curve(edge(n + 1).reverse()).replace("M", "L")}Z`;
});

function StreamGraph() {
	const [[layer, month], on] = useHot([1, 6]);
	const x = streamX(month);
	return (
		<Chart
			slug="stream-graph"
			at={[0.3, 0.42]}
			title="Which kites were in the air"
			w={HALF}
			legend={<span className="unit">Thicker, more flights</span>}
		>
			{BY_KITE.map(([kite, fill], n) => (
				<path
					key={kite}
					data-s={n === 0 ? "Layer" : undefined}
					{...pin("top", 0.397, 0.3)}
					d={STREAMS[n]}
					fill={fill}
					stroke={PAPER}
					strokeWidth="1.5"
				/>
			))}
			<path
				data-s="Cursor"
				{...pin("bottom", 0.5, 0.92)}
				d={`M${x} 0V${BASE}`}
				stroke={INK}
				strokeWidth="2"
				strokeDasharray="4 4"
			/>
			{BY_KITE.map(([kite, , tone], n) => (
				<text
					key={kite}
					data-s={n === 2 ? "Label" : undefined}
					data-side="left"
					x="240"
					y={[28, 67, 105, 127][n]}
					textAnchor="middle"
					className={`vl ${tone}`}
				>
					{kite}
				</text>
			))}
			<Tip
				x={month > 7 ? x - 10 : x + 10}
				from={month > 7 ? "right" : "left"}
				y={26}
				max={HALF}
				at={pin("right", 0.95, 0.5)}
				lines={[
					`${BY_KITE[layer][0]}, ${MONTHS[month]}: ${BY_KITE[layer][3][month]}`,
				]}
			/>
			<XAxis
				pinned={pin("left", -0.02, 0.5)}
				t={[0, 2, 4, 6, 8, 10].map((i) => [
					MONTHS[i],
					streamX(i) + (i ? 0 : 8),
				])}
			/>
			{MONTHS.map((m, i) =>
				BY_KITE.map(([kite], n) => {
					const all = BY_KITE.reduce((sum, k) => sum + k[3][i], 0);
					const above = BY_KITE.slice(0, n).reduce((s, k) => s + k[3][i], 0);
					return (
						<rect
							key={`${m}${kite}`}
							x={streamX(i) - 23}
							y={(70 + (above - all / 2) * 1.12).toFixed(1)}
							width="46"
							height={(BY_KITE[n][3][i] * 1.12).toFixed(1)}
							fill="transparent"
							{...on([n, i])}
						/>
					);
				}),
			)}
		</Chart>
	);
}

/** Place in the club ranking, April to September. */
const RANKS: [string, number[]][] = [
	["Mia", [3, 2, 2, 1, 1, 1]],
	["Jonas", [1, 1, 3, 3, 2, 2]],
	["Ana", [5, 4, 1, 2, 4, 3]],
	["Li", [2, 3, 4, 5, 3, 4]],
	["Ruth", [4, 5, 5, 4, 5, 5]],
];

function BumpChart() {
	const [hot, on] = useHot(0);
	const x = (i: number) => 34 + i * 78;
	const y = (place: number) => 14 + (place - 1) * 28;
	const line = (places: number[]) =>
		places
			.map((p, i) =>
				i
					? `C${x(i) - 39} ${y(places[i - 1])} ${x(i) - 39} ${y(p)} ${x(i)} ${y(p)}`
					: `M${x(0)} ${y(p)}`,
			)
			.join("");
	const order = RANKS.map((_, i) => i).sort(
		(a, b) => Number(a === hot) - Number(b === hot),
	);
	return (
		<Chart
			slug="bump-chart"
			at={[0.93, 0.257]}
			title="Most flights, month by month"
			w={HALF}
			legend={<span className="unit">1 is the top place</span>}
		>
			<g
				data-s="RankAxis"
				{...pin("left", 0, 0.4)}
				className="ax"
				textAnchor="middle"
			>
				{[1, 2, 3, 4, 5].map((p) => (
					<text key={p} x="6" y={y(p) + 5}>
						{p}
					</text>
				))}
			</g>
			{order.map((n) => {
				const [name, places] = RANKS[n];
				const color = n === hot ? A : n === 1 ? INK : N3;
				return (
					<g key={name} {...on(n)}>
						<path
							d={line(places)}
							fill="none"
							stroke="transparent"
							strokeWidth="18"
						/>
						<path
							data-s={n === 4 ? "Line" : undefined}
							{...pin("bottom", 0.9, 1)}
							d={line(places)}
							fill="none"
							stroke={color}
							strokeWidth={n === hot ? 5 : 3.5}
						/>
						{places.map((p, i) => (
							<circle
								key={MONTHS[i + 3]}
								data-s={n === 0 && i === 3 ? "Point" : undefined}
								data-side="top"
								cx={x(i)}
								cy={y(p)}
								r={n === hot ? 8 : 6.5}
								fill={color}
								stroke={PAPER}
								strokeWidth="2.5"
							/>
						))}
						<text
							data-s={n === 3 ? "EndLabel" : undefined}
							data-side="right"
							x={x(5) + 18}
							y={y(places[5]) + 5}
							className={n === hot ? "vl accent" : "vl"}
						>
							{name}
						</text>
					</g>
				);
			})}
			<XAxis
				pinned={pin("bottom", 0.3, 0.95)}
				t={RANKS[0][1].map((_, i) => [MONTHS[i + 3], x(i)])}
			/>
		</Chart>
	);
}

const PERIODS = {
	Month: {
		value: "118",
		delta: "9%",
		up: true,
		than: "than June",
		bars: [22, 24, 31, 41],
		names: ["Week 1", "2", "3", "4"],
	},
	Season: {
		value: "328",
		delta: "3%",
		up: false,
		than: "than last summer",
		bars: [108, 118, 102],
		names: ["Jun", "Jul", "Aug"],
	},
	Year: {
		value: "754",
		delta: "16%",
		up: true,
		than: "than 2025",
		bars: [22, 30, 48, 62, 84, 108, 118, 102, 76, 50, 34, 20],
		names: ["Jan", "", "", "Apr", "", "", "Jul", "", "", "Oct", "", ""],
	},
};
type Period = keyof typeof PERIODS;

function ChartCard() {
	const [period, set, ref] = useDrawn<Period>("Year");
	const { value, delta, up, than, bars, names } = PERIODS[period];
	const step = 328 / bars.length;
	const top = Math.max(...bars);
	return (
		<div ref={ref} className="ch cc" style={{ width: SLIM }}>
			<div data-p="chart-card" data-ax="0" data-ay=".5">
				<div data-s="Header" data-side="top" data-ax=".4" className="cc-h">
					<b data-s="Title" data-side="left">
						Flights
					</b>
					{/* biome-ignore lint/a11y/useSemanticElements: a fieldset draws its own box */}
					<div
						data-s="PeriodSwitch"
						data-side="right"
						className="cc-sw"
						role="group"
						aria-label="Period"
					>
						{(Object.keys(PERIODS) as Period[]).map((name) => (
							<button
								key={name}
								type="button"
								aria-pressed={name === period}
								onClick={() => set(name)}
							>
								{name}
							</button>
						))}
					</div>
				</div>
				<div className="cc-n">
					<b data-s="Value" data-side="left">
						{value}
					</b>
					<span data-s="Delta" data-side="right" data-ax="1.05">
						<b data-up={up ? "" : undefined}>
							{up ? "▲" : "▼"} {delta}
						</b>{" "}
						{than}
					</span>
				</div>
				<svg
					data-s="Chart"
					data-side="bottom"
					data-ay=".8"
					viewBox="0 0 328 86"
					width="328"
					height="86"
					aria-hidden="true"
				>
					{bars.map((v, i) => {
						const h = Math.round((v / top) * 64);
						return (
							<rect
								key={`${period}${names[i] || i}`}
								x={(i * step + step * 0.12).toFixed(1)}
								y={66 - h}
								width={(step * 0.76).toFixed(1)}
								height={h}
								rx="3"
								fill={v === top ? A : INK}
							/>
						);
					})}
					<g className="ax" textAnchor="middle">
						{names.map((name, i) => (
							<text
								key={`${name}${bars[i]}`}
								x={((i + 0.5) * step).toFixed(1)}
								y="84"
							>
								{name}
							</text>
						))}
					</g>
				</svg>
			</div>
		</div>
	);
}

/** Used Kestrels: what one sold for, by week. Each week opens near the last. */
const WEEKS = (() => {
	const close = [
		72, 75, 74, 78, 82, 80, 85, 88, 86, 84, 79, 81, 77, 74, 76, 80, 83, 87, 91,
		89, 93, 96,
	];
	const over = [
		2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 2, 3, 1, 2,
	];
	const under = [
		1, 3, 2, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2, 3,
	];
	return close.map((c, i) => {
		const o = i ? close[i - 1] : 69;
		return {
			o,
			c,
			hi: Math.max(o, c) + over[i],
			lo: Math.min(o, c) - under[i],
		};
	});
})();

function CandlestickChart() {
	const [hot, on] = useHot(18);
	const y = (d: number) => Math.round((BASE - ((d - 60) / 40) * 128) * 10) / 10;
	const x = (i: number) => 52 + i * 27.7;
	const w = WEEKS[hot];
	return (
		<Chart
			slug="candlestick-chart"
			at={[0.955, 0.34]}
			title="What a used Kestrel sells for"
			w={WIDE}
			legend={
				<Legend
					pinned={pin("top", 0.6, 0)}
					of={[
						["Price rose", N3],
						["Price fell", A],
					]}
				/>
			}
		>
			<Grid
				at={[y(80), y(90), y(100)].reverse()}
				w={WIDE}
				pinned={pin("top", 0.55, 0)}
			/>
			<path d={`M36 ${y(70)}H${WIDE}`} stroke={N2} strokeWidth="1.5" />
			<YAxis
				t={[60, 70, 80, 90, 100].map((d) => [`$${d}`, y(d)])}
				pinned={pin("left", 0.1, 0.6)}
			/>
			{WEEKS.map(({ o, c, hi, lo }, i) => (
				<g
					key={x(i)}
					data-s={i === 21 ? "Candle" : undefined}
					{...pin("right", 0.9, 0.5)}
				>
					<rect
						data-s={i === 7 ? "Wick" : undefined}
						{...pin("top", 0.5, 0.05)}
						x={x(i) - 1.2}
						y={y(hi)}
						width="2.5"
						height={y(lo) - y(hi)}
						fill={INK}
					/>
					<rect
						data-s={i === 6 ? "Body" : undefined}
						{...pin("bottom", 0.5, 0.9)}
						x={x(i) - 8.5}
						y={y(Math.max(o, c))}
						width="17"
						height={y(Math.min(o, c)) - y(Math.max(o, c))}
						fill={c > o ? N3 : A}
						stroke={INK}
						strokeWidth={i === hot ? 3.5 : 2}
					/>
				</g>
			))}
			<Baseline w={WIDE} />
			<Tip
				x={x(hot) + 16}
				from="left"
				y={hot > 13 ? 134 : y(w.lo) + 44}
				max={WIDE}
				at={pin("bottom", 0.45, 0.95)}
				lines={[`Open $${w.o}, close $${w.c}`, `Low $${w.lo}, high $${w.hi}`]}
			/>
			<XAxis
				pinned={pin("bottom", 0.55, 0.95)}
				t={[0, 4, 8, 13, 17, 21].map((i) => [
					`Week ${i + 1}`,
					x(i) - (i === 21 ? 12 : 0),
				])}
			/>
			{WEEKS.map((_, i) => (
				<rect
					key={x(i)}
					x={x(i) - 13.8}
					y="0"
					width="27.7"
					height={H}
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** Flights per spot in 2025 and in 2026. */
const THEN_NOW: [string, number, number][] = [
	["North beach", 190, 286],
	["Castle hill", 232, 204],
	["Airfield", 96, 157],
	["Reservoir", 132, 107],
];

function SlopeChart() {
	const [hot, on] = useHot(1);
	const y = (n: number) => Math.round((152 - ((n - 96) / 190) * 118) * 10) / 10;
	return (
		<Chart
			slug="slope-chart"
			at={[0.045, 0.52]}
			title="Flights by spot"
			w={SLIM}
		>
			<path
				data-s="Axis"
				{...pin("bottom", 0, 0.94)}
				d="M136 22V158M296 22V158"
				stroke={N2}
				strokeWidth="2"
			/>
			<g data-s="ColumnLabel" {...pin("right", 1.06, 0.5)} textAnchor="middle">
				<text x="136" y="13" className="soft">
					2025
				</text>
				<text x="296" y="13" className="soft">
					2026
				</text>
			</g>
			{THEN_NOW.map(([name, a, b], i) => {
				const color = i === hot ? A : INK;
				return (
					<g key={name} {...on(i)}>
						<path
							d={`M0 ${y(a)}H136L296 ${y(b)}H${SLIM}`}
							fill="none"
							stroke="transparent"
							strokeWidth="20"
						/>
						<path
							data-s={i === 0 ? "Line" : undefined}
							{...pin("top", 0.5, 0.5)}
							d={`M136 ${y(a)}L296 ${y(b)}`}
							stroke={color}
							strokeWidth={i === hot ? 4.5 : 2.5}
						/>
						<circle cx="136" cy={y(a)} r="6" fill={color} />
						<circle
							data-s={i === 3 ? "Point" : undefined}
							{...pin("bottom", 0.5, 0.9)}
							cx="296"
							cy={y(b)}
							r="6"
							fill={color}
						/>
						<text
							data-s={i === 3 ? "StartLabel" : undefined}
							data-side="left"
							x="124"
							y={y(a) + 5}
							textAnchor="end"
							className={i === hot ? "vl" : undefined}
						>
							{name} {a}
						</text>
						<text
							data-s={i === 0 ? "EndLabel" : undefined}
							data-side="right"
							x="308"
							y={y(b) + 5}
							className="vl"
						>
							{b}
						</text>
					</g>
				);
			})}
		</Chart>
	);
}

/** Minutes out of order, by day. The last 60 days, today at the end. */
const SERVICES: [string, Record<number, number>][] = [
	["Booking", { 11: 25, 38: 190, 39: 45 }],
	["Wind station", { 6: 40, 22: 480, 23: 660, 51: 35 }],
];
const WINDOW = 60;

function UptimeBar() {
	const [[row, day], on] = useHot([0, 38]);
	const x = (i: number) => i * 11.02;
	const out = SERVICES[row][1][day] ?? 0;
	const ago = WINDOW - 1 - day;
	return (
		<Chart
			slug="uptime-bar"
			at={[1, 0.5]}
			title="Is everything working?"
			w={WIDE}
			legend={
				<Legend
					pinned={pin("top", 0.6, 0)}
					of={[
						["Working", N3],
						["Some trouble", AM],
						["Out of order", A],
					]}
				/>
			}
		>
			{SERVICES.map(([name, bad], n) => {
				const top = n * 72;
				const lost = Object.values(bad).reduce((a, b) => a + b, 0);
				const up = (100 - (lost / (WINDOW * 1440)) * 100).toFixed(2);
				return (
					<g key={name}>
						<text
							data-s={n === 0 ? "Service" : undefined}
							data-side="left"
							y={top + 14}
							className="vl"
						>
							{name}
						</text>
						<text
							data-s={n === 0 ? "Uptime" : undefined}
							data-side="right"
							x={WIDE}
							y={top + 14}
							textAnchor="end"
							className="vl"
						>
							{up}%
						</text>
						<g data-s={n === 1 ? "Track" : undefined} {...pin("left", 0, 0.5)}>
							{Array.from({ length: WINDOW }, (_, i) => {
								const m = bad[i] ?? 0;
								return (
									<rect
										key={x(i)}
										data-s={n === 1 && i === 59 ? "Day" : undefined}
										data-side="right"
										x={x(i).toFixed(1)}
										y={top + 24}
										width="8"
										height="36"
										rx="2.5"
										fill={m > 60 ? A : m ? AM : N3}
										stroke={row === n && day === i ? INK : undefined}
										strokeWidth="2.5"
										{...on([n, i])}
									/>
								);
							})}
						</g>
					</g>
				);
			})}
			<g data-s="Range" {...pin("bottom", 0.05, 1.15)} className="ax">
				<text y="154">60 days ago</text>
				<text x={WIDE} y="154" textAnchor="end">
					Today
				</text>
			</g>
			<Tip
				x={x(day) + 4}
				y={row * 72 + 20}
				max={WIDE}
				at={pin("top", 0.12, 0.1)}
				lines={[
					`${ago ? `${ago} ${ago > 1 ? "days" : "day"} ago` : "Today"}: ${out ? `out for ${out > 60 ? `${Math.round(out / 6) / 10} hours` : `${out} minutes`}` : "no trouble"}`,
				]}
			/>
		</Chart>
	);
}

export function Trends() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">The year in the air</div>
				<p>Updraft kite club, January to December 2026</p>
			</div>
			<div className="chs">
				<AreaChart />
				<LineChart />
				<ComboChart />
				<GanttChart />
				<Sparklines />
				<CohortGrid />
				<ActivityHeatmap />
				<StreamGraph />
				<BumpChart />
				<ChartCard />
				<CandlestickChart />
				<SlopeChart />
				<UptimeBar />
			</div>
		</div>
	);
}
