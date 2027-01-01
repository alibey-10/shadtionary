import * as React from "react";
import { type ICONS, Icon, Tile, useDrawn } from "./bento";
import { escapeTo } from "./on-visit";
import "./pickers.css";

const SPOTS: [string, string[]][] = [
	["By the sea", ["North beach", "Lighthouse"]],
	["Inland", ["Castle hill", "Old airfield"]],
];

/** The list goes with its field: both sit in the tile, open from the start. */
function SelectPart() {
	const id = React.useId();
	const [{ open, at }, set, ref] = useDrawn({ open: true, at: "Castle hill" });
	const field = React.useRef<HTMLButtonElement>(null);
	const names = SPOTS.flatMap(([, list]) => list);
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: the keys belong to the field and its list
		<div
			ref={ref}
			data-p="select"
			className="pk"
			data-ax=".02"
			data-ay=".055"
			onKeyDown={(e) => {
				if (open) escapeTo(e, field.current);
				const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
				if (!by) return;
				e.preventDefault();
				set({
					open: true,
					at: names[(names.indexOf(at) + by + names.length) % names.length],
				});
			}}
		>
			<button
				ref={field}
				data-s="Trigger"
				data-side="right"
				type="button"
				className="fld"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={id}
				aria-label={`Home spot: ${at}`}
				onClick={() => set({ open: !open, at })}
			>
				<b data-s="Value" data-side="left">
					{at}
				</b>
				<Icon of="down" size={14} className="gap" />
			</button>
			<div
				data-s="Content"
				data-side="left"
				data-ay=".94"
				id={id}
				className="menu"
				role="listbox"
				aria-label="Home spot"
				data-shut={open ? undefined : ""}
			>
				{SPOTS.map(([title, list], g) => (
					<React.Fragment key={title}>
						{g ? <i data-s="Separator" className="hr" /> : null}
						{/* biome-ignore lint/a11y/useSemanticElements: a group of options, not of fields */}
						<div
							data-s={g ? undefined : "Group"}
							data-side="right"
							data-ay=".5"
							role="group"
							aria-label={title}
						>
							<small data-s={g ? undefined : "Label"} data-side="left">
								{title}
							</small>
							{list.map((name) => (
								<button
									key={name}
									data-s={name === "Old airfield" ? "Item" : undefined}
									data-side="right"
									type="button"
									role="option"
									tabIndex={-1}
									aria-selected={name === at}
									data-on={name === at ? "" : undefined}
									onClick={() => set({ open: false, at: name })}
								>
									{name}
									{name === at ? (
										<Icon of="tick" size={15} className="gap" />
									) : null}
								</button>
							))}
						</div>
					</React.Fragment>
				))}
			</div>
		</div>
	);
}

const PEOPLE = [
	"Ana Silva",
	"Jonas Berg",
	"Jonna Lund",
	"Li Wei",
	"Mia Okafor",
	"Sam Joneson",
];

function ComboboxPart() {
	const id = React.useId();
	const [{ text, open, on }, set, ref] = useDrawn({
		text: "jon",
		open: true,
		on: 0,
	});
	const input = React.useRef<HTMLInputElement>(null);
	const found = PEOPLE.filter((name) =>
		name.toLowerCase().includes(text.trim().toLowerCase()),
	);
	const pick = (name: string) => {
		set({ text: name, open: false, on: 0 });
		input.current?.focus({ preventScroll: true });
	};
	return (
		<div ref={ref} data-p="combobox" className="pk" data-ax=".98" data-ay=".13">
			<label htmlFor={id}>Who has the reel?</label>
			<div className="fld fr">
				<input
					ref={input}
					data-s="ComboboxInput"
					data-side="left"
					data-ax=".1"
					id={id}
					role="combobox"
					autoComplete="off"
					aria-expanded={open}
					aria-controls={`${id}list`}
					aria-autocomplete="list"
					aria-activedescendant={open && found[on] ? `${id}o${on}` : undefined}
					value={text}
					onChange={(e) => set({ text: e.target.value, open: true, on: 0 })}
					onKeyDown={(e) => {
						const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
						if (by && found.length) {
							e.preventDefault();
							set({
								text,
								open: true,
								on: (on + by + found.length) % found.length,
							});
						} else if (e.key === "Enter" && open && found[on]) {
							e.preventDefault();
							pick(found[on]);
						} else if (e.key === "Escape" && open) {
							e.preventDefault();
							set({ text, open: false, on: 0 });
						}
					}}
				/>
				{text ? (
					<button
						data-s="ComboboxClear"
						data-side="top"
						type="button"
						aria-label="Clear"
						onClick={() => {
							set({ text: "", open: true, on: 0 });
							input.current?.focus({ preventScroll: true });
						}}
					>
						<Icon of="cross" size={13} />
					</button>
				) : null}
				<button
					data-s="ComboboxTrigger"
					data-side="right"
					type="button"
					aria-label="All members"
					onClick={() => set({ text: open ? text : "", open: !open, on: 0 })}
				>
					<Icon of="down" size={14} />
				</button>
			</div>
			<div
				data-s="ComboboxContent"
				data-side="right"
				data-ay=".88"
				className="menu"
				data-shut={open ? undefined : ""}
			>
				<div
					data-s={found.length ? "ComboboxList" : undefined}
					data-side="left"
					data-ay=".84"
					id={`${id}list`}
					role="listbox"
					aria-label="Members"
				>
					{found.map((name, i) => (
						<button
							key={name}
							id={`${id}o${i}`}
							data-s={i === 1 ? "ComboboxItem" : undefined}
							data-side="right"
							type="button"
							role="option"
							tabIndex={-1}
							aria-selected={i === on}
							data-on={i === on ? "" : undefined}
							onClick={() => pick(name)}
						>
							{name}
						</button>
					))}
				</div>
				{found.length ? null : (
					<p data-s="ComboboxEmpty" data-side="left" className="dim none">
						Nobody is called that.
					</p>
				)}
			</div>
		</div>
	);
}

