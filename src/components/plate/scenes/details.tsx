import * as React from "react";
import { type ICONS, Icon, Stars, Tile, useDrawn } from "./bento";
import { Good, type GoodName } from "./goods";
import { SAILS } from "./kite";
import { Photo, type PhotoName } from "./photo";
import "./details.css";

const SHOTS: [PhotoName, string][] = [
	["firstLight", "The Kestrel over the dunes"],
	["closeUp", "Its seams from below"],
	["reel", "The reel that comes with it"],
	["launch", "Held up before a launch"],
];

function GalleryPart() {
	const [at, set, ref] = useDrawn(0);
	const go = (by: number) => set((at + by + SHOTS.length) % SHOTS.length);
	return (
		<div ref={ref} data-p="product-gallery" className="pg" data-ay=".035">
			<div className="th">
				{SHOTS.map(([of, text], i) => (
					<button
						key={of}
						data-s={
							i === at
								? "Selected thumbnail"
								: i === (at === 2 ? 3 : 2)
									? "Thumbnail"
									: undefined
						}
						data-side="left"
						type="button"
						aria-label={text}
						aria-current={i === at || undefined}
						onClick={() => set(i)}
					>
						<Photo of={of} />
					</button>
				))}
			</div>
			<div className="box main">
				<div
					data-s="Slide"
					data-side="right"
					data-ay=".2"
					role="img"
					aria-label={SHOTS[at][1]}
				>
					<Photo of={SHOTS[at][0]} />
				</div>
				<span data-s="Counter" data-side="bottom" className="num">
					{at + 1} of {SHOTS.length}
				</span>
				<span
					data-s="Previous / next buttons"
					data-side="right"
					className="ars"
				>
					<button
						type="button"
						aria-label="Picture before"
						onClick={() => go(-1)}
					>
						<Icon of="left" size={16} />
					</button>
					<button type="button" aria-label="Next slide" onClick={() => go(1)}>
						<Icon of="right" size={16} />
					</button>
				</span>
			</div>
		</div>
	);
}

const SIZES: [string, number][] = [
	["Small", 48],
	["Medium", 64],
	["Large", 82],
];

