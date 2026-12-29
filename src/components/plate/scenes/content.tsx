import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo, type PhotoName } from "./photo";
import { usePanel } from "./use-panel";
import "./content.css";

/** 75 as "1:15". */
const clock = (s: number) =>
	`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Counts on by itself while `playing`, as nothing here has a real film. */
function usePlaying(length: number, playing: boolean, step: () => void) {
	const tick = React.useEffectEvent(step);
	React.useEffect(() => {
		if (!playing || !length) return;
		const id = setInterval(() => tick(), 1000);
		return () => clearInterval(id);
	}, [playing, length]);
}

const Play = ({ on, size = 20 }: { on: boolean; size?: number }) => (
	<svg viewBox="0 0 20 20" width={size} aria-hidden="true">
		<path
			d={
				on
					? "M5 3h3.500v14H5ZM11.500 3H15v14h-3.500Z"
					: "M5.500 2.500v15L17.500 10Z"
			}
			fill="currentColor"
		/>
	</svg>
);

function VideoPart() {
	const drawn = { at: 48, on: false, mute: false, cc: true };
	const [v, set, ref] = useDrawn(drawn);
	usePlaying(125, v.on, () => set({ ...v, at: (v.at + 1) % 125 }));
	return (
		<div ref={ref} data-p="video-player" className="vid">
			<div data-s="Poster" data-side="left" data-ay=".3" className="film">
				<Photo of="clubDay" />
			</div>
			{v.cc ? <p>And now we let the line out.</p> : null}
			<button
				data-s="Play button"
				data-side="right"
				type="button"
				className="big-play"
				aria-label={v.on ? "Pause" : "Play"}
				data-on={v.on ? "" : undefined}
				onClick={() => set({ ...v, on: !v.on })}
			>
				<Play on={v.on} size={30} />
			</button>
			<div className="ctl">
				<input
					data-s="Seek bar"
					data-side="right"
					type="range"
					min="0"
					max="125"
					aria-label="Place in the film"
					value={v.at}
					style={{ "--at": `${(v.at / 125) * 100}%` } as React.CSSProperties}
					onChange={(e) => set({ ...v, at: Number(e.target.value) })}
				/>
				<div className="fx">
					<button
						data-s="Volume button"
						data-side="left"
						type="button"
						aria-label={v.mute ? "Sound on" : "Sound off"}
						onClick={() => set({ ...v, mute: !v.mute })}
					>
						<Icon of={v.mute ? "mute" : "sound"} />
					</button>
					<span data-s="Time" data-side="bottom">
						{clock(v.at)} / 2:05
					</span>
					<button
						data-s="Captions button"
						data-side="bottom"
						type="button"
						className="gap cc"
						aria-label="Captions"
						aria-pressed={v.cc}
						onClick={() => set({ ...v, cc: !v.cc })}
					>
						CC
					</button>
					<button
						data-s="Full screen button"
						data-side="right"
						type="button"
						aria-label="Full screen"
					>
						<Icon of="full" />
					</button>
				</div>
			</div>
		</div>
	);
}

const SHOTS: [PhotoName, string][] = [
	["fort", "A box kite over the old walls"],
	["lowTide", "Two people at low tide"],
	["nightKite", "A kite at night"],
	["closeUp", "The middle of a kite"],
	["tails", "Tails on a line"],
];

function GalleryPart() {
	const [picked, set, ref] = useDrawn([1]);
	return (
		<div ref={ref} data-p="image-gallery" className="gal">
			{SHOTS.map(([of, name], i) => (
				<button
					key={of}
					data-s={i === 0 ? "Large picture" : i === 2 ? "Thumbnail" : undefined}
					data-side={i === 0 ? "left" : "right"}
					type="button"
					aria-label={name}
					aria-pressed={picked.includes(i)}
					onClick={() =>
						set(
							picked.includes(i)
								? picked.filter((n) => n !== i)
								: [...picked, i],
						)
					}
				>
					<Photo of={of} />
					{picked.includes(i) ? (
						<i data-s={i === 1 ? "Selected mark" : undefined} data-side="right">
							<Icon of="tick" size={13} />
						</i>
					) : null}
					{i === 4 ? (
						<b data-s="More tile" data-side="right">
							+12
						</b>
					) : null}
				</button>
			))}
		</div>
	);
}

const WAVE = Array.from(
	{ length: 46 },
	(_, i) =>
		18 + Math.round(Math.abs(Math.sin(i * 0.9) * 48 + Math.sin(i * 0.31) * 32)),
);

function AudioPart() {
	const [a, set, ref] = useDrawn({ at: 16, on: false, fast: 1 });
	usePlaying(46, a.on, () => set({ ...a, at: (a.at + a.fast) % 46 }));
	const jump = (by: number) =>
		set({ ...a, at: Math.min(45, Math.max(0, a.at + by)) });
	return (
		<div ref={ref} data-p="audio-player" className="box aud">
			<div className="fx">
				<span data-s="Cover" data-side="left" className="cov">
					<Photo of="nightKite" />
				</span>
				<span data-s="Title" data-side="top">
					<b className="big">Listening to wind</b>
					<br />
					<span className="dim">Updraft Radio, episode 12</span>
				</span>
			</div>
			<button
				data-s="Waveform"
				data-side="right"
				type="button"
				className="wave"
				aria-label="Place in the episode. Use the arrow keys."
				onClick={(e) => {
					const r = e.currentTarget.getBoundingClientRect();
					if (e.detail)
						set({ ...a, at: Math.floor(((e.clientX - r.x) / r.width) * 46) });
				}}
				onKeyDown={(e) => {
					const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
					if (by) jump(by);
				}}
			>
				{WAVE.map((h, i) => (
					<i
						// biome-ignore lint/suspicious/noArrayIndexKey: static list
						key={i}
						data-on={i <= a.at ? "" : undefined}
						style={{ height: `${h}%` }}
					/>
				))}
			</button>
			<div className="fx">
				<small data-s="Time" data-side="left">
					{clock(a.at * 32)} / 24:32
				</small>
				<button
					type="button"
					className="ib gap"
					aria-label="Back a little"
					onClick={() => jump(-3)}
				>
					<Icon of="undo" />
				</button>
				<button
					data-s="Play button"
					data-side="bottom"
					type="button"
					className="pl"
					aria-label={a.on ? "Pause" : "Play"}
					onClick={() => set({ ...a, on: !a.on })}
				>
					<Play on={a.on} />
				</button>
				<button
					data-s="Skip button"
					data-side="bottom"
					type="button"
					className="ib"
					aria-label="Ahead a little"
					onClick={() => jump(3)}
				>
					<Icon of="redo" />
				</button>
				<button
					data-s="Speed button"
					data-side="right"
					type="button"
					className="btn sm gap"
					aria-label={`Speed: ${a.fast} times`}
					onClick={() => set({ ...a, fast: (a.fast % 3) + 1 })}
				>
					{a.fast}×
				</button>
			</div>
		</div>
	);
}

const CODE: [string, string][][] = [
	[
		["k", "import"],
		["", " { fly } "],
		["k", "from"],
		["s", ' "kite"'],
	],
	[],
	[["c", "// Wait until the wind is right."]],
	[
		["k", "if"],
		["", " (wind > "],
		["n", "12"],
		["", ") {"],
	],
	[
		["", "  fly({ tail: "],
		["s", '"long"'],
		["", ", line: "],
		["n", "60"],
		["", " })"],
	],
	[["", "}"]],
];

function CodePart() {
	const [done, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="code-block" className="box code">
			<div className="fx">
				<b data-s="File name" data-side="left">
					launch.ts
				</b>
				<span data-s="Language" data-side="top" className="dim">
					TypeScript
				</span>
				<button
					data-s="Copy button"
					data-side="right"
					type="button"
					className="btn sm gap"
					onClick={() => set(true)}
				>
					<Icon of={done ? "tick" : "copy"} size={14} />
					{done ? "Copied" : "Copy"}
				</button>
			</div>
			<div className="src">
				<div
					data-s="Line numbers"
					data-side="left"
					data-ay=".2"
					className="nos"
				>
					{CODE.map((_, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: they are the numbers
						<span key={i}>{i + 1}</span>
					))}
				</div>
				<pre>
					{CODE.map((line, i) => (
						<code
							// biome-ignore lint/suspicious/noArrayIndexKey: static list
							key={i}
							data-s={i === 0 ? "Code" : i === 4 ? "Marked line" : undefined}
							data-side="right"
						>
							{line.length
								? line.map(([kind, text]) => (
										<span key={text} data-k={kind}>
											{text}
										</span>
									))
								: " "}
						</code>
					))}
				</pre>
			</div>
		</div>
	);
}

function ComparePart() {
	const [at, set, ref] = useDrawn(50);
	return (
		<div
			ref={ref}
			data-p="before-after-slider"
			className="ba"
			data-ay=".25"
			style={{ "--at": `${at}%` } as React.CSSProperties}
		>
			<div data-s="After image" data-side="right" data-ay=".35">
				<Photo of="lastFlight" />
			</div>
			<div
				data-s="Before image"
				data-side="left"
				data-ax=".04"
				data-ay=".35"
				className="old"
			>
				<Photo of="lastFlight" />
			</div>
			<span data-s="Labels" data-side="left" className="tl">
				Before
			</span>
			<span className="tl r">After</span>
			<i data-s="Divider" data-side="top" data-ay=".04" className="cut" />
			<i data-s="Handle" data-side="bottom" className="grip">
				<Icon of="left" size={13} />
				<Icon of="right" size={13} />
			</i>
			<input
				type="range"
				min="0"
				max="100"
				aria-label="How much of the old picture you see"
				value={at}
				onChange={(e) => set(Number(e.target.value))}
			/>
		</div>
	);
}

function MapPart() {
	const [{ zoom, open }, set, ref] = useDrawn({ zoom: 1, open: true });
	return (
		<div ref={ref} data-p="map" className="box mp" data-ay=".8">
			<svg
				viewBox="0 0 520 300"
				preserveAspectRatio="xMidYMid slice"
				aria-hidden="true"
				style={{ scale: String(zoom) }}
			>
				<path d="M0 0H520V300H0Z" fill="var(--pl-n1)" />
				<path
					d="M0 0H190Q150 70 176 130T120 236T150 300H0Z"
					fill="var(--pl-n2)"
				/>
				<path d="M330 30h120v78H330ZM230 210h92v64h-92Z" fill="var(--pl-at)" />
				<g fill="none" stroke="var(--pl-paper)" strokeLinecap="round">
					<path d="M206 -10Q176 90 214 170T190 310" strokeWidth="13" />
					<path d="M200 140L540 128M300 -10L318 134L290 310" strokeWidth="13" />
					<path
						d="M214 194L540 188M318 60H540M470 -10V310M392 130V310M206 60L304 62"
						strokeWidth="6"
					/>
				</g>
			</svg>
			<button
				data-s="Pin"
				data-side="left"
				type="button"
				className="pin"
				aria-label="Club house"
				aria-expanded={open}
				onClick={() => set({ zoom, open: !open })}
			>
				<svg viewBox="0 0 40 48" width="40" aria-hidden="true">
					<path
						d="M20 46S36 31 36 18A16 16 0 1 0 4 18C4 31 20 46 20 46Z"
						fill="var(--pl-a)"
						stroke="var(--sc-line)"
						strokeWidth="2.500"
					/>
					<circle cx="20" cy="18" r="6" fill="var(--pl-on-a)" />
				</svg>
			</button>
			{open ? (
				<div data-s="Place card" data-side="top" className="box pc">
					<b>Club house</b>
					<br />
					<small className="dim">4 Harbor Road, open until six</small>
				</div>
			) : null}
			<div className="zm">
				<button
					data-s="Locate button"
					data-side="right"
					type="button"
					aria-label="Where am I"
					onClick={() => set({ zoom: 1, open: true })}
				>
					<Icon of="aim" />
				</button>
				<div data-s="Zoom buttons" data-side="right">
					<button
						type="button"
						aria-label="Closer"
						onClick={() => set({ open, zoom: Math.min(2.2, zoom + 0.3) })}
					>
						<Icon of="plus" size={16} />
					</button>
					<button
						type="button"
						aria-label="Further away"
						onClick={() => set({ open, zoom: Math.max(1, zoom - 0.3) })}
					>
						<Icon of="minus" size={16} />
					</button>
				</div>
			</div>
			<small data-s="Scale" data-side="left" className="scl">
				{Math.round(200 / zoom)} m
			</small>
		</div>
	);
}

const ALBUM: [PhotoName, string][] = [
	["lowTide", "North beach, a little after six"],
	["fort", "A box kite over the old walls"],
	["launch", "Waiting for the wind to come back"],
	["clubDay", "Four kites up, none tangled"],
	["reel", "Sixty turns of line, wound by hand"],
	["lastFlight", "One more before dark"],
];

function LightboxPart() {
	const [shot, setShot] = React.useState(0);
	const step = (n: number) => setShot((shot + n + ALBUM.length) % ALBUM.length);
	const [open, setOpen, root] = usePanel({
		reset: () => setShot(0),
		onKey: (key) => {
			if (key === "ArrowLeft") step(-1);
			if (key === "ArrowRight") step(1);
		},
	});
	return (
		<div
			ref={root}
			data-p="lightbox"
			className="win lb-win"
			data-ax=".168"
			data-ay=".34"
		>
			<div className="under wall" inert={open}>
				{ALBUM.map(([of, name], i) => (
					<button
						key={of}
						// Behind the open viewer it can hardly be seen, so not named then.
						data-s={!open && i === shot ? "Trigger" : undefined}
						data-back={i === shot ? "" : undefined}
						type="button"
						aria-label={`Open photo: ${name}`}
						aria-haspopup="dialog"
						onClick={() => {
							setShot(i);
							setOpen(true);
						}}
					>
						<Photo of={of} />
					</button>
				))}
			</div>
			<div className="over" data-closed={open ? undefined : ""}>
				<i
					data-s="Overlay"
					data-side="right"
					data-ax=".985"
					data-ay=".28"
					className="veil full"
				/>
				{/* The whole layer is the dialog, but the veil takes the clicks. */}
				<div
					className="viewer"
					role="dialog"
					aria-label="Photo viewer"
					tabIndex={-1}
				>
					<div data-s="Media" className="media">
						<Photo of={ALBUM[shot][0]} />
					</div>
					<span data-s="Counter" className="ctr" aria-live="polite">
						{shot + 1} of {ALBUM.length}
					</span>
					<button
						data-s="Close"
						data-enter=""
						type="button"
						aria-label="Close"
						className="x"
						onClick={() => setOpen(false)}
					>
						<Icon of="cross" size={16} />
					</button>
					<button
						data-s="Previous"
						type="button"
						aria-label="Previous photo"
						className="ar l"
						onClick={() => step(-1)}
					>
						<Icon of="left" size={22} />
					</button>
					<button
						data-s="Next"
						type="button"
						aria-label="Next photo"
						className="ar r"
						onClick={() => step(1)}
					>
						<Icon of="right" size={22} />
					</button>
					<span data-s="Caption" className="cap">
						{ALBUM[shot][1]}
					</span>
				</div>
			</div>
		</div>
	);
}

const FIRST_MESSAGES = [
	{ id: 0, who: "Ines", text: "The wind looks good for Saturday." },
	{ id: 1, who: "Jonas", text: "I can bring the big reel." },
	{ id: 2, who: "", text: "Great, I have spare gloves." },
];

function Chat() {
	const [messages, setMessages] = React.useState(FIRST_MESSAGES);
	const [draft, setDraft] = React.useState("");
	const log = React.useRef<HTMLDivElement>(null);
	const ref = useOnVisit(() => {
		setMessages(FIRST_MESSAGES);
		setDraft("");
	});
	// biome-ignore lint/correctness/useExhaustiveDependencies: with every new message
	React.useLayoutEffect(() => {
		if (log.current) log.current.scrollTop = log.current.scrollHeight;
	}, [messages]);
	return (
		<div ref={ref} data-p="chat" data-ax=".985" data-ay=".075" className="ch">
			<div data-s="Header" data-side="right" className="hd">
				<b>Club day chat</b>
				<span className="dim">Ines, Jonas, Ruth and you</span>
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
				{messages.map(({ id, who, text }) => (
					<div
						key={id}
						data-s={id === 1 ? "Message" : undefined}
						data-side="left"
						data-ax=".04"
						data-ay=".18"
						className={who ? "msg" : "msg mine"}
					>
						{who ? (
							<span
								data-s={id ? undefined : "MessageAvatar"}
								data-side="left"
								className="av"
								aria-hidden="true"
							>
								{who[0]}
							</span>
						) : null}
						<div>
							{who ? (
								<b data-s={id ? undefined : "MessageHeader"} data-side="left">
									{who}
								</b>
							) : (
								<span className="hid">You</span>
							)}
							<p data-s={id === 2 ? "Bubble" : undefined} data-side="right">
								{text}
							</p>
						</div>
					</div>
				))}
			</div>
			<form
				data-s="Composer"
				data-side="left"
				data-ax=".03"
				data-ay=".5"
				className="wr"
				onSubmit={(e) => {
					e.preventDefault();
					const text = draft.trim();
					if (!text) return;
					setMessages([...messages, { id: messages.length, who: "", text }]);
					setDraft("");
				}}
			>
				<input
					aria-label="Message"
					placeholder="Write a message"
					autoComplete="off"
					value={draft}
					onChange={(e) => setDraft(e.target.value)}
				/>
				<button
					data-s="Send button"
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

function ReasoningPart() {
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

type Remark = { id: number; who: string; when: string; text: string };
const REMARKS: Remark[] = [
	{
		id: 1,
		who: "Li Wei",
		when: "2 hours ago",
		text: "Yes, but keep the tail.",
	},
];

function CommentsPart() {
	const [state, set, ref] = useDrawn({
		likes: 4,
		liked: false,
		draft: "",
		replies: REMARKS,
	});
	const field = React.useRef<HTMLInputElement>(null);
	const { liked, likes, draft, replies } = state;
	/** Only the newest two are drawn, so the last number is the count. */
	const last = replies[replies.length - 1].id;
	return (
		<div ref={ref} data-p="comment-thread" className="box cmt" data-ax="1">
			<div data-s="Header" data-side="left" className="fx">
				<b className="big">Comments</b>
				<span className="dim">{last + 1}</span>
			</div>
			<div data-s="Comment" data-side="right" data-ay=".4" className="cm">
				<span
					data-s="Avatar"
					data-side="left"
					className="av"
					aria-hidden="true"
				>
					AS
				</span>
				<div>
					<p>
						<span data-s="Author" data-side="top" data-ax=".8">
							<b>Ana Silva</b> <span className="dim">3 hours ago</span>
						</span>
					</p>
					<p>Can a Gull fly with a shorter line on this hill?</p>
					<div className="fx acts">
						<button
							data-s="Like button"
							data-side="left"
							type="button"
							className="lk"
							aria-pressed={liked}
							aria-label={`Like, ${likes}`}
							onClick={() =>
								set({
									...state,
									liked: !liked,
									likes: likes + (liked ? -1 : 1),
								})
							}
						>
							<Icon of="heart" size={15} /> {likes}
						</button>
						<button
							data-s="Reply button"
							data-side="right"
							type="button"
							className="lk"
							onClick={() => field.current?.focus()}
						>
							<Icon of="reply" size={15} /> Reply
						</button>
					</div>
				</div>
			</div>
			<div data-s="Thread line" data-side="left" data-ax="0" className="th">
				{replies.map(({ id, who, when, text }, i) => (
					<div
						key={id}
						data-s={i ? undefined : "Reply"}
						data-side="right"
						className="cm"
					>
						<span className="av" data-tint={i + 1} aria-hidden="true">
							{who === "You" ? "MO" : "LW"}
						</span>
						<div>
							<p>
								<b>{who}</b> <span className="dim">{when}</span>
							</p>
							<p>{text}</p>
						</div>
					</div>
				))}
				<form
					data-s="Reply box"
					data-side="right"
					className="fx"
					onSubmit={(e) => {
						e.preventDefault();
						const text = draft.trim();
						if (!text) return;
						set({
							...state,
							draft: "",
							replies: [
								...replies,
								{ id: last + 1, who: "You", when: "just now", text },
							].slice(-2),
						});
					}}
				>
					<span className="fld">
						<input
							ref={field}
							aria-label="Reply to Ana"
							placeholder="Reply to Ana"
							autoComplete="off"
							value={draft}
							onChange={(e) => set({ ...state, draft: e.target.value })}
						/>
					</span>
					<button type="submit" className="btn go" disabled={!draft.trim()}>
						Reply
					</button>
				</form>
			</div>
		</div>
	);
}

type Step = {
	id: number;
	x: number;
	y: number;
	icon: "wind" | "calendar" | "chat" | "clock";
	kind: string;
	name: string;
};
const STEP_W = 206;
const STEPS: Step[] = [
	{ id: 0, x: 24, y: 104, icon: "wind", kind: "When", name: "Wind over 8 mph" },
	{
		id: 1,
		x: 318,
		y: 104,
		icon: "calendar",
		kind: "If",
		name: "It is a weekend",
	},
	{ id: 2, x: 622, y: 36, icon: "chat", kind: "Then", name: "Text the club" },
	{
		id: 3,
		x: 622,
		y: 176,
		icon: "clock",
		kind: "Else",
		name: "Wait for Saturday",
	},
];
const WIRES = [
	[0, 1],
	[1, 2],
	[1, 3],
];

function NodeEditorPart() {
	const [{ steps, wires, hot }, set, ref] = useDrawn({
		steps: STEPS,
		wires: WIRES,
		hot: 1,
	});
	const board = React.useRef<HTMLDivElement>(null);
	const grab = React.useRef<{ id: number; dx: number; dy: number } | null>(
		null,
	);
	/** Where the pointer is on the board, which can be drawn at any size. */
	const spot = (e: React.PointerEvent) => {
		const el = board.current;
		if (!el) return [0, 0];
		const box = el.getBoundingClientRect();
		const k = box.width / el.offsetWidth || 1;
		return [(e.clientX - box.left) / k, (e.clientY - box.top) / k];
	};
	const move = (id: number, x: number, y: number) => {
		const el = board.current;
		const w = (el?.offsetWidth ?? 860) - STEP_W - 14;
		const h = (el?.offsetHeight ?? 290) - 78;
		set({
			steps: steps.map((s) =>
				s.id === id
					? {
							...s,
							x: Math.max(14, Math.min(w, x)),
							y: Math.max(14, Math.min(h, y)),
						}
					: s,
			),
			wires,
			hot: id,
		});
	};
	const add = (icon: Step["icon"], kind: string, name: string) => {
		const id = steps.length;
		const n = id - STEPS.length;
		set({
			steps: [
				...steps,
				{ id, x: 300 + n * 30, y: 210 - n * 24, icon, kind, name },
			],
			wires: [...wires, [0, id]],
			hot: id,
		});
	};
	return (
		<div ref={ref} data-p="node-editor" className="box ned" data-ay=".3">
			<div data-s="Step list" data-side="left" className="pal">
				<b>Add a step</b>
				{(
					[
						["chat", "Then", "Text someone"],
						["clock", "Then", "Wait an hour"],
						["calendar", "If", "It is a holiday"],
					] as const
				).map(([icon, kind, name]) => (
					<button
						key={name}
						type="button"
						disabled={steps.length > 6}
						onClick={() => add(icon, kind, name)}
					>
						<Icon of={icon} size={16} /> {name}
					</button>
				))}
			</div>
			<div
				ref={board}
				data-s="Canvas"
				data-side="top"
				data-ax=".5"
				data-ay=".04"
				className="brd"
			>
				<svg aria-hidden="true">
					{wires.map(([a, b], i) => {
						const [from, to] = [steps[a], steps[b]];
						const [x0, y0] = [from.x + STEP_W, from.y + 32];
						const [x1, y1] = [to.x, to.y + 32];
						const m = Math.max(34, Math.abs(x1 - x0) / 2);
						return (
							<path
								key={`${a}-${b}`}
								data-s={i === 0 ? "Connection" : undefined}
								data-side="bottom"
								data-on={a === hot || b === hot ? "" : undefined}
								d={`M${x0} ${y0}C${x0 + m} ${y0} ${x1 - m} ${y1} ${x1} ${y1}`}
							/>
						);
					})}
				</svg>
				{steps.map(({ id, x, y, icon, kind, name }) => (
					<button
						key={id}
						data-s={id === 2 ? "Node" : undefined}
						data-side="right"
						type="button"
						className="nd"
						style={{ left: x, top: y, width: STEP_W }}
						aria-label={`${kind} ${name}. Move it with the arrow keys`}
						data-on={id === hot ? "" : undefined}
						onKeyDown={(e) => {
							const by = {
								ArrowLeft: [-14, 0],
								ArrowRight: [14, 0],
								ArrowUp: [0, -14],
								ArrowDown: [0, 14],
							}[e.key];
							if (!by) return;
							e.preventDefault();
							move(id, x + by[0], y + by[1]);
						}}
						onPointerDown={(e) => {
							const [px, py] = spot(e);
							grab.current = { id, dx: px - x, dy: py - y };
							e.currentTarget.setPointerCapture(e.pointerId);
						}}
						onPointerMove={(e) => {
							const held = grab.current;
							if (held?.id !== id) return;
							const [px, py] = spot(e);
							move(id, px - held.dx, py - held.dy);
						}}
						onPointerUp={(e) => {
							grab.current = null;
							// Tells the labelled page that something moved.
							e.currentTarget.dispatchEvent(
								new Event("input", { bubbles: true }),
							);
						}}
						onPointerCancel={() => {
							grab.current = null;
						}}
					>
						<i className="ic">
							<Icon of={icon} size={18} />
						</i>
						<span>
							<small
								data-s={id === 2 ? "Node type" : undefined}
								data-side="top"
							>
								{kind}
							</small>
							<b>{name}</b>
						</span>
						{id ? <i className="pt" /> : null}
						<i
							data-s={id === 1 ? "Port" : undefined}
							data-side="bottom"
							className="pt out"
						/>
					</button>
				))}
			</div>
		</div>
	);
}

export function Content() {
	return (
		<div className="sc bn bn-cont">
			<Tile at="1/1/2/8">
				<VideoPart />
			</Tile>
			<Tile at="1/8/2/13">
				<GalleryPart />
			</Tile>
			<Tile at="2/1/3/8">
				<LightboxPart />
			</Tile>
			<Tile at="2/8/3/13">
				<Chat />
			</Tile>
			<Tile at="3/1/4/6">
				<AudioPart />
			</Tile>
			<Tile at="3/6/4/13">
				<CodePart />
			</Tile>
			<Tile at="4/1/5/7">
				<ComparePart />
			</Tile>
			<Tile at="4/7/5/13">
				<MapPart />
			</Tile>
			<Tile at="5/1/6/6">
				<ReasoningPart />
			</Tile>
			<Tile at="5/6/6/13">
				<CommentsPart />
			</Tile>
			<Tile at="6/1/7/13">
				<NodeEditorPart />
			</Tile>
		</div>
	);
}
