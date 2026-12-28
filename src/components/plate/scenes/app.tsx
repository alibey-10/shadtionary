import * as React from "react";
import { Kite } from "./kite";
import { useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import { usePanel } from "./use-panel";
import "./app.css";

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
	<svg viewBox="0 0 20 20" width={size} aria-hidden="true">
		<path d={d} />
	</svg>
);
const CROSS = "M5 5l10 10M15 5L5 15";
const TICK = "M4 10.5l4 4 8-9";
const PHOTOS = "M3 4h14v12H3ZM3 13l4-4 3.5 3.5L13 10l4 4M12.5 7.5h.01";
const DAYS = "M3 5h14v12H3ZM3 9h14M7 2.5V6M13 2.5V6";
const PEOPLE =
	"M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 17c0-6 11-6 11 0M13 3.8a3 3 0 0 1 0 5.4M15 12.2c2 .6 3 2.3 3 4.8";
const WIND = "M2 8h9.5a2.7 2.7 0 1 0-2.6-3.5M2 12h13a2.5 2.5 0 1 1-2.4 3.3";
const FIND = "M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12M13.5 13.5L18 18";
const PIN = "M10 18c4-4.5 6-7.4 6-10A6 6 0 0 0 4 8c0 2.6 2 5.5 6 10M10 8h.01";

/** Maya, as small as people are drawn in an app. */
const Portrait = () => (
	<svg viewBox="0 0 48 48" className="pic" aria-hidden="true">
		<g>
			<path d="M0 0h48v48H0Z" fill="var(--pl-at)" />
			<path
				d="M12 40V21c0-16 24-16 24 0v19Z"
				fill="var(--pl-ink)"
				strokeLinejoin="round"
			/>
			<path d="M20 28h8v10h-8Z" fill="var(--pl-n1)" />
			<path
				d="M6 48c1-10 8-12 14-13q4 4 8 0c6 1 13 3 14 13Z"
				fill="var(--pl-a)"
			/>
			<path d="M16.5 20c0-9 15-9 15 0 0 14-15 14-15 0Z" fill="var(--pl-n1)" />
			<path
				d="M16 21c1-6 6-5 9-9 1 5 6 5 7 9 2-15-18-15-16 0Z"
				fill="var(--pl-ink)"
			/>
		</g>
	</svg>
);

const LINKS = [
	["Home", "M3 9.5L10 3l7 6.5V17h-5v-5H8v5H3Z"],
	["Club days", DAYS],
	["Photos", PHOTOS],
	["Members", PEOPLE],
	["Wind", WIND],
];
const PLACES = ["Castle hill", "North beach"];

