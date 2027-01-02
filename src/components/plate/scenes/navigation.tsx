import * as React from "react";
import { type ICONS, Icon, Portrait, Tile, useDrawn } from "./bento";
import { Kite } from "./kite";
import { escapeTo, useOnVisit } from "./on-visit";
import { Photo, type PhotoName } from "./photo";
import { usePanel } from "./use-panel";
import "./navigation.css";

const SITE = ["Spots", "Club days", "Photos", "Shop"];

function NavBarPart() {
	const [at, set, ref] = useDrawn("Spots");
	return (
		<div ref={ref} data-p="navbar" className="box nb" data-ay=".5">
			<b data-s="Logo" data-side="left" className="logo">
				Updraft
			</b>
			<nav data-s="Nav links" data-side="top" data-ax=".9" aria-label="Site">
				{SITE.map((name, i) => (
					<button
						key={name}
						data-s={i === 1 ? "Nav link" : undefined}
						data-side="bottom"
						type="button"
						aria-current={name === at ? "page" : undefined}
						onClick={() => set(name)}
					>
						{name}
					</button>
				))}
			</nav>
			<button type="button" className="btn gap">
				Log in
			</button>
			<button
				data-s="CTA button"
				data-side="right"
				type="button"
				className="btn go"
			>
				Join the club
			</button>
		</div>
	);
}

const SPOT: [string, string, PhotoName][] = [
	["Wind", "Steady from the west, 12 mph until six", "fort"],
	["Photos", "48 from this summer, four of them yours", "lowTide"],
	["Rules", "Keep 50 meters away from the old walls", "launch"],
];

function TabsPart() {
	const id = React.useId();
	const [at, set, ref] = useDrawn(0);
	const [name, text, photo] = SPOT[at];
	return (
		<div ref={ref} data-p="tabs" className="box tbs" data-ax="1" data-ay=".7">
			<div
				data-s="List"
				data-side="right"
				data-ax=".985"
				role="tablist"
				aria-label="Castle hill"
				className="tl"
			>
				{SPOT.map(([tab], i) => (
					<button
						key={tab}
						data-s={i === 1 ? "Trigger" : undefined}
						data-side="top"
						type="button"
						role="tab"
						aria-selected={i === at}
						aria-controls={id}
						tabIndex={i === at ? 0 : -1}
						onClick={() => set(i)}
						onKeyDown={(e) => {
							const by = { ArrowLeft: 2, ArrowRight: 1 }[e.key];
							if (!by) return;
							e.preventDefault();
							const next = (at + by) % SPOT.length;
							set(next);
							(
								e.currentTarget.parentElement?.children[next] as HTMLElement
							).focus();
						}}
					>
						{tab}
						{i === at ? <i data-s="Indicator" data-side="left" /> : null}
					</button>
				))}
			</div>
			<div
				data-s="Content"
				data-side="left"
				data-ay=".8"
				id={id}
				role="tabpanel"
				aria-label={name}
				className="fx tc"
			>
				<span className="shot">
					<Photo of={photo} />
				</span>
				<div>
					<b className="big">Castle hill</b>
					<p>{text}</p>
				</div>
			</div>
		</div>
	);
}

const TRAIL = ["Home", "Kites", "Deltas"];

function BreadcrumbPart() {
	const [all, set, ref] = useDrawn(false);
	return (
		<div ref={ref} className="bare">
			<nav data-p="breadcrumb" aria-label="Where you are" className="fx crumb">
				<span data-s="Item" data-side="top" data-ax=".2" data-ay=".1">
					<button type="button" className="lk">
						{TRAIL[0]}
					</button>
				</span>
				<Icon
					data-s="Separator"
					data-side="bottom"
					of="right"
					size={12}
					className="dim"
				/>
				{all ? (
					<button type="button" className="lk">
						{TRAIL[1]}
					</button>
				) : (
					<button
						data-s="Ellipsis"
						data-side="top"
						type="button"
						className="ib"
						aria-label="Show the steps in between"
						onClick={() => set(true)}
					>
						<Icon of="dots" size={18} />
					</button>
				)}
				<Icon of="right" size={12} className="dim" />
				<button data-s="Link" data-side="bottom" type="button" className="lk">
					{TRAIL[2]}
				</button>
				<Icon of="right" size={12} className="dim" />
				<b data-s="Page" data-side="right" aria-current="page">
					Delta 160
				</b>
			</nav>
		</div>
	);
}

