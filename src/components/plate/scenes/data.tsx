import * as React from "react";
import { Avatar, Check, Icon, Tile, useDrawn } from "./bento";
import { Photo } from "./photo";
import "./data.css";

const STAGES = ["To do", "Doing", "Done"];

const CARDS = [
	{ id: "a", name: "Order new line", who: "JB", tag: "Shop", at: 0 },
	{ id: "b", name: "Mend the box kite", who: "LW", tag: "Repair", at: 0 },
	{ id: "f", name: "Read the wind chart", who: "MO", tag: "Club", at: 0 },
	{ id: "c", name: "Sew a longer tail", who: "MO", tag: "Repair", at: 1 },
	{ id: "g", name: "Cut a new sail", who: "LW", tag: "Repair", at: 1 },
	{ id: "d", name: "Ask about the beach", who: "MO", tag: "Club", at: 2 },
	{ id: "e", name: "Print the flyers", who: "JB", tag: "Club", at: 2 },
];

function KanbanPart() {
	const [cards, set, ref] = useDrawn(CARDS);
	const [held, setHeld] = React.useState<string>();
	const move = (id: string | undefined, at: number) =>
		set(cards.map((c) => (c.id === id ? { ...c, at } : c)));
	return (
		<div ref={ref} data-p="kanban-board" className="kb">
			{STAGES.map((stage, at) => (
				// biome-ignore lint/a11y/noStaticElementInteractions: each card has a button that moves it, too
				<div
					key={stage}
					data-s={at === 1 ? "Column" : undefined}
					data-side="bottom"
					className="box"
					onDragOver={(e) => e.preventDefault()}
					onDrop={() => move(held, at)}
				>
					<div className="fx hd">
						<b data-s={at ? undefined : "Column title"} data-side="left">
							{stage}
						</b>
						<span
							data-s={at === 2 ? "Count" : undefined}
							data-side="right"
							className="n"
						>
							{cards.filter((c) => c.at === at).length}
						</span>
					</div>
					{cards
						.filter((c) => c.at === at)
						.map(({ id, name, who, tag }) => (
							// biome-ignore lint/a11y/noStaticElementInteractions: see above
							<div
								key={id}
								data-s={id === "a" ? "Card" : undefined}
								data-in={id === "a" ? "card" : undefined}
								data-side="left"
								className="cd"
								draggable
								onDragStart={() => setHeld(id)}
							>
								<b
									data-in-s={id === "a" ? "Title" : undefined}
									data-side="left"
								>
									{name}
								</b>
								<div
									data-in-s={id === "a" ? "Footer" : undefined}
									data-side="right"
									className="fx"
								>
									<span
										data-s={id === "b" ? "Label" : undefined}
										data-side="left"
										className="tg"
									>
										{tag}
									</span>
									<button
										type="button"
										className="gap"
										aria-label={`Move “${name}” to ${STAGES[(at + 1) % 3]}`}
										onClick={() => move(id, (at + 1) % 3)}
									>
										<Icon of={at === 2 ? "undo" : "right"} size={13} />
									</button>
									<Avatar of={who} tint={who === "MO" ? 0 : 1} />
								</div>
							</div>
						))}
					<button
						data-s={at ? undefined : "Add card button"}
						data-side="left"
						type="button"
						className="add"
						onClick={() =>
							set([
								...cards,
								{
									id: `n${cards.length}`,
									name: "New task",
									who: "MO",
									tag: "Club",
									at,
								},
							])
						}
					>
						<Icon of="plus" size={13} /> Add a card
					</button>
				</div>
			))}
		</div>
	);
}

function KpiPart() {
	return (
		<div data-p="kpi-card" className="box kpi">
			<div>
				<span data-s="Label" data-side="left">
					Kites in the air
				</span>
				<b data-s="Value" data-side="left">
					128
				</b>
				<p>
					<span data-s="Change" data-side="left" className="up">
						<Icon of="up" size={12} /> 12%
					</span>{" "}
					<span data-s="Period" data-side="bottom" className="dim">
						vs last week
					</span>
				</p>
			</div>
			<svg data-s="Trend" viewBox="0 0 120 64" aria-hidden="true">
				<path
					d="M2 52L22 46L42 50L62 32L82 36L102 16L114 10"
					fill="none"
					stroke="var(--sc-chart)"
					strokeWidth="3"
					strokeLinejoin="round"
				/>
				<circle cx="114" cy="10" r="5" fill="var(--pl-a)" />
			</svg>
		</div>
	);
}

