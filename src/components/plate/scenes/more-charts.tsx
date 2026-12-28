import {
	A,
	AM,
	AT,
	Chart,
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
	SLIM,
	Tip,
	useHot,
	WIDE,
} from "./chart-parts";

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
			at={[-0.01, 0.353]}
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

const FLYERS: [string, number, string][] = [
	["Beginners", 46, A],
	["Regulars", 30, INK],
	["Visitors", 24, N2],
];

function PieChart() {
	const [hot, on] = useHot(0);
	const at = (share: number, r: number) => {
		const t = share * 2 * Math.PI - Math.PI / 2;
		return [
			(88 + Math.cos(t) * r).toFixed(1),
			(82 + Math.sin(t) * r).toFixed(1),
		];
	};
	let sum = 0;
	const slices = FLYERS.map(([name, share, fill], i) => {
		const [a, b] = [sum / 100, (sum + share) / 100];
		sum += share;
		return { name, share, fill, a, b, r: i === hot ? 80 : 76 };
	});
	return (
		<Chart
			slug="pie-chart"
			at={[0.37, 0.27]}
			title="Who flies with us"
			w={SLIM}
			legend={<span className="unit">412 members</span>}
			aside={
				<Legend of={FLYERS.map(([name, , fill]) => [name, fill])} column />
			}
		>
			<g data-s="Pie" {...pin("left", 0.035, 0.6)}>
				{slices.map(({ name, fill, a, b, r }, i) => (
					<path
						key={name}
						data-s={i === 0 ? "Sector" : undefined}
						{...pin("right", 0.5, 0.15)}
						d={`M88 82L${at(a, r).join(" ")}A${r} ${r} 0 0 1 ${at(b, r).join(" ")}Z`}
						fill={fill}
						stroke={PAPER}
						strokeWidth="2.5"
						{...on(i)}
					/>
				))}
				{slices.map(({ name, share, a, b }, i) => {
					const [tx, ty] = at((a + b) / 2, 46);
					return (
						<text
							key={name}
							data-s={i === 2 ? "Label" : undefined}
							x={tx}
							y={Number(ty) + 6}
							textAnchor="middle"
							className={`vl big ${["on-a", "on-paper", ""][i]}`}
							pointerEvents="none"
						>
							{share}%
						</text>
					);
				})}
			</g>
		</Chart>
	);
}

/** Widths are to scale: 1,200 visitors fill the widest edge. */
const STEPS: [string, number][] = [
	["Visited", 1200],
	["Asked", 780],
	["Booked", 460],
	["Flew", 310],
];

function FunnelChart() {
	const cx = 184;
	const half = (n: number) => Math.round((n / 1200) * 840) / 10;
	return (
		<Chart
			slug="funnel-chart"
			at={[-0.01, 0.353]}
			title="From first visit to first flight"
			w={SLIM}
		>
			{STEPS.map(([name, n], i) => {
				const [a, b] = [half(n), half(STEPS[i + 1]?.[1] ?? n)];
				const y = i * 41;
				const next = STEPS[i + 1]?.[1];
				return (
					<g key={name}>
						<path
							data-s={i === 0 ? "Stage" : undefined}
							{...pin("right", 0.93, 0.16)}
							d={`M${cx - a} ${y}H${cx + a}L${cx + b} ${y + 38}H${cx - b}Z`}
							fill={i === 3 ? A : INK}
						/>
						<g data-s={i === 1 ? "StageLabel" : undefined}>
							<text x="0" y={y + 17} className="vl">
								{name}
							</text>
							<text x="0" y={y + 34} className="soft">
								{n.toLocaleString("en-US")}
							</text>
						</g>
						{next ? (
							<g>
								<path
									d={`M${cx + b + 7} ${y + 39.5}H292`}
									stroke={N3}
									strokeWidth="1.5"
								/>
								<text
									data-s={i === 0 ? "ConversionBadge" : undefined}
									x="298"
									y={y + 38}
									className="vl"
								>
									{Math.round((next / n) * 100)}% go on
								</text>
								<text
									data-s={i === 1 ? "DropOffIndicator" : undefined}
									x="298"
									y={y + 54}
									className="soft"
								>
									{n - next} stop
								</text>
							</g>
						) : null}
					</g>
				);
			})}
		</Chart>
	);
}

