import * as React from "react";
import { Kite, SAILS } from "./kite";
import { escapeTo, useOnVisit } from "./on-visit";
import "./shop.css";

const NAV_LINKS = [
	["All kites", "24 sails, big and small"],
	["First kites", "Easy to get in the air"],
	["Strong wind", "Small sails, stiff frames"],
	["Kits", "Cut, glue and fly your own"],
];
const TABS = [
	[
		"Details",
		"A ripstop sail on a carbon frame. It packs down to the length of your forearm and goes up in one pull.",
	],
	[
		"Wind",
		"Flies from a light breeze at 6 mph up to a steady 22 mph. Add more tail when it gets gusty.",
	],
	[
		"Care",
		"Rinse off salt water, dry the sail flat, and keep the line on its reel. Small tears can be taped.",
	],
];
const FAQ = [
	["Is line included?", "Yes, 200 feet of it on a hand reel."],
	["Can a child fly it?", "From about age six, with a small sail."],
	["How long does delivery take?", "Two days, flat in a tube."],
	["Do you fix kites?", "For life. You only pay the postage."],
];
const SIZES = [
	{ name: "Small", price: 48, scale: 0.82, icon: 5 },
	{ name: "Medium", price: 64, scale: 1, icon: 6.5 },
	{ name: "Large", price: 82, scale: 1.18, icon: 8 },
];
const CARDS = [
	{ name: "Spare tail", text: "Fits every sail", price: "$9" },
	{ name: "Hand reel", text: "Holds 330 feet", price: "$18" },
	{ name: "Pocket kite", text: "Opens in seconds", price: "$24" },
];
/** Arrow keys for a row of buttons where only the chosen one is in tab order. */
function step(
	e: React.KeyboardEvent<HTMLElement>,
	at: number,
	count: number,
	pick: (i: number) => void,
) {
	const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
	if (!by) return;
	e.preventDefault();
	const next = (at + by + count) % count;
	pick(next);
	e.currentTarget.querySelectorAll<HTMLElement>("button")[next]?.focus();
}

const Chevron = ({ d }: { d: string }) => (
	<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
		<path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" />
	</svg>
);

/** The kite in the air, close up, and laid out with what comes in the box. */
function Slides({ color, size }: { color: number; size: number }) {
	const kite = <Kite color={color} tail={48} size={size} />;
	const ink = { fill: "none", stroke: "var(--pl-ink)" };
	return [
		<React.Fragment key="air">
			<path d="M0 0H636V430H0Z" fill="var(--pl-n1)" />
			<path
				d="M0 352C110 300 230 318 330 338S540 352 636 300V430H0Z"
				fill="var(--pl-n2)"
			/>
			<path
				d="M0 356C70 338 150 334 238 356S470 402 636 356V430H0Z"
				fill="var(--pl-ink)"
			/>
			<path d="M139 281Q310 268 415 172" {...ink} strokeWidth="1.6" />
			<g strokeLinecap="round" strokeLinejoin="round" {...ink}>
				<path d="M103 345L113 316L118 345" strokeWidth="7" />
				<path d="M113 314L106 290" strokeWidth="15" stroke="var(--pl-a)" />
				<path d="M108 289L139 281" strokeWidth="6" stroke="var(--pl-a)" />
				<path d="M105 266Q95 272 88 266" strokeWidth="5" />
				<circle cx="106" cy="268" r="8" fill="var(--pl-ink)" stroke="none" />
			</g>
			<g transform="translate(446 178) rotate(18) scale(.9)">{kite}</g>
		</React.Fragment>,
		<React.Fragment key="close">
			<path d="M0 0H636V430H0Z" fill="var(--pl-at)" />
			<path d="M-10 420Q170 380 300 232" {...ink} strokeWidth="2.5" />
			<g transform="translate(352 212) rotate(-24) scale(2.05)">{kite}</g>
		</React.Fragment>,
		<React.Fragment key="box">
			<path d="M0 0H636V430H0Z" fill="var(--pl-n2)" />
			<path
				d="M330 64H556V366H330Z"
				fill="var(--pl-paper)"
				stroke="var(--pl-ink)"
				strokeWidth="3"
				strokeLinejoin="round"
			/>
			<g {...ink} strokeWidth="13">
				<path d="M443 112V170" strokeLinecap="round" />
				<circle cx="443" cy="236" r="60" fill="var(--pl-n2)" />
				<path d="M443 176V296" strokeWidth="8" />
				<circle cx="443" cy="236" r="17" fill="var(--pl-a)" strokeWidth="6" />
				<path d="M487 280Q520 330 486 336H396" strokeWidth="2.5" />
			</g>
			<g transform="translate(172 188) scale(1.05)">
				<Kite color={color} tail={16} size={size} />
			</g>
		</React.Fragment>,
	].map((scene, i) => (
		<svg
			// biome-ignore lint/suspicious/noArrayIndexKey: three fixed slides
			key={i}
			className="pic"
			viewBox="0 0 636 430"
			role="img"
			aria-label={
				[
					"A person on a hill flying the Kestrel kite",
					"The Kestrel kite up close",
					"The Kestrel kite next to its reel",
				][i]
			}
		>
			<g>{scene}</g>
		</svg>
	));
}

