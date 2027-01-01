import * as React from "react";
import { Check, Icon, Tile, useDrawn } from "./bento";
import { GOODS, Good, type GoodName } from "./goods";
import { escapeTo } from "./on-visit";
import { Photo } from "./photo";
import "./browse.css";

const WINDS = ["Light", "Steady", "Strong"];

/** What the filters look through: the wind a kite needs, and its price. */
const STOCK: [number, number][] = [
	[0, 24],
	[0, 36],
	[0, 48],
	[0, 58],
	[0, 89],
	[1, 42],
	[1, 52],
	[1, 64],
	[1, 64],
	[1, 72],
	[1, 96],
	[1, 118],
	[2, 72],
	[2, 96],
	[2, 118],
];
const DEAREST = 120;

function FilterPart() {
	const id = React.useId();
	const [now, set, ref] = useDrawn({ winds: [0, 1], most: 80, sizes: false });
	const { winds, most, sizes } = now;
	const cheap = STOCK.filter(([, price]) => price <= most);
	const found = cheap.filter(([w]) => !winds.length || winds.includes(w));
	return (
		<div ref={ref} data-p="product-filters" className="box fp" data-ay=".03">
			<div className="fx">
				<b data-s="Title" data-side="left" className="big">
					Filters
				</b>
				<button
					data-s="Clear all button"
					data-side="right"
					type="button"
					className="lk gap"
					onClick={() => set({ winds: [], most: DEAREST, sizes })}
				>
					Clear all
				</button>
			</div>
			<fieldset
				data-s="Filter group"
				data-side="left"
				data-ax="0"
				data-ay=".08"
			>
				<legend>Wind</legend>
				{WINDS.map((name, i) => (
					<Check
						key={name}
						data-s={i === 1 ? "Option" : undefined}
						data-side="left"
						on={winds.includes(i)}
						onChange={() =>
							set({
								...now,
								winds: winds.includes(i)
									? winds.filter((w) => w !== i)
									: [...winds, i],
							})
						}
					>
						{name}
						<small
							data-s={i ? undefined : "Count"}
							data-side="right"
							className="dim gap"
						>
							{cheap.filter(([w]) => w === i).length}
						</small>
					</Check>
				))}
			</fieldset>
			<div className="pr">
				<div className="fx">
					<label htmlFor={id}>Price</label>
					<span className="gap">up to ${most}</span>
				</div>
				<input
					data-s="Price range slider"
					data-side="right"
					id={id}
					type="range"
					min="20"
					max={DEAREST}
					step="4"
					value={most}
					style={
						{
							"--at": `${((most - 20) / (DEAREST - 20)) * 100}%`,
						} as React.CSSProperties
					}
					onChange={(e) => set({ ...now, most: Number(e.target.value) })}
				/>
			</div>
			<div className="sz">
				<button
					data-s="Collapsed group"
					data-side="left"
					type="button"
					aria-expanded={sizes}
					onClick={() => set({ ...now, sizes: !sizes })}
				>
					Size <Icon of={sizes ? "minus" : "plus"} size={14} className="gap" />
				</button>
				{sizes ? <p className="dim">Small, medium and large</p> : null}
			</div>
			<button
				data-s="Show results button"
				data-side="right"
				type="button"
				className="btn go"
				disabled={!found.length}
			>
				{found.length ? `Show ${found.length} kites` : "Nothing fits"}
			</button>
		</div>
	);
}

const CHIPS = ["Steady wind", "Under $80", "Red"];

function ChipsPart() {
	const [on, set, ref] = useDrawn(CHIPS);
	return (
		<div
			ref={ref}
			data-p="applied-filters"
			className="chips"
			data-ax="1.015"
			data-ay=".5"
		>
			<span data-s="Result count" data-side="left">
				<b>{[24, 15, 11, 7][on.length]} kites</b>
			</span>
			{on.map((name, i) => (
				<span
					key={name}
					data-s={i ? undefined : "Chip"}
					data-side="top"
					className="chip"
				>
					{name}
					<button
						data-s={i ? undefined : "Remove button"}
						data-side="bottom"
						type="button"
						aria-label={`Remove the filter ${name}`}
						onClick={() => set(on.filter((n) => n !== name))}
					>
						<Icon of="cross" size={12} />
					</button>
				</span>
			))}
			<button
				data-s={on.length ? "Clear all button" : undefined}
				data-side="right"
				type="button"
				className="lk"
				onClick={() => set(on.length ? [] : CHIPS)}
			>
				{on.length ? "Clear all" : "Bring them back"}
			</button>
		</div>
	);
}