const LAST = 12;

function PaginationPart() {
	const [at, set, ref] = useDrawn(2);
	const from = Math.min(Math.max(1, at - 1), LAST - 3);
	return (
		<div ref={ref}>
			<nav data-p="pagination" aria-label="Pages of photos" className="fx pgn">
				<button
					data-s="PaginationPrevious"
					data-side="left"
					type="button"
					className="ib"
					aria-label="Page before"
					disabled={at === 1}
					onClick={() => set(at - 1)}
				>
					<Icon of="left" size={15} />
				</button>
				{[from, from + 1, from + 2].map((n, i) => (
					<button
						key={n}
						data-s={
							n === at ? "Current page" : i === 2 ? "PaginationLink" : undefined
						}
						data-side={n === at ? "top" : "bottom"}
						type="button"
						className="ib"
						aria-current={n === at ? "page" : undefined}
						data-on={n === at ? "" : undefined}
						onClick={() => set(n)}
					>
						{n}
					</button>
				))}
				<span data-s="PaginationEllipsis" data-side="top" className="dim">
					…
				</span>
				<button
					type="button"
					className="ib"
					aria-current={at === LAST ? "page" : undefined}
					data-on={at === LAST ? "" : undefined}
					onClick={() => set(LAST)}
				>
					{LAST}
				</button>
				<button
					data-s="PaginationNext"
					data-side="right"
					type="button"
					className="ib"
					aria-label="Next page"
					disabled={at === LAST}
					onClick={() => set(at + 1)}
				>
					<Icon of="right" size={15} />
				</button>
			</nav>
		</div>
	);
}

const STEPS = ["Spot", "Day", "Check"];
const CHOICES = [
	["North beach", "Castle hill", "Old airfield"],
	["Friday", "Saturday", "Sunday"],
];

function WizardPart() {
	const [{ at, picked }, set, ref] = useDrawn({
		at: 1,
		picked: ["North beach", "Saturday"],
	});
	const [sent, setSent] = React.useState(false);
	const go = (next: number) => {
		setSent(false);
		set({ at: next, picked });
	};
	return (
		<div ref={ref} data-p="wizard" className="box wz" data-ax="0" data-ay=".2">
			<b data-s="Header" data-side="top" className="big">
				Book a first flight
			</b>
			<ol
				data-p="stepper"
				data-s="Stepper"
				data-side="right"
				data-ax=".02"
				data-ay=".8"
				className="fx stp"
			>
				{STEPS.map((name, i) => (
					<React.Fragment key={name}>
						{i ? (
							<li
								data-s={i === 2 ? "Separator" : undefined}
								data-side="top"
								aria-hidden="true"
								className="ln"
								data-done={i <= at ? "" : undefined}
							/>
						) : null}
						<li data-s={i === 2 ? "Item" : undefined} data-side="right">
							<button
								data-s={i === 0 ? "Trigger" : undefined}
								data-side="left"
								type="button"
								disabled={i > at}
								aria-current={i === at ? "step" : undefined}
								data-done={i < at || sent ? "" : undefined}
								onClick={() => go(i)}
							>
								<i
									data-s={i === 1 ? "Indicator" : undefined}
									data-side="bottom"
								>
									{i < at || sent ? <Icon of="tick" size={13} /> : i + 1}
								</i>
								<b data-s={i === 1 ? "Title" : undefined} data-side="bottom">
									{name}
								</b>
							</button>
						</li>
					</React.Fragment>
				))}
			</ol>
			<div
				data-s={at < 2 ? "Step" : "Review"}
				data-side="left"
				data-ax=".02"
				data-ay=".85"
				className="wst"
			>
				{at < 2 ? (
					<>
						<b>{at ? "Which day suits you?" : "Where do you want to fly?"}</b>
						<div data-s="Content" data-side="right" className="fx">
							{CHOICES[at].map((name) => (
								<button
									key={name}
									type="button"
									aria-pressed={picked[at] === name}
									onClick={() =>
										set({
											at,
											picked: picked.map((p, i) => (i === at ? name : p)),
										})
									}
								>
									{name}
								</button>
							))}
						</div>
					</>
				) : (
					<>
						<b>{sent ? "See you there!" : "Is all of this right?"}</b>
						<p>
							{picked[0]}, {picked[1]} at ten
						</p>
					</>
				)}
			</div>
			<div data-s="Footer" data-side="right" className="fx wf">
				<button
					type="button"
					className="btn"
					disabled={!at}
					onClick={() => go(at - 1)}
				>
					Back
				</button>
				<button
					type="button"
					className="btn go gap"
					onClick={() => (at < 2 ? go(at + 1) : setSent(true))}
				>
					{at < 2 ? "Next" : "Book it"}
				</button>
			</div>
		</div>
	);
}