const KIT = ["Spare line", "Gloves", "Repair tape", "Wind meter"];

function CheckboxPart() {
	const [on, set, ref] = useDrawn([0, 2]);
	return (
		<div ref={ref} className="bare">
			<fieldset data-p="checkbox-group" className="opts" data-ay=".5">
				<legend data-s="Legend" data-side="left">
					What is in your bag?
				</legend>
				{KIT.map((name, i) => (
					<label key={name} className="ck">
						<input
							type="checkbox"
							checked={on.includes(i)}
							onChange={() =>
								set(on.includes(i) ? on.filter((n) => n !== i) : [...on, i])
							}
						/>
						<i data-s={i === 1 ? "Checkbox" : undefined} data-side="bottom">
							{on.includes(i) ? (
								<Icon
									data-s={i === 0 ? "Indicator" : undefined}
									data-side="left"
									of="tick"
									size={12}
								/>
							) : null}
						</i>
						<span data-s={i === 3 ? "Label" : undefined} data-side="right">
							{name}
						</span>
					</label>
				))}
			</fieldset>
		</div>
	);
}

const WINDS = ["Light", "Steady", "Strong"];

function RadioPart() {
	const name = React.useId();
	const [at, set, ref] = useDrawn("Steady");
	return (
		<div ref={ref} className="bare">
			<fieldset
				data-p="radio-group"
				className="opts col"
				data-ax="1.03"
				data-ay=".08"
			>
				<legend data-s="Legend" data-side="left">
					Which wind do you like?
				</legend>
				<div data-s="RadioGroup" data-side="right" data-ax=".4" data-ay=".9">
					{WINDS.map((wind, i) => (
						<label key={wind} className="ck">
							<input
								type="radio"
								name={name}
								checked={wind === at}
								onChange={() => set(wind)}
							/>
							<i
								data-s={i === 0 ? "RadioGroupItem" : undefined}
								data-side="left"
							>
								{wind === at ? <u data-s="Indicator" data-side="left" /> : null}
							</i>
							<span data-s={i === 0 ? "Label" : undefined} data-side="right">
								{wind}
							</span>
						</label>
					))}
				</div>
			</fieldset>
		</div>
	);
}

function SwitchPart() {
	const [on, set, ref] = useDrawn(true);
	return (
		<div ref={ref} data-p="switch" className="fx swr">
			<b data-s="Label" data-side="left">
				Tell me when the wind is good
			</b>
			<button
				data-s="Root"
				data-side="top"
				type="button"
				role="switch"
				className="sw gap"
				aria-checked={on}
				aria-label="Tell me when the wind is good"
				onClick={() => set(!on)}
			>
				<i data-s="Thumb" data-side="right" />
			</button>
		</div>
	);
}

const LONGEST = 120;

function SliderPart() {
	const id = React.useId();
	const [at, set, ref] = useDrawn(75);
	const share = `${(at / LONGEST) * 100}%`;
	return (
		<div ref={ref} className="bare">
			<div className="fx">
				<label htmlFor={id}>Length of line</label>
				<b className="gap">{at} m</b>
			</div>
			<div
				data-p="slider"
				className="sld"
				data-ay=".5"
				style={{ "--at": share } as React.CSSProperties}
			>
				<i data-s="Track" data-side="right" data-ax=".95" />
				<i data-s="Range" data-side="left" data-ax=".1" className="rng" />
				<i data-s="Thumb" data-side="top" className="thb" />
				<input
					id={id}
					type="range"
					min="0"
					max={LONGEST}
					step="5"
					value={at}
					onChange={(e) => set(Number(e.target.value))}
				/>
			</div>
		</div>
	);
}

