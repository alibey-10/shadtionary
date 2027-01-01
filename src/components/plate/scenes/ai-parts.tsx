import * as React from "react";
import { Icon, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import "./ai-parts.css";

/*
 * What the AI page shares with another board: Prompt Input is also a field,
 * and Reasoning Steps and Chat are also content. Each is drawn once, here.
 */

/** Three dots that take turns while something is on its way. */
export const Dots = () => (
	<span className="dots" aria-hidden="true">
		<i />
		<i />
		<i />
	</span>
);

/** Calls `step` every second while `running`. */
export function useSeconds(running: boolean, step: () => void) {
	const tick = React.useEffectEvent(step);
	React.useEffect(() => {
		if (!running) return;
		const id = setInterval(() => tick(), 1000);
		return () => clearInterval(id);
	}, [running]);
}

export function PromptPart() {
	const drawn = { text: "Which kite should I take out today?", file: true };
	const [{ text, file }, set, ref] = useDrawn(drawn);
	const [busy, setBusy] = React.useState(false);
	return (
		<div ref={ref} data-p="prompt-input" className="box ask-ai">
			{file ? (
				<span data-s="Attachment" data-side="left" className="att">
					<span className="pv">
						<Photo of="lowTide" />
					</span>
					beach.jpg
					<button
						type="button"
						aria-label="Remove beach.jpg"
						onClick={() => set({ text, file: false })}
					>
						<Icon of="cross" size={11} />
					</button>
				</span>
			) : null}
			<textarea
				data-s="Text area"
				data-side="left"
				rows={1}
				aria-label="Ask anything"
				placeholder="Ask anything"
				value={text}
				onChange={(e) => set({ text: e.target.value, file })}
			/>
			<div className="fx">
				<button
					data-s="Attach button"
					type="button"
					className="ib plus"
					aria-label="Add a file"
					onClick={() => set({ text, file: true })}
				>
					<Icon of="plus" />
				</button>
				<button
					data-s="Model picker"
					data-in="model-picker"
					type="button"
					className="mdl"
				>
					<span data-in-s="Model" data-side="left">
						Breeze 2
					</span>
					<span data-in-s="Reasoning effort" data-side="top" className="dim">
						Medium
					</span>
					<Icon of="down" size={13} data-in-s="Trigger" data-side="right" />
				</button>
				<button
					data-s="Send button"
					type="button"
					className="send gap"
					aria-label={busy ? "Stop" : "Send"}
					onClick={() => setBusy(!busy)}
				>
					{busy ? <i /> : <Icon of="up" />}
				</button>
			</div>
		</div>
	);
}

export function ReasoningPart() {
	const [open, set, ref] = useDrawn(true);
	const id = React.useId();
	return (
		<div
			ref={ref}
			data-p="reasoning-steps"
			className="rsn"
			data-ax="-.015"
			data-ay=".06"
		>
			<button
				data-s="Trigger"
				data-side="left"
				type="button"
				className="lk"
				aria-expanded={open}
				aria-controls={`${id}steps`}
				onClick={() => set(!open)}
			>
				<Icon of="clock" size={16} />
				<span data-s="Duration" data-side="right">
					Thought for 8 seconds
				</span>
				<Icon of={open ? "down" : "right"} size={13} />
			</button>
			<ol id={`${id}steps`} hidden={!open}>
				<li data-s="Step" data-side="left" data-ax=".02">
					<i data-s="Step icon" data-side="left">
						<Icon of="wind" size={15} />
					</i>
					<b>Looked up the wind for Sunday</b>
					<br />
					<span className="dim">North beach 24 mph, Castle hill 14 mph</span>
				</li>
				<li>
					<i>
						<Icon of="search" size={15} />
					</i>
					<b>Read two pages</b>
					<span data-s="Sources" data-side="right" className="fx">
						<span>windreport.example</span>
						<span>kitelog.example</span>
					</span>
				</li>
				<li>
					<i>
						<Icon of="tick" size={14} />
					</i>
					<b>Compared it with your kite</b>
					<br />
					<span className="dim">A Gull is safe up to 19 mph</span>
				</li>
			</ol>
			<p data-s="Answer" data-side="right" data-ax=".9">
				Go to <b>Castle hill</b>. The beach is too windy for a Gull.
			</p>
		</div>
	);
}

type Talk = {
	title: string;
	about: string;
	/** From the first to the last; no name means you. The last one is yours. */
	messages: { who: string; text: string }[];
	/** What an AI says to the next ones you send, in turn. */
	answers?: string[];
	/** The margin its name stands in. */
	side?: "left" | "right";
};

export function Chat({ title, about, messages: drawn, answers, side }: Talk) {
	const [messages, setMessages] = React.useState(drawn);
	const [draft, setDraft] = React.useState("");
	const log = React.useRef<HTMLDivElement>(null);
	const ref = useOnVisit(() => {
		setMessages(drawn);
		setDraft("");
	});
	const waiting =
		!!answers && messages.length > drawn.length && !messages.at(-1)?.who;
	const answer = React.useEffectEvent(() => {
		if (!answers) return;
		const turn = Math.floor((messages.length - drawn.length - 1) / 2);
		const who = drawn.find((m) => m.who)?.who ?? "AI";
		setMessages([...messages, { who, text: answers[turn % answers.length] }]);
	});
	React.useEffect(() => {
		if (!waiting) return;
		const id = setTimeout(() => answer(), 1100);
		return () => clearTimeout(id);
	}, [waiting]);
	// biome-ignore lint/correctness/useExhaustiveDependencies: with every new message
	React.useLayoutEffect(() => {
		if (log.current) log.current.scrollTop = log.current.scrollHeight;
	}, [messages]);
	/** The first one that is not yours shows who writes. */
	const first = drawn.findIndex((m) => m.who);
	const lastOther = drawn.map((m) => !!m.who).lastIndexOf(true);
	return (
		<div
			ref={ref}
			data-p="chat"
			data-ax={side === "left" ? ".012" : ".985"}
			data-ay=".075"
			className="chat"
		>
			<div data-s="Header" data-side="right" className="hd">
				<b>{title}</b>
				<span className="dim">{about}</span>
			</div>
			<div
				ref={log}
				data-s="MessageScroller"
				data-side="right"
				data-ax=".97"
				data-ay=".3"
				className="log"
				role="log"
				aria-label="Messages"
				// biome-ignore lint/a11y/noNoninteractiveTabindex: to scroll it with the keyboard
				tabIndex={0}
			>
				{messages.map(({ who, text }, id) => (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: messages only join at the end
						key={id}
						data-s={id === lastOther ? "Message" : undefined}
						data-side="left"
						data-ax=".04"
						data-ay=".18"
						className={who ? "msg" : "msg mine"}
					>
						{who ? (
							<span
								data-s={id === first ? "MessageAvatar" : undefined}
								data-side="left"
								className="av"
								aria-hidden="true"
							>
								{who[0]}
							</span>
						) : null}
						<div>
							{who ? (
								<b
									data-s={id === first ? "MessageHeader" : undefined}
									data-side="left"
								>
									{who}
								</b>
							) : (
								<span className="hid">You</span>
							)}
							<p
								data-s={id === drawn.length - 1 ? "Bubble" : undefined}
								data-side="right"
							>
								{text}
							</p>
						</div>
					</div>
				))}
				{waiting ? (
					<p className="dim wait">
						{drawn[first]?.who ?? "AI"} is writing
						<Dots />
					</p>
				) : null}
			</div>
			<form
				data-s="Composer"
				data-in={answers ? "prompt-input" : undefined}
				data-side="left"
				data-ax=".03"
				data-ay=".5"
				className="wr"
				onSubmit={(e) => {
					e.preventDefault();
					const text = draft.trim();
					if (!text || waiting) return;
					setMessages([...messages, { who: "", text }]);
					setDraft("");
				}}
			>
				<input
					data-in-s="Text area"
					data-side="left"
					aria-label="Message"
					placeholder="Write a message"
					autoComplete="off"
					value={draft}
					onChange={(e) => setDraft(e.target.value)}
				/>
				<button
					data-s="Send button"
					data-in-s="Send button"
					data-side="right"
					type="submit"
					aria-label="Send"
				>
					<Icon of="up" />
				</button>
			</form>
		</div>
	);
}