const AVERAGE = 4.6;
const STAR =
	"M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8Z";

/** The average, until someone picks a star to give their own. */
function Rating({
	mine,
	setMine,
}: {
	mine: number;
	setMine: (stars: number) => void;
}) {
	const id = React.useId();
	const shown = mine || AVERAGE;
	return (
		<fieldset
			data-p="star-rating"
			data-s="Rating"
			data-side="left"
			data-ax="1.02"
			className="rate"
		>
			<legend className="sr-only">Rate the Kestrel</legend>
			<div data-s="Stars" data-side="top" className="strs">
				{[1, 2, 3, 4, 5].map((n) => (
					<label
						key={n}
						data-s={n === 1 ? "Star" : n === 5 ? "Partial star" : undefined}
						data-side="bottom"
						style={
							{
								"--fill": `${Math.round(Math.max(0, Math.min(1, shown - n + 1)) * 100)}%`,
							} as React.CSSProperties
						}
					>
						<input
							type="radio"
							name={`${id}stars`}
							aria-label={`${n} out of 5 stars`}
							checked={mine === n}
							onChange={() => setMine(n)}
						/>
						<svg viewBox="0 0 20 20" width="22" aria-hidden="true">
							<path d={STAR} />
						</svg>
						<svg viewBox="0 0 20 20" width="22" aria-hidden="true">
							<path d={STAR} />
						</svg>
					</label>
				))}
			</div>
			<b data-s="Rating value" data-side="top">
				{shown}
			</b>
			<span data-s="Review count" data-side="right">
				{mine ? "Your rating" : "128 reviews"}
			</span>
		</fieldset>
	);
}