type Hsv = { h: number; s: number; v: number };

function toHex({ h, s, v }: Hsv) {
	const f = (n: number) => {
		const k = (n + h / 60) % 6;
		return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
			.toString(16)
			.padStart(2, "0");
	};
	return `#${f(5)}${f(3)}${f(1)}`.toUpperCase();
}

function toHsv(hex: string): Hsv | null {
	const n = /^#?([\da-f]{6})$/i.exec(hex.trim());
	if (!n) return null;
	const [r, g, b] = [0, 2, 4].map(
		(i) => Number.parseInt(n[1].slice(i, i + 2), 16) / 255,
	);
	const v = Math.max(r, g, b);
	const d = v - Math.min(r, g, b);
	const h = !d
		? 0
		: v === r
			? ((g - b) / d + 6) % 6
			: v === g
				? (b - r) / d + 2
				: (r - g) / d + 4;
	return { h: h * 60, s: v ? d / v : 0, v };
}

const SAVED = ["#CA3500", "#E3A05F", "#3F7F6B", "#2F5D8C", "#171611"];

const START = toHsv(SAVED[0]) as Hsv;

function ColorPart() {
	const [color, set, ref] = useDrawn(START);
	const [typed, setTyped] = React.useState<string | null>(null);
	const hex = toHex(color);
	const limit = (n: number) => Math.min(1, Math.max(0, n));
	const pick = (e: React.PointerEvent<HTMLElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		set({
			...color,
			s: limit((e.clientX - r.x) / r.width),
			v: limit(1 - (e.clientY - r.y) / r.height),
		});
	};
	return (
		<div ref={ref} data-p="color-picker" className="box color" data-ay=".025">
			<button
				data-s="Color area"
				data-side="left"
				data-ay=".75"
				type="button"
				className="area"
				aria-label={`Shade, ${hex}. Use the arrow keys.`}
				style={{ backgroundColor: `hsl(${color.h} 100% 50%)` }}
				onPointerDown={(e) => {
					e.currentTarget.setPointerCapture(e.pointerId);
					pick(e);
				}}
				onPointerMove={(e) => e.buttons && pick(e)}
				onKeyDown={(e) => {
					const by = {
						ArrowLeft: [-0.05, 0],
						ArrowRight: [0.05, 0],
						ArrowUp: [0, 0.05],
						ArrowDown: [0, -0.05],
					}[e.key];
					if (!by) return;
					e.preventDefault();
					set({
						...color,
						s: limit(color.s + by[0]),
						v: limit(color.v + by[1]),
					});
				}}
			>
				<i
					data-s="Thumb"
					data-side="right"
					style={{
						left: `${color.s * 100}%`,
						top: `${(1 - color.v) * 100}%`,
						background: hex,
					}}
				/>
			</button>
			<input
				data-s="Hue slider"
				data-side="right"
				type="range"
				min="0"
				max="359"
				aria-label="Hue"
				value={Math.round(color.h)}
				onChange={(e) => set({ ...color, h: Number(e.target.value) })}
			/>
			<div className="fx">
				<i data-s="Preview" className="patch" style={{ background: hex }} />
				<span data-s="Hex field" className="fld fr">
					<input
						aria-label="Color code"
						spellCheck={false}
						value={typed ?? hex}
						onChange={(e) => {
							setTyped(e.target.value);
							const next = toHsv(e.target.value);
							if (next) set(next);
						}}
						onBlur={() => setTyped(null)}
					/>
				</span>
			</div>
			<div data-s="Swatches" className="fx sws">
				{SAVED.map((c) => (
					<button
						key={c}
						type="button"
						aria-label={`Use ${c}`}
						data-on={c === hex ? "" : undefined}
						style={{ background: c }}
						onClick={() => set(toHsv(c) ?? color)}
					/>
				))}
			</div>
		</div>
	);
}

const CLUBS: [keyof typeof ICONS, string, string, string][] = [
	["wind", "Guest", "One day a month", "Free"],
	["flag", "Member", "Every club day", "$8"],
	["people", "Family", "Up to five people", "$15"],
];