const START = [
	"Create your account",
	"Add your first kite",
	"Pick a home spot",
];

function OnboardingPart() {
	const [{ done, shown }, set, ref] = useDrawn({ done: [0], shown: true });
	return (
		<div ref={ref} data-p="onboarding-checklist" className="obw">
			<div className="box ob" hidden={!shown}>
				<div className="fx">
					<b data-s="Title" data-side="left">
						Get ready to fly
					</b>
					<button
						data-s="Dismiss button"
						data-side="right"
						type="button"
						className="ib gap"
						aria-label="Hide this list"
						onClick={() => set({ done, shown: false })}
					>
						<Icon of="cross" size={14} />
					</button>
				</div>
				<div
					data-s="Progress"
					data-in="progress-bar"
					data-side="right"
					className="fx pg"
				>
					<i data-in-s="ProgressTrack" data-side="top" data-ax=".8">
						<i
							data-in-s="ProgressIndicator"
							data-side="left"
							style={{ width: `${(done.length / 3) * 100}%` }}
						/>
					</i>
					<small data-in-s="ProgressValue" data-side="right">
						{done.length} of 3
					</small>
				</div>
				{START.map((step, i) => (
					<button
						key={step}
						data-s={i === 0 ? "Completed step" : i === 1 ? "Step" : undefined}
						data-side="left"
						type="button"
						className="fx st"
						data-done={done.includes(i) ? "" : undefined}
						onClick={() =>
							set({
								done: done.includes(i)
									? done.filter((n) => n !== i)
									: [...done, i],
								shown,
							})
						}
					>
						<i>{done.includes(i) ? <Icon of="tick" size={11} /> : null}</i>
						<span>{step}</span>
						<Icon of="right" size={13} className="gap" />
					</button>
				))}
			</div>
			{shown ? null : (
				<button
					type="button"
					className="btn"
					onClick={() => set({ done, shown: true })}
				>
					Show first steps
				</button>
			)}
		</div>
	);
}

const DAYS = ["Mon 8", "Tue 9", "Wed 10", "Thu 11", "Fri 12"];

/** Day, first hour, hours, name, tint. */
const EVENTS: [number, number, number, string, string][] = [
	[0, 9.5, 1.5, "Repair café", ""],
	[1, 11, 2, "Beach day", "a"],
	[2, 9, 1, "Wind check", ""],
	[2, 12, 1.5, "Lunch talk", ""],
	[3, 10, 2.5, "First flight", "a"],
	[4, 9, 1.5, "Pack the van", ""],
	[4, 11.5, 2, "Club meeting", "k"],
];

function EventsPart() {
	const [{ view, day }, set, ref] = useDrawn({ view: "Week", day: 2 });
	const days = view === "Week" ? [0, 1, 2, 3, 4] : [day];
	const go = (by: number) => set({ view: "Day", day: (day + by + 5) % 5 });
	return (
		<div ref={ref} data-p="event-calendar" className="box ec">
			<div className="fx hd">
				<b className="big">June 2026</b>
				<button
					data-s="Today button"
					data-side="top"
					type="button"
					className="btn sm"
					onClick={() => set({ view, day: 2 })}
				>
					Today
				</button>
				<button
					type="button"
					className="ib"
					aria-label="Day before"
					onClick={() => go(-1)}
				>
					<Icon of="left" size={15} />
				</button>
				<button
					type="button"
					className="ib"
					aria-label="Next day"
					onClick={() => go(1)}
				>
					<Icon of="right" size={15} />
				</button>
				<div data-s="View switcher" data-side="right" className="seg gap">
					{["Day", "Week"].map((v) => (
						<button
							key={v}
							type="button"
							aria-pressed={v === view}
							onClick={() => set({ view: v, day })}
						>
							{v}
						</button>
					))}
				</div>
			</div>
			<div
				className="gr"
				style={{ gridTemplateColumns: `52px repeat(${days.length}, 1fr)` }}
			>
				<span />
				{days.map((d, i) => (
					<b
						key={d}
						data-s={i ? undefined : "Day header"}
						data-side="left"
						data-now={d === 2 ? "" : undefined}
					>
						{DAYS[d]}
					</b>
				))}
				<div data-s="Time axis" data-side="left" data-ay=".7" className="hrs">
					{[9, 10, 11, 12, 13].map((h) => (
						<small key={h}>{h}:00</small>
					))}
				</div>
				{days.map((d) => (
					<div key={d} className="dy">
						{EVENTS.filter(([on]) => on === d).map(
							([, from, long, name, k]) => (
								<span
									key={name}
									data-s={name === "First flight" ? "Event" : undefined}
									data-side="right"
									data-tone={k}
									style={{
										top: `${(from - 9) * 20}%`,
										height: `calc(${long * 20}% - 3px)`,
									}}
								>
									{name}
								</span>
							),
						)}
						{d === 2 ? (
							<i
								data-s="Current time indicator"
								data-side="bottom"
								className="now"
							/>
						) : null}
					</div>
				))}
			</div>
		</div>
	);
}

