import * as React from "react";
import { Chat, Dots, PromptPart, ReasoningPart, useSeconds } from "./ai-parts";
import { Check, type ICONS, Icon, Tile, useDrawn } from "./bento";
import { usePanel } from "./use-panel";
import "./ai.css";

const HELPER_CHAT = {
	title: "Kite helper",
	about: "AI, it can be wrong",
	messages: [
		{ who: "", text: "Is Sunday good for my Gull?" },
		{
			who: "Kite helper",
			text: "Yes, at Castle hill. The wind there stays below 19 mph all day, which is the most a Gull can take.",
		},
		{ who: "", text: "How early should I be there?" },
		{
			who: "Kite helper",
			text: "Around ten. The wind is steady by then, and the hill is still quiet.",
		},
		{ who: "", text: "Great, thank you!" },
	],
	answers: [
		"Bring the short tail. It keeps a Gull calm in that wind.",
		"I would check the forecast again on Sunday morning.",
	],
};

const MODELS = [
	["Breeze 2", "Fast, for everyday questions", ""],
	["Gale 2", "Takes longer, for hard problems", "Pro"],
	["Breeze mini", "The quickest and the cheapest", ""],
] as const;
/** How long it may think before it answers. */
const EFFORT = ["Low", "Medium", "High"];

function ModelPart() {
	const id = React.useId();
	const [at, setAt] = React.useState(0);
	const [effort, setEffort] = React.useState(1);
	const [open, setOpen, root] = usePanel({
		reset: () => {
			setAt(0);
			setEffort(1);
		},
	});
	return (
		<div ref={root} data-p="model-picker" className="mp" data-ay=".5">
			<button
				data-s="Trigger"
				data-side="left"
				data-back=""
				type="button"
				className="btn"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={id}
				aria-label={`Model: ${MODELS[at][0]}, ${EFFORT[effort]} effort`}
				onClick={() => setOpen(!open)}
				onKeyDown={(e) => {
					if (e.key !== "ArrowDown") return;
					e.preventDefault();
					if (!open) setOpen(true);
					else
						root.current
							?.querySelector<HTMLElement>("[data-enter]")
							?.focus({ preventScroll: true });
				}}
			>
				{MODELS[at][0]} <span className="dim">{EFFORT[effort]}</span>
				<Icon of="down" size={13} />
			</button>
			<div
				data-s="Menu"
				data-side="right"
				data-ay=".94"
				id={id}
				role="menu"
				aria-label="Model"
				className="menu"
				data-shut={open ? undefined : ""}
			>
				{MODELS.map(([name, text, badge], i) => (
					<button
						key={name}
						data-s={i === 1 ? "Model" : undefined}
						data-side="left"
						data-enter={i === at ? "" : undefined}
						type="button"
						role="menuitemradio"
						aria-checked={i === at}
						tabIndex={i === at ? 0 : -1}
						data-on={i === at ? "" : undefined}
						onClick={() => {
							setAt(i);
							setOpen(false);
						}}
					>
						<span>
							<b>
								{name}
								{badge ? (
									<span data-s="Badge" data-side="right" className="pro">
										{badge}
									</span>
								) : null}
							</b>
							<small
								data-s={i === 2 ? "Description" : undefined}
								data-side="left"
								data-ax="0"
								className="dim"
							>
								{text}
							</small>
						</span>
						{i === at ? (
							<Icon
								data-s="Checkmark"
								data-side="right"
								of="tick"
								size={16}
								className="gap"
							/>
						) : null}
					</button>
				))}
				{/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be in a menu */}
				<div
					data-s="Reasoning effort"
					data-side="left"
					data-ax=".02"
					role="group"
					aria-label="Reasoning effort"
					className="eff"
				>
					<b>Effort</b>
					{EFFORT.map((name, i) => (
						<button
							key={name}
							type="button"
							className="lv"
							role="menuitemradio"
							aria-checked={i === effort}
							tabIndex={-1}
							onClick={() => setEffort(i)}
						>
							{name}
						</button>
					))}
				</div>
			</div>
		</div>
	);
}

function ThinkingPart() {
	return (
		<div data-p="thinking-indicator" className="box thk">
			<span data-s="Dots" data-side="left" className="fx">
				<Dots />
			</span>
			<b data-s="Label" data-side="top" className="shine">
				Looking up the wind
			</b>
			<span data-s="Time" data-side="right" className="dim num">
				4 s
			</span>
		</div>
	);
}

