import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import { usePanel } from "./use-panel";
import "./feedback.css";

const ALERTS = [
	["info", "Free lessons on Saturday", "Bring any kite. We have spare gloves."],
	[
		"warn",
		"Strong wind after four",
		"Gusts up to 38 mph. Take in the big kites.",
	],
] as const;

function AlertPart() {
	const [shown, set, ref] = useDrawn([true, true]);
	return (
		<div ref={ref} className="als">
			{ALERTS.map(([icon, title, text], i) => (
				// biome-ignore lint/a11y/useSemanticElements: an <output> may not hold blocks
				<div
					key={title}
					data-p={i ? "alert" : undefined}
					data-ax="0"
					data-ay=".5"
					role="status"
					className="box al"
					data-loud={i ? "" : undefined}
				>
					{shown[i] ? (
						<>
							<Icon
								data-s={i ? "Icon" : undefined}
								data-side="left"
								of={icon}
								size={22}
							/>
							<div>
								<b data-s={i ? "AlertTitle" : undefined} data-side="top">
									{title}
								</b>
								<p
									data-s={i ? "AlertDescription" : undefined}
									data-side="bottom"
								>
									{text}
								</p>
							</div>
						</>
					) : (
						<p className="dim">Closed. It comes back when something changes.</p>
					)}
					<button
						data-s={i ? "AlertAction" : undefined}
						data-side="right"
						type="button"
						className="btn sm gap"
						onClick={() => set(shown.map((on, j) => (i === j ? !on : on)))}
					>
						{shown[i] ? "Got it" : "Show"}
					</button>
				</div>
			))}
		</div>
	);
}

function BadgePart() {
	return (
		<div className="bdgs">
			<div data-p="badge" className="fx" data-ay=".5">
				<span data-s="Badge" data-side="left" className="bd hot">
					<i data-s="Dot" data-side="top" />
					<b data-s="Count" data-side="bottom">
						3
					</b>
					<span data-s="Text" data-side="top">
						new
					</span>
				</span>
				<span className="bd calm">
					<Icon data-s="Icon" data-side="bottom" of="tick" size={12} />
					Paid
				</span>
				<span className="bd edge">Draft</span>
			</div>
			<div className="fx">
				<span className="bd">Members</span>
				<span className="bd dark">Sold out</span>
				<span className="bd edge">
					<i /> Live
				</span>
			</div>
		</div>
	);
}

const NEWS: [string, string, string, boolean][] = [
	["MO", "Mia and 3 others liked your photo", "5 min ago", true],
	["LW", "Li Wei asked you to fly on Sunday", "2 hours ago", true],
	["UP", "Strong wind at Castle hill tomorrow", "Yesterday", false],
];

function NewsPart() {
	const [read, setRead] = React.useState(false);
	const [open, setOpen, root] = usePanel({ reset: () => setRead(false) });
	return (
		<div ref={root} data-p="notification-center" className="news" data-ay=".5">
			<button
				data-s="Bell button"
				data-side="left"
				data-back=""
				type="button"
				className="bell"
				aria-label="Notifications"
				aria-expanded={open}
				onClick={() => setOpen(!open)}
			>
				<Icon of="bell" size={22} />
				{read ? null : (
					<i data-s="Unread count" data-side="right">
						2
					</i>
				)}
			</button>
			<div className="pan" data-closed={open ? undefined : ""}>
				<div className="nh">
					<b>Notifications</b>
					<button
						data-s="Read all button"
						data-side="right"
						data-enter=""
						type="button"
						onClick={() => setRead(true)}
					>
						Mark all read
					</button>
				</div>
				{NEWS.map(([who, what, when, isNew], i) => (
					<div
						key={who}
						data-s={i === 1 ? "Notification" : undefined}
						data-side="left"
						className="ni"
					>
						<i>{who}</i>
						<span>
							{what}
							<br />
							<small>{when}</small>
						</span>
						{isNew && !read ? (
							<u data-s={i ? undefined : "Unread dot"} data-side="right" />
						) : null}
					</div>
				))}
				<button
					data-s="Settings link"
					data-side="right"
					type="button"
					className="ns"
				>
					Choose what you hear about
				</button>
			</div>
		</div>
	);
}

/** How long a toast stays, in ms. */
const STAY = 5000;

function Toast() {
	const [going, setGoing] = React.useState(true);
	const [open, setOpen] = React.useState(true);
	/** Whether the visitor called it, so that it also leaves by itself. */
	const [own, setOwn] = React.useState(0);
	const [held, setHeld] = React.useState(false);
	const trigger = React.useRef<HTMLButtonElement>(null);
	const ref = useOnVisit(() => {
		setGoing(true);
		setOpen(true);
		setOwn(0);
		setHeld(false);
	});
	// Every press counts `own` up, which starts the time again.
	React.useEffect(() => {
		if (!own || !open || held) return;
		const id = setTimeout(() => setOpen(false), STAY);
		return () => clearTimeout(id);
	}, [own, open, held]);
	const toggle = () => {
		setGoing(!going);
		setOpen(true);
		setOwn(own + 1);
	};
	const leave = () => {
		setOpen(false);
		setHeld(false);
		trigger.current?.focus({ preventScroll: true });
	};
	const title = going ? "You are on the list" : "You are off the list";
	const more = going ? "See you on Saturday" : "Maybe next time";
	return (
		<div
			ref={ref}
			data-p="toast"
			data-z="2"
			data-ax=".99"
			data-ay=".5"
			className="ts"
		>
			<button
				ref={trigger}
				data-s="Trigger"
				type="button"
				className="tr"
				onClick={toggle}
			>
				{going ? "Leave the list" : "Count me in"}
			</button>
			{/* Read out without taking the focus; the toast itself comes and goes. */}
			<output className="hid">{own && open ? `${title}. ${more}.` : ""}</output>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: it waits while it is pointed at */}
			<div
				data-s="Toast"
				data-side="top"
				data-ax=".55"
				data-ay=".02"
				data-gone={open ? undefined : ""}
				className="toast"
				onPointerEnter={() => setHeld(true)}
				onPointerLeave={() => setHeld(false)}
				onFocus={() => setHeld(true)}
				onBlur={() => setHeld(false)}
			>
				<span data-s="Icon" className="ok">
					<Icon of="tick" size={16} />
				</span>
				<div>
					<b data-s="Title">{title}</b>
					<span data-s="Description">{more}</span>
				</div>
				<button
					data-s="Action button"
					type="button"
					onClick={() => {
						setGoing(!going);
						leave();
					}}
				>
					Undo
				</button>
				<button
					data-s="Close button"
					type="button"
					aria-label="Close"
					className="ib"
					onClick={leave}
				>
					<Icon of="cross" size={17} />
				</button>
			</div>
		</div>
	);
}