function Sidebar() {
	const [at, setAt] = React.useState("Club days");
	const [narrow, setNarrow] = React.useState(false);
	const ref = useOnVisit(() => {
		setAt("Club days");
		setNarrow(false);
	});
	const link = ([name, d]: string[]) => (
		<li key={name}>
			<button
				data-s={name === "Club days" ? "SidebarMenuButton" : undefined}
				data-side="right"
				type="button"
				aria-current={at === name ? "page" : undefined}
				onClick={() => setAt(name)}
			>
				<Icon d={d} />
				<span className="tx">{name}</span>
			</button>
			{name === "Photos" ? (
				<span data-s="SidebarMenuBadge" className="mb">
					<span data-p="badge" data-ax=".5" data-ay="-.04" className="bdg">
						<i data-s="Dot" data-side="bottom" data-ay="1.2" />
						<b data-s="Count" data-side="top">
							3
						</b>
						<span data-s="Text" data-side="bottom">
							new
						</span>
					</span>
				</span>
			) : null}
		</li>
	);
	return (
		<div className="slot">
			<div
				ref={ref}
				data-p="sidebar"
				data-ax=".045"
				data-ay=".075"
				data-narrow={narrow ? "" : undefined}
				className="sb"
			>
				<div data-s="SidebarHeader" data-side="left" className="hd">
					<svg
						viewBox="-80 -106 160 204"
						width="22"
						className="mark"
						aria-hidden="true"
					>
						<Kite tail={0} />
					</svg>
					<span className="brand tx">Updraft</span>
					<button
						data-s="SidebarTrigger"
						data-side="right"
						type="button"
						aria-label="Sidebar"
						aria-expanded={!narrow}
						className="sq"
						onClick={() => setNarrow(!narrow)}
					>
						<Icon d="M3 4h14v12H3ZM8 4v12" />
					</button>
				</div>
				<nav aria-label="Club">
					<b
						data-s={narrow ? undefined : "SidebarGroupLabel"}
						data-side="left"
						className="gl tx"
					>
						Club
					</b>
					<ul>{LINKS.map(link)}</ul>
					<b className="gl tx">Places</b>
					<ul>{PLACES.map((name) => link([name, PIN]))}</ul>
				</nav>
				<div data-s="SidebarFooter" data-side="left" className="ft">
					<span
						data-p="avatar"
						data-ax=".04"
						data-ay=".5"
						className="av me"
						role="img"
						aria-label="Maya, online"
					>
						<span data-s="AvatarImage" data-side="left" className="im">
							<Portrait />
						</span>
						<i data-s="AvatarBadge" data-side="right" />
					</span>
					<span className="tx">
						<b>Maya Lindqvist</b>
						<br />
						Your account
					</span>
				</div>
			</div>
		</div>
	);
}

function SearchBar() {
	const [text, setText] = React.useState("North beach");
	const input = React.useRef<HTMLInputElement>(null);
	const ref = useOnVisit(() => setText("North beach"));
	const clear = () => {
		setText("");
		input.current?.focus();
	};
	return (
		<div
			ref={ref}
			data-p="search-bar"
			data-ax=".99"
			data-ay=".5"
			className="se"
		>
			{/* biome-ignore lint/a11y/useSemanticElements: `search` is too new for older browsers */}
			<form role="search" onSubmit={(e) => e.preventDefault()}>
				<span data-s="Icon">
					<Icon d={FIND} />
				</span>
				<input
					ref={input}
					data-s="Input"
					type="search"
					aria-label="Search photos and members"
					placeholder="Search photos and members"
					autoComplete="off"
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={(e) => {
						if (e.key !== "Escape" || !text) return;
						// Only the box is emptied; the plate stays zoomed in.
						e.preventDefault();
						clear();
					}}
				/>
				{text ? (
					<button
						data-s="Clear button"
						type="button"
						aria-label="Clear"
						className="sq"
						onClick={clear}
					>
						<Icon d={CROSS} size={17} />
					</button>
				) : null}
				<button data-s="Search button" type="submit" className="sm">
					Search
				</button>
			</form>
		</div>
	);
}

type Command = { name: string; d: string; keys?: string; also?: string };
const COMMANDS: [string, Command[]][] = [
	[
		"Go to",
		[
			{ name: "Club days", d: DAYS, keys: "⌘D", also: "calendar dates" },
			{ name: "Photos", d: PHOTOS, keys: "⌘P", also: "pictures album" },
			{ name: "Members", d: PEOPLE, keys: "⌘M", also: "people" },
		],
	],
	[
		"Do",
		[
			{ name: "Invite a member", d: "M10 4v12M4 10h12", also: "add new" },
			{
				name: "Switch to dark mode",
				d: "M16.5 12A7 7 0 0 1 8 3.5 7 7 0 1 0 16.5 12Z",
				also: "night theme light",
			},
		],
	],
];

