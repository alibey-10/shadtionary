import * as React from "react";
import { Icon, Stars, Tile, useDrawn } from "./bento";
import { GOODS, Good, type GoodName } from "./goods";
import { usePanel } from "./use-panel";
import "./products.css";

function CardPart() {
	const [{ liked, added }, set, ref] = useDrawn({ liked: false, added: false });
	return (
		<div ref={ref} data-p="product-card" className="box pc" data-ay=".16">
			<div className="im">
				<Good of="ember" data-s="Product image" data-side="left" />
				<span data-s="Badge" data-side="left" className="new">
					New
				</span>
				<button
					data-s="Wishlist button"
					data-side="right"
					type="button"
					className="hrt"
					aria-label="Save the Kestrel"
					aria-pressed={liked}
					onClick={() => set({ liked: !liked, added })}
				>
					<Icon of="heart" size={19} />
				</button>
			</div>
			<div className="tx">
				<div className="fx">
					<b data-s="Name" data-side="left">
						Kestrel
					</b>
					<b data-s="Price" data-side="right" className="gap">
						$64
					</b>
				</div>
				<p
					data-s="Rating"
					data-in="star-rating"
					data-side="left"
					className="fx"
				>
					<Stars of={4.6} size={15} data-in-s="Stars" data-side="left" />
					<span data-in-s="Rating value" data-side="top">
						4.6
					</span>
					<span data-in-s="Review count" data-side="right" className="dim">
						(128)
					</span>
				</p>
				<button
					data-s="Add to cart button"
					data-side="right"
					type="button"
					className={added ? "btn" : "btn go"}
					onClick={() => set({ liked, added: !added })}
				>
					<Icon of={added ? "tick" : "bag"} size={16} />
					{added ? "In your bag" : "Add to bag"}
				</button>
			</div>
		</div>
	);
}

const SHELF: GoodName[] = ["delta", "box", "stunt", "pocket", "reel", "tail"];
const SIZES = ["Small", "Medium", "Large"];