const SOURCES = [
	{
		site: "windreport.example",
		title: "Castle hill, Sunday",
		quote: "Steady from the west, 12 to 14 mph until the evening.",
	},
	{
		site: "kitelog.example",
		title: "The Gull: what it can take",
		quote: "Safe up to 19 mph. Above that the frame starts to bend.",
	},
];

function CitationPart() {
	const id = React.useId();
	const [{ at, open }, set, ref] = useDrawn({ at: 0, open: true });
	const source = SOURCES[at];
	const mark = (n: number) => (
		<button
			data-s={n ? undefined : "Marker"}
			data-side="top"
			type="button"
			className="mk"
			aria-label={`Source ${n + 1}: ${SOURCES[n].site}`}
			aria-expanded={open && at === n}
			aria-controls={id}
			onClick={() => set({ at: n, open: at !== n || !open })}
		>
			{n + 1}
		</button>
	);
	return (
		<div ref={ref} data-p="citation" className="cit" data-ay=".12">
			<p>
				<span data-s="Claim" data-side="left">
					Castle hill gets 14 mph on Sunday,
				</span>
				{mark(0)} and a Gull is safe up to 19 mph.{mark(1)} So yes, go and fly.
			</p>
			<div
				data-s="Source card"
				data-side="right"
				data-ay=".85"
				id={id}
				className="box src"
				data-shut={open ? undefined : ""}
			>
				<span data-s="Site" data-side="left" className="fx dim">
					<Icon of="globe" size={15} />
					{source.site}
				</span>
				<b data-s="Title" data-side="right">
					{source.title}
				</b>
				<p data-s="Quote" data-side="left" data-ax="0">
					“{source.quote}”
				</p>
			</div>
		</div>
	);
}

function ToolPart() {
	const id = React.useId();
	const [open, set, ref] = useDrawn(true);
	return (
		<div className="tools">
			<div ref={ref} data-p="tool-call" className="box tool" data-ay=".12">
				<button
					data-s="Trigger"
					data-side="right"
					data-ax=".985"
					type="button"
					className="rw"
					aria-expanded={open}
					aria-controls={id}
					onClick={() => set(!open)}
				>
					<i data-s="Tool icon" data-side="left" className="ti">
						<Icon of="wind" size={17} />
					</i>
					<b data-s="Tool name" data-side="top">
						Looked up the wind
					</b>
					<span data-s="Status" data-side="top" className="st gap">
						<Icon of="tick" size={12} /> Done in 1.2 s
					</span>
					<Icon of={open ? "down" : "right"} size={14} />
				</button>
				<div id={id} className="io" hidden={!open}>
					<div data-s="Input" data-side="left" data-ax=".01">
						<small className="dim">Asked for</small>
						<code>place: Castle hill</code>
						<code>day: Sunday</code>
					</div>
					<div data-s="Result" data-side="right" data-ax=".97">
						<small className="dim">Came back</small>
						<code>wind: 14 mph, west</code>
						<code>rain: none</code>
					</div>
				</div>
			</div>
			<div className="box tool next">
				<div className="rw">
					<i className="ti">
						<Icon of="calendar" size={17} />
					</i>
					<b>Reading your calendar</b>
					<span className="gap dim">
						<Dots />
					</span>
				</div>
			</div>
		</div>
	);
}

function ApprovalPart() {
	const [{ said, always }, set, ref] = useDrawn({
		said: "" as "" | "yes" | "no",
		always: false,
	});
	const main = React.useRef<HTMLButtonElement>(null);
	return (
		<div ref={ref} data-p="approval-card" className="box pad apr">
			<div className="fx">
				<i data-s="Action icon" data-side="left" className="ti">
					<Icon of="mail" size={17} />
				</i>
				<b data-s="Question" data-side="right" className="q" aria-live="polite">
					{said === "yes"
						? "Email sent"
						: said === "no"
							? "Not sent"
							: "Send this email?"}
				</b>
			</div>
			<div data-s="Preview" data-side="left" data-ax="0" className="mail">
				<span className="dim">To</span>
				<span>ines@updraft.example</span>
				<span className="dim">Text</span>
				<span>Castle hill at ten on Sunday. Are you coming?</span>
			</div>
			<Check
				on={always}
				onChange={() => set({ said, always: !always })}
				data-s="Remember choice"
				data-side="right"
				data-shut={said ? "" : undefined}
			>
				Do not ask again for emails to Ines
			</Check>
			<div className="fx">
				{said ? null : (
					<button
						data-s="Deny button"
						data-side="left"
						type="button"
						className="btn"
						onClick={() => {
							set({ said: "no", always: false });
							// This button is about to go.
							main.current?.focus({ preventScroll: true });
						}}
					>
						Deny
					</button>
				)}
				<button
					ref={main}
					data-s={said ? undefined : "Allow button"}
					data-side="right"
					type="button"
					className={said ? "btn" : "btn go"}
					onClick={() => set({ said: said ? "" : "yes", always })}
				>
					{said ? "Ask me again" : "Allow"}
				</button>
			</div>
		</div>
	);
}