const PEOPLE = [
	["MO", "Mia Okafor", "mia@updraft.example", "Admin"],
	["JB", "Jonas Berg", "jonas@updraft.example", "Editor"],
	["LW", "Li Wei", "liwei@updraft.example", "Viewer"],
];

function MembersPart() {
	const [list, set, ref] = useDrawn(PEOPLE);
	return (
		<div ref={ref} data-p="member-list" className="box mb">
			<div className="fx">
				<b className="big">Members</b>
				<button
					data-s="Invite button"
					data-side="right"
					type="button"
					className="btn go gap"
				>
					<Icon of="plus" size={14} /> Invite
				</button>
			</div>
			{list.map(([sign, name, mail, role], i) => (
				<div
					key={name}
					data-s={i ? undefined : "Member"}
					data-side="left"
					className="fx rw"
				>
					<Avatar of={sign} tint={i} />
					<span>
						<b>{name}</b>
						<br />
						<small className="dim">{mail}</small>
					</span>
					<label data-s={i === 1 ? "Role menu" : undefined} className="gap rl">
						<select
							aria-label={`Role of ${name}`}
							value={role}
							disabled={!i}
							onChange={(e) =>
								set(
									list.map((p) =>
										p[1] === name ? [sign, name, mail, e.target.value] : p,
									),
								)
							}
						>
							{["Admin", "Editor", "Viewer"].map((r) => (
								<option key={r}>{r}</option>
							))}
						</select>
						<Icon of="down" size={12} />
					</label>
					<button
						data-s={i === 2 ? "Remove button" : undefined}
						type="button"
						className="ib"
						aria-label={`Remove ${name}`}
						style={{ visibility: i ? undefined : "hidden" }}
						onClick={() => set(list.filter((p) => p[1] !== name))}
					>
						<Icon of="cross" size={13} />
					</button>
				</div>
			))}
			<div data-s="Pending invite" data-side="left" className="fx rw">
				<i className="av wait" aria-hidden="true">
					?
				</i>
				<span>
					<b>sam@kite.example</b>
					<br />
					<small className="dim">Invited yesterday</small>
				</span>
				<button type="button" className="btn sm gap">
					Send again
				</button>
			</div>
		</div>
	);
}

const FACTS = [
	["Wingspan", "160 cm"],
	["Weight", "210 g"],
	["Sail", "Ripstop nylon"],
	["Wind", "12 to 30 km/h"],
	["Made in", "Our own workshop"],
];