const WORDS = [
	"kestrel",
	"kestrel spare tail",
	"kestrel repair",
	"beach kite",
	"box kite",
	"stunt kite",
	"hand reel",
	"spare tail",
];
const SOLD: GoodName[] = [
	"ember",
	"coal",
	"box",
	"stunt",
	"pocket",
	"reel",
	"tail",
	"tape",
];

function SuggestPart() {
	const id = React.useId();
	const [{ text, open, on }, set, ref] = useDrawn({
		text: "kes",
		open: true,
		on: 0,
	});
	const field = React.useRef<HTMLInputElement>(null);
	const typed = text.trim().toLowerCase();
	const words = WORDS.filter((w) => w.includes(typed)).slice(0, 3);
	const goods = SOLD.filter((g) =>
		GOODS[g].name.toLowerCase().includes(typed),
	).slice(0, 2);
	const pick = (word: string) => {
		set({ text: word, open: false, on: 0 });
		field.current?.focus({ preventScroll: true });
	};
	return (
		<div
			ref={ref}
			data-p="predictive-search"
			className="sug"
			data-ax="1"
			data-ay=".09"
		>
			<div
				data-s="Search field"
				data-in="search-bar"
				data-side="left"
				className="fld fr"
			>
				<Icon of="search" data-in-s="Icon" data-side="left" />
				<input
					data-in-s="Input"
					data-side="right"
					ref={field}
					role="combobox"
					aria-label="Search the shop"
					aria-autocomplete="list"
					aria-expanded={open}
					aria-controls={id}
					aria-activedescendant={open && words[on] ? `${id}${on}` : undefined}
					autoComplete="off"
					spellCheck={false}
					value={text}
					onChange={(e) => set({ text: e.target.value, open: true, on: 0 })}
					onKeyDown={(e) => {
						const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
						if (by && words.length) {
							e.preventDefault();
							set({
								text,
								open: true,
								on: (on + by + words.length) % words.length,
							});
						} else if (e.key === "Enter" && open && words[on]) {
							e.preventDefault();
							pick(words[on]);
						} else if (e.key === "Escape" && open) {
							e.preventDefault();
							set({ text, open: false, on: 0 });
						}
					}}
				/>
			</div>
			<div className="box pan" data-shut={open ? undefined : ""}>
				<div id={id} role="listbox" aria-label="Searches" className="ws">
					{words.map((word, i) => {
						const from = word.indexOf(typed);
						return (
							<button
								key={word}
								id={`${id}${i}`}
								data-s={i === 1 ? "Suggestion" : undefined}
								data-side="left"
								type="button"
								role="option"
								tabIndex={-1}
								aria-selected={i === on}
								data-on={i === on ? "" : undefined}
								onClick={() => pick(word)}
							>
								<Icon of="search" size={14} />
								<span>
									{word.slice(0, from)}
									<span
										data-s={
											typed && i === words.length - 1
												? "Highlighted match"
												: undefined
										}
										data-side="bottom"
									>
										{word.slice(from, from + typed.length)}
									</span>
									<b>{word.slice(from + typed.length)}</b>
								</span>
							</button>
						);
					})}
					{words.length ? null : <p className="dim">No search like that</p>}
				</div>
				<div className="gs">
					{goods.map((g, i) => (
						<button
							key={g}
							data-s={i ? undefined : "Product"}
							data-side="right"
							type="button"
							onClick={() => pick(GOODS[g].name.toLowerCase())}
						>
							<Good
								of={g}
								data-s={i === 1 ? "Thumbnail" : undefined}
								data-side="right"
							/>
							<span>
								<b>{GOODS[g].name}</b>
								<br />${GOODS[g].price}
							</span>
						</button>
					))}
					{goods.length ? null : <p className="dim">Nothing in the shop</p>}
				</div>
				<button
					data-s="View all results link"
					data-side="bottom"
					type="button"
					className="lk all"
				>
					See all results <Icon of="right" size={13} />
				</button>
			</div>
		</div>
	);
}

