import {
	A,
	AM,
	AT,
	Chart,
	FULL,
	H,
	HALF,
	INK,
	Legend,
	N1,
	N2,
	N3,
	PAPER,
	pin,
	SLIM,
	Tip,
	useHot,
	WIDE,
} from "./chart-parts";

const share = (n: number, of: number) => Math.round((n / of) * 100);

const HOURS: [string, number, string][] = [
	["Flying", 608, A],
	["Repairs", 347, INK],
	["Teaching", 186, N3],
	["Office work", 99, N2],
];

function DistributionBar() {
	const [hot, on] = useHot(-1);
	const total = 1240;
	const w = (h: number) => Math.round((h / total) * FULL * 10) / 10;
	let sum = 0;
	const parts = HOURS.map(([name, h, f]) => {
		const x = w(sum);
		sum += h;
		return { name, h, f, x, w: w(sum) - x };
	});
	return (
		<Chart slug="distribution-bar" title="How we spent the season" w={FULL}>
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
					const x = i * 267;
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
			at={[0.04, 0.5]}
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
	const wide = WIDE * 0.6;
	// Kites: one full column, then two stacked. Parts: two rows of two.
	const k1 = (wide * 28) / 60;
	const p = WIDE - wide;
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
			at={[1, 0.5]}
			title="What fills the storeroom"
			w={WIDE}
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

const KITES: [string, number, string][] = [
	["Kestrel", 70, A],
	["Gull", 41, INK],
	["Pocket", 37, N3],
];

function DonutChart() {
	const [hot, on] = useHot(-1);
	const total = KITES.reduce((sum, [, v]) => sum + v, 0);
	return (
		<Chart
			slug="donut-chart"
			at={[0.02, 0.5]}
			title="Kites Mia flew"
			w={HALF}
			legend={<span className="unit">Point at a piece for its number</span>}
			aside={
				<Legend
					of={KITES.map(([name, v, f]) => [
						`${name}, ${share(v, total)}% of her flights`,
						f,
					])}
					column
				/>
			}
		>
			<g
				data-s="Pie"
				{...pin("left", 0.03, 0.6)}
				fill="none"
				strokeWidth="27"
				transform="rotate(-90 88 82)"
			>
				{KITES.map(([name, v, fill], i) => (
					<circle
						key={name}
						data-s={i ? undefined : "Sector"}
						{...pin("top", 0.82, 0.18)}
						cx="88"
						cy="82"
						r="63"
						stroke={fill}
						strokeWidth={i === hot ? 33 : 27}
						pathLength={total}
						strokeDasharray={`${v - 1.6} ${total}`}
						strokeDashoffset={-KITES.slice(0, i).reduce((s, k) => s + k[1], 0)}
						{...on(i)}
					/>
				))}
			</g>
			<text
				data-s="CenterLabel"
				data-side="bottom"
				x="88"
				y="91"
				textAnchor="middle"
				className="vl"
				style={{ fontSize: 28 }}
			>
				{hot < 0 ? total : KITES[hot][1]}
			</text>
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
			at={[0.985, 0.6]}
			title="Goals for the year"
			w={HALF}
			legend={<span className="unit">Full ring, goal met</span>}
			aside={
				<Legend
					column
					pinned={pin("right", 1.04, 0.87)}
					of={GOALS.map(([n, v, f]) => [`${n}, ${v}% of the goal`, f])}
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

export function Shares() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">Who, what and how much</div>
				<p>Updraft kite club, spring board meeting 2027</p>
			</div>
			<div className="chs">
				<DistributionBar />
				<PieChart />
				<Treemap />
				<FunnelChart />
				<SankeyDiagram />
				<DonutChart />
				<RadialChart />
			</div>
		</div>
	);
}
