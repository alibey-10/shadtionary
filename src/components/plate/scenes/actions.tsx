import { Check, Icon, Tile, useDrawn } from "./bento";
import { Photo, type PhotoName } from "./photo";
import "./actions.css";

function ButtonPart() {
	const [state, set, ref] = useDrawn("saving");
	const busy = state === "saving";
	return (
		<div ref={ref} data-p="button" className="btns" data-ax=".17" data-ay=".25">
			<button
				data-s="Root"
				data-side="left"
				type="button"
				className="btn go"
				onClick={() => set("saving")}
			>
				<Icon data-s="Icon" data-side="top" of="plus" size={16} />
				<span data-s="Label" data-side="top">
					New flight
				</span>
			</button>
			<button type="button" className="btn">
				Edit
			</button>
			<button type="button" className="btn quiet">
				Cancel
			</button>
			<button
				type="button"
				className="btn solid"
				aria-busy={busy}
				onClick={() => set(busy ? "" : "saving")}
			>
				{busy ? (
					<svg
						data-s="Spinner"
						data-side="bottom"
						viewBox="0 0 20 20"
						width="16"
						className="spin"
						aria-hidden="true"
					>
						<path
							d="M10 2a8 8 0 1 1-8 8"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.800"
							strokeLinecap="round"
						/>
					</svg>
				) : (
					<Icon of="tick" size={15} />
				)}
				{busy ? "Saving" : "Saved"}
			</button>
			<button type="button" className="btn" disabled>
				Share
			</button>
			<button type="button" className="btn" aria-label="Delete">
				<Icon of="trash" size={17} />
			</button>
		</div>
	);
}

const VIEWS = [
	["list", "List"],
	["picture", "Photos"],
	["map", "Map"],
] as const;

function ToggleGroupPart() {
	const [view, set, ref] = useDrawn("Photos");
	return (
		// biome-ignore lint/a11y/useSemanticElements: a fieldset draws its own box
		<div
			ref={ref}
			data-p="toggle-group"
			className="box tg"
			role="group"
			aria-label="How to show the flights"
			data-ay=".3"
		>
			{VIEWS.map(([icon, name], i) => (
				<button
					key={name}
					data-s={i === 1 ? "ToggleGroupItem" : undefined}
					data-side="bottom"
					type="button"
					aria-pressed={name === view}
					onClick={() => set(name)}
				>
					<Icon
						data-s={i ? undefined : "Icon"}
						data-side="left"
						of={icon}
						size={18}
					/>
					<span data-s={i === 2 ? "Label" : undefined} data-side="right">
						{name}
					</span>
				</button>
			))}
		</div>
	);
}

const TOOLS = [
	["pointer", "Select"],
	["pen", "Pen"],
	["shape", "Shape"],
	["text", "Text"],
] as const;

function ToolbarPart() {
	const [tool, setTool, ref] = useDrawn("Pen");
	return (
		<div ref={ref} data-p="toolbar" className="box tb">
			<div data-s="Group" data-side="top" className="fx">
				{TOOLS.map(([icon, name], i) => (
					<button
						key={name}
						data-s={
							name === tool
								? "Active tool"
								: i === 3
									? "Tool button"
									: undefined
						}
						data-side="bottom"
						type="button"
						className="ib"
						aria-label={name}
						aria-pressed={name === tool}
						onClick={() => setTool(name)}
					>
						<Icon of={icon} size={20} />
					</button>
				))}
			</div>
			<i data-s="Separator" data-side="top" className="vr" />
			<button
				data-s="Undo button"
				data-side="bottom"
				type="button"
				className="ib"
				aria-label="Undo"
			>
				<Icon of="undo" size={20} />
			</button>
			<button type="button" className="ib" aria-label="Redo">
				<Icon of="redo" size={20} />
			</button>
		</div>
	);
}

