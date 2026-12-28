import * as React from "react";
import { escapeTo, useOnVisit } from "./on-visit";
import "./dashboard.css";

const MONTHS =
	"January February March April May June July August September October November December".split(
		" ",
	);
const FLIGHTS = [6, 8, 9, 12, 14, 17, 21, 19, 15, 12, 8, 7]; // 148 in all
const HOURS = [2, 3, 4, 5, 6, 7, 9, 8, 6, 5, 3, 3]; // 61
const WIND = [9, 12, 11, 16, 14, 19, 23, 18, 21, 15, 17, 12];
const FIGURES: [string, string, number[]][] = [
	["Flights", "148", FLIGHTS],
	["Hours in the air", "61", HOURS],
	["Strongest wind", "23 mph", WIND],
];
const SPOTS: [string, number][] = [
	["North beach", 52],
	["Castle hill", 38],
	["Airfield", 29],
	["Reservoir", 17],
];
const KITES: [string, number, string][] = [
	["Kestrel", 70, "var(--pl-a)"],
	["Gull", 41, "var(--sc-chart)"],
	["Pocket", 37, "var(--pl-n3)"],
];
const TRAITS = ["Speed", "Lift", "Control", "Strength", "Ease", "Lightness"];
/** Out of 10, in the order of TRAITS. More is better on each of them. */
const SCORES: [string, number[], string][] = [
	["Gull", [4, 9, 5, 9, 8, 4], "var(--sc-chart)"],
	["Kestrel", [9, 6, 9, 6, 5, 7], "var(--pl-a)"],
];
/** The seven flights of December, 3 hours in all. */
const LOG = [
	["Dec 14", "Kestrel", "North beach", 12, 42, "Longest yet"],
	["Dec 14", "Gull", "North beach", 11, 18, "Line snapped"],
	["Dec 12", "Kestrel", "Castle hill", 10, 35, "Flew with Ines"],
	["Dec 9", "Pocket", "Airfield", 9, 24, "Lunch break"],
	["Dec 6", "Gull", "Castle hill", 8, 31, "New tail"],
	["Dec 5", "Kestrel", "Reservoir", 7, 20, "Gusty"],
	["Dec 2", "Pocket", "North beach", 6, 10, "Too calm"],
] as const;
const COLUMNS = ["Date", "Kite", "Spot", "Wind", "Time up", "Note"];
const DAY_NOTES = [
	["9:10 AM", "First launch", "North beach, light wind"],
	["11:35 AM", "Longest flight", "42 minutes without a crash"],
	["3:20 PM", "Line snapped", "Found the kite two fields away"],
];

const weekday = (y: number, m: number, d: number) =>
	new Date(Date.UTC(y, m, d)).getUTCDay();
const monthLength = (y: number, m: number) =>
	new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** Flights on each day of 2026, adding up to FLIGHTS for each month. */
const DAYS = MONTHS.flatMap((_, m) => {
	const length = monthLength(2026, m);
	const days = Array.from({ length }, () => 0);
	if (m === 11) {
		for (const [date] of LOG) days[Number(date.slice(4)) - 1]++;
		return days;
	}
	let left = FLIGHTS[m];
	for (let n = m * 97 + 5; left > 0; n++) {
		// Whole numbers only, so that every browser gets the same year.
		const roll = (Math.imul(n, 2654435761) >>> 8) % (length * 5);
		const day = roll % length;
		const w = weekday(2026, m, day + 1);
		if (days[day] || (w !== 0 && w !== 6 && roll > length * 2)) continue;
		days[day] = Math.min(left, 1 + (roll % 3));
		left -= days[day];
	}
	return days;
});
const HEAT = [
	"var(--dash-soft)",
	"var(--pl-at)",
	"var(--pl-am)",
	"var(--pl-a)",
];
const FIRST = weekday(2026, 0, 1);
/** A busy Saturday in fall, to point at as "one day". */
const CELL = DAYS.findIndex(
	(v, i) => i > 230 && v > 1 && (i + FIRST) % 7 === 6,
);
const MONTH_COLUMN = MONTHS.map((_, m) => {
	let before = FIRST;
	for (let i = 0; i < m; i++) before += monthLength(2026, i);
	return Math.ceil(before / 7);
});