const GROUPS: [string, number, GoodName, "n1" | "n2" | "at"][] = [
	["Kites", 24, "ember", "n2"],
	["Stunt kites", 9, "stunt", "n1"],
	["Reels and line", 12, "reel", "at"],
	["Tails", 7, "tail", "at"],
	["Repair", 16, "tape", "n1"],
];

function CategoryPart() {
	return (
		<div data-p="category-grid" className="bare cat" data-ax="0" data-ay=".6">
			<div className="fx">
				<b data-s="Heading" data-side="left" className="big">
					What are you looking for?
				</b>
				<button
					data-s="View all link"
					data-side="right"
					type="button"
					className="lk gap"
				>
					Everything <Icon of="right" size={13} />
				</button>
			</div>
			<div className="g">
				{GROUPS.map(([name, n, of, on], i) => (
					<button
						key={name}
						data-s={i ? undefined : "Category"}
						data-side="left"
						data-ax="0"
						data-ay=".5"
						type="button"
						className="box"
					>
						<Good
							of={of}
							on={on}
							data-s={i === 2 ? "Category image" : undefined}
							data-side="right"
						/>
						<span className="fx">
							<b data-s={i === 3 ? "Name" : undefined} data-side="bottom">
								{name}
							</b>
							<small
								data-s={i === 4 ? "Count" : undefined}
								data-side="right"
								className="dim gap"
							>
								{n}
							</small>
						</span>
					</button>
				))}
			</div>
		</div>
	);
}

/** Where on the photo, in percent, and which product. */
const DOTS: [number, number, GoodName][] = [
	[50, 24, "coal"],
	[42.5, 52, "jacket"],
];

function HotspotsPart() {
	const [open, set, ref] = useDrawn(1);
	const dot = React.useRef<HTMLButtonElement>(null);
	const good = GOODS[DOTS[Math.max(open, 0)][2]];
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: Escape shuts the card from any button in it
		<div
			ref={ref}
			data-p="product-hotspots"
			className="box hot"
			data-ax="1"
			data-ay=".1"
			onKeyDown={(e) => open >= 0 && escapeTo(e, dot.current)}
		>
			<div data-s="Image" data-side="left" data-ay=".4" className="im">
				<Photo of="launch" at="xMidYMax" />
			</div>
			{DOTS.map(([x, y, of], i) => (
				<button
					key={of}
					ref={i === open ? dot : undefined}
					data-s={
						i === open ? "Active hotspot" : i === 0 ? "Hotspot" : undefined
					}
					data-side={i === open ? "right" : "left"}
					type="button"
					className="dot"
					style={{ left: `${x}%`, top: `${y}%` }}
					aria-label={GOODS[of].name}
					aria-expanded={i === open}
					onClick={() => set(i === open ? -1 : i)}
				/>
			))}
			{open < 0 ? null : (
				<div
					data-s="Product card"
					data-in="product-card"
					data-side="left"
					className="box pc"
				>
					<Good of={DOTS[open][2]} data-in-s="Product image" data-side="left" />
					<span>
						<b data-in-s="Name" data-side="top">
							{good.name}
						</b>
						<br />
						<span data-s="Price" data-in-s="Price" data-side="bottom">
							${good.price}
						</span>
					</span>
					<button
						data-s="View product link"
						data-side="right"
						type="button"
						className="btn sm gap"
					>
						View
					</button>
				</div>
			)}
		</div>
	);
}

export function Browse() {
	return (
		<div className="sc bn bn-brw">
			<Tile at="1/1/3/5">
				<FilterPart />
			</Tile>
			<Tile at="1/5/2/13">
				<ChipsPart />
			</Tile>
			<Tile at="2/5/3/13">
				<SuggestPart />
			</Tile>
			<Tile at="3/1/4/8">
				<CategoryPart />
			</Tile>
			<Tile at="3/8/4/13">
				<HotspotsPart />
			</Tile>
		</div>
	);
}