function ButtonGroupPart() {
	const [done, setDone, ref] = useDrawn("");
	return (
		<div ref={ref} data-p="button-group" className="bg">
			<div data-s="Group" data-side="top" className="box fx">
				<button
					data-s="Button"
					data-side="bottom"
					type="button"
					onClick={() => setDone("Copy")}
				>
					{done === "Copy" ? "Copied" : "Copy"}
				</button>
				<i data-s="Separator" data-side="top" />
				<button type="button">Move</button>
				<i />
				<button type="button">Rename</button>
				<i />
				<button
					data-s="Icon button"
					data-side="bottom"
					type="button"
					aria-label="More"
				>
					<Icon of="dots" size={20} />
				</button>
			</div>
		</div>
	);
}

const WAYS = [
	["Send now", "To all 48 members"],
	["Send tomorrow", "Friday at 9:00"],
	["Send a test", "Only to you"],
];

function SplitButtonPart() {
	const [{ way, open }, set, ref] = useDrawn({ way: 0, open: true });
	return (
		<div
			ref={ref}
			data-p="split-button"
			className="sb"
			data-ax=".985"
			data-ay=".12"
		>
			<div className="two">
				<button data-s="Primary action" type="button">
					{WAYS[way][0]}
				</button>
				<i data-s="Divider" data-side="top" />
				<button
					data-s="Menu button"
					data-side="right"
					type="button"
					aria-label="More ways to send"
					aria-expanded={open}
					onClick={() => set({ way, open: !open })}
				>
					<Icon of="down" size={16} />
				</button>
			</div>
			<div
				data-s="Menu"
				data-side="left"
				data-ay=".8"
				className="menu"
				data-off={open ? undefined : ""}
			>
				{WAYS.map(([name, text], i) => (
					<button
						key={name}
						data-s={i === 1 ? "Menu item" : undefined}
						data-side="right"
						data-on={i === way ? "" : undefined}
						type="button"
						onClick={() => set({ way: i, open: false })}
					>
						<span>
							<b>{name}</b>
							<br />
							<small className="dim">{text}</small>
						</span>
						{i === way ? <Icon of="tick" size={15} className="gap" /> : null}
					</button>
				))}
			</div>
		</div>
	);
}

const FILES: [string, PhotoName, string][] = [
	["Low tide", "lowTide", "2.4 MB"],
	["Old walls", "fort", "3.1 MB"],
	["Four kites up", "clubDay", "1.8 MB"],
	["Last flight", "lastFlight", "2.7 MB"],
];

function BulkPart() {
	const [on, setOn, ref] = useDrawn([1, 2]);
	return (
		<div ref={ref} data-p="bulk-action-bar" className="box bulk" data-ay=".86">
			{FILES.map(([name, of, size], i) => (
				<Check
					key={name}
					data-s={i === on[0] ? "Selected row" : undefined}
					data-side="left"
					on={on.includes(i)}
					onChange={() =>
						setOn(
							on.includes(i)
								? on.filter((n) => n !== i)
								: [...on, i].sort((a, b) => a - b),
						)
					}
				>
					<span className="th">
						<Photo of={of} />
					</span>
					{name}
					<span className="gap dim">{size}</span>
				</Check>
			))}
			<div className="act" data-off={on.length ? undefined : ""}>
				<b data-s="Count" data-side="left">
					{on.length} selected
				</b>
				<button
					data-s="Clear button"
					data-side="bottom"
					type="button"
					aria-label="Select nothing"
					onClick={() => setOn([])}
				>
					<Icon of="cross" size={13} />
				</button>
				<button
					data-s="Action button"
					data-side="bottom"
					type="button"
					className="gap"
				>
					<Icon of="folder" size={16} /> Move
				</button>
				<button type="button">
					<Icon of="share" size={16} /> Share
				</button>
				<button
					data-s="Delete action"
					data-side="right"
					type="button"
					className="del"
				>
					<Icon of="trash" size={16} /> Delete
				</button>
			</div>
		</div>
	);
}