const MENUS: Record<string, ([string, string] | null)[]> = {
	File: [
		["New kite", "⌘N"],
		["Open…", "⌘O"],
		null,
		["Save", "⌘S"],
		["Export as", ""],
	],
	Edit: [["Undo", "⌘Z"], ["Redo", "⇧⌘Z"], null, ["Copy", "⌘C"]],
	View: [["Zoom in", "⌘+"], ["Zoom out", "⌘–"], null, ["Show grid", "⌘G"]],
	Help: [
		["Shortcuts", "?"],
		["Ask the club", ""],
	],
};

function MenubarPart() {
	const [open, setOpen, ref] = useDrawn<string | null>("File");
	return (
		<div
			ref={ref}
			data-p="menubar"
			className="box edt"
			data-ax=".012"
			data-ay=".07"
		>
			<div className="bar" role="menubar" aria-label="Kite editor">
				{Object.keys(MENUS).map((name) => (
					<div key={name}>
						<button
							data-s={name === "File" ? "Trigger" : undefined}
							data-side="left"
							type="button"
							role="menuitem"
							aria-haspopup="menu"
							aria-expanded={name === open}
							onPointerEnter={() => open && setOpen(name)}
							onClick={() => setOpen(name === open ? null : name)}
						>
							{name}
						</button>
						{name === open ? (
							<div
								data-s="Content"
								data-side="left"
								data-ay=".9"
								className="menu"
								role="menu"
							>
								{MENUS[name].map((item, i) =>
									item ? (
										<button
											key={item[0]}
											data-s={i === 0 ? "Item" : undefined}
											data-side="right"
											data-on={i === 0 ? "" : undefined}
											type="button"
											role="menuitem"
											onClick={() => setOpen(null)}
										>
											{item[0]}
											{item[0] === "Export as" ? (
												<Icon
													data-s="Submenu arrow"
													data-side="right"
													of="right"
													size={13}
													className="gap"
												/>
											) : (
												<span
													data-s={item[0] === "Save" ? "Shortcut" : undefined}
													data-side="right"
													className="gap dim"
												>
													{item[1]}
												</span>
											)}
										</button>
									) : (
										<div key="line" data-s="Separator" className="hr" />
									),
								)}
							</div>
						) : null}
					</div>
				))}
			</div>
			<svg className="pic" viewBox="0 0 560 250" aria-hidden="true">
				<g>
					<path d="M0 0H560V250H0Z" fill="var(--pl-n1)" />
					<path
						d="M0 50H560M0 100H560M0 150H560M0 200H560M80 0V250M160 0V250M240 0V250M320 0V250M400 0V250M480 0V250"
						stroke="var(--pl-n2)"
					/>
					<g transform="translate(400 112)">
						<Kite tail={30} />
					</g>
				</g>
			</svg>
		</div>
	);
}