const wave = (points: number[][]) =>
	points
		.map(([x, y], i) => {
			if (!i) return `M${x} ${y}`;
			const [px, py] = points[i - 1];
			const mid = (x + px) / 2;
			return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
		})
		.join("");
const FLOOR = 132;
const FLIGHT_POINTS = FLIGHTS.map((v, i) => [46 + i * 62.5, FLOOR - v * 4.7]);
const FLIGHT_LINE = wave(FLIGHT_POINTS);

/** A corner of the radar chart: `value` out of 10 on the trait `i`. */
const corner = (value: number, i: number) => {
	const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
	return [
		(138 + Math.cos(a) * value * 7).toFixed(1),
		(98 + Math.sin(a) * value * 7).toFixed(1),
	];
};
const web = (values: number[]) =>
	values.map((v, i) => corner(v, i).join(" ")).join(" ");

const Sparkline = ({ data }: { data: number[] }) => {
	const low = Math.min(...data);
	const y = (v: number) =>
		Number((34 - ((v - low) / (Math.max(...data) - low)) * 28).toFixed(1));
	const mean = y(data.reduce((a, b) => a + b) / data.length);
	return (
		<svg viewBox="0 0 118 40" width="118" aria-hidden="true">
			<rect
				data-s="Baseline"
				data-side="top"
				data-ax=".12"
				x="2"
				y={mean - 0.6}
				width="110"
				height="1.2"
				fill="var(--pl-n3)"
			/>
			<path
				data-s="Series"
				data-side="bottom"
				data-ax=".27"
				data-ay=".76"
				d={`M${data.map((v, i) => `${3 + i * 9.8} ${y(v)}`).join("L")}`}
				fill="none"
				stroke="var(--sc-chart)"
				strokeWidth="2.6"
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
			<circle
				data-s="EndDot"
				cx="110.8"
				cy={y(data[data.length - 1])}
				r="4.5"
				fill="var(--pl-a)"
			/>
		</svg>
	);
};

