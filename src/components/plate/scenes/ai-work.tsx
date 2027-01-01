import * as React from "react";
import { Dots, useSeconds } from "./ai-parts";
import { Icon, Tile, useDrawn } from "./bento";
import { Photo } from "./photo";
import { usePanel } from "./use-panel";
import "./ai-work.css";

const VIEWS = ["Preview", "Code"] as const;
const FLYERS = ["Club day", "Come and fly with us", "See you on the hill"];

function ArtifactPart() {
	const id = React.useId();
	const [view, setView] = React.useState<(typeof VIEWS)[number]>("Preview");
	const [at, setAt] = React.useState(1);
	/** What the visitor asked for last, and how many versions there are by then. */
	const [asked, setAsked] = React.useState("");
	const [count, setCount] = React.useState(2);
	const [draft, setDraft] = React.useState("");
	const title = FLYERS[at % FLYERS.length];
	const [open, setOpen, root] = usePanel({
		reset: () => {
			setView("Preview");
			setAt(1);
			setAsked("");
			setCount(2);
			setDraft("");
		},
	});
	return (
		<div
			ref={root}
			data-p="artifact-panel"
			data-ax=".008"
			data-ay=".5"
			className="box art"
			data-shut={open ? undefined : ""}
		>
			<div className="talk">
				<p className="mine">Make a flyer for our club day</p>
				<p>Here it is. I made the title a bit warmer. What should I change?</p>
				<button
					data-s="Artifact card"
					data-side="left"
					data-back=""
					type="button"
					className="chip"
					aria-expanded={open}
					aria-controls={id}
					onClick={() => setOpen(!open)}
				>
					<i className="ti">
						<Icon of="file" size={17} />
					</i>
					<span>
						<b>Club day flyer</b>
						<small className="dim">Version {at + 1}</small>
					</span>
				</button>
				{asked ? (
					<div className="more" aria-live="polite">
						<p className="mine">{asked}</p>
						<p>Done, this is version {count}.</p>
					</div>
				) : null}
				<form
					className="fld"
					onSubmit={(e) => {
						e.preventDefault();
						const text = draft.trim();
						if (!text) return;
						setAsked(text);
						setAt(count);
						setCount(count + 1);
						setDraft("");
					}}
				>
					<input
						aria-label="What to change"
						placeholder="Ask for a change"
						autoComplete="off"
						value={draft}
						onChange={(e) => setDraft(e.target.value)}
					/>
					<button type="submit" className="ib" aria-label="Send">
						<Icon of="up" size={16} />
					</button>
				</form>
			</div>
			<section id={id} className="pan" aria-label="Flyer" hidden={!open}>
				<div className="fx hd">
					<b data-s="Title" data-side="top">
						Club day flyer
					</b>
					<div data-s="Version switcher" data-side="top" className="fx ver">
						<button
							type="button"
							className="ib"
							aria-label="Version before"
							disabled={!at}
							onClick={() => setAt(at - 1)}
						>
							<Icon of="left" size={13} />
						</button>
						<span className="num">
							{at + 1} of {count}
						</span>
						<button
							type="button"
							className="ib"
							aria-label="Next version"
							disabled={at === count - 1}
							onClick={() => setAt(at + 1)}
						>
							<Icon of="right" size={13} />
						</button>
					</div>
					<div data-s="View switcher" data-side="top" className="seg gap">
						{VIEWS.map((name) => (
							<button
								key={name}
								type="button"
								aria-pressed={view === name}
								onClick={() => setView(name)}
							>
								{name}
							</button>
						))}
					</div>
					<button
						data-s="Close button"
						data-side="right"
						data-ay="1.1"
						data-enter=""
						type="button"
						className="ib"
						aria-label="Close"
						onClick={() => setOpen(false)}
					>
						<Icon of="cross" size={15} />
					</button>
				</div>
				<div data-s="Preview" data-side="right" data-ax=".96" className="show">
					{view === "Preview" ? (
						<div className="fly">
							<span className="ph">
								<Photo of="clubDay" />
							</span>
							<div>
								<b className="big">{title}</b>
								<p>Saturday at ten, Castle hill</p>
								<p className="dim">Bring a kite, or borrow one of ours.</p>
							</div>
						</div>
					) : (
						<pre>
							{`<article>
  <img src="club-day.jpg" alt="">
  <h1>${title}</h1>
  <p>Saturday at ten, Castle hill</p>
  <p>Bring a kite, or borrow one.</p>
</article>`}
						</pre>
					)}
				</div>
			</section>
		</div>
	);
}

