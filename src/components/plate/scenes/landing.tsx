import * as React from "react";
import { Kite } from "./kite";
import { useOnVisit } from "./on-visit";
import { Far, Line, Person } from "./photo";
import "./landing.css";

/** The two people whose face is known; others show their initials. */
const HAIR = {
	bun: "M11 21Q9 7 20 6.5T29 21Q27 21 26.5 15Q21 16 17 12.5Q14 15 13.5 17Q13.5 21 11 21Z",
	short: "M12.5 17Q11 7.5 20 7.5T27.5 17Q26.5 12.5 20 12.5T12.5 17Z",
};

const NAV = ["Lessons", "Prices", "The beach", "Questions"];
const STATS = [
	["4,200", "people taught to fly"],
	["96%", "in the air on day one"],
	["6", "people in a group, at most"],
];
/** What the school takes care of, each with a drawing on a 32 by 32 grid. */
const FEATURES = [
	{
		title: "Kites to borrow",
		text: "Every size, checked and ready. You only bring a jacket.",
		icon: "M16 3L27 13L16 29L5 13ZM16 3V29M5 13H27",
	},
	{
		title: "Small groups",
		text: "Six people for each teacher, so nobody waits for a turn.",
		icon: "M11 14a4.5 4.5 0 1 0 0-9a4.5 4.5 0 1 0 0 9M3 27c0-6 3-9 8-9s8 3 8 9M21 5.5a4.5 4.5 0 0 1 0 8M23 18.5c4 .8 6 3.8 6 8.5",
	},
	{
		title: "No wind, no charge",
		text: "We check the forecast on Friday and move your day for free.",
		icon: "M3 12H20a4.5 4.5 0 1 0-4.5-4.5M3 18H25a4.5 4.5 0 1 1-4.5 4.5M3 24H13",
	},
	{
		title: "Photos of your flight",
		text: "Someone always has a camera. You get the pictures that night.",
		icon: "M3 9H10L12.5 5H19.5L22 9H29V26H3ZM16 22.5a5 5 0 1 0 0-10a5 5 0 1 0 0 10",
	},
	{
		title: "Tea when it is cold",
		text: "The hut by the pier is warm, and the kettle is always on.",
		icon: "M5 13H23V21a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6ZM23 15h2a3.5 3.5 0 0 1 0 7h-2M10 9V4M15 9V4",
	},
	{
		title: "Repairs on the spot",
		text: "Torn sail or snapped rod? We fix it while you watch.",
		icon: "M20 4a7 7 0 0 0-6 10L4 24l4 4L18 18a7 7 0 0 0 10-6l-5 2-5-5Z",
	},
];
const QUOTES = [
	{
		quote: "My son was flying on his own in ten minutes. He would not go home.",
		name: "Ruth Olsen",
		role: "Came with her son, 7",
		face: { bg: "var(--pl-n2)", top: "var(--pl-a)", hair: HAIR.bun },
	},
	{
		quote: "I finally know what all the lines are for.",
		name: "Jonas Berg",
		role: "Flies every Saturday",
		face: { bg: "var(--pl-at)", top: "var(--pl-ink)", hair: HAIR.short },
	},
];
const PLANS = [
	{
		name: "Breeze",
		text: "To see if you like it",
		month: 12,
		gets: ["One lesson a month", "A kite to borrow"],
	},
	{
		name: "Steady",
		text: "For flying every week",
		month: 24,
		gets: ["A lesson every Saturday", "A kite to borrow", "Free repairs"],
	},
	{
		name: "Gale",
		text: "For flying in any wind",
		month: 48,
		gets: ["Everything in Steady", "Your own teacher", "Night flights"],
	},
];
/** Two months are free when paying for a year. */
const perMonth = (month: number, yearly: boolean) =>
	yearly ? (month * 10) / 12 : month;
const FAQ = [
	[
		"What if there is no wind?",
		"We write to you on Friday evening and move your lesson to another Saturday. It costs nothing.",
	],
	["How old do children have to be?", "Six, if a grown-up comes along."],
	["What should I wear?", "A jacket and shoes that can get sandy."],
	["Can I stop my plan?", "Yes, at the end of any month."],
];
const LINKS = [
	["Learn", "First lesson", "Prices", "Teachers"],
	["Visit", "The beach", "Opening hours", "Parking"],
	["Updraft", "About us", "Kite shop", "Contact"],
];

