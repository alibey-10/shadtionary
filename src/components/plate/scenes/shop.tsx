import * as React from "react";
import { KITE_COLORS, Kite } from "./kite";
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
const PROMISES = [
	"Repairs for life",
	"Free lessons on Sundays",
	"Made in small batches",
	"Returns within 60 days",
	"Spare parts for every kite",
	"Ships flat in a tube",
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

/** Two of the people in the avatar group, drawn; the others show initials. */
const Face = ({ bg, hair, top }: { bg: string; hair: string; top: string }) => (
	<svg
		data-s="AvatarImage"
		className="pic"
		viewBox="0 0 40 40"
		aria-hidden="true"
	>
		<g>
			<path d="M0 0H40V40H0Z" fill={bg} />
			<path d="M6 42Q7 29 20 29T34 42Z" fill={top} />
			<path d="M16.5 24H23.5V31Q20 34 16.5 31Z" fill="var(--pl-paper)" />
			<path
				d="M13 15Q13 9 20 9T27 15V19Q27 27 20 27T13 19Z"
				fill="var(--pl-paper)"
			/>
			<path d={hair} fill="var(--pl-ink)" />
		</g>
	</svg>
);

const calmQuery = "(prefers-reduced-motion: reduce)";
/** Whether the visitor asked their device for less movement. */
const useCalm = () =>
	React.useSyncExternalStore(
		(changed) => {
			const query = window.matchMedia(calmQuery);
			query.addEventListener("change", changed);
			return () => query.removeEventListener("change", changed);
		},
		() => window.matchMedia(calmQuery).matches,
		() => false,
	);

/** The strip only runs up close, where it can be stopped. */
function Marquee() {
	const calm = useCalm();
	const [choice, setChoice] = React.useState<boolean>();
	const moving = choice ?? !calm;
	return (
		<div
			data-p="marquee"
			data-ay="0"
			className="mq"
			data-moving={moving ? "" : undefined}
		>
			<div className="lane">
				<div className="run">
					{["a", "b"].map((k, n) => (
						<div key={k} aria-hidden={n ? true : undefined}>
							{PROMISES.map((text) => (
								<span key={text}>{text}</span>
							))}
						</div>
					))}
				</div>
			</div>
			<div className="stop">
				<button
					type="button"
					aria-label={moving ? "Pause the strip" : "Play the strip"}
					onClick={() => setChoice(!moving)}
				>
					<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
						<path className="pause" d="M4.5 3h4v14h-4ZM11.5 3h4v14h-4Z" />
						<path className="play" d="M5.5 2.5L17 10L5.5 17.5Z" />
					</svg>
				</button>
			</div>
			{/* The strip keeps moving, so its names point at fixed spots. */}
			<i
				data-s="Item"
				data-side="top"
				className="spot"
				style={{ left: 340, top: 9 }}
			/>
			<i
				data-s="Track"
				data-side="bottom"
				className="spot"
				style={{ left: 800, top: 46 }}
			/>
		</div>
	);
}

/** The kite in the air, close up, and laid out with what comes in the box. */
function Slides({
	flying,
	color,
	tail,
	size,
	name,
}: {
	/** Or lying in the grass, on the first picture. */
	flying: boolean;
	color: number;
	tail: number;
	size: number;
	name: string;
}) {
	const kite = <Kite color={color} tail={tail} size={size} name={name} />;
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
			<path
				d={flying ? "M139 281Q310 268 415 172" : "M139 281Q176 356 268 322"}
				{...ink}
				strokeWidth="1.6"
			/>
			<g strokeLinecap="round" strokeLinejoin="round" {...ink}>
				<path d="M103 345L113 316L118 345" strokeWidth="7" />
				<path d="M113 314L106 290" strokeWidth="15" stroke="var(--pl-a)" />
				<path d="M108 289L139 281" strokeWidth="6" stroke="var(--pl-a)" />
				<path d="M105 266Q95 272 88 266" strokeWidth="5" />
				<circle cx="106" cy="268" r="8" fill="var(--pl-ink)" stroke="none" />
			</g>
			<g
				className="aloft"
				style={{
					transform: flying
						? "translate(446px, 178px) rotate(18deg) scale(.9)"
						: "translate(352px, 326px) rotate(-84deg) scale(.9)",
				}}
			>
				{kite}
			</g>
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
				<Kite color={color} tail={16} size={size} name={name} />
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
					flying
						? "A person on a hill flying the Kestrel kite"
						: "A person on a hill with the Kestrel kite in the grass",
					"The Kestrel kite up close",
					"The Kestrel kite next to its reel",
				][i]
			}
		>
			<g>{scene}</g>
		</svg>
	));
}