function SpinnerPart() {
	return (
		<output data-p="spinner" className="spn">
			<svg
				data-s="Circle"
				data-side="top"
				data-ax=".5"
				data-ay="0"
				viewBox="0 0 28 28"
				width="26"
				aria-hidden="true"
			>
				<circle cx="14" cy="14" r="11" />
				<path className="arc" d="M14 3A11 11 0 0 1 25 14" />
			</svg>
			<span data-s="Label" data-side="bottom">
				Looking up the wind
			</span>
		</output>
	);
}

const SENT = 62;

function ProgressPart() {
	const id = React.useId();
	const [value, setValue] = React.useState(SENT);
	const [running, setRunning] = React.useState(false);
	const ref = useOnVisit(() => {
		setRunning(false);
		setValue(SENT);
	});
	React.useEffect(() => {
		if (!running) return;
		// Without motion it still counts, only in a few large steps.
		const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const step = calm ? 24 : 1;
		const timer = setInterval(
			() => setValue((now) => Math.min(100, now + step)),
			calm ? 1000 : 45,
		);
		return () => clearInterval(timer);
	}, [running]);
	const done = value === 100;
	React.useEffect(() => {
		if (done) setRunning(false);
	}, [done]);
	return (
		<div ref={ref} data-p="progress-bar" className="prg">
			<div className="fx sp">
				<b data-s="ProgressLabel" id={id}>
					{done ? "Photo uploaded" : "Uploading photo"}
				</b>
				<span data-s="ProgressValue">{value}%</span>
			</div>
			<div
				data-s="ProgressTrack"
				data-side="right"
				data-ax=".97"
				data-ay=".5"
				className="trk"
				role="progressbar"
				aria-labelledby={id}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={value}
			>
				<i
					data-s="ProgressIndicator"
					data-side="left"
					data-ax="0"
					data-ay=".5"
					style={{ width: `${value}%` }}
				/>
			</div>
			<div className="fx sp">
				<span>{((value * 5) / 100).toFixed(1)} of 5 MB</span>
				<button
					type="button"
					className="lnk"
					onClick={() => {
						setValue(4);
						setRunning(true);
					}}
				>
					Start again
				</button>
			</div>
		</div>
	);
}

function SkeletonPart() {
	return (
		<output data-p="skeleton" className="skl" aria-label="Loading flights">
			<i data-s="Block" className="blk" />
			{[0, 1].map((row) => (
				<span key={row} className="rw">
					<i data-s="Circle" className="cir" />
					<span>
						<i data-s="Line" className="ln" />
						<i className="ln short" />
					</span>
				</span>
			))}
		</output>
	);
}

function EmptyPart() {
	const [full, setFull] = React.useState(false);
	const ref = useOnVisit(() => setFull(false));
	return (
		<div
			ref={ref}
			data-p="empty-state"
			className="emp"
			data-ax="1"
			data-ay=".5"
		>
			{full ? (
				<div className="first">
					<Photo of="firstLight" />
				</div>
			) : (
				<svg
					data-s="EmptyMedia"
					viewBox="0 0 64 48"
					width="58"
					aria-hidden="true"
				>
					<rect x="2" y="2" width="60" height="44" rx="7" />
					<path d="M37 8L48 18L33 32L28 15ZM37 8L33 32M28 15L48 18" />
					<path d="M33 32Q22 31 24 37T12 41" />
				</svg>
			)}
			<div aria-live="polite">
				<b data-s={full ? undefined : "EmptyTitle"}>
					{full ? "Your first photo" : "No photos yet"}
				</b>
				<p data-s={full ? undefined : "EmptyDescription"}>
					{full
						? "Taken at dawn, North beach."
						: "Your kite photos will show up here."}
				</p>
			</div>
			<div data-s={full ? undefined : "EmptyContent"}>
				<button type="button" onClick={() => setFull(!full)}>
					{full ? "Take it out" : "Add a photo"}
				</button>
			</div>
		</div>
	);
}

export function Feedback() {
	return (
		<div className="sc bn bn-feed">
			<Tile at="1/1/2/8">
				<AlertPart />
			</Tile>
			<Tile at="1/8/2/13">
				<BadgePart />
			</Tile>
			<Tile at="2/1/5/7">
				<NewsPart />
			</Tile>
			<Tile at="2/7/3/13">
				<Toast />
			</Tile>
			<Tile at="3/7/4/13">
				<ProgressPart />
			</Tile>
			<Tile at="4/7/5/13">
				<SpinnerPart />
			</Tile>
			<Tile at="5/1/6/7">
				<SkeletonPart />
			</Tile>
			<Tile at="5/7/6/13">
				<EmptyPart />
			</Tile>
		</div>
	);
}