/** Thousands of dollars. What comes into a node goes out of it. */
const NODES = {
	lessons: { col: 0, name: "Lessons", v: 62 },
	shop: { col: 0, name: "Shop", v: 38 },
	people: { col: 1, name: "People", v: 56 },
	gear: { col: 1, name: "Gear", v: 44 },
	pay: { col: 2, name: "Pay", v: 46 },
	training: { col: 2, name: "Training", v: 10 },
	sails: { col: 2, name: "Sails", v: 26 },
	line: { col: 2, name: "Line", v: 18 },
};
type NodeId = keyof typeof NODES;
const FLOWS: [NodeId, NodeId, number][] = [
	["lessons", "people", 40],
	["lessons", "gear", 22],
	["shop", "people", 16],
	["shop", "gear", 22],
	["people", "pay", 46],
	["people", "training", 10],
	["gear", "sails", 26],
	["gear", "line", 18],
];
const UNIT = 1.16;
const COL_X = [76, 306, 536];
const NODE_W = 14;

const SANKEY = (() => {
	const y = {} as Record<NodeId, number>;
	for (const col of [0, 1, 2]) {
		const ids = (Object.keys(NODES) as NodeId[]).filter(
			(id) => NODES[id].col === col,
		);
		const used = ids.reduce((s, id) => s + NODES[id].v * UNIT, 0);
		const gap = (H - used) / (ids.length - 1);
		let at = 0;
		for (const id of ids) {
			y[id] = at;
			at += NODES[id].v * UNIT + gap;
		}
	}
	const out = { ...y };
	const into = { ...y };
	const links = FLOWS.map(([from, to, v]) => {
		const h = v * UNIT;
		const [y0, y1] = [out[from], into[to]];
		out[from] += h;
		into[to] += h;
		const x0 = COL_X[NODES[from].col] + NODE_W;
		const x1 = COL_X[NODES[to].col];
		const m = (x0 + x1) / 2;
		const f = (n: number) => n.toFixed(1);
		return {
			from,
			to,
			v,
			d: `M${x0} ${f(y0)}C${m} ${f(y0)} ${m} ${f(y1)} ${x1} ${f(y1)}V${f(y1 + h)}C${m} ${f(y1 + h)} ${m} ${f(y0 + h)} ${x0} ${f(y0 + h)}Z`,
			mid: [m, (y0 + y1 + h) / 2] as const,
		};
	});
	return { y, links };
})();

