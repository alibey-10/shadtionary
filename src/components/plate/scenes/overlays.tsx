import * as React from "react";
import { useDrawn } from "./bento";
import { escapeTo, useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import { usePanel } from "./use-panel";
import "./overlays.css";

const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
	<svg viewBox="0 0 20 20" width={size} aria-hidden="true">
		<path d={d} fill="none" stroke="currentColor" strokeWidth="2.4" />
	</svg>
);
const CROSS = "M4 4l12 12M16 4L4 16";
const TICK = "M3 10.5l5 5 9-11";

/** Mouse pointers, drawn so you can see what opened each panel. */
const Pointer = ({ hand = false }: { hand?: boolean }) => (
	<svg
		viewBox="0 0 24 28"
		width="24"
		className={hand ? "ptr hand" : "ptr"}
		aria-hidden="true"
	>
		<path
			d={
				hand
					? "M9 25.5c-2-3-5-6-6.600-9.400c-.8-1.700 1.300-3 2.600-1.600L8 17V4.200c0-2.500 3.500-2.500 3.500 0V11c.4-1.700 3.200-1.600 3.400.3c.6-1.400 3.100-1.200 3.300.7c.8-1.100 2.800-.7 2.800 1.200c0 5-.4 8.300-2.500 12.300Z"
					: "M3 2V22.500L8.200 17.600L11.600 25.500L15.500 23.800L12.100 16.100H19.200Z"
			}
			strokeWidth="2"
			strokeLinejoin="round"
		/>
	</svg>
);

function DialogPart() {
	const [gone, setGone] = React.useState(false);
	const [open, setOpen, root] = usePanel({ reset: () => setGone(false) });
	return (
		<div ref={root} data-p="dialog" className="win" data-ax=".17" data-ay=".55">
			<div className="under album" inert={open}>
				<div className="top">
					<b>{gone ? "Album deleted" : "Summer 2026"}</b>
					<button
						data-s="Trigger"
						data-back=""
						type="button"
						aria-haspopup={gone ? undefined : "dialog"}
						onClick={() => (gone ? setGone(false) : setOpen(true))}
					>
						{gone ? "Undo" : "Delete album"}
					</button>
				</div>
				{gone ? (
					<p className="none">48 photos deleted. You can still undo this.</p>
				) : (
					<>
						<Photo of="lowTide" />
						<Photo of="fort" />
						<Photo of="twoLines" />
						<Photo of="launch" />
						<Photo of="tails" />
						<Photo of="lastFlight" />
					</>
				)}
			</div>
			<div className="over" data-closed={open ? undefined : ""}>
				<i
					data-s="Overlay"
					data-side="left"
					data-ax=".07"
					data-ay=".84"
					className="veil"
				/>
				<div
					data-s="Content"
					className="dlg"
					role="dialog"
					aria-label="Delete this album?"
					tabIndex={-1}
				>
					<div data-s="Header" data-side="right" data-ax=".99" data-ay=".72">
						<b data-s="Title" data-side="left">
							Delete this album?
						</b>
						<p data-s="Description" data-side="left">
							It holds 48 photos from four club days.
						</p>
					</div>
					<div data-s="Footer" className="fo">
						<button type="button" data-enter="" onClick={() => setOpen(false)}>
							Keep it
						</button>
						<button
							type="button"
							className="go"
							onClick={() => {
								setGone(true);
								setOpen(false);
							}}
						>
							Delete album
						</button>
					</div>
					<button
						data-s="Close"
						type="button"
						aria-label="Close"
						className="x"
						onClick={() => setOpen(false)}
					>
						<Icon d={CROSS} />
					</button>
				</div>
			</div>
		</div>
	);
}

const SHOWS: [string, number][] = [
	["By day", 34],
	["At night", 14],
];