function DateField() {
	const id = React.useId();
	const [open, setOpen] = React.useState(true);
	const [picked, setPicked] = React.useState([2026, 11, 14]);
	const [[y, m], setMonth] = React.useState([2026, 11]);
	const grid = React.useRef<HTMLDivElement>(null);
	const field = React.useRef<HTMLButtonElement>(null);
	const ref = useOnVisit(() => setOpen(true));
	const blank = weekday(y, m, 1);
	const length = monthLength(y, m);
	const turn = (by: number) => {
		const next = new Date(Date.UTC(y, m + by, 1));
		setMonth([next.getUTCFullYear(), next.getUTCMonth()]);
	};
	const isPicked = (d: number) =>
		picked[0] === y && picked[1] === m && picked[2] === d;
	const inView = picked[0] === y && picked[1] === m;
	const weeks = Array.from(
		{ length: Math.ceil((blank + length) / 7) },
		(_, w) => Array.from({ length: 7 }, (_, i) => w * 7 + i + 1 - blank),
	);
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: Escape shuts the calendar from any button in it
		<div
			data-p="date-picker"
			data-ax="1"
			data-ay=".08"
			className="dp"
			ref={ref}
			onKeyDown={(e) => open && escapeTo(e, field.current)}
		>
			<button
				ref={field}
				data-s="PopoverTrigger"
				data-side="left"
				data-ax="0"
				data-ay=".82"
				type="button"
				className="trg"
				aria-expanded={open}
				aria-controls={`${id}pop`}
				onClick={() => setOpen(!open)}
			>
				<span data-s="Trigger label" data-side="left">
					{MONTHS[picked[1]]} {picked[2]}, {picked[0]}
				</span>
				<svg
					data-s="Trigger icon"
					data-side="right"
					viewBox="0 0 20 20"
					width="20"
					aria-hidden="true"
				>
					<path
						d="M2.5 4H17.5V17.5H2.5ZM2.5 8.5H17.5M6.5 1.5V5.5M13.5 1.5V5.5"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					/>
				</svg>
			</button>
			<div
				data-p="calendar"
				data-s="PopoverContent"
				data-ax="1"
				data-ay=".32"
				id={`${id}pop`}
				className="cal"
				data-shut={open ? undefined : ""}
			>
				<div className="cc">
					<b data-s="CaptionLabel" aria-live="polite">
						{MONTHS[m]} {y}
					</b>
					<span data-s="Nav">
						<button
							type="button"
							aria-label="Previous month"
							onClick={() => turn(-1)}
						>
							<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
								<path d="M12.5 4L6.5 10l6 6" />
							</svg>
						</button>
						<button
							type="button"
							aria-label="Next month"
							onClick={() => turn(1)}
						>
							<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
								<path d="M7.5 4l6 6-6 6" />
							</svg>
						</button>
					</span>
				</div>
				<div data-s="Weekdays" className="wk" aria-hidden="true">
					{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
						<span key={d}>{d}</span>
					))}
				</div>
				{/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the day buttons */}
				<div
					data-s="MonthGrid"
					data-side="right"
					data-ay=".3"
					className="mg"
					ref={grid}
					onKeyDown={(e) => {
						const by = {
							ArrowLeft: -1,
							ArrowRight: 1,
							ArrowUp: -7,
							ArrowDown: 7,
						}[e.key];
						const from = Number(document.activeElement?.textContent);
						if (!by || !from) return;
						e.preventDefault();
						grid.current
							?.querySelectorAll<HTMLElement>("button")
							[from + by - 1]?.focus();
					}}
				>
					{weeks.map((week, w) => (
						<div
							key={week[0]}
							data-s={w === weeks.length - 1 ? "Week" : undefined}
							data-side="right"
						>
							{week.map((d) =>
								d < 1 || d > length ? (
									<span key={d} />
								) : (
									<button
										key={d}
										type="button"
										data-s={
											(inView ? isPicked(d) : d === 1) ? "DayButton" : undefined
										}
										data-side="left"
										aria-pressed={isPicked(d)}
										aria-label={`${MONTHS[m]} ${d}`}
										tabIndex={(inView ? isPicked(d) : d === 1) ? 0 : -1}
										onClick={() => setPicked([y, m, d])}
									>
										{d}
									</button>
								),
							)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

function RowMenu() {
	const [open, setOpen] = React.useState(true);
	const trigger = React.useRef<HTMLButtonElement>(null);
	const root = useOnVisit(() => setOpen(true));
	const items = () => [
		...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []),
	];
	const press = () => {
		trigger.current?.focus();
		trigger.current?.click();
	};
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the menu items
		<div
			data-p="dropdown-menu"
			data-z="2"
			data-ay=".79"
			className="dd"
			ref={root}
			onKeyDown={(e) => {
				if (open) escapeTo(e, trigger.current);
				const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
				if (!by) return;
				e.preventDefault();
				if (!open) press();
				const all = items();
				const at = all.indexOf(document.activeElement as HTMLElement);
				requestAnimationFrame(() =>
					all[at < 0 ? 0 : (at + by + all.length) % all.length].focus(),
				);
			}}
		>
			<button
				ref={trigger}
				data-s="Trigger"
				type="button"
				aria-label="Actions for this flight"
				aria-haspopup="menu"
				aria-expanded={open}
				onClick={() => setOpen(!open)}
			>
				<Dots />
			</button>
			<div
				data-s="Content"
				data-side="left"
				data-ay=".74"
				role="menu"
				data-shut={open ? undefined : ""}
			>
				<span data-s="Label" data-side="left">
					This flight
				</span>
				<button
					data-s="Item"
					data-side="left"
					type="button"
					role="menuitem"
					onClick={press}
				>
					Edit <kbd data-s="Shortcut">E</kbd>
				</button>
				<button type="button" role="menuitem" onClick={press}>
					Share <kbd>S</kbd>
				</button>
				<hr data-s="Separator" data-side="right" />
				<button type="button" role="menuitem" onClick={press}>
					Delete <kbd>D</kbd>
				</button>
			</div>
		</div>
	);
}

const Dots = () => (
	<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
		<path
			d="M3.5 10h.01M10 10h.01M16.5 10h.01"
			stroke="currentColor"
			strokeWidth="3.6"
			strokeLinecap="round"
		/>
	</svg>
);

function FlightTable() {
	const [sort, setSort] = React.useState({ by: 3, down: true });
	const [page, setPage] = React.useState(0);
	const [query, setQuery] = React.useState("");
	const [kestrel, setKestrel] = React.useState(false);
	const value = (row: (typeof LOG)[number]) =>
		sort.by ? row[sort.by] : Number(row[0].slice(4));
	const words = query.trim().toLowerCase();
	const found = LOG.filter(
		(row) =>
			(!kestrel || row[1] === "Kestrel") &&
			row.join(" ").toLowerCase().includes(words),
	);
	const last = Math.max(0, Math.ceil(found.length / 3) - 1);
	const rows = [...found]
		.sort((a, b) => {
			const [x, y] = [value(a), value(b)];
			return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1);
		})
		.slice(page * 3, page * 3 + 3);
	return (
		<div data-p="data-table" data-ax="0" data-ay=".325" className="box dt">
			<div data-s="Toolbar" data-side="top" className="tb">
				<label className="fr find">
					<svg viewBox="0 0 20 20" width="16" aria-hidden="true">
						<path
							d="M13 13l5 5M15 8.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.2"
						/>
					</svg>
					<input
						aria-label="Search flights"
						placeholder="Search flights"
						value={query}
						onChange={(e) => {
							setQuery(e.target.value);
							setPage(0);
						}}
					/>
				</label>
				<button
					type="button"
					aria-pressed={kestrel}
					onClick={() => {
						setKestrel(!kestrel);
						setPage(0);
					}}
				>
					Kestrel only
				</button>
			</div>
			<table>
				<caption data-s="TableCaption" data-side="top" data-ax=".08">
					December flights
				</caption>
				<thead data-s="TableHeader" data-side="top" data-ax=".31">
					<tr>
						{COLUMNS.map((c, i) => (
							<th
								key={c}
								data-s={i === 3 ? "TableHead" : undefined}
								data-side="top"
								aria-sort={
									sort.by !== i
										? undefined
										: sort.down
											? "descending"
											: "ascending"
								}
							>
								<button
									type="button"
									onClick={() => {
										setSort({
											by: i,
											down: sort.by === i ? !sort.down : i > 2,
										});
										setPage(0);
									}}
								>
									{c}
									{sort.by === i ? (
										<svg viewBox="0 0 12 14" width="12" aria-hidden="true">
											<path
												d={
													sort.down
														? "M6 1v11M1.5 8L6 12.5L10.5 8"
														: "M6 13V2M1.5 6L6 1.5L10.5 6"
												}
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
											/>
										</svg>
									) : null}
								</button>
							</th>
						))}
						<th>
							<span className="sr-only">Actions</span>
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r, i) => (
						<tr
							key={r[4]}
							data-s={i === 2 ? "TableRow" : undefined}
							data-side="bottom"
							data-ax=".675"
						>
							{r.map((c, j) => (
								<td
									key={COLUMNS[j]}
									data-s={i === 2 && j === 2 ? "TableCell" : undefined}
									data-side="bottom"
								>
									{c}
									{j === 3 ? " mph" : j === 4 ? " min" : null}
								</td>
							))}
							<td>
								<Dots />
							</td>
						</tr>
					))}
					{rows.length < 3 ? (
						<tr aria-hidden={rows.length ? true : undefined}>
							<td
								colSpan={7}
								className="none"
								style={{ height: (3 - rows.length) * 28 }}
							>
								{rows.length ? null : "No flights match."}
							</td>
						</tr>
					) : null}
				</tbody>
				<tfoot data-s="TableFooter" data-side="bottom" data-ax=".1">
					<tr>
						<td colSpan={4}>
							{found.length} {found.length === 1 ? "flight" : "flights"}
						</td>
						<td>{found.reduce((sum, row) => sum + row[4], 0)} min</td>
						<td />
						<td />
					</tr>
				</tfoot>
			</table>
			<div className="pg">
				<span>
					{found.length
						? `${page * 3 + 1} to ${page * 3 + rows.length} of ${found.length}`
						: "None found"}
				</span>
				<span data-s="Pagination" data-side="bottom">
					<button
						type="button"
						aria-label="Previous flights"
						disabled={!page}
						onClick={() => setPage(page - 1)}
					>
						<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
							<path d="M12.5 4L6.5 10l6 6" />
						</svg>
					</button>
					<button
						type="button"
						aria-label="More flights"
						disabled={page === last}
						onClick={() => setPage(page + 1)}
					>
						<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
							<path d="M7.5 4l6 6-6 6" />
						</svg>
					</button>
				</span>
			</div>
			<RowMenu />
		</div>
	);
}

