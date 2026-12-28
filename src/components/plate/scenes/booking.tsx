import * as React from "react";
import { Kite } from "./kite";
import { usePanel } from "./use-panel";
import "./booking.css";

const STEPS = ["Level", "Details", "Confirm"];
const LEVELS = ["Never flown", "Flown a few times", "I fly every week"];
const SPOTS = [
	"Castle hill",
	"Castle beach",
	"Newcastle moor",
	"North beach",
	"Airfield",
	"Reservoir",
];
const BRING = ["A kite", "Gloves", "Rain jacket"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS =
	"January February March April May June July August September October November December".split(
		" ",
	);

/** "2027-06-12" as "Sat, June 12", without asking the visitor's locale. */
function dayText(iso: string) {
	const [y, m, d] = iso.split("-").map(Number);
	if (!d) return "Pick a day";
	return `${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${MONTHS[m - 1]} ${d}`;
}
/** "10:30" as "10:30 AM". */
function timeText(time: string) {
	const [h, min] = time.split(":");
	if (!min) return "pick a time";
	return `${Number(h) % 12 || 12}:${min} ${Number(h) < 12 ? "AM" : "PM"}`;
}

function Combobox({
	id,
	value,
	onChange,
}: {
	id: string;
	value: string;
	onChange: (value: string) => void;
}) {
	const [query, setQuery] = React.useState("cast");
	const [open, setOpen] = React.useState(true);
	const [active, setActive] = React.useState(0);
	const input = React.useRef<HTMLInputElement>(null);
	const arrow = React.useRef<HTMLButtonElement>(null);
	const found = SPOTS.filter((s) =>
		s.toLowerCase().includes(query.trim().toLowerCase()),
	);
	const choose = (spot: string) => {
		onChange(spot);
		setQuery(spot);
		setOpen(false);
	};
	return (
		<div data-p="combobox" data-ay=".235" data-ax="1.02" className="fl cb">
			<label htmlFor={id}>Where</label>
			<div
				data-s="ComboboxInput"
				data-side="left"
				data-ax="0"
				className="in fr"
			>
				<input
					ref={input}
					id={id}
					role="combobox"
					autoComplete="off"
					aria-expanded={open}
					aria-controls={`${id}list`}
					aria-activedescendant={
						open && found[active] ? `${id}o${active}` : undefined
					}
					value={query}
					onChange={(e) => {
						setQuery(e.target.value);
						setActive(0);
						setOpen(true);
					}}
					onKeyDown={(e) => {
						const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
						if (by) {
							e.preventDefault();
							setOpen(true);
							if (found.length)
								setActive((active + by + found.length) % found.length);
						} else if (e.key === "Enter" && open && found[active]) {
							e.preventDefault();
							choose(found[active]);
						} else if (e.key === "Escape" && open) {
							e.preventDefault();
							// Which also tells the plate to look again.
							arrow.current?.click();
						}
					}}
				/>
				<button
					data-s="ComboboxClear"
					data-side="right"
					data-ax=".5"
					data-ay=".95"
					type="button"
					aria-label="Clear"
					onClick={() => {
						setQuery("");
						setActive(0);
						setOpen(true);
						input.current?.focus();
					}}
				>
					<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
						<path d="M5 5L15 15M15 5L5 15" />
					</svg>
				</button>
				<button
					ref={arrow}
					data-s="ComboboxTrigger"
					data-side="right"
					type="button"
					aria-label="Show spots"
					aria-expanded={open}
					onClick={() => {
						setOpen(!open);
						input.current?.focus();
					}}
				>
					<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
						<path d="M4 7l6 6 6-6" />
					</svg>
				</button>
			</div>
			<div
				data-s="ComboboxContent"
				data-side="left"
				data-ay=".85"
				className="ls"
				hidden={!open}
			>
				<div
					data-s={found.length ? "ComboboxList" : undefined}
					data-side="right"
					id={`${id}list`}
					role="listbox"
					aria-label="Spots"
				>
					{found.map((spot, i) => {
						const at = spot.toLowerCase().indexOf(query.trim().toLowerCase());
						const to = at + query.trim().length;
						return (
							// biome-ignore lint/a11y/useKeyWithClickEvents: the input owns the keyboard
							<div
								key={spot}
								id={`${id}o${i}`}
								role="option"
								tabIndex={-1}
								aria-selected={spot === value}
								data-active={i === active ? "" : undefined}
								data-s={i === 1 ? "ComboboxItem" : undefined}
								onPointerMove={() => setActive(i)}
								onClick={() => choose(spot)}
							>
								<span>
									{spot.slice(0, at)}
									<b>{spot.slice(at, to)}</b>
									{spot.slice(to)}
								</span>
								{spot === value ? (
									<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
										<path d="M4 10.5l4 4 8-9" />
									</svg>
								) : null}
							</div>
						);
					})}
				</div>
				{found.length ? null : (
					<p data-s="ComboboxEmpty">No spot has that name.</p>
				)}
			</div>
		</div>
	);
}

export function Booking() {
	const id = React.useId();
	const [step, setStep] = React.useState(1);
	const [level, setLevel] = React.useState(1);
	const [name, setName] = React.useState("Maya Lindqvist");
	const [spot, setSpot] = React.useState("Castle hill");
	const [day, setDay] = React.useState("2027-06-12");
	const [time, setTime] = React.useState("10:30");
	const [text, setText] = React.useState(true);
	const [bring, setBring] = React.useState([true, false, true]);
	const [code, setCode] = React.useState("4072");
	const [sheet, setSheet, sheetRef] = usePanel({ reset: () => setStep(1) });
	const openPicker = (which: string) => {
		const field = document.getElementById(id + which) as HTMLInputElement;
		field.focus();
		field.showPicker?.();
	};
	return (
		<div className="sc sc-book">
			<div className="nb">
				<b>Updraft</b>
				<div data-p="navigation-bar" data-ay=".2">
					<ul data-s="NavList" data-ay=".7">
						<li>Shop</li>
						<li data-s="NavItem" className="on">
							Lessons
						</li>
						<li>Repairs</li>
						<li>Meet-ups</li>
						<li>Help</li>
					</ul>
				</div>
			</div>
			<div data-p="wizard" className="wz">
				<div data-s="Header" data-side="left" className="row">
					<div className="sc-h3">Book a flying lesson</div>
					<span>{step > 2 ? "Booked" : `Step ${step + 1} of 3`}</span>
				</div>
				<ol data-p="stepper" data-s="Stepper" className="st">
					{STEPS.map((s, i) => (
						<li
							key={s}
							data-s={i === 1 ? "Item" : undefined}
							data-at={i < step ? "done" : i === step ? "now" : undefined}
							aria-current={i === step ? "step" : undefined}
						>
							<i data-s={i === 0 ? "Indicator" : undefined}>
								{i < step ? (
									<svg viewBox="0 0 20 20" width="18" aria-label="Done">
										<path d="M4 10.5l4 4 8-9" />
									</svg>
								) : (
									i + 1
								)}
							</i>
							<span data-s={i === 2 ? "Title" : undefined}>{s}</span>
							{i < 2 ? <em data-s={i === 0 ? "Separator" : undefined} /> : null}
						</li>
					))}
				</ol>
				<div
					data-s={step === 1 ? "Content" : undefined}
					data-side="left"
					data-ax="-.013"
					data-ay=".3"
					className="fm"
					data-off={step !== 1 || undefined}
				>
					<div>
						<div
							data-p="text-field"
							data-ay=".52"
							data-ax="-.02"
							className="fl"
						>
							<label data-s="FieldLabel" htmlFor={`${id}name`}>
								Your name
							</label>
							<input
								data-s="Input"
								data-side="top"
								data-ax=".72"
								id={`${id}name`}
								autoComplete="off"
								aria-describedby={`${id}nameh`}
								value={name}
								onChange={(e) => setName(e.target.value)}
							/>
							<small data-s="FieldDescription" id={`${id}nameh`}>
								We print it on your badge.
							</small>
						</div>
						<div
							data-p="date-input"
							data-ay=".69"
							data-ax="-.02"
							className="fl"
						>
							<label htmlFor={`${id}day`}>Day</label>
							<div className="nat">
								<input
									data-s="Input"
									type="date"
									id={`${id}day`}
									value={day}
									onChange={(e) => setDay(e.target.value)}
								/>
								<i data-s="Value" className="spot" />
								<button
									data-s="Picker button"
									type="button"
									aria-label="Open the date picker"
									onClick={() => openPicker("day")}
								>
									<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
										<path d="M2.5 4H17.5V17.5H2.5ZM2.5 8.5H17.5M6.5 1.5V5.5M13.5 1.5V5.5" />
									</svg>
								</button>
							</div>
						</div>
						<div
							data-p="time-input"
							data-ay=".69"
							data-ax="-.02"
							className="fl"
						>
							<label htmlFor={`${id}time`}>Time</label>
							<div className="nat">
								<input
									data-s="Input"
									type="time"
									id={`${id}time`}
									value={time}
									onChange={(e) => setTime(e.target.value)}
								/>
								<i data-s="Value" className="spot" />
								<button
									data-s="Picker button"
									type="button"
									aria-label="Open the time picker"
									onClick={() => openPicker("time")}
								>
									<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
										<circle cx="10" cy="10" r="8" />
										<path d="M10 5V10L13.5 12" />
									</svg>
								</button>
							</div>
						</div>
						<fieldset data-p="checkbox-group" data-ay=".77" className="ck">
							<legend data-s="Legend">Bring for me</legend>
							{BRING.map((c, i) => (
								<label key={c}>
									<input
										data-s={
											i === 0 ? "Indicator" : i === 1 ? "Checkbox" : undefined
										}
										type="checkbox"
										checked={bring[i]}
										onChange={() =>
											setBring(bring.map((v, j) => (j === i ? !v : v)))
										}
									/>
									<span data-s={i === 2 ? "Label" : undefined}>{c}</span>
								</label>
							))}
						</fieldset>
					</div>
					<div>
						<Combobox id={`${id}spot`} value={spot} onChange={setSpot} />
						<div className="fl">
							<label htmlFor={`${id}code`}>Code we texted you</label>
							<div data-p="input-otp" className="otp">
								{[0, 3].map((from) => (
									<React.Fragment key={from}>
										{from ? (
											<i data-s="InputOTPSeparator" className="dash" />
										) : null}
										<div
											data-s={from ? undefined : "InputOTPGroup"}
											data-clear={from ? "" : undefined}
										>
											{[from, from + 1, from + 2].map((i) => (
												<span
													key={i}
													data-s={i === 4 ? "InputOTPSlot" : undefined}
													data-on={
														i === Math.min(code.length, 5) ? "" : undefined
													}
												>
													{code[i]}
												</span>
											))}
										</div>
									</React.Fragment>
								))}
								<input
									id={`${id}code`}
									inputMode="numeric"
									autoComplete="one-time-code"
									maxLength={6}
									value={code}
									onChange={(e) =>
										setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
									}
								/>
							</div>
							<small>We texted it to 555 0142.</small>
						</div>
					</div>
					<div
						data-p="textarea"
						data-ay=".5"
						data-ax="-.01"
						className="fl wide"
					>
						<label data-s="FieldLabel" htmlFor={`${id}note`}>
							Anything we should know?
						</label>
						<textarea
							data-s="Textarea"
							id={`${id}note`}
							aria-describedby={`${id}noteh`}
							defaultValue={
								"I have flown twice. Both times it ended in a tree. Is there a bus back to town?"
							}
						/>
						<small data-s="FieldDescription" id={`${id}noteh`}>
							Injuries, nerves, favorite kite.
						</small>
					</div>
					<button
						data-p="switch"
						data-ax="-.02"
						type="button"
						role="switch"
						aria-checked={text}
						className="sw"
						onClick={() => setText(!text)}
					>
						<span data-s="Root" className="tk">
							<i data-s="Thumb" data-side="top" />
						</span>
						<span data-s="Label">Text me if the wind drops</span>
					</button>
				</div>
				{step === 0 ? (
					<fieldset
						data-s="Content"
						data-side="left"
						data-ay=".5"
						className="other"
					>
						<legend>How much have you flown?</legend>
						{LEVELS.map((l, i) => (
							<label key={l}>
								<input
									type="radio"
									name={`${id}level`}
									checked={level === i}
									onChange={() => setLevel(i)}
								/>
								{l}
							</label>
						))}
					</fieldset>
				) : step > 1 ? (
					<div data-s="Review" data-side="left" data-ay=".5" className="other">
						<output>
							{step > 2 ? "You are booked. See you there." : "Is this right?"}
						</output>
						<dl>
							<dt>Name</dt>
							<dd>{name}</dd>
							<dt>Level</dt>
							<dd>{LEVELS[level]}</dd>
							<dt>Where</dt>
							<dd>{spot}</dd>
							<dt>When</dt>
							<dd>
								{dayText(day)} at {timeText(time)}
							</dd>
						</dl>
					</div>
				) : null}
				<div data-s="Footer" className="ft">
					<button
						type="button"
						disabled={step === 0}
						onClick={() => setStep(step - 1)}
					>
						Back
					</button>
					<button
						type="button"
						disabled={step > 2}
						className="go"
						onClick={() => setStep(step + 1)}
					>
						{
							["Continue", "Continue to confirm", "Book my lesson", "Booked"][
								step
							]
						}
					</button>
				</div>
			</div>
			<div
				data-p="sheet"
				data-z="2"
				data-ay=".09"
				className="shw"
				data-shut={!sheet || undefined}
				ref={sheetRef}
			>
				<button
					data-s="SheetTrigger"
					data-side="left"
					data-back
					type="button"
					className="again"
					aria-haspopup="dialog"
					aria-expanded={sheet}
					tabIndex={sheet ? -1 : 0}
					onClick={() => setSheet(true)}
				>
					My lesson
				</button>
				<div className="veil" />
				<i
					data-s={sheet ? "SheetOverlay" : undefined}
					data-side="left"
					className="spot"
				/>
				<div
					data-s="SheetContent"
					data-side="right"
					data-ay=".62"
					className="panel"
					role="dialog"
					aria-labelledby={`${id}st`}
					aria-describedby={`${id}sd`}
				>
					<button
						data-s="SheetClose"
						data-side="right"
						data-enter
						type="button"
						className="x"
						aria-label="Close"
						onClick={() => setSheet(false)}
					>
						<svg viewBox="0 0 20 20" width="22" aria-hidden="true">
							<path d="M3.5 3.5L16.5 16.5M16.5 3.5L3.5 16.5" />
						</svg>
					</button>
					<div data-s="SheetHeader" data-side="right" data-ay=".16">
						<b data-s="SheetTitle" data-side="left" id={`${id}st`}>
							Your lesson
						</b>
						<p data-s="SheetDescription" data-side="right" id={`${id}sd`}>
							Two hours on the hill with Ines. She brings the kites, you bring
							lunch.
						</p>
					</div>
					<dl>
						<dt>Where</dt>
						<dd>{spot}</dd>
						<dt>When</dt>
						<dd>{dayText(day)}</dd>
						<dt>Starts</dt>
						<dd>{timeText(time)}</dd>
					</dl>
					<svg className="pic" viewBox="0 0 278 190" aria-hidden="true">
						<g>
							<path d="M0 0H278V190H0Z" fill="var(--pl-n2)" />
							<path
								d="M0 152Q80 112 160 138T278 118V190H0Z"
								fill="var(--pl-n1)"
							/>
							<path
								d="M0 160Q70 132 150 156T278 150V190H0Z"
								fill="var(--pl-ink)"
							/>
							<g
								stroke="var(--pl-ink)"
								fill="none"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M80 115Q140 108 182 72" strokeWidth="1.5" />
								<path d="M58 146L64 130L66 146" strokeWidth="4" />
								<path d="M64 129L60 116" strokeWidth="9" stroke="var(--pl-a)" />
								<path
									d="M61 115L80 115"
									strokeWidth="3.5"
									stroke="var(--pl-a)"
								/>
								<circle cx="60" cy="103" r="5" fill="var(--pl-ink)" />
								<path d="M36 145L41 132L44 146" strokeWidth="4" />
								<path d="M41 131L40 121" strokeWidth="9" />
								<circle cx="41" cy="109" r="4.5" fill="var(--pl-ink)" />
							</g>
							<g transform="translate(196 60) rotate(18) scale(.46)">
								<Kite color={2} tail={20} />
							</g>
						</g>
					</svg>
					<dl className="sum">
						<dt>Lesson</dt>
						<dd>$45</dd>
						<dt>Kite rental</dt>
						<dd>{bring[0] ? "$8" : "$0"}</dd>
						<dt>Total</dt>
						<dd>{bring[0] ? "$53" : "$45"}</dd>
					</dl>
					<div data-s="SheetFooter">
						<button type="button">Pay on the day</button>
					</div>
				</div>
			</div>
		</div>
	);
}
