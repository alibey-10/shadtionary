import * as React from "react";
import { Photo, type PhotoName } from "./photo";
import { usePanel } from "./use-panel";
import "./overlays.css";

const ALBUM: [PhotoName, string][] = [
	["lowTide", "North beach, a little after six"],
	["fort", "A box kite over the old walls"],
	["launch", "Waiting for the wind to come back"],
	["clubDay", "Four kites up, none tangled"],
	["reel", "Sixty turns of line, wound by hand"],
	["lastFlight", "One more before dark"],
];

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
						<Icon d={CROSS} />
					</button>
					<button
						data-s="Previous"
						type="button"
						aria-label="Previous photo"
						className="ar l"
						onClick={() => step(-1)}
					>
						<Icon d="M12 4L6 10l6 6" size={22} />
					</button>
					<button
						data-s="Next"
						type="button"
						aria-label="Next photo"
						className="ar r"
						onClick={() => step(1)}
					>
						<Icon d="M8 4l6 6-6 6" size={22} />
					</button>
					<span data-s="Caption" className="cap">
						{ALBUM[shot][1]}
					</span>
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

export function Overlays() {
	return (
		<div className="sc sc-over">
			<DialogPart />
			<SheetPart />
			<div className="col">
				<LightboxPart />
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
		</div>
	);
}
