import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { escapeTo, useOnVisit } from "./on-visit";
import "./dates.css";

/** Opens the browser's own picker, where it has one. */
const openPicker = (input: HTMLInputElement | null) => {
	try {
		input?.showPicker();
	} catch {
		input?.focus();
	}
};

function DateInputPart() {
	const id = React.useId();
	const [day, set, ref] = useDrawn("2026-06-14");
	const input = React.useRef<HTMLInputElement>(null);
	const [y, m, d] = day.split("-");
	return (
		<div ref={ref} className="bare">
			<label htmlFor={id}>Day of your first flight</label>
			<div data-p="date-input" className="fld fr nat" data-ax="1" data-ay=".5">
				<Icon data-s="Icon" data-side="left" of="calendar" />
				<span data-s="Value" data-side="bottom" aria-hidden="true">
					{day ? `${m} / ${d} / ${y}` : "mm / dd / yyyy"}
				</span>
				<input
					ref={input}
					id={id}
					type="date"
					value={day}
					onChange={(e) => set(e.target.value)}
				/>
				<button
					data-s="Picker button"
					data-side="right"
					type="button"
					aria-label="Open the calendar"
					onClick={() => openPicker(input.current)}
				>
					<Icon of="down" size={14} />
				</button>
			</div>
		</div>
	);
}

function TimeInputPart() {
	const id = React.useId();
	const [time, set, ref] = useDrawn("07:30");
	const input = React.useRef<HTMLInputElement>(null);
	const [h, m] = time.split(":");
	const text = time
		? `${Number(h) % 12 || 12}:${m} ${Number(h) < 12 ? "AM" : "PM"}`
		: "--:--";
	return (
		<div ref={ref} className="bare">
			<label htmlFor={id}>When shall we meet?</label>
			<div data-p="time-input" className="fld fr nat" data-ax="1" data-ay=".5">
				<Icon data-s="Icon" data-side="left" of="clock" />
				<span data-s="Value" data-side="bottom" aria-hidden="true">
					{text}
				</span>
				<input
					ref={input}
					id={id}
					type="time"
					value={time}
					onChange={(e) => set(e.target.value)}
				/>
				<button
					data-s="Picker button"
					data-side="right"
					type="button"
					aria-label="Open the clock"
					onClick={() => openPicker(input.current)}
				>
					<Icon of="down" size={14} />
				</button>
			</div>
		</div>
	);
}

const MONTHS =
	"January February March April May June July August September October November December".split(
		" ",
	);

const weekday = (y: number, m: number, d: number) =>
	new Date(Date.UTC(y, m, d)).getUTCDay();

const monthLength = (y: number, m: number) =>
	new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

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

const TIMES = { h: [6, 7, 8, 9, 10], m: ["00", "15", "30", "45"] };

function TimePart() {
	const [t, set, ref] = useDrawn({ h: 7, m: "30", half: "AM" });
	return (
		<div ref={ref} data-p="time-picker" className="time">
			<div data-s="Field" className="fld">
				<b>
					{t.h}:{t.m} {t.half}
				</b>
				<Icon of="clock" className="gap" />
			</div>
			<div className="box panel">
				<div className="cols">
					<div data-s="Hours" data-side="left" data-ax=".1" data-ay=".9">
						{TIMES.h.map((h) => (
							<button
								key={h}
								data-s={h === t.h ? "Selected time" : undefined}
								data-side="left"
								type="button"
								aria-pressed={h === t.h}
								onClick={() => set({ ...t, h })}
							>
								{h}
							</button>
						))}
					</div>
					<div data-s="Minutes" data-side="right" data-ay=".9">
						{TIMES.m.map((m) => (
							<button
								key={m}
								type="button"
								aria-pressed={m === t.m}
								onClick={() => set({ ...t, m })}
							>
								{m}
							</button>
						))}
					</div>
					<div data-s="AM/PM toggle" data-side="right" data-ay=".2">
						{["AM", "PM"].map((half) => (
							<button
								key={half}
								type="button"
								aria-pressed={half === t.half}
								onClick={() => set({ ...t, half })}
							>
								{half}
							</button>
						))}
					</div>
				</div>
				<button data-s="Done button" type="button" className="btn go">
					Done
				</button>
			</div>
		</div>
	);
}

const WEEK = ["Mon 15", "Tue 16", "Wed 17", "Thu 18", "Fri 19"];
const SLOTS = [
	"9:00",
	"9:45",
	"10:30",
	"11:15",
	"12:00",
	"13:30",
	"14:15",
	"15:00",
	"15:45",
];
/** Another pattern of lessons that are full for each day. */
const isTaken = (day: number, slot: number) =>
	(slot * 3 + day * 2) % 7 === 0 || (slot + day * 3) % 5 === 1;

function SlotPart() {
	const [{ day, at, booked }, set, ref] = useDrawn({
		day: 2,
		at: 2,
		booked: false,
	});
	return (
		<div ref={ref} data-p="time-slot-picker" className="box ts" data-ay=".06">
			<b className="big">First lesson</b>
			{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
			<div className="dys" role="group" aria-label="Day">
				{WEEK.map((name, i) => (
					<button
						key={name}
						data-s={i === day ? "Selected day" : i ? undefined : "Day"}
						data-side={i === day ? "top" : "left"}
						type="button"
						aria-pressed={i === day}
						onClick={() => set({ day: i, at: -1, booked: false })}
					>
						<small>{name.slice(0, 3)}</small>
						{name.slice(4)}
					</button>
				))}
			</div>
			{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
			<div className="sl" role="group" aria-label="Time">
				{SLOTS.map((time, i) => {
					const taken = isTaken(day, i);
					const part =
						i === at
							? "Selected slot"
							: i === SLOTS.findIndex((_, n) => n !== at && !isTaken(day, n))
								? "Time slot"
								: i === SLOTS.findIndex((_, n) => n > 2 && isTaken(day, n))
									? "Unavailable slot"
									: undefined;
					return (
						<button
							key={time}
							data-s={part}
							data-side={i % 3 === 2 ? "right" : "left"}
							type="button"
							disabled={taken}
							aria-pressed={i === at}
							onClick={() => set({ day, at: i, booked: false })}
						>
							{time}
						</button>
					);
				})}
			</div>
			<div className="fx">
				<small data-s="Time zone" data-side="left" className="dim">
					45 minutes, Lisbon time
				</small>
				<button
					data-s="Book button"
					data-side="right"
					type="button"
					className={booked ? "btn gap" : "btn go gap"}
					disabled={at < 0}
					onClick={() => set({ day, at, booked: !booked })}
				>
					{at < 0
						? "Pick a time"
						: booked
							? `See you at ${SLOTS[at]}`
							: `Book ${SLOTS[at]}`}
				</button>
			</div>
		</div>
	);
}

export function Dates() {
	return (
		<div className="sc bn bn-date">
			<Tile at="1/1/2/7">
				<SlotPart />
			</Tile>
			<Tile at="1/7/2/13">
				<DateField />
			</Tile>
			<Tile at="2/1/4/7">
				<TimePart />
			</Tile>
			<Tile at="2/7/3/13">
				<DateInputPart />
			</Tile>
			<Tile at="3/7/4/13">
				<TimeInputPart />
			</Tile>
		</div>
	);
}