function FabPart() {
	const [notes, setNotes, ref] = useDrawn(3);
	return (
		<div
			ref={ref}
			data-p="floating-action-button"
			className="phone low"
			data-ax=".335"
			data-ay=".885"
		>
			<b className="big">Flight log</b>
			{["Too calm, went for tea", "Two hours at the beach", "Lost a tail"]
				.concat(Array.from({ length: notes - 3 }, () => "New flight"))
				.reverse()
				.slice(0, 5)
				.map((note, i) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: new ones look the same
					<p key={i}>
						<b>{note}</b>
						<br />
						<small className="dim">{["Sunday", "Saturday", "May 30"][i]}</small>
					</p>
				))}
			<i data-s="Shadow" data-side="bottom" className="shade" />
			<button
				data-s="Button"
				data-side="left"
				type="button"
				className="fab"
				onClick={() => setNotes(notes + 1)}
			>
				<Icon data-s="Icon" data-side="left" data-ay="0" of="plus" size={20} />
				<span data-s="Label" data-side="right">
					Log a flight
				</span>
			</button>
		</div>
	);
}

function KbdPart() {
	return (
		<div data-p="kbd" className="keys" data-ax="1.03" data-ay=".13">
			<div>
				<span className="fx">
					<kbd data-s="Key" data-side="left">
						⌘
					</kbd>
					<span data-s="Separator" data-side="top" className="dim">
						+
					</span>
					<kbd>
						<span data-s="Symbol" data-side="top">
							K
						</span>
					</kbd>
				</span>
				<span data-s="Label" data-side="right">
					Search everything
				</span>
			</div>
			<div>
				<span className="fx">
					<kbd>⇧</kbd>
					<span className="dim">+</span>
					<kbd>Enter</kbd>
				</span>
				<span>Start a new line</span>
			</div>
			<div>
				<span className="fx">
					<kbd>Esc</kbd>
				</span>
				<span>Close it again</span>
			</div>
		</div>
	);
}

function ToggleButtonPart() {
	const [on, set, ref] = useDrawn(["Follow the wind"]);
	const flip = (name: string) =>
		set(on.includes(name) ? on.filter((n) => n !== name) : [...on, name]);
	return (
		<div ref={ref} data-p="toggle-button" className="tgb" data-ay=".5">
			{(
				[
					["wind", "Follow the wind"],
					["bell", "Wake me up"],
				] as const
			).map(([icon, name], i) => (
				<button
					key={name}
					data-s={i ? "Not pressed" : "Pressed"}
					data-side={i ? "right" : "left"}
					type="button"
					className="btn"
					aria-pressed={on.includes(name)}
					onClick={() => flip(name)}
				>
					<Icon
						data-s={i ? undefined : "Icon"}
						data-side="top"
						of={icon}
						size={17}
					/>
					<span data-s={i ? "Label" : undefined} data-side="bottom">
						{name}
					</span>
				</button>
			))}
		</div>
	);
}

export function Actions() {
	return (
		<div className="sc bn bn-act">
			<Tile at="1/1/2/8">
				<ButtonPart />
			</Tile>
			<Tile at="1/8/2/13">
				<ToggleGroupPart />
			</Tile>
			<Tile at="2/1/3/8">
				<BulkPart />
			</Tile>
			<Tile at="2/8/3/13">
				<SplitButtonPart />
			</Tile>
			<Tile at="3/1/5/7">
				<FabPart />
			</Tile>
			<Tile at="5/1/6/7">
				<ToggleButtonPart />
			</Tile>
			<Tile at="3/7/4/13">
				<ToolbarPart />
			</Tile>
			<Tile at="4/7/5/13">
				<ButtonGroupPart />
			</Tile>
			<Tile at="5/7/6/13">
				<KbdPart />
			</Tile>
		</div>
	);
}