function RadioCardsPart() {
	const name = React.useId();
	const [at, set, ref] = useDrawn(1);
	return (
		<div ref={ref} className="bare">
			<fieldset data-p="radio-cards" className="rcs" data-ax="1" data-ay=".62">
				<legend data-s="Group label" data-side="left">
					How often will you fly with us?
				</legend>
				{CLUBS.map(([icon, title, text, price], i) => (
					<label
						key={title}
						data-s={
							i === at
								? "Selected card"
								: i === (at ? 0 : 1)
									? "Card"
									: undefined
						}
						data-side={i === at ? "top" : i ? "right" : "left"}
						data-ax={i === at || i ? undefined : "0"}
						data-ay={i === at ? undefined : ".6"}
						className="box"
					>
						<input
							type="radio"
							name={name}
							checked={i === at}
							onChange={() => set(i)}
						/>
						<span className="fx">
							<Icon
								data-s={i ? undefined : "Icon"}
								data-side="left"
								of={icon}
								size={22}
							/>
							<i
								data-s={i === 2 ? "Radio button" : undefined}
								data-side="right"
								className="gap"
							>
								{i === at ? <u /> : null}
							</i>
						</span>
						<b>{title}</b>
						<small
							data-s={i ? undefined : "Description"}
							data-side="bottom"
							className="dim"
						>
							{text}
						</small>
						<b
							data-s={i === 2 ? "Price" : undefined}
							data-side="bottom"
							className="prc"
						>
							{price}
						</b>
					</label>
				))}
			</fieldset>
		</div>
	);
}

const HOME = ["Tent", "Camera", "Thermos", "Second kite"];
const BAG = ["Gull kite", "Gloves", "Line, 50 m"];

function TransferPart() {
	const [{ lists, on }, set, ref] = useDrawn({
		lists: [HOME, BAG],
		on: ["Camera", "Thermos"],
	});
	const names = ["At home", "In the bag"];
	const move = (to: 0 | 1) => {
		const from = 1 - to;
		const going = lists[from].filter((x) => on.includes(x));
		const next = [...lists];
		next[from] = lists[from].filter((x) => !on.includes(x));
		next[to] = [...lists[to], ...going];
		set({ lists: next, on: on.filter((x) => !going.includes(x)) });
	};
	const side = (n: 0 | 1) => {
		const picked = lists[n].filter((x) => on.includes(x)).length;
		return (
			<fieldset
				data-s={n ? "Target list" : "Source list"}
				data-side={n ? "right" : "left"}
				data-ay=".75"
				className="box"
			>
				<legend className="hid">{names[n]}</legend>
				<div className="fx hd">
					<b data-s={n ? undefined : "List title"} data-side="left">
						{names[n]}
					</b>
					<small
						data-s={n ? "Count" : undefined}
						data-side="right"
						className="gap dim"
					>
						{picked ? `${picked} of ${lists[n].length}` : lists[n].length}
					</small>
				</div>
				{lists[n].map((item, i) => (
					<label
						key={item}
						data-s={n === 0 && i === 0 ? "Item" : undefined}
						data-side="top"
						className="ck"
					>
						<input
							type="checkbox"
							checked={on.includes(item)}
							onChange={() =>
								set({
									lists,
									on: on.includes(item)
										? on.filter((x) => x !== item)
										: [...on, item],
								})
							}
						/>
						<i>{on.includes(item) ? <Icon of="tick" size={12} /> : null}</i>
						{item}
					</label>
				))}
			</fieldset>
		);
	};
	return (
		<div ref={ref} data-p="transfer-list" className="trf" data-ay=".5">
			{side(0)}
			<div data-s="Move buttons" data-side="bottom" className="mv">
				{([1, 0] as const).map((to) => (
					<button
						key={to}
						type="button"
						className="btn"
						aria-label={to ? "Put in the bag" : "Leave at home"}
						disabled={!lists[1 - to].some((x) => on.includes(x))}
						onClick={() => move(to)}
					>
						<Icon of={to ? "right" : "left"} size={15} />
					</button>
				))}
			</div>
			{side(1)}
		</div>
	);
}

export function Pickers() {
	return (
		<div className="sc bn bn-pick">
			<Tile at="1/1/2/7">
				<SelectPart />
			</Tile>
			<Tile at="1/7/2/13">
				<ComboboxPart />
			</Tile>
			<Tile at="2/1/5/6">
				<ColorPart />
			</Tile>
			<Tile at="2/6/3/13">
				<RadioCardsPart />
			</Tile>
			<Tile at="3/6/4/13">
				<SliderPart />
			</Tile>
			<Tile at="4/6/5/13">
				<SwitchPart />
			</Tile>
			<Tile at="5/1/6/8">
				<CheckboxPart />
			</Tile>
			<Tile at="5/8/6/13">
				<RadioPart />
			</Tile>
			<Tile at="6/1/7/13">
				<TransferPart />
			</Tile>
		</div>
	);
}
