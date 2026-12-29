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
			</div>
		</div>
	);
}