export function Shop() {
	const id = React.useId();
	const [menu, setMenu] = React.useState(true);
	const [slide, setSlide] = React.useState(0);
	const [color, setColor] = React.useState(0);
	const [size, setSize] = React.useState(1);
	const [tab, setTab] = React.useState(0);
	const [open, setOpen] = React.useState(0);
	const [saved, setSaved] = React.useState([false, false, true]);
	const [mine, setMine] = React.useState(0);
	const menuButton = React.useRef<HTMLButtonElement>(null);
	const ref = useOnVisit(() => {
		setMenu(true);
		setOpen(0);
		setMine(0);
	});
	return (
		<div className="sc sc-shop" ref={ref}>
			<div data-p="announcement-bar" className="alert">
				<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
					<path
						d="M10 2L19 18H1Z"
						fill="var(--pl-ink)"
						stroke="var(--pl-ink)"
						strokeWidth="2"
						strokeLinejoin="round"
					/>
					<path
						d="M10 7v5.5M10 14.4v1.8"
						stroke="var(--pl-n1)"
						strokeWidth="2"
					/>
				</svg>
				<span data-s="Message">
					<b>Storm on the coast.</b> Orders leave a day late this week.
				</span>
				<button data-s="Link" type="button">
					Track an order
				</button>
			</div>
			<div data-p="store-header" data-ay=".22" className="hd">
				<b data-s="Logo" className="brand">
					Updraft
				</b>
				<div data-s="Nav links" className="slot">
					{/* biome-ignore lint/a11y/noStaticElementInteractions: Escape shuts the menu from the trigger button */}
					<div
						data-p="mega-menu"
						data-z="2"
						data-ay=".31"
						className="nm"
						onKeyDown={(e) => menu && escapeTo(e, menuButton.current)}
					>
						<ul data-s="Link row" className="nl">
							<li>
								<button
									ref={menuButton}
									data-s="Trigger"
									type="button"
									aria-expanded={menu}
									aria-controls={`${id}menu`}
									onClick={() => setMenu(!menu)}
								>
									Kites
									<svg viewBox="0 0 10 6" width="11" aria-hidden="true">
										<path
											d="M1 1l4 4 4-4"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.8"
										/>
									</svg>
								</button>
							</li>
							<li>Reels</li>
							<li>Repairs</li>
							<li>Lessons</li>
						</ul>
						<div
							data-s="Panel"
							id={`${id}menu`}
							className="np"
							data-shut={menu ? undefined : ""}
						>
							<i data-s="Indicator" data-side="left" className="nt" />
							{NAV_LINKS.map(([title, text], i) => (
								<span
									key={title}
									data-s={i === 1 ? "Category link" : undefined}
									data-side="right"
								>
									<b>{title}</b>
									{text}
								</span>
							))}
						</div>
					</div>
				</div>
				<div className="acts">
					<label
						data-s="Search bar"
						data-p="product-search"
						data-ax=".96"
						data-ay="1.16"
						className="fr find"
					>
						<svg
							data-s="Icon"
							viewBox="0 0 20 20"
							width="18"
							aria-hidden="true"
						>
							<path
								d="M13 13l5 5M15 8.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							/>
						</svg>
						<input
							data-s="Input"
							type="search"
							aria-label="Search kites"
							placeholder="Search kites"
						/>
					</label>
					<button data-s="Cart icon" type="button" className="bag">
						Bag, 2
					</button>
				</div>
			</div>
			<div className="row under">
				<div data-p="breadcrumb" className="crumbs">
					<ol>
						<li>
							<span data-s="Link" className="lk">
								Home
							</span>
							<i data-s="Separator" aria-hidden="true">
								/
							</i>
						</li>
						<li>
							<span className="lk">Kites</span>
							<i aria-hidden="true">/</i>
						</li>
						<li>
							<b data-s="Page" aria-current="page">
								Kestrel
							</b>
						</li>
					</ol>
				</div>
			</div>
			<div className="prod">
				<div>
					<section
						data-p="product-gallery"
						className="caro"
						aria-roledescription="carousel"
						aria-label="Pictures of the Kestrel"
					>
						<div
							data-s="Slide"
							data-side="right"
							data-ay=".74"
							className="frame"
						>
							<div
								className="track"
								style={{ transform: `translateX(${-slide * 100}%)` }}
							>
								<Slides color={color} size={SIZES[size].scale} />
							</div>
						</div>
						<button
							type="button"
							className="ar l"
							aria-label="Previous slide"
							onClick={() => setSlide((slide + 2) % 3)}
						>
							<Chevron d="M12.5 4L6.5 10l6 6" />
						</button>
						<button
							data-s="Previous / next buttons"
							type="button"
							className="ar r"
							aria-label="Next slide"
							onClick={() => setSlide((slide + 1) % 3)}
						>
							<Chevron d="M7.5 4l6 6-6 6" />
						</button>
						<div data-s="Dots" className="dots">
							{[0, 1, 2].map((i) => (
								<button
									key={i}
									type="button"
									aria-label={`Picture ${i + 1}`}
									aria-current={slide === i ? "true" : undefined}
									onClick={() => setSlide(i)}
								/>
							))}
						</div>
					</section>
					<div data-p="product-details-tabs" data-ay=".385" className="tabs">
						<div
							data-s="Tab list"
							data-side="top"
							data-ax=".6"
							className="tl"
							role="tablist"
							aria-label="About the Kestrel"
							onKeyDown={(e) => step(e, tab, 3, setTab)}
						>
							{TABS.map(([t], i) => (
								<button
									key={t}
									type="button"
									role="tab"
									id={`${id}tab${i}`}
									aria-controls={`${id}panel`}
									aria-selected={tab === i}
									tabIndex={tab === i ? 0 : -1}
									data-s={i === 2 ? "Tab" : undefined}
									data-side="top"
									onClick={() => setTab(i)}
								>
									{t}
									{tab === i ? (
										<i data-s="Indicator" data-side="top" data-ax="1.06" />
									) : null}
								</button>
							))}
						</div>
						<p
							data-s="Content"
							role="tabpanel"
							id={`${id}panel`}
							aria-labelledby={`${id}tab${tab}`}
						>
							{TABS[tab][1]}
						</p>
					</div>
				</div>
				<div className="buy">
					<div data-p="buy-box" data-ax="1.02" data-ay=".06" className="bb">
						<div>
							<div className="what">
								<div data-s="Product name" data-side="left" className="sc-h3">
									Kestrel
								</div>
								<b data-s="Price" data-side="right">
									${SIZES[size].price}
								</b>
							</div>
							<Rating mine={mine} setMine={setMine} />
							<p>
								A steady kite for beaches and hills. Good for a first flight,
								and still fun after a hundred.
							</p>
						</div>
						<fieldset
							data-p="color-swatches"
							data-s="Options"
							data-side="right"
							className="opt sails"
						>
							<legend>Sail</legend>
							{SAILS.map(({ name, a, b, out }, i) => (
								<label
									key={name}
									data-s={
										i === color
											? "Selected swatch"
											: out
												? "Sold-out swatch"
												: i === (color === 1 ? 2 : 1)
													? "Swatch"
													: undefined
									}
									data-side={i === color || out ? "top" : "bottom"}
									data-out={out ? "" : undefined}
								>
									<input
										type="radio"
										name={`${id}sail`}
										aria-label={out ? `${name}, sold out` : name}
										disabled={out}
										checked={color === i}
										onChange={() => setColor(i)}
									/>
									<i
										className="pic"
										style={{
											background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)`,
										}}
									/>
								</label>
							))}
							<span data-s="Color name" data-side="right">
								{SAILS[color].name}
							</span>
						</fieldset>
						<div className="opt">
							<div className="lab" id={`${id}size`}>
								Size
							</div>
							{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
							<div
								data-p="size-selector"
								className="tg"
								role="group"
								aria-labelledby={`${id}size`}
							>
								{SIZES.map((s, i) => (
									<button
										key={s.name}
										type="button"
										data-s={i === size ? "Selected size" : undefined}
										aria-pressed={size === i}
										onClick={() => setSize(i)}
									>
										<svg
											data-s={i === 0 ? "Icon" : undefined}
											viewBox="0 0 20 20"
											width="18"
											aria-hidden="true"
										>
											<path
												d={`M10 ${10 - s.icon}L${10 + s.icon * 0.8} ${10 - s.icon * 0.2}L10 ${10 + s.icon}L${10 - s.icon * 0.8} ${10 - s.icon * 0.2}Z`}
												fill="none"
												stroke="currentColor"
												strokeWidth="1.8"
												strokeLinejoin="round"
											/>
										</svg>
										<span data-s={i === 2 ? "Size name" : undefined}>
											{s.name}
										</span>
									</button>
								))}
							</div>
						</div>
						<button
							data-s="Add to cart button"
							data-in="add-to-cart-button"
							data-side="right"
							type="button"
							className="add"
						>
							<svg
								data-in-s="Icon"
								viewBox="0 0 20 20"
								width="20"
								aria-hidden="true"
							>
								<path
									d="M3.5 6.5h13l1 11h-15ZM6.8 9V5.2a3.2 3.2 0 0 1 6.4 0V9"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinejoin="round"
								/>
							</svg>
							<span data-in-s="Label">Add to bag, ${SIZES[size].price}</span>
						</button>
					</div>
					<div data-p="faq-accordion" data-ay=".362" className="acc">
						{FAQ.map(([q, a], i) => (
							<div
								key={q}
								data-s={i === Math.max(open, 0) ? "Item" : undefined}
								data-ax=".72"
								data-ay=".004"
							>
								<button
									type="button"
									id={`${id}q${i}`}
									aria-controls={`${id}a${i}`}
									data-s={i === 0 ? "Question" : undefined}
									aria-expanded={open === i}
									onClick={() => setOpen(open === i ? -1 : i)}
								>
									{q}
									<svg
										data-s={i === 1 ? "Trigger icon" : undefined}
										data-side="right"
										viewBox="0 0 14 14"
										width="15"
										aria-hidden="true"
									>
										<path
											d={open === i ? "M1 7H13" : "M1 7H13M7 1V13"}
											stroke="currentColor"
											strokeWidth="2"
										/>
									</svg>
								</button>
								<p
									id={`${id}a${i}`}
									hidden={open !== i}
									data-s={i === open ? "Answer" : undefined}
									data-side="right"
								>
									{a}
								</p>
							</div>
						))}
					</div>
				</div>
			</div>
			<div className="cards">
				{CARDS.map((c, i) => (
					<div
						key={c.name}
						className="cd"
						data-p={i === 0 ? "product-card" : undefined}
					>
						<svg
							data-s="Product image"
							data-side="left"
							viewBox="0 0 120 112"
							className="pic"
							aria-hidden="true"
						>
							<g>
								<path d="M0 0H120V112H0Z" fill="var(--pl-n2)" />
								{
									[
										<g key="tail">
											<path
												d="M-4 88Q22 20 52 58T124 26"
												stroke="var(--pl-ink)"
												strokeWidth="2.5"
												fill="none"
											/>
											{[
												[15, 53, -50],
												[43, 48, 38],
												[70, 70, 14],
												[98, 53, -52],
											].map(([x, y, r], n) => (
												<path
													key={x}
													d="M0 0L-17 -10Q-13 0 -17 10ZM0 0L17 -10Q13 0 17 10Z"
													fill={n % 2 ? "var(--pl-a)" : "var(--pl-ink)"}
													stroke="var(--pl-ink)"
													strokeWidth="2"
													strokeLinejoin="round"
													transform={`translate(${x} ${y}) rotate(${r})`}
												/>
											))}
										</g>,
										<g key="reel" fill="none" stroke="var(--pl-ink)">
											<path
												d="M60 6V28"
												strokeWidth="9"
												strokeLinecap="round"
											/>
											<circle
												cx="60"
												cy="62"
												r="31"
												strokeWidth="8"
												fill="var(--pl-paper)"
											/>
											<path d="M60 31V93" strokeWidth="6" />
											<circle
												cx="60"
												cy="62"
												r="9"
												fill="var(--pl-a)"
												strokeWidth="4"
											/>
											<path d="M89 73Q100 100 124 96" strokeWidth="2" />
										</g>,
										<g key="kite" transform="translate(62 52) rotate(14)">
											<Kite color={2} tail={0} size={0.42} />
										</g>,
									][i]
								}
							</g>
						</svg>
						<div className="cb">
							<div className="ch">
								<b data-s="Name" data-side="top">
									{c.name}
								</b>
								<span>{c.text}</span>
								<button
									data-s="Wishlist button"
									data-side="right"
									type="button"
									aria-label={`Save the ${c.name.toLowerCase()}`}
									aria-pressed={saved[i]}
									onClick={() =>
										setSaved(saved.map((v, j) => (j === i ? !v : v)))
									}
								>
									<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
										<path
											d="M10 17S2.5 12.5 2.5 7.5a3.8 3.8 0 0 1 7.5-1.5 3.8 3.8 0 0 1 7.5 1.5c0 5-7.5 9.5-7.5 9.5Z"
											fill={saved[i] ? "currentColor" : "none"}
											stroke="currentColor"
											strokeWidth="2"
											strokeLinejoin="round"
										/>
									</svg>
								</button>
							</div>
							<div className="cf">
								<b data-s="Price" data-side="bottom">
									{c.price}
								</b>
								<button
									data-s="Add to cart button"
									data-side="right"
									type="button"
								>
									Add to bag
								</button>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
