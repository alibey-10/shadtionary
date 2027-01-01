import * as React from "react";
import { Avatar, Icon, Tile, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import "./app-layout.css";

const GO = [
	["home", "Home"],
	["pin", "Spots"],
	["clock", "Flights"],
	["person", "Members"],
] as const;

function ShellPart() {
	const [{ slim, at }, set, ref] = useDrawn({ slim: false, at: "Spots" });
	return (
		<div
			ref={ref}
			data-p="app-shell"
			className="box sh"
			data-slim={slim ? "" : undefined}
		>
			<div data-s="Header" data-side="right" className="fx top">
				<button
					data-s="Workspace switch"
					data-side="left"
					type="button"
					className="fx ws"
				>
					<i /> <span>Updraft</span> <Icon of="down" size={12} />
				</button>
				<span className="fx find dim">
					<Icon of="search" size={15} /> Search
				</span>
				<Avatar of="MO" />
			</div>
			<div
				data-s="Sidebar"
				data-in="sidebar"
				data-side="left"
				data-ay=".45"
				className="sd"
			>
				{GO.map(([icon, name]) => (
					<button
						key={name}
						data-in-s={name === "Spots" ? "SidebarMenuButton" : undefined}
						data-side="right"
						type="button"
						aria-label={name}
						data-on={name === at ? "" : undefined}
						onClick={() => set({ slim, at: name })}
					>
						<Icon of={icon} size={17} />
						<span>{name}</span>
					</button>
				))}
				<button
					data-s="Collapse button"
					data-in-s="SidebarTrigger"
					data-side="left"
					type="button"
					className="col"
					aria-label={slim ? "Make the menu wide" : "Make the menu narrow"}
					onClick={() => set({ slim: !slim, at })}
				>
					<Icon of="side" size={17} />
					<span>Collapse</span>
				</button>
			</div>
			<div data-s="Content area" data-side="right" className="ct">
				<b className="big">{at}</b>
				<div>
					<span>
						<Photo of="lowTide" />
					</span>
					<span>
						<Photo of="fort" />
					</span>
				</div>
				<i />
				<i />
				<i />
			</div>
		</div>
	);
}

const MAIL = [
	{
		who: "Li Wei",
		sign: "LW",
		about: "Your box kite is ready",
		text: "The spar was cracked near the joint. I put in a new one and sewed the corner again. Try it in a light wind first.",
		at: "9:12",
		seen: true,
	},
	{
		who: "Jonas Berg",
		sign: "JB",
		about: "Van on Saturday?",
		text: "I can drive if somebody else brings the reels. We should leave at eight to get a good place.",
		at: "8:40",
		seen: false,
	},
	{
		who: "Club office",
		sign: "UP",
		about: "Beach permit",
		text: "The town said yes. We may fly on the north beach every Sunday until October.",
		at: "Mon",
		seen: false,
	},
	{
		who: "Ana Silva",
		sign: "AS",
		about: "Photos from June",
		text: "All 48 are in the album now. The one with four kites is my favorite.",
		at: "Sun",
		seen: true,
	},
];

function ListDetailPart() {
	const [{ at, seen }, set, ref] = useDrawn({ at: 0, seen: [0, 3] });
	const mail = MAIL[at];
	return (
		<div ref={ref} data-p="list-detail" className="box ld">
			<div data-s="List pane" data-side="left" data-ay=".9">
				{MAIL.map((m, i) => (
					<button
						key={m.who}
						data-s={i === at ? "Selected item" : undefined}
						data-side="left"
						type="button"
						data-on={i === at ? "" : undefined}
						onClick={() => set({ at: i, seen: [...seen, i] })}
					>
						<b>{m.who}</b>
						<small className="dim">{m.at}</small>
						<span>{m.about}</span>
						{seen.includes(i) ? null : (
							<i
								data-s={i === 1 ? "Unread mark" : undefined}
								data-side="left"
							/>
						)}
					</button>
				))}
			</div>
			<div data-s="Detail pane" data-side="right" data-ay=".6" className="dt">
				<div className="fx">
					<Avatar of={mail.sign} tint={at % 3} />
					<b>{mail.who}</b>
				</div>
				<b className="big">{mail.about}</b>
				<p>{mail.text}</p>
				<div data-s="Detail actions" data-side="right" className="fx">
					<button type="button" className="btn go">
						<Icon of="reply" size={15} /> Reply
					</button>
					<button type="button" className="btn" aria-label="Delete">
						<Icon of="trash" size={16} />
					</button>
				</div>
			</div>
		</div>
	);
}

const PARTS = ["Overview", "Flights", "Photos", "Repairs"];

function PageHeaderPart() {
	const [tab, setTab, ref] = useDrawn("Overview");
	return (
		<div ref={ref} data-p="page-header" className="box hd">
			<div
				data-s="Path"
				data-in="breadcrumb"
				data-side="top"
				className="fx dim pt"
			>
				<span data-in-s="Link" data-side="left">
					Kites
				</span>
				<Icon of="right" size={11} data-in-s="Separator" data-side="top" />
				<span>Deltas</span>
			</div>
			<div className="fx">
				<b data-s="Title" data-side="left">
					Delta 160
				</b>
				<span data-s="Status" data-side="top" className="ok">
					Ready to fly
				</span>
				<div data-s="Actions" data-side="right" className="fx gap">
					<button type="button" className="btn">
						Edit
					</button>
					<button type="button" className="btn go">
						Log a flight
					</button>
				</div>
			</div>
			<p data-s="Meta line" data-side="left" className="dim">
				Built by Li Wei, last flown on Sunday
			</p>
			<div data-s="Tab row" data-side="bottom" className="tabs">
				{PARTS.map((name) => (
					<button
						key={name}
						type="button"
						aria-pressed={name === tab}
						onClick={() => setTab(name)}
					>
						{name}
					</button>
				))}
			</div>
		</div>
	);
}

function PanelsPart() {
	const [wide, set, ref] = useDrawn(42);
	const limit = (n: number) => Math.min(72, Math.max(24, n));
	return (
		<div
			ref={ref}
			data-p="resizable-panels"
			className="box rz"
			style={{ gridTemplateColumns: `${wide}% 16px 1fr` }}
		>
			<div data-s="Panel" data-side="left">
				<code>
					<em>kite</em> {"{"}
					<br />
					{"  "}tail: <b>long</b>;<br />
					{"  "}color: <b>ember</b>;<br />
					{"}"}
				</code>
			</div>
			{/* biome-ignore lint/a11y/useSemanticElements: a rule cannot be dragged */}
			<div
				data-s="Handle"
				data-side="top"
				role="separator"
				tabIndex={0}
				aria-label="Width of the code"
				aria-orientation="vertical"
				aria-valuemin={24}
				aria-valuemax={72}
				aria-valuenow={Math.round(wide)}
				className="hnd"
				onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
				onPointerMove={(e) => {
					const box = e.currentTarget.parentElement?.getBoundingClientRect();
					if (e.buttons && box)
						set(limit(((e.clientX - box.x) / box.width) * 100));
				}}
				onDoubleClick={() => set(42)}
				onKeyDown={(e) => {
					const by = { ArrowLeft: -4, ArrowRight: 4 }[e.key];
					if (!by) return;
					e.preventDefault();
					set(limit(wide + by));
				}}
			>
				<i data-s="Grip" data-side="bottom" />
			</div>
			<div className="see">
				<Photo of="lowTide" />
			</div>
		</div>
	);
}

function CardPart() {
	const [saved, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="card" className="box crd" data-ay=".6">
			<div data-s="Media" data-side="right" data-ay=".4" className="shot">
				<Photo of="closeUp" />
			</div>
			<div data-s="Header" data-side="right" data-ax=".9" className="ch">
				<div>
					<b data-s="Title" data-side="left" className="big">
						Kestrel
					</b>
					<p data-s="Description" data-side="left" className="dim">
						Delta, 160 cm
					</p>
				</div>
				<button
					data-s="Action"
					data-side="right"
					type="button"
					className="ib gap"
					aria-label={saved ? "Take off your list" : "Add to your list"}
					aria-pressed={saved}
					onClick={() => set(!saved)}
				>
					<Icon of="heart" />
				</button>
			</div>
			<p data-s="Content" data-side="left">
				Fast, light, and happy in a strong wind. Not for a first flight.
			</p>
			<div data-s="Footer" data-side="right" className="fx cf">
				<span className="dim">70 flights</span>
				<button type="button" className="btn sm gap">
					Fly it
				</button>
			</div>
		</div>
	);
}

const ASKED = [
	[
		"What do I need for a first flight?",
		"A steady wind, an open field and a friend who holds the kite. The club lends you the rest.",
	],
	[
		"May I fly on any beach?",
		"Most of them, outside the bathing season. The map shows where you need to ask first.",
	],
	[
		"How strong is too strong?",
		"Go home at 25 mph. If the line hurts in your hand, it was time an hour ago.",
	],
];

function AccordionPart() {
	const id = React.useId();
	const [at, set, ref] = useDrawn(0);
	return (
		<div
			ref={ref}
			data-p="accordion"
			className="box acc"
			data-ax="0"
			data-ay=".6"
		>
			{ASKED.map(([question, answer], i) => (
				<React.Fragment key={question}>
					{i ? (
						<i
							data-s={i === 2 ? "Divider" : undefined}
							data-side="right"
							data-ax=".95"
						/>
					) : null}
					<div
						data-s={i === 1 ? "Item" : undefined}
						data-side="left"
						data-ax=".02"
					>
						<button
							data-s={i ? undefined : "Trigger"}
							data-side="left"
							data-ax=".03"
							type="button"
							aria-expanded={i === at}
							aria-controls={id + i}
							onClick={() => set(i === at ? -1 : i)}
						>
							{question}
							<Icon
								data-s={i ? undefined : "Indicator"}
								data-side="right"
								of={i === at ? "minus" : "plus"}
								size={16}
								className="gap"
							/>
						</button>
						<p
							data-s={i === at ? "Content / Panel" : undefined}
							data-side="right"
							data-ax=".9"
							id={id + i}
							hidden={i !== at}
						>
							{answer}
						</p>
					</div>
				</React.Fragment>
			))}
		</div>
	);
}

function DividerPart() {
	return (
		<div data-p="divider" className="dv" data-ay=".4">
			<button type="button" className="btn go">
				Log in
			</button>
			<div data-s="Line" data-side="left" data-ax=".12" className="ln">
				<i />
				<span data-s="Label" data-side="right">
					or
				</span>
				<i />
			</div>
			<button type="button" className="btn">
				Email me a link
			</button>
			<p className="fx dim">
				Help <i data-s="Vertical line" data-side="right" className="vr" />
				Privacy <i className="vr" />
				Terms
			</p>
		</div>
	);
}

const RULES = [
	["Look up first", "No power lines, no trees, no planes."],
	["Keep your distance", "Two line lengths from the next kite."],
	["Wear gloves", "A tight line cuts like a knife."],
	["Never in a storm", "Land when you hear thunder."],
	["Let children go first", "Hold the line together with them."],
	["Pack up well", "Leave no line on the beach."],
	["Ask for help", "Someone from the club is always there."],
];

/**
 * How far a box is scrolled, as shares of its length: where the thumb starts
 * and how long it is. The page scrolls the box itself; this only draws it.
 */
function useThumb(size: number, side: "y" | "x") {
	const box = React.useRef<HTMLElement>(null);
	const [at, setAt] = React.useState({ from: 0, size });
	const look = React.useCallback(() => {
		const el = box.current;
		if (!el) return;
		const [pos, all, seen] =
			side === "y"
				? [el.scrollTop, el.scrollHeight, el.clientHeight]
				: [el.scrollLeft, el.scrollWidth, el.clientWidth];
		if (all) setAt({ from: pos / all, size: seen / all });
	}, [side]);
	React.useLayoutEffect(look, [look]);
	const pull = {
		onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
			e.preventDefault();
			e.currentTarget.setPointerCapture(e.pointerId);
			drag(e, true);
		},
		onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
			if (e.buttons) drag(e);
		},
	};
	const hold = React.useRef(0);
	/** The middle of the thumb goes where the pointer is, or stays under it. */
	const drag = (e: React.PointerEvent<HTMLElement>, start = false) => {
		const el = box.current;
		if (!el) return;
		const track = e.currentTarget.getBoundingClientRect();
		const p =
			side === "y"
				? (e.clientY - track.top) / track.height
				: (e.clientX - track.left) / track.width;
		if (start) {
			const inside = p >= at.from && p <= at.from + at.size;
			hold.current = inside ? p - at.from : at.size / 2;
		}
		const to = p - hold.current;
		if (side === "y") el.scrollTop = to * el.scrollHeight;
		else el.scrollLeft = to * el.scrollWidth;
	};
	return { box, at, look, pull };
}