export function Dashboard() {
	const [peakX, peakY] = FLIGHT_POINTS[6];
	return (
		<div className="sc sc-dash">
			<div className="top">
				<div className="sc-h3">Flight log</div>
				<span>Hello Maya. Good wind on Thursday.</span>
			</div>
			<div className="cols">
				<div className="main">
					<div className="kpis">
						{FIGURES.map(([name, total, data], i) => (
							<div key={name} className="box">
								{name}
								<div data-p={i ? undefined : "sparkline"} className="sp">
									<Sparkline data={data} />
									<b data-s="Label" data-side="top" data-ay="-.14">
										{total}
									</b>
								</div>
							</div>
						))}
					</div>
					<div className="box">
						<div className="bh">Flights each month</div>
						<svg
							data-p="area-chart"
							data-ax=".0605"
							data-ay=".67"
							viewBox="0 0 760 155"
							role="img"
							aria-label="Flights each month, 148 in all. The most were in July, with 21."
						>
							<path
								data-s="Area"
								data-side="right"
								data-ax=".86"
								data-ay=".78"
								d={`${FLIGHT_LINE}V${FLOOR}H46Z`}
								fill="var(--dash-soft)"
							/>
							<g
								data-s="Grid"
								data-side="right"
								data-ax=".985"
								data-ay="0"
								stroke="var(--pl-n2)"
								strokeWidth="1.5"
							>
								<path d="M46 38H734M46 85H734" />
							</g>
							<path d="M46 132H734" stroke="var(--sc-chart)" strokeWidth="2" />
							<path
								d={FLIGHT_LINE}
								fill="none"
								stroke="var(--sc-chart)"
								strokeWidth="3.5"
							/>
							<g
								data-s="YAxis"
								data-side="left"
								data-ax="-.3"
								data-ay=".47"
								fontSize="14"
								fill="var(--pl-n4)"
								textAnchor="end"
							>
								{[20, 10, 0].map((v, i) => (
									<text key={v} x="32" y={43 + i * 47}>
										{v}
									</text>
								))}
							</g>
							<g
								data-s="XAxis"
								data-side="left"
								fontSize="14"
								fill="var(--pl-n4)"
								textAnchor="middle"
							>
								{MONTHS.map((m, i) => (
									<text key={m} x={46 + i * 62.5} y="152">
										{m.slice(0, 3)}
									</text>
								))}
							</g>
							<circle
								data-s="Dot"
								data-side="left"
								data-ax=".25"
								data-ay=".08"
								cx={peakX}
								cy={peakY}
								r="6.5"
								fill="var(--pl-paper)"
								stroke="var(--sc-chart)"
								strokeWidth="3.5"
							/>
							<g data-s="Tooltip" data-side="right">
								<rect
									x={peakX + 16}
									y="1"
									width="116"
									height="28"
									rx="7"
									fill="var(--sc-solid)"
								/>
								<text
									x={peakX + 74}
									y="20"
									fontSize="14"
									fontWeight="650"
									textAnchor="middle"
									fill="var(--sc-on-solid)"
								>
									July, 21 flights
								</text>
							</g>
						</svg>
					</div>
					<div data-p="bar-list" data-ax="0" data-ay=".3" className="box bl">
						<div
							data-s="Header"
							data-side="top"
							data-ax=".5"
							className="bh row"
						>
							<span>Favorite spots</span>
							<span>Flights</span>
						</div>
						{SPOTS.map(([k, v], i) => (
							<div
								key={k}
								className="br"
								data-s={i === 0 ? "Row" : undefined}
								data-side="top"
								data-ax=".8"
							>
								<i
									data-s={i === 3 ? "BarFill" : undefined}
									data-side="bottom"
									data-ax=".7"
									style={{ width: `${((v / 52) * 92).toFixed(1)}%` }}
								/>
								<span data-s={i === 3 ? "Label" : undefined} data-side="bottom">
									{k}
								</span>
								<b data-s={i === 3 ? "Value" : undefined} data-side="bottom">
									{v}
								</b>
							</div>
						))}
					</div>
					<FlightTable />
					<div
						data-p="activity-heatmap"
						data-ax=".056"
						data-ay=".755"
						className="box"
					>
						<div className="bh key">
							Days flown this year
							<span data-s="ScaleLegend">
								Fewer
								{HEAT.map((fill) => (
									<i key={fill} style={{ background: fill }} />
								))}
								More flights
							</span>
						</div>
						<svg
							viewBox="0 0 760 116"
							role="img"
							aria-label="Flights on each day of 2026, busiest from May to September"
						>
							<g
								data-s="MonthAxis"
								data-side="top"
								data-ax=".5"
								fontSize="14"
								fill="var(--pl-n4)"
							>
								{MONTH_COLUMN.map((col, m) => (
									<text key={MONTHS[m]} x={37 + col * 13.6} y="11">
										{MONTHS[m].slice(0, 3)}
									</text>
								))}
							</g>
							<g
								data-s="WeekdayAxis"
								data-side="bottom"
								fontSize="14"
								fill="var(--pl-n4)"
							>
								{["Mon", "Wed", "Fri"].map((d, i) => (
									<text key={d} x="0" y={43 + i * 27.2}>
										{d}
									</text>
								))}
							</g>
							{DAYS.map((v, i) => (
								<rect
									// biome-ignore lint/suspicious/noArrayIndexKey: one per day of the year
									key={i}
									data-s={i === CELL ? "Cell" : undefined}
									data-side="bottom"
									x={37 + Math.floor((i + FIRST) / 7) * 13.6}
									y={19 + ((i + FIRST) % 7) * 13.6}
									width="11.4"
									height="11.4"
									rx="2.5"
									fill={HEAT[v]}
								/>
							))}
						</svg>
					</div>
				</div>
				<div className="side">
					<DateField />
					<div className="box">
						<div className="bh">Two kites, scored out of 10</div>
						<svg
							data-p="radar-chart"
							data-ax=".72"
							data-ay=".5"
							viewBox="0 0 276 194"
							role="img"
							aria-label={SCORES.map(
								([kite, scores]) =>
									`${kite}: ${TRAITS.map((t, i) => `${t} ${scores[i]}`).join(", ")}`,
							).join(". ")}
						>
							<g
								data-s="PolarGrid"
								data-side="right"
								data-ax=".75"
								data-ay=".875"
								fill="none"
								stroke="var(--pl-n2)"
								strokeWidth="1.5"
							>
								{[10, 7.5, 5, 2.5].map((v) => (
									<polygon key={v} points={web(Array(6).fill(v))} />
								))}
								<path
									d={TRAITS.map(
										(_, i) => `M138 98L${corner(10, i).join(" ")}`,
									).join("")}
								/>
							</g>
							{SCORES.map(([kite, scores, color], n) => (
								<g key={kite} fill={color} stroke={color}>
									<polygon
										data-s={n ? "Radar" : undefined}
										data-side="left"
										data-ax=".125"
										data-ay=".68"
										points={web(scores)}
										fillOpacity={n ? 0.24 : 0.07}
										strokeWidth={n ? 3 : 2.5}
										strokeLinejoin="round"
									/>
									{scores.map((v, i) => (
										<circle
											key={TRAITS[i]}
											data-s={n && TRAITS[i] === "Control" ? "Dot" : undefined}
											data-side="right"
											cx={corner(v, i)[0]}
											cy={corner(v, i)[1]}
											r="3.5"
											stroke="none"
										/>
									))}
								</g>
							))}
							<g fontSize="14" fontWeight="650" fill="var(--pl-ink)">
								{TRAITS.map((trait, i) => {
									const [x, y] = corner(i % 3 ? 10.9 : 12, i);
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
							</g>
							<g
								data-s="PolarRadiusAxis"
								data-side="right"
								data-ax="1.4"
								data-ay=".16"
								fontSize="13"
								fontWeight="600"
								fill="var(--pl-ink)"
								stroke="var(--pl-paper)"
								strokeWidth="3"
								paintOrder="stroke"
							>
								<text x="142" y="67">
									5
								</text>
								<text x="142" y="38">
									10
								</text>
							</g>
							<g
								data-s="Legend"
								data-side="left"
								fontSize="14"
								fill="var(--pl-ink)"
							>
								{[...SCORES].reverse().map(([kite, , color], i) => (
									<React.Fragment key={kite}>
										<rect
											y={3 + i * 21}
											width="13"
											height="13"
											rx="4"
											fill={color}
										/>
										<text x="20" y={14.5 + i * 21}>
											{kite}
										</text>
									</React.Fragment>
								))}
							</g>
						</svg>
					</div>
					<div className="box">
						<div className="bh">Kites flown</div>
						<div
							data-p="donut-chart"
							data-ax="1.02"
							data-ay=".23"
							className="dn"
						>
							<svg
								viewBox="0 0 120 120"
								width="112"
								role="img"
								aria-label="148 flights: Kestrel 70, Gull 41, Pocket 37"
							>
								<g
									data-s="Pie"
									data-side="left"
									fill="none"
									strokeWidth="22"
									transform="rotate(-90 60 60)"
								>
									{KITES.map(([name, count, fill], i) => {
										const before = KITES.slice(0, i).reduce(
											(sum, k) => sum + k[1],
											0,
										);
										return (
											<circle
												key={name}
												data-s={i ? undefined : "Sector"}
												data-side="top"
												data-ax=".82"
												data-ay=".18"
												cx="60"
												cy="60"
												r="47"
												stroke={fill}
												pathLength="148"
												strokeDasharray={`${count - 1.6} 148`}
												strokeDashoffset={-before}
											/>
										);
									})}
								</g>
								<text
									data-s="CenterLabel"
									data-side="bottom"
									x="60"
									y="68.5"
									textAnchor="middle"
									fontSize="25"
									fontWeight="750"
									fill="var(--pl-ink)"
								>
									148
								</text>
							</svg>
							<ul data-s="Legend">
								{KITES.map(([name, count, fill]) => (
									<li key={name}>
										<i style={{ background: fill }} />
										{name}
										<b>{count}</b>
									</li>
								))}
							</ul>
						</div>
					</div>
					<div className="box">
						<div className="bh">December 14</div>
						<ol data-p="timeline" data-ax=".76" data-ay=".56" className="tm">
							{DAY_NOTES.map(([time, title, text], i) => (
								<li
									key={time}
									data-s={i === 2 ? "Item" : undefined}
									data-side="right"
									data-ax="1.015"
									data-ay=".76"
								>
									{i < 2 ? (
										<em data-s={i ? undefined : "Connector"} data-side="left" />
									) : null}
									<i data-s={i === 0 ? "Marker" : undefined} data-side="left" />
									<b data-s={i ? undefined : "Title"} data-side="top">
										{title}
									</b>
									<time data-s={i === 0 ? "Time" : undefined} data-side="right">
										{time}
									</time>
									<p
										data-s={i === 1 ? "Description" : undefined}
										data-side="right"
									>
										{text}
									</p>
								</li>
							))}
						</ol>
					</div>
				</div>
			</div>
		</div>
	);
}
