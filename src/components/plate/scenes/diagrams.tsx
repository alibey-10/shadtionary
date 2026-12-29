import { useId } from "react";
import {
	A,
	AM,
	AT,
	Chart,
	INK,
	N2,
	N3,
	PAPER,
	pin,
	round,
	SLIM,
	Tip,
	useHot,
	WIDE,
} from "./chart-parts";

/** All of this page is taller, as boxes need room. */
const TALL = 206;

const CREW: [
	name: string,
	role: string,
	x: number,
	row: number,
	boss: number,
][] = [
	["Mia Okafor", "Chair", 330, 0, -1],
	["Jonas Berg", "Flying", 120, 1, 0],
	["Ana Silva", "Shed", 330, 1, 0],
	["Li Wei", "Money", 540, 1, 0],
	["Ruth", "Lessons", 64, 2, 1],
	["Omar", "Safety", 176, 2, 1],
	["Ines", "Repairs", 330, 2, 2],
	["Theo", "Shop", 484, 2, 3],
	["Nora", "Events", 596, 2, 3],
];
const NODE_H = 48;
const crewY = (row: number) => 2 + row * 77;
const crewW = (row: number) => (row === 2 ? 100 : 134);
/** The one you point at, and everyone above. */
const chain = (i: number): number[] => (i < 0 ? [] : [i, ...chain(CREW[i][4])]);

function OrgChart() {
	const [hot, on] = useHot(6);
	const up = chain(hot);
	const wire = (i: number) => {
		const [, , x, row, boss] = CREW[i];
		const from = crewY(row - 1) + NODE_H;
		return `M${CREW[boss][2]} ${from}v14H${x}V${crewY(row)}`;
	};
	const staff = CREW.map((_, i) => i).slice(1);
	return (
		<Chart
			slug="org-chart"
			at={[0.02, 0.92]}
			title="Who runs the club"
			w={WIDE}
			h={TALL}
			legend={
				<span className="unit">Point at a person to see who leads them</span>
			}
		>
			{staff.map((i) => (
				<path
					key={CREW[i][0]}
					data-s={i === 1 ? "Connector" : undefined}
					{...pin("left", 0, 0.45)}
					d={wire(i)}
					fill="none"
					stroke={N3}
					strokeWidth="2.5"
				/>
			))}
			{staff
				.filter((i) => up.includes(i))
				.map((i) => (
					<path
						key={CREW[i][0]}
						d={wire(i)}
						fill="none"
						stroke={A}
						strokeWidth="3.5"
					/>
				))}
			{CREW.map(([name, role, x, row], i) => {
				const lit = up.includes(i);
				const w = crewW(row);
				return (
					<g
						key={name}
						data-s={i === 0 ? "TopNode" : i === 3 ? "Node" : undefined}
						{...(i ? pin("right", 1, 0.5) : pin("top", 0.6, 0))}
						{...on(i)}
					>
						<rect
							x={x - w / 2}
							y={crewY(row)}
							width={w}
							height={NODE_H}
							rx="9"
							fill={i ? (lit ? AT : PAPER) : INK}
							stroke={lit && i ? A : INK}
							strokeWidth="2.5"
						/>
						<text
							data-s={i === 8 ? "Name" : undefined}
							{...pin("right", 1.2, 0.5)}
							x={x}
							y={crewY(row) + 21}
							textAnchor="middle"
							className={i ? "vl" : "vl on-paper"}
						>
							{name}
						</text>
						<text
							data-s={i === 4 ? "Role" : undefined}
							data-side="bottom"
							x={x}
							y={crewY(row) + 39}
							textAnchor="middle"
							className={i ? "soft" : "on-paper"}
						>
							{role}
						</text>
					</g>
				);
			})}
		</Chart>
	);
}

/** Members who fly, build or teach. 268 in all three circles. */
const RINGS: [string, number, number, number][] = [
	["Fly", 148, 74, 66],
	["Build", 224, 74, 66],
	["Teach", 186, 138, 66],
];
const PARTS: [string, number, number, number][] = [
	["only fly", 124, 118, 58],
	["only build", 52, 254, 58],
	["only teach", 9, 186, 176],
	["fly and build", 41, 186, 50],
	["fly and teach", 19, 142, 118],
	["build and teach", 8, 230, 118],
	["do all three", 15, 186, 96],
];