const WAVE = [
	14, 26, 40, 22, 52, 68, 38, 24, 58, 82, 60, 34, 20, 44, 74, 96, 62, 36, 50,
	28, 16, 34, 64, 86, 54, 30, 42, 70, 48, 26, 18, 32,
];
const SAID = "Is there enough wind on Sunday";

function VoicePart() {
	const drawn = { on: true, sec: 7, text: SAID, own: false };
	const [v, set, ref] = useDrawn(drawn);
	const mic = React.useRef<HTMLButtonElement>(null);
	useSeconds(v.on && v.own, () => set({ ...v, sec: v.sec + 1 }));
	// Word by word once the visitor speaks; as drawn, all of it is there.
	const heard = v.own ? SAID.split(" ").slice(0, v.sec).join(" ") : SAID;
	return (
		<div ref={ref} data-p="voice-input" className="box voice">
			<div className="fx">
				{v.on ? (
					<p data-s="Transcript" data-side="left" data-ax="0">
						{heard || <span className="dim">Say something</span>}
					</p>
				) : (
					<input
						aria-label="Question"
						placeholder="Ask anything"
						value={v.text}
						onChange={(e) => set({ ...v, text: e.target.value })}
					/>
				)}
				<button
					ref={mic}
					data-s="Microphone button"
					data-side="right"
					type="button"
					className="mic"
					data-on={v.on ? "" : undefined}
					aria-label={v.on ? "Stop listening" : "Speak"}
					onClick={() =>
						set(
							v.on
								? { on: false, sec: 0, text: heard, own: true }
								: { on: true, sec: 0, text: "", own: true },
						)
					}
				>
					<Icon of="mic" size={19} />
				</button>
			</div>
			<div className="fx" data-shut={v.on ? undefined : ""}>
				<button
					data-s="Cancel button"
					data-side="left"
					type="button"
					className="ib"
					aria-label="Cancel"
					onClick={() => {
						set({ on: false, sec: 0, text: "", own: true });
						// This button is about to go.
						mic.current?.focus({ preventScroll: true });
					}}
				>
					<Icon of="cross" size={16} />
				</button>
				<div
					data-s="Waveform"
					data-side="bottom"
					className="wave"
					aria-hidden="true"
				>
					{WAVE.map((h, i) => (
						<i
							// biome-ignore lint/suspicious/noArrayIndexKey: static list
							key={i}
							style={{
								height: `${h}%`,
								animationDelay: `${-(i * 7) % 11}00ms`,
							}}
						/>
					))}
				</div>
				<span data-s="Time" data-side="right" className="num">
					{Math.floor(v.sec / 60)}:{String(v.sec % 60).padStart(2, "0")}
				</span>
			</div>
		</div>
	);
}

const IDEAS: [keyof typeof ICONS, string][][] = [
	[
		["wind", "Where is the wind good today?"],
		["people", "Which kite is easiest to learn?"],
		["tag", "What does a good line cost?"],
	],
	[
		["calendar", "When is the next club day?"],
		["pin", "Where can I fly near Bristol?"],
		["gear", "How do I fix a broken frame?"],
	],
];