function QuickViewPart() {
	const drawn = { of: "box" as GoodName, size: 1, added: false };
	const [{ of, size, added }, set] = React.useState(drawn);
	const [open, setOpen, ref] = usePanel({ reset: () => set(drawn) });
	return (
		<div
			ref={ref}
			data-p="product-quick-view"
			className="qv"
			data-ax="1"
			data-ay=".06"
		>
			<div
				data-s="Overlay"
				data-side="left"
				data-ax=".02"
				data-ay=".04"
				className="shelf"
				inert={open}
			>
				{SHELF.map((g) => (
					<button
						key={g}
						type="button"
						className="box"
						data-back={g === of ? "" : undefined}
						aria-haspopup="dialog"
						onClick={() => {
							set({ of: g, size: 1, added: false });
							setOpen(true);
						}}
					>
						<Good of={g} />
						<span>
							<b>{GOODS[g].name}</b>
							<br />
							Quick view
						</span>
					</button>
				))}
			</div>
			{open ? (
				<>
					<i className="veil" />
					<div className="box win" role="dialog" aria-label={GOODS[of].name}>
						<Good of={of} data-s="Product image" data-side="left" />
						<div className="tx">
							<button
								data-enter=""
								data-s="Close button"
								data-side="right"
								type="button"
								className="ib"
								aria-label="Close"
								onClick={() => setOpen(false)}
							>
								<Icon of="cross" size={15} />
							</button>
							<b data-s="Name" data-side="top" className="big">
								{GOODS[of].name}
							</b>
							<b data-s="Price" data-side="right">
								${GOODS[of].price}
							</b>
							{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
							<div
								data-s="Options"
								data-side="right"
								className="seg"
								role="group"
								aria-label="Size"
							>
								{SIZES.map((s, i) => (
									<button
										key={s}
										type="button"
										aria-label={s}
										aria-pressed={i === size}
										onClick={() => set({ of, size: i, added })}
									>
										{s[0]}
									</button>
								))}
							</div>
							<button
								data-s="Add to cart button"
								data-side="right"
								type="button"
								className={added ? "btn" : "btn go"}
								onClick={() => set({ of, size, added: !added })}
							>
								{added ? "In your bag" : "Add to bag"}
							</button>
							<button
								data-s="View details link"
								data-side="bottom"
								type="button"
								className="lk"
							>
								All details <Icon of="right" size={13} />
							</button>
						</div>
					</div>
				</>
			) : null}
		</div>
	);
}

function PricePart() {
	return (
		<div data-p="product-price" className="price" data-ax="0" data-ay=".4">
			<p>
				<b data-s="Current price" data-side="left">
					<sup>$</sup>48
				</b>
				<s data-s="Compare-at price" data-side="top" className="was">
					<span className="sr-only">Before: </span>$64
				</s>
				<span data-s="Discount badge" data-side="right" className="off">
					Save 25%
				</span>
			</p>
			<small data-s="Price note" data-side="bottom" className="dim">
				Tax included. Until Sunday, June 14
			</small>
		</div>
	);
}

function WishlistPart() {
	const [on, set, ref] = useDrawn(true);
	return (
		<div ref={ref} className="box row1">
			<Good of="stunt" on="n1" />
			<div>
				<b>Stunt kite</b>
				<p className="dim">Two lines, strong wind</p>
				<b>$96</b>
			</div>
			<button
				data-p="wishlist-button"
				data-ax="1"
				data-ay=".5"
				type="button"
				className="btn gap wl"
				aria-pressed={on}
				onClick={() => set(!on)}
			>
				<Icon data-s="Heart" data-side="left" of="heart" size={19} />
				<span data-s="Label" data-side="top">
					{on ? "Saved" : "Save"}
				</span>
				<span data-s="Count" data-side="right">
					{on ? 25 : 24}
				</span>
			</button>
		</div>
	);
}

const MORE: GoodName[] = [
	"reel",
	"tail",
	"tape",
	"coal",
	"pocket",
	"jacket",
	"delta",
];

function RecommendPart() {
	const [{ from, added }, set, ref] = useDrawn<{
		from: number;
		added: GoodName[];
	}>({ from: 0, added: [] });
	const go = (by: number) =>
		set({ from: (from + by + MORE.length) % MORE.length, added });
	return (
		<div
			ref={ref}
			data-p="product-recommendations"
			className="bare rec"
			data-ax="1"
			data-ay=".07"
		>
			<div className="fx">
				<b data-s="Heading" data-side="left" className="big">
					Goes well with your Kestrel
				</b>
				<span
					data-s="Previous / next buttons"
					data-side="right"
					className="fx gap"
				>
					<button
						type="button"
						className="btn"
						aria-label="Products before"
						onClick={() => go(-1)}
					>
						<Icon of="left" size={15} />
					</button>
					<button
						type="button"
						className="btn"
						aria-label="More products"
						onClick={() => go(1)}
					>
						<Icon of="right" size={15} />
					</button>
				</span>
			</div>
			<div className="g">
				{[0, 1, 2, 3].map((i) => {
					const of = MORE[(from + i) % MORE.length];
					const has = added.includes(of);
					return (
						<div
							key={of}
							data-s={i ? undefined : "Product"}
							data-in={i ? undefined : "product-card"}
							data-side="left"
							data-ax="0"
							data-ay=".88"
							className="box"
						>
							<Good
								of={of}
								on={i % 2 ? "n1" : "n2"}
								data-s={i ? undefined : "Product image"}
								data-in-s={i ? undefined : "Product image"}
								data-side="left"
							/>
							<div className="fx">
								<span>
									<b
										data-s={i === 1 ? "Name" : undefined}
										data-in-s={i ? undefined : "Name"}
										data-side={i ? "bottom" : "left"}
									>
										{GOODS[of].name}
									</b>
									<br />
									<span
										data-s={i === 2 ? "Price" : undefined}
										data-in-s={i ? undefined : "Price"}
										data-side="bottom"
									>
										${GOODS[of].price}
									</span>
								</span>
								<button
									data-s={i === 3 ? "Add to cart button" : undefined}
									data-in-s={i ? undefined : "Add to cart button"}
									data-side="right"
									type="button"
									className="btn gap"
									aria-label={`Add the ${GOODS[of].name.toLowerCase()}`}
									aria-pressed={has}
									onClick={() =>
										set({
											from,
											added: has
												? added.filter((g) => g !== of)
												: [...added, of],
										})
									}
								>
									<Icon of={has ? "tick" : "plus"} size={15} />
								</button>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}

export function Products() {
	return (
		<div className="sc bn bn-goods">
			<Tile at="1/1/2/6">
				<CardPart />
			</Tile>
			<Tile at="1/6/2/13">
				<QuickViewPart />
			</Tile>
			<Tile at="2/1/3/6">
				<PricePart />
			</Tile>
			<Tile at="2/6/3/13">
				<WishlistPart />
			</Tile>
			<Tile at="3/1/4/13">
				<RecommendPart />
			</Tile>
		</div>
	);
}