function SheetPart() {
	const [picked, setPicked] = React.useState([true, false]);
	const [shown, setShown] = React.useState(picked);
	const count = (on: boolean[]) =>
		SHOWS.reduce((sum, [, n], i) => sum + (on[i] ? n : 0), 0);
	const start = () => {
		setPicked([true, false]);
		setShown([true, false]);
	};
	const [open, setOpen, root] = usePanel({ reset: start });
	return (
		<div
			ref={root}
			data-p="sheet"
			className="win site"
			data-ax=".981"
			data-ay=".5"
		>
			<div className="bar">
				<i />
				<i />
				<i />
				<span>updraft.example/photos</span>
			</div>
			<div className="view">
				<div className="under photos" inert={open}>
					<div className="top">
						<button
							data-s="SheetTrigger"
							data-side="left"
							data-back=""
							type="button"
							aria-haspopup="dialog"
							onClick={() => setOpen(true)}
						>
							Filter
						</button>
						<b>{count(shown)} photos</b>
					</div>
					<Photo of="clubDay" />
					<Photo of="nightKite" />
					<Photo of="lowTide" />
					<Photo of="fort" />
					<Photo of="closeUp" />
					<Photo of="firstLight" />
				</div>
				<div className="over" data-closed={open ? undefined : ""}>
					<i
						data-s="SheetOverlay"
						data-side="left"
						data-ax=".08"
						data-ay=".8"
						className="veil"
					/>
					<div
						data-s="SheetContent"
						data-side="left"
						data-ax=".035"
						data-ay=".5"
						className="side"
						role="dialog"
						aria-label="Filter photos"
						tabIndex={-1}
					>
						<div
							data-s="SheetHeader"
							data-side="right"
							data-ax="1.02"
							data-ay=".62"
						>
							<b data-s="SheetTitle" data-side="left">
								Filter photos
							</b>
							<p
								data-s="SheetDescription"
								data-side="right"
								data-ax="1.03"
								data-ay=".56"
							>
								Show only what you pick.
							</p>
						</div>
						<div className="opts">
							{SHOWS.map(([name, n], i) => (
								<label key={name} className="opt">
									<input
										type="checkbox"
										checked={picked[i]}
										onChange={() =>
											setPicked(picked.map((on, j) => (i === j ? !on : on)))
										}
									/>
									<i>{picked[i] ? <Icon d={TICK} size={13} /> : null}</i>
									{name}
									<span>{n}</span>
								</label>
							))}
						</div>
						<div data-s="SheetFooter" data-side="right" className="fo">
							<button type="button" onClick={() => setPicked([true, true])}>
								Reset
							</button>
							<button
								type="button"
								className="go"
								data-enter=""
								onClick={() => {
									setShown(picked);
									setOpen(false);
								}}
							>
								Show {count(picked)}
							</button>
						</div>
						<button
							data-s="SheetClose"
							type="button"
							aria-label="Close"
							className="x"
							onClick={() => setOpen(false)}
						>
							<Icon d={CROSS} />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

function HoverCardPart() {
	return (
		<div className="post">
			<div data-p="hover-card" className="hc" data-ax=".024" data-ay=".68">
				<p>
					<span data-s="HoverCardTrigger" className="who">
						@jonas
					</span>{" "}
					took this on June 9
					<Pointer hand />
				</p>
				<div data-s="HoverCardContent" className="card">
					<span className="face">JM</span>
					<div>
						<b>Jonas Meyer</b>
						<p>Flies at dawn, mostly alone.</p>
						<p className="meta">312 photos, joined 2021</p>
					</div>
				</div>
			</div>
			<Photo of="firstLight" />
		</div>
	);
}

function PopoverPart() {
	const [copied, setCopied] = React.useState(false);
	const [open, setOpen, root] = usePanel({ reset: () => setCopied(false) });
	return (
		<div
			ref={root}
			data-p="popover"
			className="po"
			data-ax=".967"
			data-ay=".55"
		>
			<button
				data-s="PopoverTrigger"
				data-back=""
				type="button"
				className="trg"
				aria-haspopup="dialog"
				aria-expanded={open}
				onClick={() => {
					setOpen(!open);
					setCopied(false);
				}}
			>
				Share
			</button>
			<div
				data-s="PopoverContent"
				className="pop"
				role="dialog"
				aria-label="Share photo"
				tabIndex={-1}
				data-closed={open ? undefined : ""}
			>
				<b data-s="PopoverTitle">Share photo</b>
				<p data-s="PopoverDescription">Anyone with the link can see it.</p>
				<div className="link">updraft.example/82</div>
				<button
					type="button"
					className="go"
					data-enter=""
					onClick={() => setCopied(true)}
				>
					{copied ? "Copied" : "Copy link"}
				</button>
				<button
					data-s="PopoverClose"
					type="button"
					aria-label="Close"
					className="x"
					onClick={() => setOpen(false)}
				>
					<Icon d={CROSS} size={15} />
				</button>
			</div>
		</div>
	);
}

function TooltipPart() {
	const id = React.useId();
	return (
		<div data-p="tooltip" className="tip">
			<button
				data-s="TooltipTrigger"
				type="button"
				className="q"
				aria-label="Save photo"
				aria-describedby={id}
			>
				<Icon d="M5 3h10v14l-5-3.6L5 17Z" />
			</button>
			<span data-s="TooltipContent" id={id} role="tooltip" className="bub">
				Save photo
				<i data-s="Arrow" data-side="bottom" data-ax=".16" data-ay=".84" />
			</span>
			<Pointer hand />
		</div>
	);
}

function ContextMenuPart() {
	const [place, setPlace] = React.useState(true);
	const [open, setOpen, root] = usePanel({ reset: () => setPlace(true) });
	const close = () => setOpen(false);
	return (
		<div
			ref={root}
			data-p="context-menu"
			className="cm"
			data-ax=".962"
			data-ay=".53"
		>
			<button
				data-s="Trigger"
				data-side="right"
				data-ax=".965"
				data-ay=".2"
				data-back=""
				type="button"
				className="tr"
				aria-label="Photo. Right-click to open its menu."
				aria-haspopup="menu"
				aria-expanded={open}
				onClick={() => setOpen(true)}
				onContextMenu={(e) => {
					e.preventDefault();
					setOpen(true);
				}}
			>
				<Photo of="clubDay" />
			</button>
			<div
				data-s="Content"
				className="menu"
				role="menu"
				aria-label="Photo"
				data-closed={open ? undefined : ""}
			>
				<button type="button" role="menuitem" data-enter="" onClick={close}>
					Copy <kbd data-s="Shortcut">⌘C</kbd>
				</button>
				<button data-s="Item" type="button" role="menuitem" onClick={close}>
					Download
				</button>
				<button data-s="Sub" type="button" role="menuitem" onClick={close}>
					Move to <Icon d="M7 4l6 6-6 6" size={13} />
				</button>
				<hr data-s="Separator" />
				<button
					data-s="Checkbox item"
					type="button"
					role="menuitemcheckbox"
					aria-checked={place}
					onClick={() => setPlace(!place)}
				>
					Show place {place ? <Icon d={TICK} size={14} /> : null}
				</button>
			</div>
			<Pointer />
		</div>
	);
}

function DrawerPart() {
	const [album, setAlbum] = React.useState("Summer 2026");
	const [open, setOpen, root] = usePanel({
		reset: () => setAlbum("Summer 2026"),
	});
	return (
		<div
			ref={root}
			data-p="drawer"
			className="phone"
			data-ax=".92"
			data-ay=".565"
		>
			<div className="scr">
				<div className="under" inert={open}>
					<Photo of="closeUp" />
					<div className="acts">
						<b>Every seam</b>
						<button
							data-s="DrawerTrigger"
							data-back=""
							type="button"
							aria-haspopup="dialog"
							onClick={() => setOpen(true)}
						>
							Add to album
						</button>
					</div>
					<Photo of="reel" />
				</div>
				<div className="over" data-closed={open ? undefined : ""}>
					<i data-s="DrawerOverlay" className="veil" />
					<div
						data-s="DrawerContent"
						className="dr"
						role="dialog"
						aria-label="Add to an album"
						tabIndex={-1}
					>
						<i className="grab" />
						<div data-s="DrawerHeader" data-side="right">
							<b data-s="DrawerTitle">Add to an album</b>
							<p data-s="DrawerDescription" data-side="left">
								Pick one of yours.
							</p>
						</div>
						{["Summer 2026", "Club days", "Best of Ruth"].map((a) => (
							<button
								key={a}
								type="button"
								className="row pick"
								data-enter={a === "Summer 2026" ? "" : undefined}
								aria-pressed={album === a}
								onClick={() => setAlbum(a)}
							>
								{a} {album === a ? <Icon d={TICK} size={16} /> : null}
							</button>
						))}
						<div data-s="DrawerFooter" data-side="right" className="fo">
							<button
								data-s="DrawerClose"
								type="button"
								onClick={() => setOpen(false)}
							>
								Cancel
							</button>
							<button
								type="button"
								className="go"
								onClick={() => setOpen(false)}
							>
								Add
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

function AlertDialogPart() {
	const [open, setOpen, root] = usePanel();
	const [gone, setGone] = React.useState(false);
	return (
		<div
			ref={root}
			data-p="alert-dialog"
			className="win ad"
			data-ax=".168"
			data-ay=".5"
		>
			<div className="under acct" inert={open}>
				<b>{gone ? "Account closed" : "Your account"}</b>
				<p>mia@updraft.example</p>
				<button
					data-s="Trigger"
					data-side="left"
					data-back=""
					type="button"
					aria-haspopup="dialog"
					onClick={() => {
						setGone(false);
						setOpen(true);
					}}
				>
					{gone ? "Start again" : "Close account"}
				</button>
			</div>
			<div className="over" data-closed={open ? undefined : ""}>
				{/* Not a `.veil`, which would close it: this one has to be answered. */}
				<i data-s="Overlay" data-side="right" data-ay=".07" className="dark" />
				<div
					className="dlg"
					role="alertdialog"
					aria-label="Close your account?"
					tabIndex={-1}
				>
					<b data-s="Title" data-side="left">
						Close your account?
					</b>
					<p data-s="Description" data-side="right">
						All 86 flights are deleted. Nobody can bring them back.
					</p>
					<div className="fo">
						<button
							data-s="Cancel button"
							data-side="left"
							type="button"
							data-enter=""
							onClick={() => setOpen(false)}
						>
							Cancel
						</button>
						<button
							data-s="Action button"
							data-side="right"
							type="button"
							className="go"
							onClick={() => {
								setGone(true);
								setOpen(false);
							}}
						>
							Close account
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

const TOUR = [
	["Add a kite", "Start here. A photo and a name are enough."],
	["Find a spot", "The map shows where the wind is good."],
	["Your flights", "Every flight you log ends up in here."],
];

function TourPart() {
	const [step, setStep] = React.useState(0);
	const [open, setOpen, root] = usePanel({ reset: () => setStep(0) });
	const last = step === TOUR.length - 1;
	return (
		<div
			ref={root}
			data-p="product-tour"
			className="win tour"
			data-ax=".975"
			data-ay=".97"
		>
			<div className="under tl-bar" inert={open}>
				{TOUR.map(([name]) => (
					<span key={name}>
						<Icon d="M10 3v14M3 10h14" size={14} />
						<i />
					</span>
				))}
				<div className="tl-ph">
					<Photo of="firstLight" />
				</div>
				<button data-back="" type="button" onClick={() => setOpen(true)}>
					Show me around
				</button>
			</div>
			<div className="over" data-closed={open ? undefined : ""}>
				<i data-s="Overlay" data-side="right" data-ay=".9" className="dark" />
				<i
					data-s="Spotlight"
					data-side="left"
					className="lit"
					style={{ left: 14 + step * 104 }}
				/>
				<div
					data-s="Popover"
					data-side="left"
					data-ay=".8"
					className="tour-tip"
					role="dialog"
					aria-label={TOUR[step][0]}
					tabIndex={-1}
				>
					<u style={{ left: 40 + step * 104 }} />
					<b>{TOUR[step][0]}</b>
					<p>{TOUR[step][1]}</p>
					<div>
						<span data-s="Step counter" data-side="bottom">
							{step + 1} of {TOUR.length}
						</span>
						<button
							data-s="Skip button"
							data-side="bottom"
							type="button"
							onClick={() => setOpen(false)}
						>
							Skip
						</button>
						<button
							data-s="Next button"
							data-side="right"
							data-enter=""
							type="button"
							className="go"
							onClick={() => (last ? setOpen(false) : setStep(step + 1))}
						>
							{last ? "Done" : "Next"}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

function ActionSheetPart() {
	const [open, setOpen, ref] = useDrawn(true);
	return (
		<div
			ref={ref}
			data-p="action-sheet"
			className="ash"
			data-ax=".97"
			data-ay=".06"
		>
			<button
				type="button"
				className="shot"
				aria-label="Open the actions"
				onClick={() => setOpen(true)}
			>
				<Photo of="launch" />
			</button>
			<div data-off={open ? undefined : ""}>
				<button
					data-s="Overlay"
					data-side="left"
					data-ay=".12"
					type="button"
					className="veil"
					aria-label="Close"
					onClick={() => setOpen(false)}
				/>
				<div className="sheet">
					<div className="stack">
						<small data-s="Title" className="dim">
							1 photo
						</small>
						<button data-s="Action button" data-side="right" type="button">
							Share
						</button>
						<button type="button">Copy</button>
						<button
							data-s="Destructive action"
							data-side="left"
							type="button"
							className="red"
						>
							Delete
						</button>
					</div>
					<button
						data-s="Cancel button"
						data-side="right"
						type="button"
						className="stack"
						onClick={() => setOpen(false)}
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	);
}

const FLIGHTS = [
	["Kestrel", "North beach, 42 min"],
	["Gull", "Castle hill, 31 min"],
	["Pocket", "Airfield, 24 min"],
	["Kestrel", "Reservoir, 20 min"],
];

function MenuPart() {
	const [open, setOpen] = React.useState(true);
	const trigger = React.useRef<HTMLButtonElement>(null);
	const root = useOnVisit(() => setOpen(true));
	const items = () => [
		...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []),
	];
	const press = () => {
		trigger.current?.focus();
		trigger.current?.click();
	};
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the menu items
		<div
			data-p="dropdown-menu"
			data-z="2"
			data-ax="0"
			data-ay=".6"
			className="dd"
			ref={root}
			onKeyDown={(e) => {
				if (open) escapeTo(e, trigger.current);
				const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
				if (!by) return;
				e.preventDefault();
				if (!open) press();
				const all = items();
				const at = all.indexOf(document.activeElement as HTMLElement);
				requestAnimationFrame(() =>
					all[at < 0 ? 0 : (at + by + all.length) % all.length].focus(),
				);
			}}
		>
			<button
				ref={trigger}
				data-s="Trigger"
				type="button"
				aria-label="Actions for this flight"
				aria-haspopup="menu"
				aria-expanded={open}
				onClick={() => setOpen(!open)}
			>
				<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
					<path
						d="M3.5 10h.01M10 10h.01M16.5 10h.01"
						stroke="currentColor"
						strokeWidth="3.6"
						strokeLinecap="round"
					/>
				</svg>
			</button>
			<div
				data-s="Content"
				data-side="left"
				data-ay=".74"
				role="menu"
				data-shut={open ? undefined : ""}
			>
				<span data-s="Label" data-side="left">
					This flight
				</span>
				<button
					data-s="Item"
					data-side="left"
					type="button"
					role="menuitem"
					onClick={press}
				>
					Edit <kbd data-s="Shortcut">E</kbd>
				</button>
				<button type="button" role="menuitem" onClick={press}>
					Share <kbd>S</kbd>
				</button>
				<hr data-s="Separator" data-side="right" />
				<button type="button" role="menuitem" onClick={press}>
					Delete <kbd>D</kbd>
				</button>
			</div>
		</div>
	);
}

export function Overlays() {
	return (
		<div className="sc sc-over">
			<DialogPart />
			<SheetPart />
			<div className="col">
				<AlertDialogPart />
				<HoverCardPart />
			</div>
			<div className="pair">
				<DrawerPart />
				<div className="col">
					<ContextMenuPart />
					<TooltipPart />
					<PopoverPart />
				</div>
			</div>
			<div className="trio">
				<div className="flog">
					{FLIGHTS.map(([kite, text]) => (
						<p key={text}>
							<b>{kite}</b>
							<br />
							{text}
						</p>
					))}
					<MenuPart />
				</div>
				<TourPart />
				<ActionSheetPart />
			</div>
		</div>
	);
}