const STEPS = [
	"Pick a day with good wind",
	"Ask who can come",
	"Book the field at Castle hill",
	"Make a flyer",
	"Send it to everyone",
];

function PlanPart() {
	// Once the visitor lets it go on, a step takes two seconds.
	const [{ at, on, own }, set, ref] = useDrawn({ at: 2, on: true, own: false });
	const now = Math.floor(at);
	const ready = now >= STEPS.length;
	useSeconds(on && own && !ready, () => set({ at: at + 0.5, on, own }));
	return (
		<div
			ref={ref}
			data-p="agent-plan"
			data-ax=".015"
			data-ay=".5"
			className="box pad plan"
		>
			<div className="fx">
				<b data-s="Goal" data-side="left" className="q">
					Plan the club day
				</b>
				<span data-s="Progress" data-side="right" className="dim num gap">
					{now} of {STEPS.length} done
				</span>
			</div>
			<ol>
				{STEPS.map((step, i) => {
					const is = i < now ? "Done" : i > now ? "To do" : "Now";
					return (
						<li
							key={step}
							data-s={
								is === "Now" ? "Current step" : i === 4 ? "Step" : undefined
							}
							data-side={is === "Now" ? "right" : "left"}
							data-ax={is === "Now" ? undefined : ".015"}
							data-is={is}
						>
							<i data-s={i ? undefined : "Status icon"} data-side="left">
								{is === "Done" ? <Icon of="tick" size={12} /> : null}
							</i>
							<span className="hid">{is}: </span>
							{step}
							{is === "Now" ? (
								<span className="gap dim">{on ? <Dots /> : "Paused"}</span>
							) : null}
						</li>
					);
				})}
			</ol>
			<button
				data-s="Pause button"
				data-side="right"
				type="button"
				className="btn"
				onClick={() =>
					set(
						ready ? { at: 0, on: true, own: true } : { at, on: !on, own: true },
					)
				}
			>
				{ready ? "Start again" : on ? "Pause" : "Go on"}
			</button>
		</div>
	);
}

type Kind = "same" | "old" | "new";
const LINES: [Kind, string][] = [
	["same", "const clubDay = {"],
	["same", '  place: "Castle hill",'],
	["old", '  start: "9:00",'],
	["new", '  start: "10:00",'],
	["same", "  maxGuests: 40,"],
	["old", "  maxWind: 24,"],
	["new", "  maxWind: 19,"],
	["same", "};"],
];
const SIGN = { same: "", old: "-", new: "+" };
const SAY = { same: "", old: "Removed: ", new: "Added: " };
/** With the number each line has before and after the change. */
const NUMBERED = LINES.map(([kind, text], i) => {
	const count = (not: Kind) =>
		LINES.slice(0, i + 1).filter(([k]) => k !== not).length;
	return { kind, text, before: count("new"), after: count("old") };
});

function DiffPart() {
	const [{ split, said }, set, ref] = useDrawn({
		split: false,
		said: "" as "" | "Kept" | "Undone",
	});
	const main = React.useRef<HTMLButtonElement>(null);
	/** Side by side, what was removed is on the left. */
	const right = (kind: Kind) => kind === "new" || (kind === "old" && !split);
	const side = (not: Kind | "none", labels: boolean) => (
		<div className="side">
			{NUMBERED.filter((l) => l.kind !== not).map(
				({ kind, text, before, after }, i) => (
					<div
						key={text}
						data-k={said ? "same" : kind}
						data-s={
							!labels || said
								? undefined
								: kind === "old" && i < 4
									? "Removed line"
									: kind === "new" && i < 4
										? "Added line"
										: i === 1 && not !== "old"
											? "Unchanged line"
											: undefined
						}
						data-side={right(kind) ? "right" : "left"}
						data-ax={right(kind) ? ".97" : ".02"}
					>
						<span
							data-s={
								labels && !i && not !== "old" ? "Line numbers" : undefined
							}
							data-side="left"
							className="no"
							aria-hidden="true"
						>
							{not === "none" ? (
								<>
									<i>{kind === "new" ? "" : before}</i>
									<i>{kind === "old" ? "" : after}</i>
								</>
							) : (
								<i>{not === "new" ? before : after}</i>
							)}
						</span>
						<span aria-hidden="true">{said ? "" : SIGN[kind]}</span>
						<code>
							{said ? null : <span className="hid">{SAY[kind]}</span>}
							{text}
						</code>
					</div>
				),
			)}
		</div>
	);
	return (
		<div ref={ref} data-p="diff-view" data-ay=".5" className="box diff">
			<div className="fx hd">
				<b data-s="File name" data-side="left">
					club-day.ts
				</b>
				<span
					data-s="Change count"
					data-side="top"
					className="num"
					aria-live="polite"
				>
					{said || (
						<>
							<b>+2</b> <span className="dim">-2</span>
						</>
					)}
				</span>
				<div data-s="View switcher" data-side="right" className="seg gap">
					{["One column", "Side by side"].map((name, i) => (
						<button
							key={name}
							type="button"
							aria-pressed={split === !!i}
							onClick={() => set({ split: !!i, said })}
						>
							{name}
						</button>
					))}
				</div>
			</div>
			<div className="lines" data-split={split && !said ? "" : undefined}>
				{said ? (
					side(said === "Kept" ? "old" : "new", false)
				) : split ? (
					<>
						{side("new", true)}
						{side("old", true)}
					</>
				) : (
					side("none", true)
				)}
			</div>
			<div className="fx ft">
				{said ? null : (
					<button
						data-s="Reject button"
						data-side="left"
						type="button"
						className="btn sm"
						onClick={() => {
							set({ split, said: "Undone" });
							// This button is about to go.
							main.current?.focus({ preventScroll: true });
						}}
					>
						Undo it
					</button>
				)}
				<button
					ref={main}
					data-s={said ? undefined : "Accept button"}
					data-side="right"
					type="button"
					className={said ? "btn sm gap" : "btn sm go gap"}
					onClick={() => set({ split, said: said ? "" : "Kept" })}
				>
					{said ? "Show the changes" : "Keep it"}
				</button>
			</div>
		</div>
	);
}