export function Shop() {
	const id = React.useId();
	const [menu, setMenu] = React.useState(true);
	const [slide, setSlide] = React.useState(0);
	const [color, setColor] = React.useState(0);
	const [size, setSize] = React.useState(1);
	const [tail, setTail] = React.useState(48);
	const [name, setName] = React.useState("Maya");
	const [flying, setFlying] = React.useState(true);
	const [tab, setTab] = React.useState(0);
	const [open, setOpen] = React.useState(0);
	const [saved, setSaved] = React.useState([false, false, true]);
	const menuButton = React.useRef<HTMLButtonElement>(null);
	const ref = useOnVisit(() => {
		setMenu(true);
		setOpen(0);
	});
	return (
		<div className="sc sc-shop" ref={ref}>
			<div data-p="alert" className="alert">
				<svg data-s="Icon" viewBox="0 0 20 20" width="20" aria-hidden="true">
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
				<b data-s="AlertTitle">Storm on the coast.</b>
				<span data-s="AlertDescription">
					Orders leave a day late this week.
				</span>
				<button data-s="AlertAction" type="button">
					Track an order
				</button>
			</div>
			<header data-p="site-header" data-ay=".22" className="hd">
				<b data-s="Brand" className="brand">
					Updraft
				</b>
				<div data-s="Navbar" className="slot">
					<nav
						data-p="navigation-menu"
						data-z="2"
						data-ay=".31"
						className="nm"
						aria-label="Shop"
						onKeyDown={(e) => menu && escapeTo(e, menuButton.current)}
					>
						<ul data-s="List" className="nl">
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
							data-s="Content"
							id={`${id}menu`}
							className="np"
							data-shut={menu ? undefined : ""}
						>
							<i data-s="Indicator" data-side="left" className="nt" />
							{NAV_LINKS.map(([title, text], i) => (
								<span
									key={title}
									data-s={i === 1 ? "Link" : undefined}
									data-side="right"
								>
									<b>{title}</b>
									{text}
								</span>
							))}
						</div>
					</nav>
				</div>
				<div data-s="Actions" className="acts">
					<label className="fr find">
						<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
							<path
								d="M13 13l5 5M15 8.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							/>
						</svg>
						<input aria-label="Search kites" placeholder="Search kites" />
					</label>
					<button type="button" className="bag">
						Bag, 2
					</button>
				</div>
			</header>
			<div className="row under">
				<nav data-p="breadcrumb" className="crumbs" aria-label="Breadcrumb">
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
				</nav>
				<div className="flew">
					12 people flew it this week
					<div data-p="avatar-group" className="avs">
						<span>
							<Face
								bg="var(--pl-n2)"
								top="var(--pl-a)"
								hair="M11 21Q9 7 20 6.5T29 21Q27 21 26.5 15Q21 16 17 12.5Q14 15 13.5 17Q13.5 21 11 21Z"
							/>
						</span>
						<span data-s="AvatarFallback">JM</span>
						<span data-s="Avatar" data-side="bottom">
							<Face
								bg="var(--pl-at)"
								top="var(--pl-ink)"
								hair="M12.5 17Q11 7.5 20 7.5T27.5 17Q26.5 12.5 20 12.5T12.5 17Z"
							/>
						</span>
						<span className="alt">RO</span>
						<span data-s="AvatarGroupCount" className="cnt">
							+8
						</span>
					</div>
				</div>
			</div>
			<div className="prod">
				<div>
					<section
						data-p="carousel"
						className="caro"
						aria-roledescription="carousel"
						aria-label="Pictures of the Kestrel"
					>
						<div
							data-s="Content"
							data-side="right"
							data-ay=".74"
							className="frame"
						>
							<div
								className="track"
								style={{ transform: `translateX(${-slide * 100}%)` }}
							>
								<Slides
									flying={flying}
									color={color}
									tail={tail}
									size={SIZES[size].scale}
									name={name}
								/>
							</div>
						</div>
						<i
							data-s="Item / Slide"
							className="spot"
							style={{ left: 570, top: 60 }}
						/>
						<button
							data-s="Previous"
							type="button"
							className="ar l"
							aria-label="Previous picture"
							onClick={() => setSlide((slide + 2) % 3)}
						>
							<Chevron d="M12.5 4L6.5 10l6 6" />
						</button>
						<button
							data-s="Next"
							type="button"
							className="ar r"
							aria-label="Next picture"
							onClick={() => setSlide((slide + 1) % 3)}
						>
							<Chevron d="M7.5 4l6 6-6 6" />
						</button>
						<div data-s="Indicators" className="dots">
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
					<div data-p="tabs" data-ay=".385" className="tabs">
						<div
							data-s="List"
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
									data-s={i === 2 ? "Trigger" : undefined}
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
					<div className="row">
						<h3>Kestrel</h3>
						<div data-p="tooltip" data-z="2" className="tip">
							<button
								data-s="TooltipTrigger"
								type="button"
								className="q"
								aria-label="What wind does it need?"
								aria-describedby={`${id}tip`}
							>
								?
							</button>
							<span
								data-s="TooltipContent"
								id={`${id}tip`}
								role="tooltip"
								className="bub"
							>
								Flies in 6 to 22 mph
								<i
									data-s="Arrow"
									data-side="bottom"
									data-ax=".16"
									data-ay=".84"
								/>
							</span>
						</div>
					</div>
					<fieldset data-p="radio-group" className="opt radios">
						<legend data-s="Legend">Sail color</legend>
						{KITE_COLORS.map((k, i) => (
							<label key={k.name}>
								<input
									type="radio"
									name={`${id}sail`}
									checked={color === i}
									onChange={() => setColor(i)}
									data-s={
										i === color
											? "Indicator"
											: i === (color ? 0 : 1)
												? "RadioGroupItem"
												: undefined
									}
								/>
								<span data-s={i === 2 ? "Label" : undefined}>{k.name}</span>
							</label>
						))}
					</fieldset>
					<div className="opt">
						<div className="lab" id={`${id}size`}>
							Size
						</div>
						{/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need its own legend */}
						<div
							data-p="toggle-group"
							className="tg"
							role="group"
							aria-labelledby={`${id}size`}
						>
							{SIZES.map((s, i) => (
								<button
									key={s.name}
									type="button"
									data-s={i === 1 ? "ToggleGroupItem" : undefined}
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
									<span data-s={i === 2 ? "Label" : undefined}>{s.name}</span>
								</button>
							))}
						</div>
					</div>
					<div className="opt">
						<div className="lab">
							Tail <span>{Math.round(6 + tail / 7)} feet</span>
						</div>
						<div data-p="slider" className="sl">
							<i data-s="Track" data-ax=".8" className="tr" />
							<i data-s="Range" className="rg" style={{ width: `${tail}%` }} />
							<i data-s="Thumb" className="th" style={{ left: `${tail}%` }} />
							<input
								type="range"
								aria-label="Tail length"
								aria-valuetext={`${Math.round(6 + tail / 7)} feet`}
								value={tail}
								onChange={(e) => setTail(Number(e.target.value))}
							/>
						</div>
					</div>
					<div data-p="text-field" data-ay=".51" className="tf">
						<label data-s="FieldLabel" className="lab" htmlFor={`${id}name`}>
							Your name
						</label>
						<input
							data-s="Input"
							id={`${id}name`}
							maxLength={8}
							value={name}
							aria-describedby={`${id}namehelp`}
							onChange={(e) => setName(e.target.value)}
						/>
						<small data-s="FieldDescription" id={`${id}namehelp`}>
							We paint it on the sail. Up to 8 letters.
						</small>
					</div>
					<div>
						<button
							data-p="switch"
							type="button"
							role="switch"
							aria-checked={flying}
							className="sw"
							onClick={() => {
								setFlying(!flying);
								setSlide(0);
							}}
						>
							<span data-s="Root" className="tk">
								<i data-s="Thumb" data-side="top" />
							</span>
							<span data-s="Label">Show it flying</span>
						</button>
					</div>
					<button data-p="button" type="button" className="add">
						<svg
							data-s="Icon"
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
						<span data-s="Label">Add to bag, ${SIZES[size].price}</span>
					</button>
					<div data-p="accordion" data-ay=".462" className="acc">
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
									data-s={i === 0 ? "Trigger" : undefined}
									aria-expanded={open === i}
									onClick={() => setOpen(open === i ? -1 : i)}
								>
									{q}
									<svg
										data-s={i === 1 ? "Indicator" : undefined}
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
									data-s={i === open ? "Content / Panel" : undefined}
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
					<article
						key={c.name}
						className="cd"
						data-p={i === 0 ? "card" : undefined}
					>
						<svg
							data-s="Media"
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
							<div data-s="Header" className="ch">
								<b data-s="Title">{c.name}</b>
								<span data-s="Description">{c.text}</span>
								<button
									data-s="Action"
									type="button"
									aria-label={`Save the ${c.name.toLowerCase()}`}
									aria-pressed={saved[i]}
									onClick={() =>
										setSaved(saved.map((v, j) => (j === i ? !v : v)))
									}
								>
									<svg viewBox="0 0 20 20" width="20" aria-hidden="true">
										<path
											d="M5 2.5H15V17.5L10 13.5L5 17.5Z"
											fill={saved[i] ? "currentColor" : "none"}
											stroke="currentColor"
											strokeWidth="2"
											strokeLinejoin="round"
										/>
									</svg>
								</button>
							</div>
							<div data-s="Footer" className="cf">
								<b>{c.price}</b>
								<button type="button">Add to bag</button>
							</div>
						</div>
					</article>
				))}
			</div>
			<Marquee />
		</div>
	);
}