function FactsPart() {
	return (
		<div data-p="description-list" className="box ds">
			<div className="fx">
				<b data-s="Title" data-side="left" className="big">
					Delta 160
				</b>
				<button
					data-s="Edit button"
					data-side="right"
					type="button"
					className="btn sm gap"
				>
					<Icon of="pen" size={13} /> Edit
				</button>
			</div>
			<dl>
				{FACTS.map(([term, fact], i) => (
					<div key={term}>
						<dt data-s={i ? undefined : "Term"} data-side="left">
							{term}
						</dt>
						<dd>
							<span data-s={i === 1 ? "Details" : undefined} data-side="right">
								{fact}
							</span>
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

const TASKS = [
	{
		name: "Check the wind for Saturday",
		due: "Today",
		flag: true,
		done: false,
	},
	{ name: "Bring the spare reel", due: "Friday", flag: false, done: false },
	{ name: "Thank the farmer", due: "Sunday", flag: false, done: false },
	{ name: "Book the van", due: "", flag: false, done: true },
];

function TasksPart() {
	const [tasks, set, ref] = useDrawn(TASKS);
	const [text, setText] = React.useState("");
	return (
		<div ref={ref} data-p="task-list" className="box ts">
			{tasks.map((task, i) => (
				<div
					key={task.name}
					data-s={i === 1 ? "Task" : task.done ? "Completed task" : undefined}
					data-side="left"
					className="fx rw"
				>
					<Check
						on={task.done}
						onChange={() =>
							set(
								tasks
									.map((t) => (t === task ? { ...t, done: !t.done } : t))
									.sort((a, b) => Number(a.done) - Number(b.done)),
							)
						}
					>
						{i ? (
							task.name
						) : (
							<span data-s="Checkbox" data-side="left" data-ax="-.1">
								{task.name}
							</span>
						)}
					</Check>
					{task.flag ? (
						<Icon
							data-s="Priority flag"
							of="flag"
							size={16}
							className="gap fl"
						/>
					) : null}
					{task.due ? (
						<small
							data-s={i === 1 ? "Due date" : undefined}
							data-side="right"
							className={task.flag ? "du" : "gap du"}
						>
							{task.due}
						</small>
					) : null}
				</div>
			))}
			<div data-s="Add task field" data-side="right" className="fx rw nw fr">
				<Icon of="plus" size={16} />
				<input
					aria-label="Add a task"
					placeholder="Add a task"
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={(e) => {
						const name = text.trim();
						if (e.key !== "Enter" || !name) return;
						if (!tasks.some((t) => t.name === name))
							set([{ name, due: "", flag: false, done: false }, ...tasks]);
						setText("");
					}}
				/>
			</div>
		</div>
	);
}

const ROWS = [
	["lowTide", "North beach", "Long, flat, and never crowded", "2 km"],
	["fort", "Castle hill", "Strong wind from the west", "5 km"],
	["reel", "Old airfield", "Ask at the gate first", "9 km"],
	["nightKite", "Lighthouse", "For kites with lights", "14 km"],
] as const;

function ListPart() {
	const [at, set, ref] = useDrawn(0);
	return (
		<div ref={ref} data-p="list" className="box ls">
			{ROWS.map(([of, name, text, far], i) => (
				<button
					key={name}
					data-s={i === 1 ? "Item" : undefined}
					data-side="left"
					type="button"
					className="fx rw"
					data-on={i === at ? "" : undefined}
					onClick={() => set(i)}
				>
					<span
						data-s={i ? undefined : "Image"}
						data-side="left"
						className="md"
					>
						<Photo of={of} />
					</span>
					<span>
						<b data-s={i ? undefined : "Title"} data-side="right">
							{name}
						</b>
						<br />
						<small
							data-s={i === 2 ? "Text" : undefined}
							data-side="right"
							className="dim"
						>
							{text}
						</small>
					</span>
					<span
						data-s={i === 1 ? "Trailing element" : undefined}
						data-side="right"
						className="fx gap dim"
					>
						{far} <Icon of="right" size={13} />
					</span>
				</button>
			))}
		</div>
	);
}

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

/** Rows on one page of the table. */
const PER = 4;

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
	const last = Math.max(0, Math.ceil(found.length / PER) - 1);
	const rows = [...found]
		.sort((a, b) => {
			const [x, y] = [value(a), value(b)];
			return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1);
		})
		.slice(page * PER, page * PER + PER);
	return (
		<div data-p="data-table" data-ax="0" data-ay=".5" className="box dt">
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
							data-s={i === PER - 1 ? "TableRow" : undefined}
							data-side="bottom"
							data-ax=".675"
						>
							{r.map((c, j) => (
								<td
									key={COLUMNS[j]}
									data-s={i === PER - 1 && j === 2 ? "TableCell" : undefined}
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
					{rows.length < PER ? (
						<tr aria-hidden={rows.length ? true : undefined}>
							<td
								colSpan={7}
								className="none"
								style={{ height: (PER - rows.length) * 38 }}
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
			<div className="pgr">
				<span>
					{found.length
						? `${page * PER + 1} to ${page * PER + rows.length} of ${found.length}`
						: "None found"}
				</span>
				<span data-s="Pagination" data-in="pagination" data-side="bottom">
					<button
						data-in-s="PaginationPrevious"
						data-side="left"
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
						data-in-s="PaginationNext"
						data-side="right"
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
		</div>
	);
}

function TimelinePart() {
	return (
		<ol data-p="timeline" data-ax="1.03" data-ay=".45" className="tm">
			{DAY_NOTES.map(([time, title, text], i) => (
				<li
					key={time}
					data-s={i === 2 ? "Item" : undefined}
					data-side="right"
					data-ax="1.015"
					data-ay=".76"
				>
					{i < DAY_NOTES.length - 1 ? (
						<em data-s={i ? undefined : "Connector"} data-side="left" />
					) : null}
					<i data-s={i === 0 ? "Marker" : undefined} data-side="left" />
					<b data-s={i ? undefined : "Title"} data-side="top">
						{title}
					</b>
					<time data-s={i === 0 ? "Time" : undefined} data-side="right">
						{time}
					</time>
					<p data-s={i === 1 ? "Description" : undefined} data-side="right">
						{text}
					</p>
				</li>
			))}
		</ol>
	);
}

const BOARDS = {
	"This month": [
		["JB", "Jonas Berg", 41, 1],
		["MO", "Mia Okafor", 38, -1],
		["AS", "Ana Silva", 33, 2],
		["LW", "Li Wei", 24, 0],
		["RA", "Ruth Adler", 19, 1],
		["IN", "Ines Roth", 12, -2],
	],
	"All year": [
		["MO", "Mia Okafor", 148, 1],
		["JB", "Jonas Berg", 131, -1],
		["AS", "Ana Silva", 97, 0],
		["RA", "Ruth Adler", 66, 1],
		["LW", "Li Wei", 61, -1],
		["TK", "Theo Kern", 48, 0],
	],
} satisfies Record<string, [string, string, number, number][]>;
type Board = keyof typeof BOARDS;
const ME = "Mia Okafor";

function LeaderboardPart() {
	const [board, set, ref] = useDrawn<Board>("This month");
	const list = BOARDS[board];
	return (
		<div ref={ref} data-p="leaderboard" className="box ldb" data-ay=".5">
			<div>
				<div className="fx">
					<b data-s="Title" data-side="left" className="big">
						Most flights
					</b>
					{/* biome-ignore lint/a11y/useSemanticElements: a fieldset draws its own box */}
					<div
						data-s="Period selector"
						data-side="top"
						className="ldb-sw"
						role="group"
						aria-label="Time"
					>
						{(Object.keys(BOARDS) as Board[]).map((name) => (
							<button
								key={name}
								type="button"
								aria-pressed={name === board}
								onClick={() => set(name)}
							>
								{name}
							</button>
						))}
					</div>
				</div>
				<ol data-s="Podium" data-side="left" data-ay=".8" className="pod">
					{list.slice(0, 3).map(([sign, name, n], i) => (
						<li key={name} data-n={i + 1}>
							<Avatar of={sign} tint={i} />
							<b>{name.split(" ")[0]}</b>
							<span
								data-s={i === 0 ? "Top score" : undefined}
								data-side="bottom"
							>
								<b>{i + 1}</b>
								{n}
							</span>
						</li>
					))}
				</ol>
			</div>
			<ol start={1} className="rks">
				{list.map(([sign, name, n, change], i) => (
					<li
						key={name}
						data-s={name === ME ? "Your row" : i === 3 ? "Row" : undefined}
						data-side="right"
						data-me={name === ME ? "" : undefined}
						className="fx"
					>
						<span data-s={i === 0 ? "Rank" : undefined} data-side="top">
							{i + 1}
						</span>
						<Avatar of={sign} tint={i % 3} />
						<b>{name}</b>
						<small
							data-s={i === 0 ? "Change" : undefined}
							data-side="top"
							className="gap dim"
						>
							<span aria-hidden="true">
								{change ? `${change > 0 ? "▲" : "▼"} ${Math.abs(change)}` : "–"}
							</span>
							<span className="hid">
								{change
									? `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}`
									: "Same place"}
							</span>
						</small>
						<b data-s={i === 5 ? "Score" : undefined} data-side="right">
							{n}
						</b>
					</li>
				))}
			</ol>
		</div>
	);
}

export function Data() {
	return (
		<div className="sc bn bn-data">
			<Tile at="1/1/2/13">
				<FlightTable />
			</Tile>
			<Tile at="2/1/4/9">
				<KanbanPart />
			</Tile>
			<Tile at="2/9/3/13">
				<KpiPart />
			</Tile>
			<Tile at="3/9/4/13">
				<OnboardingPart />
			</Tile>
			<Tile at="4/1/5/9">
				<EventsPart />
			</Tile>
			<Tile at="4/9/5/13">
				<TimelinePart />
			</Tile>
			<Tile at="5/1/6/8">
				<MembersPart />
			</Tile>
			<Tile at="5/8/6/13">
				<FactsPart />
			</Tile>
			<Tile at="6/1/7/7">
				<TasksPart />
			</Tile>
			<Tile at="6/7/7/13">
				<ListPart />
			</Tile>
			<Tile at="7/1/8/13">
				<LeaderboardPart />
			</Tile>
		</div>
	);
}