const QUESTIONS = [
	{
		ask: "Which day suits you best?",
		options: [
			["Saturday", "Light wind, but the hill is busy"],
			["Sunday", "Steady wind, and much quieter"],
		],
	},
	{
		ask: "Who is coming with you?",
		options: [
			["Only me", "Then your Gull is a good choice"],
			["My family", "Then take one that is easy to fly"],
		],
	},
];
type Answer = { text: string; own: boolean };
const NOTHING: Answer = { text: "", own: false };

function QuestionPart() {
	const id = React.useId();
	const [{ at, answers }, set, ref] = useDrawn({
		at: 0,
		answers: [{ text: "Sunday", own: false }, NOTHING],
	});
	const main = React.useRef<HTMLButtonElement>(null);
	const question = QUESTIONS[at];
	const answer = answers[at];
	const last = at === QUESTIONS.length - 1;
	const say = (next: Answer, to = at) =>
		set({ at: to, answers: answers.map((a, i) => (i === at ? next : a)) });
	return (
		<div ref={ref} data-p="question-card" data-ay=".5" className="box pad ask">
			<div className="fx">
				<b
					data-s="Question"
					data-side="left"
					className="q"
					id={id}
					aria-live="polite"
				>
					{question ? question.ask : "Thank you, that is all I need"}
				</b>
				{question ? (
					<span data-s="Progress" data-side="right" className="dim num gap">
						{at + 1} of {QUESTIONS.length}
					</span>
				) : null}
			</div>
			{question ? (
				<div className="opts" role="radiogroup" aria-labelledby={id}>
					{question.options.map(([name, text], i) => (
						<label
							key={name}
							data-s={i ? undefined : "Option"}
							data-side="left"
							data-ax=".01"
						>
							<input
								type="radio"
								name={id}
								checked={!answer.own && answer.text === name}
								onChange={() => say({ text: name, own: false })}
							/>
							<i />
							<b>{name}</b>
							<small
								data-s={i ? "Description" : undefined}
								data-side="right"
								className="dim"
							>
								{text}
							</small>
						</label>
					))}
					<span
						data-s="Custom answer field"
						data-side="left"
						data-ax=".01"
						className="fld"
					>
						<input
							aria-label="Your own answer"
							placeholder="Or say it in your own words"
							value={answer.own ? answer.text : ""}
							onChange={(e) => say({ text: e.target.value, own: true })}
						/>
					</span>
				</div>
			) : (
				<dl className="opts">
					{QUESTIONS.map(({ ask }, i) => (
						<div key={ask}>
							<dt className="dim">{ask}</dt>
							<dd>{answers[i].text.trim() || "Skipped"}</dd>
						</div>
					))}
				</dl>
			)}
			<div className="fx">
				{question ? (
					<button
						data-s="Skip button"
						data-side="left"
						type="button"
						className="btn"
						onClick={() => {
							say(NOTHING, at + 1);
							// After the last question, this button is gone.
							if (last) main.current?.focus({ preventScroll: true });
						}}
					>
						Skip
					</button>
				) : null}
				<button
					ref={main}
					data-s={question ? "Send button" : undefined}
					data-side="right"
					type="button"
					className={question ? "btn go gap" : "btn gap"}
					disabled={!!question && !answer.text.trim()}
					onClick={() => set({ at: question ? at + 1 : 0, answers })}
				>
					{!question ? "Change my answers" : last ? "Send" : "Next"}
				</button>
			</div>
		</div>
	);
}