function CommandPalette() {
	const id = React.useId();
	const [query, setQuery] = React.useState("");
	const [active, setActive] = React.useState(0);
	const [done, setDone] = React.useState("");
	const start = () => {
		setQuery("");
		setActive(0);
		setDone("");
	};
	const [open, setOpen, root] = usePanel({ reset: start });
	const word = query.trim().toLowerCase();
	const groups = COMMANDS.map(
		([title, list]) =>
			[
				title,
				list.filter((c) => `${c.name} ${c.also}`.toLowerCase().includes(word)),
			] as const,
	).filter(([, list]) => list.length);
	const found = groups.flatMap(([, list]) => list);
	const run = (name: string) => {
		setDone(name);
		setOpen(false);
	};
	const reopen = () => {
		start();
		setOpen(true);
	};
	// The site has the same shortcut, so take it before it gets there.
	const onShortcut = React.useEffectEvent((e: KeyboardEvent) => {
		if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
		e.preventDefault();
		e.stopPropagation();
		if (open) setOpen(false);
		else reopen();
	});
	React.useEffect(() => {
		const el = root.current;
		if (!el) return;
		el.addEventListener("keydown", onShortcut);
		return () => el.removeEventListener("keydown", onShortcut);
	}, [root]);
	return (
		<div
			ref={root}
			data-p="command-palette"
			data-z="2"
			data-ax=".985"
			data-ay=".09"
			className="cp"
		>
			<div
				role="dialog"
				aria-label="Command palette"
				data-closed={open ? undefined : ""}
			>
				<div data-s="CommandInput" data-side="left" className="ci fr">
					<Icon d={FIND} />
					<input
						data-enter=""
						role="combobox"
						aria-label="Search pages and commands"
						aria-expanded={found.length > 0}
						aria-controls={`${id}list`}
						aria-autocomplete="list"
						aria-activedescendant={
							found[active] ? `${id}o${active}` : undefined
						}
						autoComplete="off"
						placeholder="Type a page or a command"
						value={query}
						onChange={(e) => {
							setQuery(e.target.value);
							setActive(0);
						}}
						onKeyDown={(e) => {
							const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
							if (by) {
								e.preventDefault();
								if (found.length)
									setActive((active + by + found.length) % found.length);
							} else if (e.key === "Enter" && found[active]) {
								e.preventDefault();
								run(found[active].name);
							}
						}}
					/>
				</div>
				<div
					data-s={found.length ? "CommandList" : undefined}
					data-side="right"
					data-ax=".985"
					data-ay=".55"
					id={`${id}list`}
					role="listbox"
					aria-label="Pages and commands"
					className="cl"
				>
					{groups.map(([title, list], g) => (
						// biome-ignore lint/a11y/useSemanticElements: a group of options, not of fields
						<div
							key={title}
							data-s={g ? undefined : "CommandGroup"}
							data-side="left"
							data-ax="0"
							data-ay=".13"
							role="group"
							aria-label={title}
						>
							<b className="gl">{title}</b>
							{list.map((c) => {
								const i = found.indexOf(c);
								return (
									// biome-ignore lint/a11y/useKeyWithClickEvents: the input owns the keyboard
									<div
										key={c.name}
										id={`${id}o${i}`}
										data-s={i === 1 ? "CommandItem" : undefined}
										data-side="left"
										role="option"
										tabIndex={-1}
										aria-selected={i === active}
										onPointerMove={() => setActive(i)}
										onPointerDown={(e) => e.preventDefault()}
										onClick={() => run(c.name)}
									>
										<Icon d={c.d} size={18} />
										{c.name}
										{c.keys ? (
											<kbd
												data-s={i === 0 ? "CommandShortcut" : undefined}
												data-side="right"
											>
												{c.keys}
											</kbd>
										) : null}
									</div>
								);
							})}
						</div>
					))}
				</div>
				{found.length ? null : (
					<output data-s="CommandEmpty" className="no">
						Nothing is called that.
					</output>
				)}
			</div>
			<div className="shut" data-closed={open ? "" : undefined}>
				<p>{done ? `You picked “${done}”.` : "The palette is closed."}</p>
				<button type="button" data-back="" onClick={reopen}>
					Open it again <kbd>⌘K</kbd>
				</button>
			</div>
		</div>
	);
}

const LIMIT = "Photos, up to 10 MB each";
const FIRST_FILES = [{ id: 0, name: "castle-hill-noon.jpg" }];