function SankeyDiagram() {
	const [hot, on] = useHot(0);
	const link = SANKEY.links[hot];
	const node = (id: NodeId) => (
		<rect
			key={id}
			data-s={id === "shop" ? "Node" : undefined}
			{...pin("bottom", 0.5, 0.9)}
			x={COL_X[NODES[id].col]}
			y={SANKEY.y[id].toFixed(1)}
			width={NODE_W}
			height={(NODES[id].v * UNIT).toFixed(1)}
			fill={INK}
		/>
	);
	const label = (id: NodeId) => {
		const { col, name, v } = NODES[id];
		const left = col === 0;
		const cy = SANKEY.y[id] + (col === 1 ? 18 : (v * UNIT) / 2 + 5);
		return (
			<text
				key={id}
				data-s={id === "line" ? "NodeLabel" : undefined}
				{...pin("bottom", 0.5, 1.15)}
				x={left ? COL_X[0] - 8 : COL_X[col] + NODE_W + 8}
				y={(left ? cy - 9 : cy).toFixed(1)}
				textAnchor={left ? "end" : "start"}
				className="vl"
			>
				{name}
				<tspan
					className="soft plain"
					x={left ? COL_X[0] - 8 : undefined}
					dx={left ? undefined : 6}
					dy={left ? 18 : undefined}
				>
					${v}k
				</tspan>
			</text>
		);
	};
	const [lessons, shop, people, gear, pay, training, sails, line] = Object.keys(
		NODES,
	) as NodeId[];
	return (
		<Chart
			slug="sankey-diagram"
			at={[0.822, 0.374]}
			title="Where the money goes"
			w={WIDE}
			legend={<span className="unit">$100k in, $100k out</span>}
		>
			{SANKEY.links.map(({ from, to, d }, i) => (
				<path
					key={`${from}${to}`}
					data-s={i === 3 ? "Link" : undefined}
					{...pin("bottom", 0.5, 0.7)}
					d={d}
					fill={i === hot ? AM : N2}
					opacity={i === hot ? 1 : 0.72}
					{...on(i)}
				/>
			))}
			{[lessons, shop].map(node)}
			<g data-s="StageColumn" {...pin("bottom", 0.5, 0.97)}>
				{[people, gear].map(node)}
			</g>
			{[pay, training, sails, line].map(node)}
			<g pointerEvents="none">{(Object.keys(NODES) as NodeId[]).map(label)}</g>
			<Tip
				x={link.mid[0]}
				y={link.mid[1] + 14}
				max={WIDE}
				at={pin("top", 0.85, 0.12)}
				lines={[
					`${NODES[link.from].name} to ${NODES[link.to].name.toLowerCase()}: $${link.v}k`,
				]}
			/>
		</Chart>
	);
}

/** Percent of the floor. Areas are exact; the gaps are drawn over them. */
const ROOM = [
	{
		name: "Kites",
		share: 60,
		tiles: [
			{ name: "Everyday", v: 28, f: A, c: "on-a" },
			{ name: "Stunt", v: 20, f: AM, c: "" },
			{ name: "Kids", v: 12, f: AT, c: "" },
		],
	},
	{
		name: "Parts",
		share: 40,
		tiles: [
			{ name: "Line", v: 18, f: INK, c: "on-paper" },
			{ name: "Reels", v: 10, f: N2, c: "" },
			{ name: "Tails", v: 7, f: N2, c: "" },
			{ name: "Poles", v: 5, f: N1, c: "" },
		],
	},
];