/** Partners on the moving strip: a name, how it is lettered, and a mark on a 24 by 24 grid. */
const PARTNERS: [string, React.CSSProperties, string][] = [
	[
		"Halyard",
		{ fontWeight: 700 },
		"M3 2H8V22H3ZM16 2H21V22H16ZM8 7L16 11V17L8 13Z",
	],
	[
		"NORTHWEEK",
		{
			fontSize: 17,
			fontWeight: 600,
			fontStretch: "125%",
			letterSpacing: ".1em",
		},
		"M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z",
	],
	[
		"Tern & Co",
		{ fontFamily: "var(--pl-font-word)", fontSize: 25, fontWeight: 600 },
		"M1 6Q9 4 12 12Q15 4 23 6Q15 9 12 20Q9 9 1 6Z",
	],
	[
		"Pierhouse",
		{ fontWeight: 800, fontStretch: "75%", fontSize: 25 },
		"M12 2L22 10V14H2V10ZM3 15H6V22H3ZM10.5 15H13.5V22H10.5ZM18 15H21V22H18Z",
	],
	[
		"saltbox",
		{ fontWeight: 850, fontStretch: "115%", letterSpacing: "-.04em" },
		"M2 2H22V22H2ZM12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z",
	],
	[
		"RIDGELINE",
		{ fontWeight: 700, fontStretch: "65%", letterSpacing: ".06em" },
		"M1 20L9 4L14 14L17 9L23 20Z",
	],
	[
		"Ebb",
		{ fontFamily: "var(--pl-font-word)", fontSize: 27, fontWeight: 500 },
		"M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20ZM12 5a7 7 0 0 1 0 14Z",
	],
	[
		"Kitewire",
		{ fontWeight: 560, letterSpacing: "-.02em" },
		"M12 1L20 9H4ZM4 11H20L12 23Z",
	],
	[
		"Ferry Nine",
		{ fontWeight: 900, fontStretch: "88%" },
		"M7 3H23L21 8H5ZM5 10H18L16 15H3ZM3 17H12L10 22H1Z",
	],
];