const TABS = [
	["home", "Home"],
	["pin", "Spots"],
	["bell", "News"],
	["person", "Me"],
] as const;

function BottomNavPart() {
	const [tab, setTab, ref] = useDrawn("Spots");
	return (
		<div
			ref={ref}
			data-p="bottom-navigation"
			className="phone low"
			data-ax=".05"
			data-ay=".86"
		>
			<div className="view">
				<Photo of={tab === "Spots" ? "fort" : "firstLight"} />
			</div>
			<b className="big">{tab === "Spots" ? "Castle hill" : tab}</b>
			<p className="dim">
				{tab === "Spots" ? "Steady wind until six" : "All quiet today"}
			</p>
			<nav aria-label="Main screens">
				{TABS.map(([icon, name], i) => (
					<button
						key={name}
						data-s={name === tab ? "Active item" : i === 0 ? "Item" : undefined}
						data-side="left"
						data-ay={name === tab ? ".1" : undefined}
						type="button"
						aria-current={name === tab ? "page" : undefined}
						onClick={() => setTab(name)}
					>
						<span
							data-s={i === 3 ? "Icon" : undefined}
							data-side="right"
							className="ic"
						>
							<Icon of={icon} size={22} />
							{name === "News" ? (
								<i data-s="Badge" data-side="right">
									3
								</i>
							) : null}
						</span>
						<span data-s={i === 3 ? "Label" : undefined} data-side="right">
							{name}
						</span>
					</button>
				))}
			</nav>
		</div>
	);
}

const TREE: [number, string, boolean, string][] = [
	[0, "Kites", true, ""],
	[1, "Delta", true, "Kites"],
	[2, "sail.svg", false, "Delta"],
	[2, "frame.svg", false, "Delta"],
	[1, "Box kite", true, "Kites"],
	[2, "cells.svg", false, "Box kite"],
	[0, "Photos", true, ""],
	[1, "beach.jpg", false, "Photos"],
	[0, "Notes.md", false, ""],
];

function TreePart() {
	const [{ open, at }, set, ref] = useDrawn({
		open: ["Kites", "Delta", "Box kite"],
		at: "sail.svg",
	});
	const seen = (name: string): boolean => {
		const up = TREE.find((r) => r[1] === name)?.[3];
		return !up || (open.includes(up) && seen(up));
	};
	return (
		<div ref={ref} data-p="tree-view" className="box tr" role="tree">
			{TREE.filter(([, name]) => seen(name)).map(([deep, name, folder]) => (
				<button
					key={name}
					data-s={
						name === "Kites"
							? "Folder"
							: name === at
								? "Selected row"
								: name === "Notes.md"
									? "File"
									: undefined
					}
					data-side={name === "Kites" ? "right" : "left"}
					type="button"
					role="treeitem"
					aria-level={deep + 1}
					aria-expanded={folder ? open.includes(name) : undefined}
					aria-selected={name === at}
					style={{ paddingLeft: 10 + deep * 24 }}
					onClick={() =>
						set({
							at: name,
							open: !folder
								? open
								: open.includes(name)
									? open.filter((n) => n !== name)
									: [...open, name],
						})
					}
				>
					{Array.from({ length: deep }, (_, i) => (
						<i
							// biome-ignore lint/suspicious/noArrayIndexKey: one for each level
							key={i}
							data-s={
								name === "frame.svg" && i === 1 ? "Indent guide" : undefined
							}
							data-side="left"
							style={{ left: 19 + i * 24 }}
						/>
					))}
					{folder ? (
						<Icon
							data-s={name === "Delta" ? "Expand icon" : undefined}
							data-side="left"
							of={open.includes(name) ? "down" : "right"}
							size={12}
						/>
					) : (
						<span className="nof" />
					)}
					<Icon of={folder ? "folder" : "file"} size={17} />
					{name}
				</button>
			))}
		</div>
	);
}