function SuggestionsPart() {
	const [{ set: shown, text }, set, ref] = useDrawn({ set: 0, text: "" });
	return (
		<div ref={ref} data-p="prompt-suggestions" className="sug" data-ay=".5">
			<div className="fx">
				<b data-s="Heading" data-side="left">
					Not sure what to ask?
				</b>
				<button
					data-s="Refresh button"
					data-side="right"
					type="button"
					className="ib gap"
					aria-label="Show others"
					onClick={() => set({ set: 1 - shown, text })}
				>
					<Icon of="again" size={16} />
				</button>
			</div>
			<div className="chips">
				{IDEAS[shown].map(([icon, idea], i) => (
					<button
						key={idea}
						data-s={i === 1 ? "Suggestion" : undefined}
						data-side="right"
						type="button"
						aria-pressed={text === idea}
						onClick={() => set({ set: shown, text: idea })}
					>
						<Icon
							data-s={i ? undefined : "Icon"}
							data-side="left"
							of={icon}
							size={16}
						/>
						{idea}
					</button>
				))}
			</div>
			<span className="fld fr">
				<input
					aria-label="Question"
					placeholder="Or write your own"
					value={text}
					onChange={(e) => set({ set: shown, text: e.target.value })}
				/>
			</span>
		</div>
	);
}

const ANSWERS = [
	"Hold the kite up as high as you can. When you feel the wind, let it go and step back.",
	"Stand with your back to the wind, hold the kite up and let it go. Then pull the line in a little.",
	"Ask a friend to hold the kite 20 steps away. Pull when they let go.",
];

function ActionsPart() {
	const [{ of, at, vote, done }, set, ref] = useDrawn({
		of: 2,
		at: 1,
		vote: "",
		done: false,
	});
	const go = (next: number, all = of) =>
		set({ of: all, at: next, vote: "", done: false });
	const settle = React.useEffectEvent(() => set({ of, at, vote, done: false }));
	React.useEffect(() => {
		if (!done) return;
		const id = setTimeout(() => settle(), 1600);
		return () => clearTimeout(id);
	}, [done]);
	return (
		<div ref={ref} data-p="response-actions" className="act" data-ay=".5">
			<p aria-live="polite">{ANSWERS[at % ANSWERS.length]}</p>
			<div className="fx">
				<button
					data-s="Copy button"
					data-side="left"
					type="button"
					className="ib"
					aria-label={done ? "Copied" : "Copy"}
					onClick={() => set({ of, at, vote, done: true })}
				>
					<Icon of={done ? "tick" : "copy"} size={17} />
				</button>
				{(["up", "down"] as const).map((way) => (
					<button
						key={way}
						data-s={`Thumbs ${way}`}
						data-side="bottom"
						type="button"
						className="ib"
						aria-label={way === "up" ? "Good answer" : "Bad answer"}
						aria-pressed={vote === way}
						onClick={() => set({ of, at, vote: vote === way ? "" : way, done })}
					>
						<Icon
							of="thumb"
							size={17}
							className={way === "down" ? "flip" : undefined}
						/>
					</button>
				))}
				<button
					data-s="Regenerate button"
					data-side="bottom"
					type="button"
					className="ib"
					aria-label="Try again"
					onClick={() => go(of, of + 1)}
				>
					<Icon of="again" size={17} />
				</button>
				<div data-s="Version switcher" data-side="right" className="fx ver gap">
					<button
						type="button"
						className="ib"
						aria-label="Answer before"
						disabled={!at}
						onClick={() => go(at - 1)}
					>
						<Icon of="left" size={13} />
					</button>
					<span className="num">
						{at + 1} of {of}
					</span>
					<button
						type="button"
						className="ib"
						aria-label="Next answer"
						disabled={at === of - 1}
						onClick={() => go(at + 1)}
					>
						<Icon of="right" size={13} />
					</button>
				</div>
			</div>
		</div>
	);
}

export function Ai() {
	return (
		<div className="sc bn bn-ai">
			<Tile at="1/1/3/8">
				<Chat {...HELPER_CHAT} side="left" />
			</Tile>
			<Tile at="1/8/2/13">
				<ModelPart />
			</Tile>
			<Tile at="2/8/3/13">
				<ThinkingPart />
			</Tile>
			<Tile at="3/1/4/6">
				<ReasoningPart />
			</Tile>
			<Tile at="3/6/4/13">
				<CitationPart />
			</Tile>
			<Tile at="4/1/5/8">
				<ToolPart />
			</Tile>
			<Tile at="4/8/5/13">
				<ApprovalPart />
			</Tile>
			<Tile at="5/1/6/8">
				<PromptPart />
			</Tile>
			<Tile at="5/8/6/13">
				<VoicePart />
			</Tile>
			<Tile at="6/1/7/7">
				<SuggestionsPart />
			</Tile>
			<Tile at="6/7/7/13">
				<ActionsPart />
			</Tile>
		</div>
	);
}