function ScrollbarPart() {
	const down = useThumb(0.5, "y");
	const along = useThumb(0.6, "x");
	const ref = useOnVisit(() => {
		if (down.box.current) down.box.current.scrollTop = 0;
		if (along.box.current) along.box.current.scrollLeft = 0;
	});
	const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
	return (
		<div
			ref={ref}
			data-p="scrollbar"
			className="sbr"
			data-ax=".003"
			data-ay=".5"
		>
			<div className="box dn">
				<section
					ref={down.box}
					data-s="Content"
					data-side="left"
					data-ay=".3"
					aria-label="Rules of the beach"
					// biome-ignore lint/a11y/noNoninteractiveTabindex: to scroll it with the keyboard
					tabIndex={0}
					onScroll={down.look}
				>
					{RULES.map(([rule, why]) => (
						<p key={rule}>
							<b>{rule}</b>
							<br />
							<span className="dim">{why}</span>
						</p>
					))}
				</section>
				<div
					data-s="Track"
					data-side="bottom"
					data-ay=".9"
					className="trk"
					aria-hidden="true"
					{...down.pull}
				>
					<i
						data-s="Thumb"
						data-side="top"
						data-ay=".4"
						style={{ top: pct(down.at.from), height: pct(down.at.size) }}
					/>
				</div>
			</div>
			<div className="box al">
				<section
					ref={along.box}
					aria-label="Photos of the day"
					// biome-ignore lint/a11y/noNoninteractiveTabindex: to scroll it with the keyboard
					tabIndex={0}
					onScroll={along.look}
				>
					{(
						["clubDay", "launch", "closeUp", "nightKite", "tails"] as const
					).map((photo) => (
						<span key={photo}>
							<Photo of={photo} />
						</span>
					))}
				</section>
				<div
					data-s="Horizontal scrollbar"
					data-side="right"
					data-ax=".96"
					className="trk"
					aria-hidden="true"
					{...along.pull}
				>
					<i style={{ left: pct(along.at.from), width: pct(along.at.size) }} />
				</div>
			</div>
		</div>
	);
}

export function AppLayout() {
	return (
		<div className="sc bn bn-lay">
			<Tile at="1/1/2/7">
				<ShellPart />
			</Tile>
			<Tile at="1/7/2/13">
				<ListDetailPart />
			</Tile>
			<Tile at="2/1/3/9">
				<PageHeaderPart />
			</Tile>
			<Tile at="3/1/4/9">
				<PanelsPart />
			</Tile>
			<Tile at="2/9/4/13">
				<CardPart />
			</Tile>
			<Tile at="4/1/5/8">
				<AccordionPart />
			</Tile>
			<Tile at="4/8/5/13">
				<DividerPart />
			</Tile>
			<Tile at="5/1/6/13">
				<ScrollbarPart />
			</Tile>
		</div>
	);
}