function VennDiagram() {
	const [hot, on] = useHot(6);
	const id = useId();
	return (
		<Chart
			slug="venn-diagram"
			at={[0.785, 0.45]}
			title="Who does what"
			w={SLIM}
			h={TALL}
			legend={<span className="unit">268 people</span>}
		>
			{RINGS.map(([name, x, y, r], i) => (
				<circle
					key={name}
					data-s={i === 1 ? "Circle" : undefined}
					{...pin("right", 0.98, 0.42)}
					cx={x}
					cy={y}
					r={r}
					fill={i === 1 ? A : INK}
					fillOpacity={i === 1 ? 0.3 : i ? 0.08 : 0.17}
					stroke={i === 1 ? A : INK}
					strokeWidth="2.5"
				/>
			))}
			<clipPath id={`${id}a`}>
				<circle cx={RINGS[0][1]} cy={RINGS[0][2]} r={RINGS[0][3]} />
			</clipPath>
			<clipPath id={`${id}b`}>
				<circle
					cx={RINGS[1][1]}
					cy={RINGS[1][2]}
					r={RINGS[1][3]}
					clipPath={`url(#${id}a)`}
				/>
			</clipPath>
			<circle
				cx={RINGS[2][1]}
				cy={RINGS[2][2]}
				r={RINGS[2][3]}
				fill={A}
				clipPath={`url(#${id}b)`}
			/>
			{RINGS.map(([name], i) => (
				<text
					key={name}
					data-s={i === 0 ? "SetLabel" : undefined}
					data-side="left"
					x={[66, 306, 122][i]}
					y={[32, 32, 190][i]}
					textAnchor={i === 1 ? "start" : "end"}
					className="vl"
				>
					{name}
				</text>
			))}
			{PARTS.map(([what, n, x, y], i) => (
				<text
					key={what}
					data-s={i === 0 ? "Value" : i === 4 ? "Intersection" : undefined}
					{...(i ? pin("left", -0.3, 0.5) : pin("left", -0.2, 0.5))}
					x={x}
					y={y + 6}
					textAnchor="middle"
					className={`vl ${i === 6 ? "on-a big" : ""}`}
				>
					{n}
				</text>
			))}
			<text x="258" y="172" className="vl accent">
				{PARTS[hot][1]}
				<tspan className="plain" x="258" dy="18">
					{PARTS[hot][0]}
				</tspan>
			</text>
			{PARTS.map(([what, , x, y], i) => (
				<circle
					key={what}
					cx={x}
					cy={y}
					r={i < 3 ? 26 : 17}
					fill="transparent"
					{...on(i)}
				/>
			))}
		</Chart>
	);
}

/** Flyers who went on to another spot the same day: from row to column. */
const MOVES: [string, string, number[]][] = [
	["Beach", INK, [0, 34, 18, 10]],
	["Hill", A, [26, 0, 14, 8]],
	["Airfield", N3, [20, 12, 0, 6]],
	["Reservoir", N2, [12, 9, 5, 0]],
];
const CHORDS = (() => {
	const [cx, cy, r] = [186, 103, 82];
	const total = MOVES.flatMap(([, , row]) => row).reduce((a, b) => a + b);
	const gap = 0.07;
	const turn = (Math.PI * 2 - gap * MOVES.length) / total;
	const at = (angle: number, radius: number) =>
		`${round(cx + Math.sin(angle) * radius)} ${round(cy - Math.cos(angle) * radius)}`;
	let angle = 0.1;
	const ends = MOVES.map(([, , row]) => {
		const from = angle;
		const parts = row.map((n) => {
			const a = angle;
			angle += n * turn;
			return [a, angle];
		});
		const to = angle;
		angle += gap;
		return { from, to, parts };
	});
	const arcs = ends.map(({ from, to }) => {
		const big = to - from > Math.PI ? 1 : 0;
		return {
			d: `M${at(from, r + 13)}A${r + 13} ${r + 13} 0 ${big} 1 ${at(to, r + 13)}L${at(to, r + 2)}A${r + 2} ${r + 2} 0 ${big} 0 ${at(from, r + 2)}Z`,
			mid: (from + to) / 2,
		};
	});
	const ribbons = MOVES.flatMap((_, i) =>
		MOVES.slice(i + 1).map((__, n) => {
			const j = i + 1 + n;
			const [a, b] = ends[i].parts[j];
			const [c, d] = ends[j].parts[i];
			const more = MOVES[i][2][j] >= MOVES[j][2][i] ? i : j;
			return {
				i,
				j,
				more,
				d: `M${at(a, r)}A${r} ${r} 0 0 1 ${at(b, r)}Q${cx} ${cy} ${at(c, r)}A${r} ${r} 0 0 1 ${at(d, r)}Q${cx} ${cy} ${at(a, r)}Z`,
			};
		}),
	);
	return { cx, cy, r, arcs, ribbons };
})();