/** Someone's face in an avatar, drawn; `hair` is a path on a 40 by 40 grid. */
const Face = ({
	bg,
	hair,
	top,
	className = "",
	...rest
}: { bg: string; hair: string; top: string } & React.ComponentProps<"svg">) => (
	<svg
		{...rest}
		className={`pic ${className}`}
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

const Star = () => (
	<svg viewBox="0 0 20 20" width="18" aria-hidden="true">
		<path
			d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8Z"
			fill="currentColor"
		/>
	</svg>
);
const Stars = (props: React.ComponentProps<"span">) => (
	<span {...props} role="img" aria-label="5 out of 5 stars" className="stars">
		<Star />
		<Star />
		<Star />
		<Star />
		<Star />
	</span>
);

/** A lesson on the beach: one big kite, a few far ones, and who flies them. */
const Beach = () => (
	<svg
		className="ph"
		viewBox="0 0 520 190"
		preserveAspectRatio="xMidYMid slice"
		role="img"
		aria-label="A group learning to fly kites on a beach"
	>
		<g>
			<path d="M0 0H520V190H0Z" fill="var(--ph-day)" />
			<circle cx="96" cy="112" r="30" fill="var(--ph-warm)" />
			<path
				d="M0 132Q90 104 190 124T390 116T520 128V190H0Z"
				fill="var(--ph-mid)"
			/>
			<path d="M0 158Q110 134 240 154T520 142V190H0Z" fill="var(--ph-dark)" />
			<Line d="M99 105Q132 92 152 56" />
			<Far x={154} y={46} r={18} a="var(--pl-a)" />
			<Line d="M190 110Q222 92 236 34" />
			<Far x={238} y={26} r={10} s={0.8} />
			<Line d="M311 117Q392 112 431 53" />
			<Person x={90} y={147} top="var(--pl-a)" arm={[9, -42]} />
			<Person x={181} y={150} arm={[9, -40]} />
			<Person x={300} y={158} s={1.05} top="var(--pl-a)" arm={[11, -39]} />
			<Person x={281} y={157} s={1.05} arm={[11, -26]} />
			<g transform="translate(428 62) rotate(24) scale(.5)">
				<Kite tail={26} />
			</g>
		</g>
	</svg>
);

/** A strip that never ends. It is still for those who ask for less motion. */
const Marquee = () => (
	<div data-p="marquee" data-ay="0" className="mq band">
		<div className="run">
			{["a", "b"].map((k, n) => (
				<div key={k} aria-hidden={n ? true : undefined}>
					{PARTNERS.map(([name, letters, mark]) => (
						<b key={name} style={letters}>
							<svg viewBox="0 0 24 24" width="26" aria-hidden="true">
								<path d={mark} fill="currentColor" fillRule="evenodd" />
							</svg>
							{name}
						</b>
					))}
				</div>
			))}
		</div>
		{/* The strip keeps moving, so its names point at fixed spots. */}
		<i
			data-s="Item"
			data-side="top"
			className="spot"
			style={{ left: 340, top: 18 }}
		/>
		<i
			data-s="Track"
			data-side="bottom"
			className="spot"
			style={{ left: 800, top: 62 }}
		/>
		<i
			data-s="Edge fade"
			data-side="right"
			className="spot"
			style={{ left: 1090, top: 34 }}
		/>
	</div>
);

export function Landing() {
	const id = React.useId();
	const [yearly, setYearly] = React.useState(false);
	const [open, setOpen] = React.useState(0);
	const [sent, setSent] = React.useState(false);
	const ref = useOnVisit(() => {
		setOpen(0);
		setSent(false);
	});
	return (
		<div className="sc sc-land" ref={ref}>
			<div data-p="navbar" className="hd">
				<b data-s="Logo" className="brand">
					Updraft
				</b>
				<div data-s="Nav links" className="nav">
					{NAV.map((name) => (
						<span key={name}>{name}</span>
					))}
				</div>
				<div className="acts">
					<span>Sign in</span>
					<button data-s="CTA button" type="button" className="btn ink">
						Book a lesson
					</button>
				</div>
			</div>

			<section data-p="hero" data-ay=".3" className="hero">
				<p data-s="Eyebrow" data-side="left" className="eyebrow">
					Kite school on the north beach
				</p>
				<div className="sc-h3" data-s="Headline" data-side="right">
					Learn to fly in a day
				</div>
				<p data-s="Subheadline" data-side="left" className="lead">
					Come on a Saturday with nothing but a jacket. By lunch you are holding
					the line.
				</p>
				<div className="btns">
					<button
						data-s="Primary button"
						data-side="left"
						type="button"
						className="btn"
					>
						Book a lesson
					</button>
					<button
						data-s="Secondary button"
						data-side="right"
						type="button"
						className="btn line"
					>
						See prices
					</button>
				</div>
				<div data-s="Hero image" data-side="right" className="hero-pic">
					<Beach />
				</div>
			</section>

			<div data-p="logo-cloud" className="logos">
				<span data-s="Heading">As seen in</span>
				<div data-s="Logo grid">
					<b>
						<svg
							data-s="Logo mark"
							viewBox="0 0 24 24"
							width="22"
							aria-hidden="true"
						>
							<path
								d="M2 9q5-6 10 0t10 0M2 17q5-6 10 0t10 0"
								fill="none"
								stroke="currentColor"
								strokeWidth="4"
							/>
						</svg>
						Shoreline
					</b>
					<b>
						<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
							<path d="M3 3H21L12 21Z" fill="currentColor" />
						</svg>
						Gust
					</b>
					<b>
						<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
							<path d="M2 2H11V11H2ZM13 13H22V22H13Z" fill="currentColor" />
						</svg>
						Open Field
					</b>
					<b data-s="Logo item">
						<svg viewBox="0 0 24 24" width="22" aria-hidden="true">
							<path d="M2 14a10 10 0 0 1 20 0Z" fill="currentColor" />
							<path d="M2 19H22" stroke="currentColor" strokeWidth="3" />
						</svg>
						Daylight
					</b>
				</div>
			</div>

			<section data-p="stats-section" className="stats band">
				<div className="sc-h3" data-s="Heading">
					Fifteen summers
					<br />
					on one beach
				</div>
				{STATS.map(([value, text], i) => (
					<div key={value} data-s={i === 2 ? "Stat" : undefined}>
						<b data-s={i === 0 ? "Value" : undefined} data-side="top">
							{value}
						</b>
						<span data-s={i === 0 ? "Label" : undefined} data-side="bottom">
							{text}
						</span>
					</div>
				))}
			</section>

			<section data-p="feature-grid" data-ay=".42" className="block">
				<div className="sc-h3" data-s="Heading">
					You bring the jacket, we bring the rest
				</div>
				<div className="feats">
					{FEATURES.map(({ title, text, icon }, i) => (
						<div key={title} data-s={i === 5 ? "Feature" : undefined}>
							<svg
								data-s={i === 0 ? "Icon" : undefined}
								viewBox="0 0 32 32"
								width="34"
								aria-hidden="true"
							>
								<path
									d={icon}
									fill="none"
									stroke="currentColor"
									strokeWidth="2.2"
									strokeLinejoin="round"
								/>
							</svg>
							<b data-s={i === 2 ? "Feature title" : undefined}>{title}</b>
							<p data-s={i === 3 ? "Feature description" : undefined}>{text}</p>
						</div>
					))}
				</div>
			</section>

			<Marquee />

			<section data-p="testimonials" data-ay=".6" className="block">
				<div className="sc-h3" data-s="Heading" data-side="left">
					People come back with sand in their shoes
				</div>
				<div className="quotes">
					{QUOTES.map(({ quote, name, role, face }, i) => (
						<figure
							key={name}
							data-s={i === 0 ? "Testimonial" : undefined}
							data-side="left"
						>
							<Stars
								data-s={i === 1 ? "Rating" : undefined}
								data-side="right"
							/>
							<blockquote
								data-s={i === 1 ? "Quote" : undefined}
								data-side="right"
							>
								“{quote}”
							</blockquote>
							<figcaption>
								<Face
									data-s={i === 0 ? "Avatar" : undefined}
									data-side="left"
									{...face}
								/>
								<b data-s={i === 1 ? "Author" : undefined} data-side="right">
									{name}
								</b>
								<span data-s={i === 0 ? "Role" : undefined} data-side="bottom">
									{role}
								</span>
							</figcaption>
						</figure>
					))}
				</div>
			</section>

			<section data-p="pricing-table" data-ay=".5" className="prices band">
				<div className="prices-top">
					<div className="sc-h3" data-s="Heading">
						Pay for the wind you use
					</div>
					<fieldset data-s="Billing toggle" className="bill">
						<legend className="sr-only">How to pay</legend>
						{["Monthly", "Yearly"].map((name, i) => (
							<button
								key={name}
								type="button"
								aria-pressed={yearly === Boolean(i)}
								onClick={() => setYearly(Boolean(i))}
							>
								{name}
							</button>
						))}
					</fieldset>
				</div>
				<div className="plans">
					{PLANS.map(({ name, text, month, gets }, i) => (
						<div
							key={name}
							data-s={["", "Highlighted plan", "Plan"][i] || undefined}
							data-side={i === 1 ? "left" : undefined}
							data-ay={i === 1 ? ".71" : undefined}
							className={i === 1 ? "plan top" : "plan"}
						>
							<div className="plan-name">
								<b data-s={i === 0 ? "Plan name" : undefined}>{name}</b>
								{i === 1 ? (
									<em data-s="Badge" data-side="right">
										Most picked
									</em>
								) : null}
							</div>
							<p>{text}</p>
							<div data-s={i === 2 ? "Price" : undefined} className="cost">
								<b>${perMonth(month, yearly)}</b>
								<span>
									a month
									<br />
									{yearly ? `$${month * 10} once a year` : "stop any time"}
								</span>
							</div>
							<ul data-s={i === 2 ? "Feature list" : undefined}>
								{gets.map((it) => (
									<li key={it}>
										<svg viewBox="0 0 16 16" width="16" aria-hidden="true">
											<path
												d="M2 8.5l4 4 8-9"
												fill="none"
												stroke="currentColor"
												strokeWidth="2.2"
											/>
										</svg>
										{it}
									</li>
								))}
							</ul>
							<button
								type="button"
								data-s={i === 2 ? "CTA button" : undefined}
								className={i === 1 ? "btn" : "btn line"}
							>
								Choose {name}
							</button>
						</div>
					))}
				</div>
			</section>

			<section data-p="faq-section" data-ay=".12" className="faq">
				<div>
					<div className="sc-h3" data-s="Heading">
						Before
						<br />
						you ask
					</div>
					<p data-s="Contact link">
						Something else? <u>Write to us</u>
					</p>
				</div>
				<div
					data-s="FAQ accordion"
					data-in="faq-accordion"
					data-side="top"
					data-ax=".6"
					data-ay="0"
					className="qa"
				>
					{FAQ.map(([q, a], i) => (
						<div
							key={q}
							data-in-s={i === 3 ? "Item" : undefined}
							data-side="bottom"
							data-ax=".6"
							data-ay="1"
						>
							<button
								type="button"
								id={`${id}q${i}`}
								aria-controls={`${id}a${i}`}
								aria-expanded={open === i}
								onClick={() => setOpen(open === i ? -1 : i)}
							>
								<span data-in-s={i === 1 ? "Question" : undefined}>{q}</span>
								<svg
									data-in-s={i === 0 ? "Trigger icon" : undefined}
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
								data-in-s={open === i ? "Answer" : undefined}
								data-side="right"
							>
								{a}
							</p>
						</div>
					))}
				</div>
			</section>

			<section data-p="cta-section" className="cta band">
				<div>
					<div className="sc-h3" data-s="Headline">
						The wind is good this Saturday
					</div>
					<p data-s="Description">Four places left in the morning group.</p>
				</div>
				<div className="cta-do">
					<button type="button" data-s="CTA button" className="btn">
						Book a lesson
					</button>
					<span data-s="Note">Free to cancel until Friday</span>
				</div>
			</section>

			<form
				data-p="newsletter-signup"
				className="news"
				onSubmit={(e) => {
					e.preventDefault();
					setSent(true);
				}}
			>
				<div>
					<b data-s="Heading">The wind report</b>
					<p data-s="Description">Where to fly this weekend, every Friday.</p>
				</div>
				<div>
					<div className="news-row">
						<input
							data-s="Email field"
							type="email"
							required
							autoComplete="off"
							aria-label="Your email address"
							placeholder="you@example.com"
							onChange={() => setSent(false)}
						/>
						<button data-s="Submit button" type="submit" className="btn ink">
							{sent ? "Signed up" : "Sign up"}
						</button>
					</div>
					<p data-s="Privacy note" className="small" aria-live="polite">
						{sent
							? "Thanks! Check your inbox to confirm."
							: "One email a week. Leave whenever you like."}
					</p>
				</div>
			</form>

			<div data-p="footer" className="foot band">
				<div className="foot-top">
					<div>
						<b data-s="Logo" className="brand">
							Updraft
						</b>
						<div data-s="Social links" data-side="left" className="social">
							<svg viewBox="0 0 24 24" width="24" aria-hidden="true">
								<path
									d="M7 3H17a4 4 0 0 1 4 4V17a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 16a4 4 0 1 0 0-8a4 4 0 1 0 0 8M17 7h.01"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
								/>
							</svg>
							<svg viewBox="0 0 24 24" width="24" aria-hidden="true">
								<path
									d="M5 5H19a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
								/>
								<path d="M10 8.5L15.5 12L10 15.5Z" fill="currentColor" />
							</svg>
							<svg viewBox="0 0 24 24" width="24" aria-hidden="true">
								<path
									d="M3 5H21V16H11L6 20V16H3Z"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinejoin="round"
								/>
							</svg>
						</div>
					</div>
					{LINKS.map(([title, ...links], i) => (
						<div key={title} data-s={i === 2 ? "Link group" : undefined}>
							<b data-s={i === 0 ? "Group title" : undefined}>{title}</b>
							{links.map((name) => (
								<span key={name}>{name}</span>
							))}
						</div>
					))}
				</div>
				<div data-s="Copyright bar" className="legal">
					<span>© Updraft Kite School</span>
					<span>Privacy</span>
					<span>Terms</span>
				</div>
			</div>
		</div>
	);
}
