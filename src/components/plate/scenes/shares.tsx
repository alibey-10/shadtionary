import {
	A,
	AM,
	AT,
	Baseline,
	Chart,
	FULL,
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
	round,
	SLIM,
	Tip,
	useHot,
	WIDE,
	XAxis,
	YAxis,
	yScale,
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

/** What the 754 flights of the year were for. Adds up month by month. */
const USES: [string, string, number[]][] = [
	["For fun", INK, [18, 22, 26, 30, 40, 48, 50, 44, 38, 32, 24, 12]],
	["Lessons", A, [4, 8, 18, 26, 34, 40, 42, 36, 26, 14, 8, 2]],
	["Events", N3, [0, 0, 4, 6, 10, 20, 26, 22, 12, 4, 2, 6]],
];
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function StackedBarChart() {
	const [hot, on] = useHot(10);
	const y = yScale(120, 14);
	const x = (i: number) => 45 + i * 51.6;
	const total = (i: number) => USES.reduce((sum, u) => sum + u[2][i], 0);
	return (
		<Chart
			slug="stacked-bar-chart"
			at={[0.955, 0.75]}
			title="What we flew for"
			w={WIDE}
			legend={
				<Legend
					pinned={pin("top", 0.6, 0)}
					of={USES.map(([name, fill]) => [name, fill])}
				/>
			}
		>
			<Grid at={[y(40), y(80), y(120)]} w={WIDE} pinned={pin("top", 0.2, 0)} />
			<YAxis
				t={[
					["0", y(0)],
					["40", y(40)],
					["80", y(80)],
					["120", y(120)],
				]}
			/>
			{MONTHS.map((m, i) => {
				let sum = 0;
				return (
					<g
						key={m}
						data-s={i === 11 ? "Bar" : undefined}
						{...pin("right", 0.9, 0.5)}
					>
						{USES.map(([name, fill, n], u) => {
							const from = sum;
							sum += n[i];
							return n[i] ? (
								<rect
									key={name}
									data-s={i === 5 && u === 2 ? "Segment" : undefined}
									{...pin("top", 0.5, 0.3)}
									x={x(i)}
									y={y(sum)}
									width="38"
									height={round(y(from) - y(sum))}
									fill={fill}
									stroke={PAPER}
									strokeWidth="1.5"
								/>
							) : null;
						})}
					</g>
				);
			})}
			<Baseline w={WIDE} />
			<Tip
				x={x(hot) - 8}
				y={y(total(hot)) - 6}
				max={WIDE}
				at={pin("right", 0.95, 0.3)}
				lines={[`${MONTHS[hot]}: ${total(hot)}`, `${USES[1][2][hot]} lessons`]}
			/>
			<XAxis t={MONTHS.map((m, i) => [m, x(i) + 19])} />
			{MONTHS.map((m, i) => (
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

/** The slices of the pie, each split once more. Percent of all members. */
const LAYERS: [string, string, [string, number][]][] = [
	[
		"Beginners",
		A,
		[
			["Kids", 20],
			["Teens", 14],
			["Adults", 12],
		],
	],
	[
		"Regulars",
		INK,
		[
			["Solo", 18],
			["In a team", 12],
		],
	],
	[
		"Visitors",
		N3,
		[
			["For a day", 15],
			["For a weekend", 9],
		],
	],
];

function SunburstChart() {
	const [hot, on] = useHot("Kids");
	const [cx, cy] = [82, 82];
	const at = (share: number, r: number) =>
		`${round(cx + Math.sin((share / 50) * Math.PI) * r)} ${round(cy - Math.cos((share / 50) * Math.PI) * r)}`;
	const ring = (a: number, b: number, r0: number, r1: number) => {
		const big = b - a > 50 ? 1 : 0;
		return `M${at(a, r1)}A${r1} ${r1} 0 ${big} 1 ${at(b, r1)}L${at(b, r0)}A${r0} ${r0} 0 ${big} 0 ${at(a, r0)}Z`;
	};
	let sum = 0;
	const groups = LAYERS.map(([name, fill, parts]) => {
		const from = sum;
		const list = parts.map(([part, n]) => {
			sum += n;
			return { part, n, a: sum - n, b: sum };
		});
		return { name, fill, from, to: sum, list };
	});
	const all = groups.flatMap((g) => [
		{ name: g.name, n: g.to - g.from, of: "all members" },
		...g.list.map((p) => ({
			name: p.part,
			n: p.n,
			of: `${g.name.toLowerCase()}`,
		})),
	]);
	const now = all.find((p) => p.name === hot) ?? all[0];
	return (
		<Chart
			slug="sunburst-chart"
			at={[0.02, 0.6]}
			title="Who they are, in more detail"
			w={HALF}
			legend={
				<span className="unit">Inside, the group. Outside, its parts</span>
			}
			aside={
				<Legend
					column
					pinned={pin("right", 1, 0.85)}
					of={groups.map((g) => [`${g.name}, ${g.to - g.from}%`, g.fill])}
				/>
			}
		>
			<g data-s="OuterRing" {...pin("left", 0.05, 0.7)}>
				{groups.map((g) =>
					g.list.map(({ part, a, b }, i) => (
						<path
							key={part}
							data-s={part === "For a day" ? "Sector" : undefined}
							{...pin("left", 0.2, 0.5)}
							d={ring(a, b, 52, hot === part ? 82 : 79)}
							fill={g.fill}
							fillOpacity={hot === part ? 1 : 0.72 - i * 0.2}
							stroke={PAPER}
							strokeWidth="2"
							{...on(part)}
						/>
					)),
				)}
			</g>
			<g data-s="InnerRing" {...pin("left", 0.1, 0.6)}>
				{groups.map((g) => (
					<path
						key={g.name}
						d={ring(g.from, g.to, 26, 50)}
						fill={g.fill}
						stroke={PAPER}
						strokeWidth="2"
						{...on(g.name)}
					/>
				))}
			</g>
			<text
				data-s="CenterLabel"
				data-side="bottom"
				x={cx}
				y={cy + 6}
				textAnchor="middle"
				className="vl"
			>
				412
			</text>
			<text data-s="Label" data-side="right" x="212" y="142" className="vl big">
				{now.name}
				<tspan className="plain" style={{ fontSize: 14.5 }} dx="8">
					{now.n}% of all, {now.of}
				</tspan>
			</text>
		</Chart>
	);
}

/** Kites in the shed by kind, then by size: 64. */
const PACKS: [string, [string, number][]][] = [
	[
		"One line",
		[
			["Diamond", 12],
			["Delta", 9],
			["Box", 5],
			["Sled", 3],
		],
	],
	[
		"Two lines",
		[
			["Kestrel", 14],
			["Falcon", 6],
			["Swift", 4],
		],
	],
	[
		"Power",
		[
			["Foil", 8],
			["Arc", 3],
		],
	],
];
type Round = { x: number; y: number; r: number };
/** Biggest in the middle, every next one where it is nearest to the middle. */
function pack(radii: number[]) {
	const done: Round[] = [];
	for (const r of radii) {
		const spots: [number, number][] = done.length
			? done.length === 1
				? [[done[0].x + done[0].r + r + 2, done[0].y]]
				: done.flatMap((a, i) =>
						done.slice(i + 1).flatMap((b): [number, number][] => {
							// Where a circle touches both a and b.
							const [ra, rb] = [a.r + r + 2, b.r + r + 2];
							const [dx, dy] = [b.x - a.x, b.y - a.y];
							const d = Math.hypot(dx, dy);
							if (d > ra + rb) return [];
							const t = (ra * ra - rb * rb + d * d) / (2 * d);
							const h = Math.sqrt(Math.max(0, ra * ra - t * t));
							const [mx, my] = [a.x + (dx * t) / d, a.y + (dy * t) / d];
							return [
								[mx - (dy * h) / d, my + (dx * h) / d],
								[mx + (dy * h) / d, my - (dx * h) / d],
							];
						}),
					)
			: [[0, 0]];
		const weight = done.reduce((s, c) => s + c.r ** 2, 0) || 1;
		const gx = done.reduce((s, c) => s + c.x * c.r ** 2, 0) / weight;
		const gy = done.reduce((s, c) => s + c.y * c.r ** 2, 0) / weight;
		const [x, y] = spots
			.filter(([sx, sy]) =>
				done.every((c) => Math.hypot(c.x - sx, c.y - sy) >= c.r + r + 1.9),
			)
			.sort(
				(a, b) =>
					Math.hypot(a[0] - gx, a[1] - gy) - Math.hypot(b[0] - gx, b[1] - gy),
			)[0];
		done.push({ x, y, r });
	}
	// The smallest circle around them: step towards the one that sticks out.
	let [cx, cy] = [done[0].x, done[0].y];
	const far = () =>
		done.reduce((a, b) =>
			Math.hypot(a.x - cx, a.y - cy) + a.r >
			Math.hypot(b.x - cx, b.y - cy) + b.r
				? a
				: b,
		);
	for (let i = 1; i < 400; i++) {
		const c = far();
		cx += (c.x - cx) / (i + 1);
		cy += (c.y - cy) / (i + 1);
	}
	const c = far();
	const r = Math.hypot(c.x - cx, c.y - cy) + c.r;
	return { r, list: done.map((d) => ({ ...d, x: d.x - cx, y: d.y - cy })) };
}
const PACKED = (() => {
	const groups = PACKS.map(([name, kites]) => ({
		name,
		kites,
		...pack(kites.map(([, n]) => Math.sqrt(n) * 9.6)),
	}));
	const wide = groups.reduce((sum, g) => sum + (g.r + 6) * 2, 0);
	const gap = (HALF - wide) / 2;
	let x = 0;
	return groups.map((g) => {
		const r = g.r + 6;
		const at = x + r;
		x += r * 2 + gap;
		return { ...g, r, x: at };
	});
})();

function CirclePacking() {
	const [hot, on] = useHot("Kestrel");
	return (
		<Chart
			slug="circle-packing"
			at={[1, 0.545]}
			title="The 64 kites in the shed"
			w={HALF}
			legend={<span className="unit">Bigger circle, more kites</span>}
		>
			{PACKED.map((g, i) => (
				<g key={g.name}>
					<circle
						data-s={i === 0 ? "Group" : undefined}
						{...pin("left", 0.02, 0.4)}
						cx={round(g.x)}
						cy="72"
						r={round(g.r)}
						fill={N1}
						stroke={N3}
						strokeWidth="2"
					/>
					<text
						data-s={i === 2 ? "GroupLabel" : undefined}
						data-side="bottom"
						x={round(g.x)}
						y="162"
						textAnchor="middle"
						className="vl"
					>
						{g.name}
					</text>
					{g.list.map((c, n) => {
						const [kite, count] = g.kites[n];
						const lit = kite === hot;
						return (
							<g
								key={kite}
								data-s={i === 2 && n === 1 ? "Circle" : undefined}
								{...pin("right", 0.95, 0.5)}
								{...on(kite)}
							>
								<circle
									cx={round(g.x + c.x)}
									cy={round(72 + c.y)}
									r={round(c.r)}
									fill={lit ? A : INK}
								/>
								<text
									data-s={i === 1 && n === 0 ? "Label" : undefined}
									data-side="top"
									x={round(g.x + c.x)}
									y={round(77 + c.y)}
									textAnchor="middle"
									className={lit ? "vl on-a" : "vl on-paper"}
								>
									{c.r > 26 ? kite : count}
								</text>
							</g>
						);
					})}
				</g>
			))}
		</Chart>
	);
}

function WaffleChart() {
	const lessons = 62;
	return (
		<Chart
			slug="waffle-chart"
			at={[0.02, 0.5]}
			title="Out of every $100 we earn"
			w={SLIM}
			legend={<span className="unit">1 square is $1</span>}
			aside={
				<Legend
					column
					of={[
						[`$${lessons} from lessons`, A],
						[`$${100 - lessons} from the shop`, N2],
					]}
				/>
			}
		>
			<g data-s="Grid" {...pin("bottom", 0.5, 1)}>
				{Array.from({ length: 100 }, (_, i) => {
					const [col, row] = [i % 10, Math.floor(i / 10)];
					return (
						<rect
							key={`${col}-${row}`}
							data-s={
								i === 20 ? "FilledSquare" : i === 80 ? "Square" : undefined
							}
							{...pin("left", 0.3, 0.5)}
							x={(col * 16.6).toFixed(1)}
							y={(row * 16.6).toFixed(1)}
							width="14.4"
							height="14.4"
							rx="2.5"
							fill={i < lessons ? A : N2}
						/>
					);
				})}
			</g>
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
				<StackedBarChart />
				<DonutChart />
				<RadialChart />
				<SunburstChart />
				<CirclePacking />
				<WaffleChart />
				<WordCloud />
			</div>
		</div>
	);
}