function Treemap() {
	const top = 26;
	const high = H - top;
	const wide = HALF * 0.6;
	// Kites: one full column, then two stacked. Parts: two rows of two.
	const k1 = (wide * 28) / 60;
	const p = HALF - wide;
	const boxes = [
		[
			[0, 0, k1, high],
			[k1, 0, wide - k1, (high * 20) / 32],
			[k1, (high * 20) / 32, wide - k1, (high * 12) / 32],
		],
		[
			[wide, 0, (p * 18) / 28, (high * 28) / 40],
			[wide + (p * 18) / 28, 0, (p * 10) / 28, (high * 28) / 40],
			[wide, (high * 28) / 40, (p * 7) / 12, (high * 12) / 40],
			[wide + (p * 7) / 12, (high * 28) / 40, (p * 5) / 12, (high * 12) / 40],
		],
	];
	return (
		<Chart
			slug="treemap"
			title="What fills the storeroom"
			w={HALF}
			legend={<span className="unit">Bigger tile, more floor</span>}
		>
			{ROOM.map((g, i) => {
				const gx = i ? wide : 0;
				return (
					<g
						key={g.name}
						data-s={i === 0 ? "Group" : undefined}
						{...pin("left", -0.012, 0.05)}
					>
						<text x={gx + (i ? 5 : 1)} y="14" className="vl">
							{g.name}
							<tspan className="soft plain" dx="6">
								{g.share}%
							</tspan>
						</text>
						{g.tiles.map((t, n) => {
							const [bx, by, bw, bh] = boxes[i][n].map(
								(v) => Math.round(v * 10) / 10,
							);
							const stack = bw < 90 && bh > 60;
							return (
								<g key={t.name}>
									<rect
										data-s={t.name === "Reels" ? "Node" : undefined}
										{...pin("right", 0.93, 0.6)}
										x={bx}
										y={top + by}
										width={bw}
										height={bh}
										fill={t.f}
										stroke={PAPER}
										strokeWidth="3"
									/>
									<text
										data-s={t.name === "Everyday" ? "TileLabel" : undefined}
										{...pin("left", -0.05, 0.5)}
										x={bx + 11}
										y={top + by + 23}
										className={`vl ${t.c}`}
									>
										{t.name}
										<tspan
											className={`plain ${t.c}`}
											x={stack ? bx + 11 : undefined}
											dx={stack ? undefined : 6}
											dy={stack ? 18 : undefined}
										>
											{t.v}%
										</tspan>
									</text>
								</g>
							);
						})}
					</g>
				);
			})}
			<path d={`M${wide} 0V${H}`} stroke={PAPER} strokeWidth="6" />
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

const HOURS: [string, number, string][] = [
	["Flying", 608, A],
	["Repairs", 347, INK],
	["Teaching", 186, N3],
	["Office work", 99, N2],
];

function DistributionBar() {
	const [hot, on] = useHot(-1);
	const total = 1240;
	const w = (h: number) => Math.round((h / total) * WIDE * 10) / 10;
	let sum = 0;
	const parts = HOURS.map(([name, h, f]) => {
		const x = w(sum);
		sum += h;
		return { name, h, f, x, w: w(sum) - x };
	});
	return (
		<Chart slug="distribution-bar" title="How we spent the season" w={WIDE}>
			<text x="0" y="33" className="total">
				1,240
				<tspan className="soft" dx="8">
					hours in all
				</tspan>
			</text>
			<g data-s="Track" {...pin("top", 0.62, 0.15)}>
				{parts.map((s, i) => (
					<rect
						key={s.name}
						data-s={i === 0 ? "Segment" : undefined}
						x={s.x}
						y={i === hot ? 47 : 50}
						width={s.w}
						height={i === hot ? 46 : 40}
						fill={s.f}
						{...on(i)}
					/>
				))}
			</g>
			{parts.slice(1).map((s, i) => (
				<rect
					key={s.name}
					data-s={i === 1 ? "Divider" : undefined}
					x={s.x - 2}
					y="46"
					width="4"
					height="48"
					fill={PAPER}
				/>
			))}
			<g data-s="Legend" {...pin("bottom", 0.6, 1.08)}>
				{parts.map((s, i) => {
					const x = i * 172;
					return (
						<g key={s.name}>
							<rect x={x} y="112" width="13" height="13" rx="3" fill={s.f} />
							<text x={x + 20} y="124" className="vl">
								{s.name}
							</text>
							<text x={x + 20} y="146">
								{share(s.h, total)}%
								<tspan className="soft" dx="7">
									{s.h} hours
								</tspan>
							</text>
						</g>
					);
				})}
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
			at={[0.37, 0.308]}
			title="Goals for the year"
			w={SLIM}
			legend={<span className="unit">Full ring, goal met</span>}
			aside={
				<Legend
					column
					pinned={pin("right", 1.04, 0.87)}
					of={GOALS.map(([n, v, f]) => [`${n} ${v}%`, f])}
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

export function MoreCharts() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">Season plan 2027</div>
				<p>Updraft kite club, spring board meeting</p>
			</div>
			<div className="chs">
				<GanttChart />
				<PieChart />
				<FunnelChart />
				<SankeyDiagram />
				<Treemap />
				<CohortGrid />
				<DistributionBar />
				<RadialChart />
			</div>
		</div>
	);
}