function BuyPart() {
	const [{ size, n, added }, set, ref] = useDrawn({
		size: 1,
		n: 1,
		added: false,
	});
	const price = SIZES[size][1];
	return (
		<div ref={ref} data-p="buy-box" className="box buy" data-ay=".08">
			<b data-s="Product name" data-side="left">
				Kestrel
			</b>
			<div className="fx">
				<b data-s="Price" data-side="left" className="big">
					${price}
				</b>
				<span
					data-s="Rating"
					data-in="star-rating"
					data-side="right"
					className="fx gap rt"
				>
					<Stars of={4.6} data-in-s="Stars" data-side="left" />
					<span data-in-s="Review count" data-side="right">
						128
					</span>
				</span>
			</div>
			{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
			<div
				data-s="Options"
				data-side="right"
				className="seg"
				role="group"
				aria-label="Size"
			>
				{SIZES.map(([name], i) => (
					<button
						key={name}
						type="button"
						aria-pressed={i === size}
						onClick={() => set({ size: i, n, added: false })}
					>
						{name}
					</button>
				))}
			</div>
			<div className="fx act">
				<span
					data-p="quantity-selector"
					data-s="Quantity"
					data-side="left"
					data-ax=".5"
					data-ay="-.15"
					className="qty"
				>
					<button
						data-s="Decrease button"
						data-side="left"
						type="button"
						aria-label="One less"
						disabled={n < 2}
						onClick={() => set({ size, n: n - 1, added: false })}
					>
						<Icon of="minus" size={13} />
					</button>
					<span data-s="Number input" data-side="top" aria-live="polite">
						{n}
					</span>
					<button
						data-s="Increase button"
						data-side="right"
						type="button"
						aria-label="One more"
						disabled={n > 8}
						onClick={() => set({ size, n: n + 1, added: false })}
					>
						<Icon of="plus" size={13} />
					</button>
				</span>
				<button
					data-p="add-to-cart-button"
					data-s="Add to cart button"
					data-side="right"
					type="button"
					className={added ? "btn" : "btn go"}
					onClick={() => set({ size, n, added: !added })}
				>
					<Icon
						data-s="Icon"
						data-side="left"
						of={added ? "tick" : "bag"}
						size={17}
					/>
					<span
						data-s={added ? "Added to cart message" : "Label"}
						data-side="top"
					>
						{added ? "In your bag" : "Add to bag"}
					</span>
					{added ? null : (
						<span data-s="Amount" data-side="right">
							${price * n}
						</span>
					)}
				</button>
			</div>
			<p data-s="Stock status" data-side="bottom" className="fx">
				<Icon of="tick" size={15} /> In stock, leaves tomorrow
			</p>
		</div>
	);
}

const PROMISES: [keyof typeof ICONS, string, string][] = [
	["truck", "Free delivery", "From $150"],
	["undo", "30 days to return it", "Flown or not"],
	["lock", "Safe payment", "By card or wallet"],
	["pen", "Repairs for life", "You pay the postage"],
];

function TrustPart() {
	return (
		<div
			data-p="trust-badges"
			className="bare trust"
			data-ax="1.012"
			data-ay=".5"
		>
			{PROMISES.map(([icon, title, text], i) => (
				<div
					key={title}
					data-s={i === 3 ? "Badge" : undefined}
					data-side="right"
					data-ax="1"
					data-ay=".5"
				>
					<span data-s={i ? undefined : "Icon"} data-side="left" className="ic">
						<Icon of={icon} size={23} />
					</span>
					<span>
						<b data-s={i === 1 ? "Promise" : undefined} data-side="top">
							{title}
						</b>
						<br />
						<span
							data-s={i === 2 ? "Detail" : undefined}
							data-side="bottom"
							className="dim"
						>
							{text}
						</span>
					</span>
				</div>
			))}
		</div>
	);
}

/** What the sails look like on a kite. A sold-out one cannot be chosen. */
const SEWN: GoodName[] = ["ember", "chalk", "coal"];

function SwatchPart() {
	const name = React.useId();
	const [at, set, ref] = useDrawn(0);
	return (
		<div ref={ref} className="swp">
			<Good of={SEWN[at]} className="box" />
			<fieldset data-p="color-swatches" data-ax="-.02" data-ay=".88">
				<legend>
					Sail:{" "}
					<span data-s="Color name" data-side="top">
						{SAILS[at].name}
					</span>
				</legend>
				<div className="fx">
					{SAILS.map(({ name: color, a, b, out }, i) => (
						<label
							key={color}
							data-s={
								i === at
									? "Selected swatch"
									: out
										? "Sold-out swatch"
										: i === (at === 1 ? 2 : 1)
											? "Swatch"
											: undefined
							}
							data-side={i === at ? "left" : out ? "right" : "bottom"}
							data-out={out ? "" : undefined}
						>
							<input
								type="radio"
								name={name}
								aria-label={out ? `${color}, sold out` : color}
								disabled={out}
								checked={i === at}
								onChange={() => set(i)}
							/>
							<i
								className="pic"
								style={{
									background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)`,
								}}
							/>
						</label>
					))}
				</div>
			</fieldset>
		</div>
	);
}

/** Chest, waist and arms in centimeters. */
const CUTS: [string, number[]][] = [
	["S", [92, 78, 61]],
	["M", [100, 86, 63]],
	["L", [108, 94, 65]],
	["XL", [116, 104, 67]],
];

function SizePart() {
	const [{ unit, at }, set, ref] = useDrawn({ unit: "cm", at: 1 });
	return (
		<div ref={ref} data-p="size-guide" className="box sg" data-ay=".09">
			<div className="fx">
				<b data-s="Title" data-side="top" className="big">
					Club jacket sizes
				</b>
				{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
				<div
					data-s="Unit toggle"
					data-side="right"
					className="un gap"
					role="group"
					aria-label="Unit"
				>
					{["cm", "in"].map((u) => (
						<button
							key={u}
							type="button"
							aria-pressed={u === unit}
							onClick={() => set({ unit: u, at })}
						>
							{u}
						</button>
					))}
				</div>
			</div>
			<table>
				<thead>
					<tr data-s="Measurements" data-side="left" data-ax=".01">
						<th scope="col">Size</th>
						<th scope="col">Chest</th>
						<th scope="col">Waist</th>
						<th scope="col">Arm</th>
					</tr>
				</thead>
				<tbody>
					{CUTS.map(([name, parts], i) => (
						<tr
							key={name}
							data-s={i === at ? "Your size" : undefined}
							data-side="right"
							data-ax=".99"
							data-on={i === at ? "" : undefined}
						>
							<th scope="row">
								<button
									data-s={i === (at === 2 ? 1 : 2) ? "Size" : undefined}
									data-side="left"
									type="button"
									aria-pressed={i === at}
									aria-label={`Mark size ${name}`}
									onClick={() => set({ unit, at: i })}
								>
									{name}
								</button>
							</th>
							{parts.map((cm) => (
								<td key={cm}>{unit === "cm" ? cm : (cm / 2.54).toFixed(1)}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			<p data-s="Measuring tip" data-side="bottom" className="dim">
				Between two sizes? Take the bigger one.
			</p>
		</div>
	);
}

/** Of 128 ratings, from five stars down to one. */
const SPREAD = [96, 20, 7, 3, 2];
const REVIEWS: [number, string, string, string, number][] = [
	[
		5,
		"Up on the first try",
		"My daughter is seven and had it in the air before I found my glasses.",
		"Mia",
		14,
	],
	[
		4,
		"Great sail, short line",
		"Flies in almost no wind. I bought a second line, because 200 feet are gone quickly.",
		"Jonas",
		9,
	],
	[
		3,
		"Good, but not in a storm",
		"Lovely up to 20 mph. After that it pulls like a dog.",
		"Li",
		3,
	],
	[2, "The bag tore", "The kite is fine. The bag was not.", "Sam", 1],
	[1, "Lost it", "It flew away. My own fault, I think.", "Ana", 22],
];

function ReviewsPart() {
	const [{ only, helped }, set, ref] = useDrawn<{
		only: number | null;
		helped: number[];
	}>({ only: null, helped: [] });
	const shown = REVIEWS.filter(([n]) => !only || n === only).slice(0, 2);
	return (
		<div ref={ref} data-p="product-reviews" className="box rv" data-ay=".5">
			<div className="sum">
				<div className="fx">
					<b data-s="Average rating" data-side="left">
						4.6
					</b>
					<span>
						<Stars of={4.6} size={20} />
						<br />
						<span data-s="Review count" data-side="top" data-ax="1.45">
							128 reviews
						</span>
					</span>
				</div>
				{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
				<div
					data-s="Rating distribution"
					data-side="left"
					data-ax="-.03"
					data-ay=".5"
					role="group"
					aria-label="Show only"
				>
					{SPREAD.map((n, i) => {
						const stars = 5 - i;
						return (
							<button
								key={stars}
								type="button"
								aria-label={`${n} reviews with ${stars} stars`}
								aria-pressed={only === stars}
								onClick={() =>
									set({ only: only === stars ? null : stars, helped })
								}
							>
								{stars}
								<i>
									<i style={{ width: `${(n / 96) * 100}%` }} />
								</i>
								<small>{n}</small>
							</button>
						);
					})}
				</div>
				<button
					data-s="Write a review button"
					data-side="left"
					type="button"
					className="btn"
				>
					Write a review
				</button>
			</div>
			<div className="ls">
				{shown.map(([stars, title, text, who, n], i) => (
					<article
						key={title}
						data-s={i ? undefined : "Review"}
						data-side="right"
						data-ax="1"
						data-ay=".3"
					>
						<div className="fx">
							<Stars of={stars} />
							<b>{title}</b>
						</div>
						<p>{text}</p>
						{stars === 5 ? (
							<div data-s="Customer photos" data-side="right" className="own">
								<span>
									<Photo of="lowTide" />
								</span>
								<span>
									<Photo of="clubDay" />
								</span>
							</div>
						) : null}
						<div className="fx">
							<b>{who}</b>
							<span
								data-s={
									i === shown.length - 1 ? "Verified buyer badge" : undefined
								}
								data-side="bottom"
								className="fx buyer"
							>
								<Icon of="tick" size={13} /> Bought it here
							</span>
							<button
								data-s={i === shown.length - 1 ? "Helpful button" : undefined}
								data-side="right"
								type="button"
								className="btn sm gap"
								aria-pressed={helped.includes(stars)}
								onClick={() =>
									set({
										only,
										helped: helped.includes(stars)
											? helped.filter((h) => h !== stars)
											: [...helped, stars],
									})
								}
							>
								Helpful, {n + (helped.includes(stars) ? 1 : 0)}
							</button>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}

export function Details() {
	return (
		<div className="sc bn bn-det">
			<Tile at="1/1/2/8">
				<GalleryPart />
			</Tile>
			<Tile at="1/8/2/13">
				<BuyPart />
			</Tile>
			<Tile at="2/1/3/13">
				<TrustPart />
			</Tile>
			<Tile at="3/1/4/6">
				<SwatchPart />
			</Tile>
			<Tile at="3/6/4/13">
				<SizePart />
			</Tile>
			<Tile at="4/1/5/13">
				<ReviewsPart />
			</Tile>
		</div>
	);
}