function ChordDiagram() {
	const [hot, on] = useHot(0);
	const { cx, cy, r, arcs, ribbons } = CHORDS;
	const { i: a, j: b } = ribbons[hot];
	return (
		<Chart
			slug="chord-diagram"
			at={[0.26, 0.5]}
			title="On to the next spot"
			w={SLIM}
			h={TALL}
			legend={<span className="unit">Same-day moves</span>}
		>
			{ribbons.map(({ i, j, d }, n) => (
				<path
					key={`${i}${j}`}
					data-s={n === 0 ? "Ribbon" : undefined}
					{...pin("top", 0.45, 0.16)}
					d={d}
					fill={n === hot ? AM : N2}
					fillOpacity={n === hot ? 1 : 0.6}
					stroke={PAPER}
					strokeWidth="1.5"
					{...on(n)}
				/>
			))}
			{arcs.map(({ d, mid }, i) => {
				const [x, y] = [
					round(cx + Math.sin(mid) * (r + 23)),
					round(cy - Math.cos(mid) * (r + 23) + 5),
				];
				return (
					<g key={MOVES[i][0]}>
						<path
							data-s={i === 1 ? "Arc" : undefined}
							data-side="bottom"
							d={d}
							fill={MOVES[i][1]}
						/>
						<text
							data-s={i === 0 ? "Label" : undefined}
							data-side="right"
							x={x}
							y={y}
							textAnchor={Math.sin(mid) > 0 ? "start" : "end"}
							className="vl"
						>
							{MOVES[i][0]}
						</text>
					</g>
				);
			})}
			<text
				data-s="Value"
				{...pin("left", 0, 0.5)}
				y="182"
				className="vl accent"
			>
				{MOVES[a][0]} to {MOVES[b][0].toLowerCase()}: {MOVES[a][2][b]}
				<tspan className="plain" x="0" dy="18">
					and back: {MOVES[b][2][a]}
				</tspan>
			</text>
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

const UNIT = 1.42;

const COL_X = [76, 306, 536];

const NODE_W = 14;

const SANKEY = (() => {
	const y = {} as Record<NodeId, number>;
	for (const col of [0, 1, 2]) {
		const ids = (Object.keys(NODES) as NodeId[]).filter(
			(id) => NODES[id].col === col,
		);
		const used = ids.reduce((s, id) => s + NODES[id].v * UNIT, 0);
		const gap = (TALL - used) / (ids.length - 1);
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
			h={TALL}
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

/** An arrowhead with its point at x and y. */
const Head = ({ x, y, to }: { x: number; y: number; to: string }) => (
	<path
		d="M0 0L-11 -6V6Z"
		fill={INK}
		transform={`translate(${x} ${y}) rotate(${{ right: 0, down: 90, left: 180, up: 270 }[to]})`}
	/>
);

function Flowchart() {
	const mid = 60;
	const low = 172;
	const Diamond = ({ x, lines }: { x: number; lines: string[] }) => (
		<>
			<path
				d={`M${x - 78} ${mid}L${x} ${mid - 54}L${x + 78} ${mid}L${x} ${mid + 54}Z`}
				fill={AT}
				stroke={INK}
				strokeWidth="2.5"
				strokeLinejoin="round"
			/>
			<text x={x} y={mid - 3} textAnchor="middle" className="vl">
				{lines[0]}
				<tspan x={x} dy="17">
					{lines[1]}
				</tspan>
			</text>
		</>
	);
	return (
		<Chart
			slug="flowchart"
			at={[0.003, 0.4]}
			title="Can we fly today?"
			w={WIDE}
			h={TALL}
		>
			<path
				d={`M92 ${mid}H138M308 ${mid}H362M528 ${mid}H564M222 ${mid + 54}V${low - 22}M446 ${mid + 54}V${low - 22}M160 ${low}H46V${mid + 24}`}
				fill="none"
				stroke={INK}
				strokeWidth="2.5"
			/>
			<g data-s="Arrow" {...pin("left", 0.5, 0.8)}>
				<path d={`M52 ${low}H46V${mid + 24}`} fill="none" />
				<Head x={46} y={mid + 21} to="up" />
			</g>
			<Head x={142} y={mid} to="right" />
			<Head x={366} y={mid} to="right" />
			<Head x={567} y={mid} to="right" />
			<Head x={222} y={low - 20} to="down" />
			<Head x={446} y={low - 20} to="down" />
			<g data-s="Start" {...pin("left", 0, 0.5)}>
				<rect x="2" y={mid - 21} width="90" height="42" rx="21" fill={INK} />
				<text x="47" y={mid + 5} textAnchor="middle" className="vl on-paper">
					Look up
				</text>
			</g>
			<g data-s="Decision" {...pin("top", 0.5, 0.02)}>
				<Diamond x={222} lines={["Wind over", "8 mph?"]} />
			</g>
			<Diamond x={446} lines={["Storm on", "the way?"]} />
			<g data-s="Process" {...pin("bottom", 0.2, 1)}>
				<rect
					x="160"
					y={low - 20}
					width="124"
					height="42"
					rx="5"
					fill={PAPER}
					stroke={INK}
					strokeWidth="2.5"
				/>
				<text x="222" y={low + 6} textAnchor="middle" className="vl">
					Wait an hour
				</text>
			</g>
			<g>
				<rect x="390" y={low - 20} width="112" height="42" rx="21" fill={INK} />
				<text x="446" y={low + 6} textAnchor="middle" className="vl on-paper">
					Go home
				</text>
			</g>
			<g data-s="End" {...pin("right", 1, 0.5)}>
				<rect x="568" y={mid - 21} width="90" height="42" rx="21" fill={A} />
				<text x="613" y={mid + 5} textAnchor="middle" className="vl on-a">
					Launch
				</text>
			</g>
			<g data-s="BranchLabel" {...pin("top", 0.6, 0)}>
				<text x="334" y={mid - 9} textAnchor="middle" className="vl">
					Yes
				</text>
			</g>
			<text x="546" y={mid - 9} textAnchor="middle" className="vl">
				No
			</text>
			<text x="232" y={mid + 74} className="vl">
				No
			</text>
			<text x="456" y={mid + 74} className="vl">
				Yes
			</text>
		</Chart>
	);
}

/** Who flew with whom at least five times. */
const PEOPLE: [string, number, number][] = [
	["Mia", 164, 98],
	["Jonas", 96, 52],
	["Ana", 236, 46],
	["Li", 252, 130],
	["Ruth", 92, 142],
	["Omar", 30, 106],
	["Ines", 300, 82],
	["Theo", 166, 22],
	["Nora", 178, 178],
	["Sam", 32, 28],
	["Kai", 324, 164],
	["Lena", 334, 26],
	["Max", 30, 172],
];
const TIES = [
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[0, 7],
	[0, 8],
	[1, 5],
	[1, 7],
	[1, 9],
	[2, 6],
	[2, 7],
	[2, 11],
	[3, 6],
	[3, 10],
	[3, 8],
	[4, 5],
	[4, 12],
	[5, 9],
];

function NetworkGraph() {
	const [hot, on] = useHot(0);
	const ties = (i: number) => TIES.filter((t) => t.includes(i)).length;
	const near = (i: number) =>
		i === hot || TIES.some((t) => t.includes(i) && t.includes(hot));
	return (
		<Chart
			slug="network-graph"
			at={[0.91, 0.262]}
			title="Who flies with whom"
			w={SLIM}
			h={TALL}
			legend={<span className="unit">Bigger, more friends</span>}
		>
			{TIES.map(([a, b], i) => (
				<path
					key={`${a}-${b}`}
					data-s={i === 10 ? "Link" : undefined}
					{...pin("top", 0.5, 0.5)}
					d={`M${PEOPLE[a][1]} ${PEOPLE[a][2]}L${PEOPLE[b][1]} ${PEOPLE[b][2]}`}
					stroke={a === hot || b === hot ? A : N3}
					strokeWidth={a === hot || b === hot ? 3.5 : 2}
				/>
			))}
			{PEOPLE.map(([name, x, y], i) => {
				const r = 5 + ties(i) * 2;
				return (
					<g key={name} {...on(i)}>
						<circle cx={x} cy={y} r="24" fill="transparent" />
						<circle
							data-s={i === 0 ? "Hub" : i === 6 ? "Node" : undefined}
							{...(i ? pin("right", 0.95, 0.5) : pin("left", 0.15, 0.22))}
							cx={x}
							cy={y}
							r={r}
							fill={i === hot ? A : near(i) ? INK : N3}
							stroke={PAPER}
							strokeWidth="2.5"
						/>
						<text
							data-s={i === 10 ? "Label" : undefined}
							data-side="bottom"
							x={x}
							y={y + r + 14}
							textAnchor="middle"
							className={i === hot ? "vl halo" : "halo"}
						>
							{name}
						</text>
					</g>
				);
			})}
		</Chart>
	);
}

export function Diagrams() {
	return (
		<div className="sc sc-rep">
			<div className="rh">
				<div className="sc-h3">How it all hangs together</div>
				<p>Updraft kite club, the people and what they do</p>
			</div>
			<div className="chs">
				<OrgChart />
				<VennDiagram />
				<ChordDiagram />
				<SankeyDiagram />
				<Flowchart />
				<NetworkGraph />
			</div>
		</div>
	);
}