/** In thousands of tokens. */
const ROOM = 200;
const USED = [
	["Messages", 78, 12],
	["Files", 30, 30],
	["Instructions", 16, 16],
] as const;

function ContextPart() {
	const id = React.useId();
	const [short, setShort] = React.useState(false);
	const [open, setOpen, root] = usePanel({ reset: () => setShort(false) });
	const parts = USED.map(([name, long, less]) => ({
		name,
		size: short ? less : long,
	}));
	const total = parts.reduce((sum, { size }) => sum + size, 0);
	const percent = Math.round((total / ROOM) * 100);
	return (
		<div ref={root} data-p="context-meter" data-ay=".5" className="ctx">
			<button
				data-back=""
				type="button"
				className="btn"
				aria-expanded={open}
				aria-controls={id}
				aria-label={`${percent}% of the memory for this chat is used`}
				onClick={() => setOpen(!open)}
			>
				<svg
					data-s="Ring"
					data-side="left"
					viewBox="0 0 20 20"
					width="20"
					aria-hidden="true"
				>
					<circle cx="10" cy="10" r="8" />
					<circle
						cx="10"
						cy="10"
						r="8"
						pathLength="100"
						strokeDasharray={`${percent} 100`}
						transform="rotate(-90 10 10)"
					/>
				</svg>
				<span data-s="Percentage" data-side="right" className="num">
					{percent}%
				</span>
			</button>
			<div id={id} className="box pad" data-shut={open ? undefined : ""}>
				<b data-s="Total" data-side="right">
					{total}k of {ROOM}k tokens
				</b>
				<div data-s="Bar" data-side="left" className="bar" aria-hidden="true">
					{parts.map(({ name, size }) => (
						<i key={name} style={{ width: `${(size / ROOM) * 100}%` }} />
					))}
				</div>
				<ul>
					{parts.map(({ name, size }, i) => (
						<li
							key={name}
							data-s={i ? undefined : "Breakdown"}
							data-side="right"
						>
							<i />
							{name}
							<span className="num gap">{size}k</span>
						</li>
					))}
				</ul>
				<button
					data-s="Summarize button"
					data-side="left"
					data-enter=""
					type="button"
					className="btn"
					onClick={() => setShort(!short)}
				>
					{short ? "Bring all of it back" : "Summarize the chat"}
				</button>
			</div>
		</div>
	);
}

/** What the AI would write. It goes on for as long as you write the same. */
const LETTERS = [
	"Hi Ines, the wind looks good on Sunday. Shall we meet at Castle hill at ten?",
	"Hi Ines, thank you for the kite. It flies very well!",
	"Hello everyone, club day is on Saturday at ten.",
	"The wind is too strong today, so let us wait until Sunday.",
];

function GhostPart() {
	const drawn = {
		text: "Hi Ines, the wind looks good on Sunday. Shall we",
		off: false,
	};
	const [{ text, off }, set, ref] = useDrawn(drawn);
	const area = React.useRef<HTMLTextAreaElement>(null);
	const letter =
		off || !text ? undefined : LETTERS.find((l) => l.startsWith(text));
	const rest = letter?.slice(text.length) ?? "";
	const take = () => set({ text: text + rest, off: false });
	return (
		<div ref={ref} data-p="ghost-text" data-ay=".5" className="box gho">
			<div className="pap">
				<p aria-hidden="true">
					<span data-s="Your text" data-side="left" data-ax="0" data-ay=".25">
						{text}
					</span>
					<span
						data-s={rest ? "Suggestion" : undefined}
						data-side="right"
						data-ay=".25"
						className="dim"
					>
						{rest}
					</span>
				</p>
				<textarea
					ref={area}
					rows={3}
					aria-label="Message"
					placeholder="Start with Hi or The"
					spellCheck={false}
					value={text}
					onChange={(e) => set({ text: e.target.value, off: false })}
					onKeyDown={(e) => {
						if (!rest) return;
						if (e.key === "Tab" && !e.shiftKey) {
							e.preventDefault();
							take();
						}
						// Without it, Tab goes to the next button as usual.
						if (e.key === "Escape") {
							e.preventDefault();
							e.stopPropagation();
							set({ text, off: true });
						}
					}}
				/>
			</div>
			<div className="fx">
				<span className="hid" aria-live="polite">
					{rest ? `Suggestion: ${rest}` : ""}
				</span>
				<button
					data-s="Key hint"
					data-side="left"
					type="button"
					className="hint"
					disabled={!rest}
					onClick={() => {
						take();
						// This button is about to be turned off.
						area.current?.focus({ preventScroll: true });
					}}
				>
					<kbd>Tab</kbd> to take it
				</button>
				<button
					type="button"
					className="btn sm gap"
					onClick={() => set({ text: "", off: false })}
				>
					Clear
				</button>
			</div>
		</div>
	);
}