type Glyph = keyof typeof ICONS;
const LINKS: [string, Glyph][] = [
	["Home", "home"],
	["Club days", "calendar"],
	["Photos", "picture"],
	["Members", "people"],
	["Wind", "wind"],
];

const PLACES = ["Castle hill", "North beach"];

function Sidebar() {
	const [at, setAt] = React.useState("Club days");
	const [narrow, setNarrow] = React.useState(false);
	const ref = useOnVisit(() => {
		setAt("Club days");
		setNarrow(false);
	});
	const link = ([name, icon]: [string, Glyph]) => (
		<li key={name}>
			<button
				data-s={name === "Club days" ? "SidebarMenuButton" : undefined}
				data-side="right"
				type="button"
				aria-current={at === name ? "page" : undefined}
				onClick={() => setAt(name)}
			>
				<Icon of={icon} size={20} />
				<span className="tx">{name}</span>
			</button>
			{name === "Photos" ? (
				<span data-s="SidebarMenuBadge" data-side="right" className="mb">
					<span className="bdg">3</span>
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
						className="ib sq"
						onClick={() => setNarrow(!narrow)}
					>
						<Icon of="side" size={20} />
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
					<ul>{PLACES.map((name) => link([name, "pin"]))}</ul>
				</nav>
				<div data-s="SidebarFooter" data-side="left" className="ft">
					<span className="me">
						<Portrait />
					</span>
					<span className="tx">
						<b>Mia Okafor</b>
						<br />
						Your account
					</span>
				</div>
			</div>
		</div>
	);
}

type Command = { name: string; of: Glyph; keys?: string; also?: string };

const COMMANDS: [string, Command[]][] = [
	[
		"Go to",
		[
			{ name: "Club days", of: "calendar", keys: "⌘D", also: "calendar dates" },
			{ name: "Photos", of: "picture", keys: "⌘P", also: "pictures album" },
			{ name: "Members", of: "people", keys: "⌘M", also: "people" },
		],
	],
	[
		"Do",
		[
			{ name: "Invite a member", of: "plus", also: "add new" },
			{
				name: "Switch to dark mode",
				of: "moon",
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
					<Icon of="search" />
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
										<Icon of={c.of} size={18} />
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

const PAGES: [string, PhotoName, string][] = [
	["Flights", "launch", "Good wind until six"],
	["Photos", "lowTide", "48 from this summer"],
	["Club days", "clubDay", "Next one on Saturday"],
	["Members", "lastFlight", "Ines, Jonas, Ruth and you"],
];

function HamburgerPart() {
	const id = React.useId();
	const [at, setAt] = React.useState(0);
	const [open, setOpen, root] = usePanel({ reset: () => setAt(0) });
	const [name, photo, text] = PAGES[at];
	return (
		<div
			ref={root}
			data-p="hamburger-menu"
			className="hmb"
			data-ax=".975"
			data-ay=".085"
		>
			<header className="top">
				<span className="brand">Updraft</span>
				<button
					data-s="Menu button"
					data-back=""
					data-side="right"
					type="button"
					className="hbtn"
					aria-expanded={open}
					aria-controls={id}
					onClick={() => setOpen(!open)}
				>
					<svg
						data-s="Icon"
						data-side="top"
						viewBox="0 0 20 20"
						width="20"
						aria-hidden="true"
					>
						<path
							d="M2 4.5H18M2 10H18M2 15.5H18"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.4"
						/>
					</svg>
					<span>Menu</span>
				</button>
			</header>
			<div className="pg" inert={open}>
				<div className="pic-box">
					<Photo of={photo} />
				</div>
				<b>{name}</b>
				<p>{text}</p>
			</div>
			<nav
				data-s="Panel"
				data-side="right"
				data-ax="1"
				data-ay=".86"
				id={id}
				aria-label="Main"
				className="pnl"
				data-closed={open ? undefined : ""}
			>
				{PAGES.map(([page], i) => (
					<button
						key={page}
						data-s={i === at ? "Current page" : "Link"}
						data-side="left"
						data-enter={i === at ? "" : undefined}
						type="button"
						aria-current={i === at ? "page" : undefined}
						onClick={() => {
							setAt(i);
							setOpen(false);
						}}
					>
						{page}
					</button>
				))}
			</nav>
		</div>
	);
}

const SITE_MENU: Record<string, [string, string][]> = {
	Learn: [
		["First flight", "An hour on the beach with Ines"],
		["Two lines", "Loops and dives for beginners"],
		["Build your own", "A weekend with paper and glue"],
	],
	"The club": [
		["Who we are", "Forty people and a shed"],
		["Club days", "Every Saturday at ten"],
		["Join us", "Free until the end of the month"],
	],
};

function NavigationMenuPart() {
	const id = React.useId();
	const [open, setOpen, ref] = useDrawn<string | null>("Learn");
	const trigger = React.useRef<HTMLButtonElement>(null);
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: Escape shuts the menu from any link in it
		<div
			ref={ref}
			data-p="navigation-menu"
			className="box smn"
			data-ax="1"
			data-ay=".09"
			onKeyDown={(e) => open && escapeTo(e, trigger.current)}
		>
			<div className="fx top">
				<b className="logo">Updraft</b>
				<nav data-s="List" data-side="right" aria-label="Club site">
					{Object.keys(SITE_MENU).map((name, i) => (
						<span key={name}>
							<button
								ref={name === open ? trigger : undefined}
								data-s={i ? undefined : "Trigger"}
								data-side="left"
								type="button"
								aria-expanded={name === open}
								aria-controls={id}
								onClick={() => setOpen(name === open ? null : name)}
							>
								{name}
								<Icon of="down" size={12} />
							</button>
							{name === open ? <i data-s="Indicator" data-side="left" /> : null}
						</span>
					))}
					<button type="button">Photos</button>
				</nav>
			</div>
			<div className="bg">
				<Photo of="fort" />
			</div>
			<div
				data-s={open ? "Content" : undefined}
				data-side="right"
				data-ay=".8"
				id={id}
				className="menu"
				hidden={!open}
			>
				{SITE_MENU[open ?? "Learn"].map(([name, text], i) => (
					<button
						key={name}
						data-s={i === 1 ? "Link" : undefined}
						data-side="left"
						data-on={i ? undefined : ""}
						type="button"
						onClick={() => setOpen(null)}
					>
						<span>
							<b>{name}</b>
							<br />
							<span className="dim">{text}</span>
						</span>
					</button>
				))}
			</div>
		</div>
	);
}

export function Navigation() {
	return (
		<div className="sc bn bn-nav">
			<Tile at="1/1/2/13">
				<NavBarPart />
			</Tile>
			<Tile at="2/1/4/6">
				<Sidebar />
			</Tile>
			<Tile at="2/6/3/13">
				<TabsPart />
			</Tile>
			<Tile at="3/6/4/13">
				<CommandPalette />
			</Tile>
			<Tile at="4/1/6/8">
				<MenubarPart />
			</Tile>
			<Tile at="4/8/5/13">
				<BreadcrumbPart />
			</Tile>
			<Tile at="5/8/6/13">
				<PaginationPart />
			</Tile>
			<Tile at="6/1/7/8">
				<WizardPart />
			</Tile>
			<Tile at="6/8/7/13">
				<TreePart />
			</Tile>
			<Tile at="7/1/8/7">
				<BottomNavPart />
			</Tile>
			<Tile at="7/7/8/13">
				<HamburgerPart />
			</Tile>
			<Tile at="8/1/9/13">
				<NavigationMenuPart />
			</Tile>
		</div>
	);
}