function FileUpload() {
	const [files, setFiles] = React.useState(FIRST_FILES);
	const [over, setOver] = React.useState(false);
	const input = React.useRef<HTMLInputElement>(null);
	const next = React.useRef(1);
	const ref = useOnVisit(() => {
		setFiles(FIRST_FILES);
		setOver(false);
	});
	// Only the names are used. Nothing is read or sent anywhere.
	const add = (list: FileList | null) => {
		const added = [...(list ?? [])].map(({ name }) => ({
			id: next.current++,
			name,
		}));
		setFiles((old) => [...added, ...old]);
	};
	return (
		<div
			ref={ref}
			data-p="file-upload"
			data-ax=".02"
			data-ay=".3"
			className="fu"
		>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: dropping is extra, the button does the same */}
			<div
				data-s="Dropzone"
				data-side="left"
				data-ax=".02"
				data-ay=".14"
				data-over={over ? "" : undefined}
				className="dz"
				onDragOver={(e) => {
					e.preventDefault();
					setOver(true);
				}}
				onDragLeave={(e) => {
					if (!e.currentTarget.contains(e.relatedTarget as Node))
						setOver(false);
				}}
				onDrop={(e) => {
					e.preventDefault();
					setOver(false);
					add(e.dataTransfer.files);
				}}
			>
				<span data-s="Icon" data-side="right">
					<Icon d="M10 13V3M5.5 7.5L10 3l4.5 4.5M3 13v4h14v-4" size={30} />
				</span>
				<b data-s="Instructions" data-side="right">
					{over ? "Let go to add them" : "Drop your photos here"}
				</b>
				<label data-s="Browse button" data-side="left">
					Choose files
					<input
						ref={input}
						type="file"
						accept="image/*"
						multiple
						onChange={(e) => {
							add(e.target.files);
							// So that the same file can be chosen again.
							e.target.value = "";
						}}
					/>
				</label>
				<span data-s="Hint" data-side="right" className="dim">
					{LIMIT}
				</span>
			</div>
			{files.length ? (
				<ul data-s="File list" data-side="left" aria-label="Chosen files">
					{files.map((file, i) => (
						<li key={file.id}>
							<Icon d={PHOTOS} />
							<span>{file.name}</span>
							<button
								data-s={i ? undefined : "Remove button"}
								data-side="right"
								type="button"
								aria-label={`Remove ${file.name}`}
								className="sq"
								onClick={() => {
									setFiles(files.filter((f) => f !== file));
									input.current?.focus({ preventScroll: true });
								}}
							>
								<Icon d={CROSS} size={17} />
							</button>
						</li>
					))}
				</ul>
			) : (
				<p className="dim none">No photos chosen yet.</p>
			)}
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
					<Icon d="M10 17V4M4.5 9.5L10 4l5.5 5.5" />
				</button>
			</form>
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
	const more = going ? "See you on Saturday at 10:00" : "Maybe next time";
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
					<Icon d={TICK} size={16} />
				</span>
				<div>
					<b data-s="Title">{title}</b>
					<span data-s="Description">{more}</span>
				</div>
				<button
					data-s="Action"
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
					className="sq"
					onClick={leave}
				>
					<Icon d={CROSS} size={17} />
				</button>
			</div>
		</div>
	);
}

export function App() {
	return (
		<div className="sc app">
			<Sidebar />
			<div className="main">
				<div className="top">
					<b>Club days</b>
					<SearchBar />
				</div>
				<div className="day">
					<h3>Castle hill club day</h3>
					<p>Saturday, 10:00 to 13:00</p>
					<ul>
						<li>
							<Icon d={WIND} /> 9 mph from the west
						</li>
						<li>
							<Icon d={PEOPLE} /> 12 people are coming
						</li>
						<li>
							<Icon d={PIN} /> Meet at the old gate
						</li>
					</ul>
				</div>
				<div className="shot">
					<Photo of="clubDay" />
					<CommandPalette />
				</div>
				<FileUpload />
				<div className="talk">
					<Chat />
					<Toast />
				</div>
			</div>
		</div>
	);
}