const WORDINGS = {
	"": "Everyone who would like to come along is kindly asked to be at the hill at ten.",
	Shorter: "Please be at the hill by ten.",
	Friendlier: "Come and join us at the hill, we start at ten!",
	asked: "Meet us at ten at Castle hill, next to the car park.",
};

function SelectionPart() {
	const drawn = {
		as: "" as keyof typeof WORDINGS,
		bold: false,
		asking: false,
		wish: "",
	};
	const [now, set, ref] = useDrawn(drawn);
	const { as, bold, asking, wish } = now;
	const ask = React.useRef<HTMLButtonElement>(null);
	const back = () => ask.current?.focus({ preventScroll: true });
	return (
		<div ref={ref} data-p="selection-toolbar" data-ay=".5" className="sel">
			<div
				data-s="Toolbar"
				data-side="top"
				data-ax=".8"
				role="toolbar"
				aria-label="Change the selected text"
				className="box bar-of"
			>
				<button
					ref={ask}
					data-s="Ask AI button"
					data-side="left"
					type="button"
					aria-expanded={asking}
					onClick={() => set({ ...now, asking: !asking })}
				>
					<Icon of="chat" size={16} /> Ask AI
				</button>
				<i className="vr" />
				{asking ? (
					<form
						onSubmit={(e) => {
							e.preventDefault();
							if (!wish.trim()) return;
							set({ ...now, as: "asked", asking: false, wish: "" });
							back();
						}}
					>
						<input
							ref={(el) => el?.focus({ preventScroll: true })}
							aria-label="What to change"
							placeholder="Say where on the hill"
							value={wish}
							onChange={(e) => set({ ...now, wish: e.target.value })}
							onKeyDown={(e) => {
								if (e.key !== "Escape") return;
								e.preventDefault();
								e.stopPropagation();
								set({ ...now, asking: false });
								back();
							}}
						/>
						<button type="submit" className="ib" aria-label="Send">
							<Icon of="up" size={15} />
						</button>
					</form>
				) : (
					<>
						{(["Shorter", "Friendlier"] as const).map((name) => (
							<button
								key={name}
								data-s={name === "Shorter" ? "Quick action" : undefined}
								data-side="top"
								type="button"
								aria-pressed={as === name}
								onClick={() => set({ ...now, as: as === name ? "" : name })}
							>
								{name}
							</button>
						))}
						<i className="vr" />
						<button
							data-s="Formatting button"
							data-side="right"
							type="button"
							aria-label="Bold"
							aria-pressed={bold}
							onClick={() => set({ ...now, bold: !bold })}
						>
							<b>B</b>
						</button>
					</>
				)}
			</div>
			<p>
				Club day is on Saturday.{" "}
				<mark
					data-s="Selected text"
					data-side="left"
					data-ax="0"
					data-ay=".7"
					data-bold={bold ? "" : undefined}
				>
					{WORDINGS[as]}
				</mark>{" "}
				Bring your own kite, or borrow one of ours.
			</p>
		</div>
	);
}

export function AiWork() {
	return (
		<div className="sc bn bn-aiw">
			<Tile at="1/1/2/13">
				<ArtifactPart />
			</Tile>
			<Tile at="2/1/3/6">
				<PlanPart />
			</Tile>
			<Tile at="2/6/3/13">
				<DiffPart />
			</Tile>
			<Tile at="3/1/4/8">
				<QuestionPart />
			</Tile>
			<Tile at="3/8/4/13">
				<ContextPart />
			</Tile>
			<Tile at="4/1/5/7">
				<GhostPart />
			</Tile>
			<Tile at="4/7/5/13">
				<SelectionPart />
			</Tile>
		</div>
	);
}
