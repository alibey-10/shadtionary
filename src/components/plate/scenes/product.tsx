import * as React from "react";
import { Bars, Check, type ICONS, Icon, Tile, useDrawn } from "./bento";
import { Kite } from "./kite";
import { Photo } from "./photo";
import { usePanel } from "./use-panel";
import "./product.css";

function AnnouncementPart() {
	const [open, set, ref] = useDrawn(true);
	return (
		<div ref={ref} className="box top">
			<div
				data-p="announcement-bar"
				data-ay=".5"
				className="ann"
				hidden={!open}
			>
				<span data-s="Message" data-side="top">
					Beach day is back on June 14, and everybody can fly.
				</span>
				<button data-s="Link" data-side="bottom" type="button" className="lk">
					Save your place <Icon of="right" size={12} />
				</button>
				<button
					data-s="Close button"
					data-side="right"
					type="button"
					className="x"
					aria-label="Close"
					onClick={() => set(false)}
				>
					<Icon of="cross" size={14} />
				</button>
			</div>
			<div className="fx hd">
				<svg viewBox="-75 -100 150 220" width="22" aria-hidden="true">
					<Kite tail={0} />
				</svg>
				<b>Updraft</b>
				<span className="fx nav">
					<span>Kites</span>
					<span>Club</span>
					<span>Prices</span>
				</span>
				{open ? null : (
					<button
						type="button"
						className="btn sm gap"
						onClick={() => set(true)}
					>
						Show the news again
					</button>
				)}
			</div>
		</div>
	);
}

function SectionHeaderPart() {
	return (
		<div data-p="section-header" className="bare sh" data-ay=".3">
			<p data-s="Eyebrow" data-side="left">
				The club
			</p>
			<b data-s="Heading" data-side="left">
				Someone always knows the wind.
			</b>
			<p data-s="Description" data-side="left">
				Ask 48 members which beach is good today, and who has a seat in the car.
			</p>
			<button data-s="Link" data-side="bottom" type="button" className="lk">
				Meet the members <Icon of="right" size={13} />
			</button>
		</div>
	);
}

const START = 2 * 86400 + 14 * 3600 + 32 * 60 + 8;

function CountdownPart() {
	const [left, set, ref] = useDrawn(START);
	const tick = React.useEffectEvent(() => set(Math.max(0, left - 1)));
	React.useEffect(() => {
		const id = setInterval(() => tick(), 1000);
		return () => clearInterval(id);
	}, []);
	const units: [number, string][] = [
		[Math.floor(left / 86400), "days"],
		[Math.floor(left / 3600) % 24, "hours"],
		[Math.floor(left / 60) % 60, "minutes"],
		[left % 60, "seconds"],
	];
	return (
		<div ref={ref} className="bare cd">
			<b className="big">Until beach day</b>
			<div data-p="countdown-timer" className="fx" role="timer">
				{units.map(([n, unit], i) => (
					<React.Fragment key={unit}>
						{i ? (
							<i
								data-s={i === 2 ? "Separator" : undefined}
								data-side="top"
								aria-hidden="true"
							>
								:
							</i>
						) : null}
						<span className="box">
							<b data-s={i ? undefined : "Number"} data-side="left">
								{String(n).padStart(2, "0")}
							</b>
							<small
								data-s={i === 3 ? "Unit" : undefined}
								data-side="right"
								className="dim"
							>
								{unit}
							</small>
						</span>
					</React.Fragment>
				))}
			</div>
			<small className="dim">Sunday, June 14, 10:00, North beach</small>
		</div>
	);
}

const STEPS = [
	["Pick a kite", "Tell us your wind and your size."],
	["Meet on the beach", "A member shows you how to launch."],
	["Fly it home", "Keep it for a week, then decide."],
];

function StepsPart() {
	return (
		<div data-p="how-it-works" className="bare hw" data-ay=".17">
			{STEPS.map(([title, text], i) => (
				<div key={title}>
					<i data-s={i ? undefined : "Step number"} data-side="left">
						{i + 1}
					</i>
					{i < 2 ? (
						<u data-s={i ? undefined : "Connector"} data-side="top" />
					) : null}
					<b data-s={i === 2 ? "Step title" : undefined} data-side="right">
						{title}
					</b>
					<p
						data-s={i === 2 ? "Step description" : undefined}
						data-side="right"
						className="dim"
					>
						{text}
					</p>
				</div>
			))}
		</div>
	);
}

function CasePart() {
	return (
		<button data-p="case-study" type="button" className="box cs">
			<span data-s="Customer logo" data-side="left" className="fx">
				<svg viewBox="0 0 24 24" width="24" aria-hidden="true">
					<path d="M2 20L12 3l10 17Z" fill="var(--pl-on-slab)" />
					<path d="M12 3l10 17H12Z" fill="var(--pl-a)" />
				</svg>
				<b>Northcliff School</b>
			</span>
			<b data-s="Result" data-side="right" className="no">
				41%
			</b>
			<span data-s="Summary" data-side="left">
				fewer broken kites in a year, since we repair them together.
			</span>
			<span data-s="Story link" data-side="left" className="lk">
				Read the story <Icon of="right" size={13} />
			</span>
		</button>
	);
}

const PLANS = ["Guest", "Member", "Family"];
const ROWS: [string, (string | boolean)[]][] = [
	["Kites", []],
	["At a time", ["1", "3", "6"]],
	["Free repair", [false, true, true]],
	["Days out", []],
	["Beach days", [true, true, true]],
	["Seats in the van", [false, "1", "4"]],
	["Night flights", [false, true, true]],
];

function ComparePart() {
	const [only, set, ref] = useDrawn(false);
	const rows = ROWS.filter(
		([, v]) => !only || !v.length || new Set(v).size > 1,
	);
	return (
		<div ref={ref} data-p="comparison-table" className="box ct">
			<table>
				<thead>
					<tr>
						<td>
							<Check on={only} onChange={() => set(!only)}>
								Only what differs
							</Check>
						</td>
						{PLANS.map((plan, i) => (
							<th
								key={plan}
								data-s={
									i === 0
										? "Column header"
										: i === 1
											? "Highlighted column"
											: undefined
								}
								data-side="top"
								scope="col"
								data-hot={i === 1 ? "" : undefined}
							>
								{plan}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map(([name, values]) =>
						values.length ? (
							<tr key={name}>
								<th scope="row">
									<span
										data-s={name === "At a time" ? "Feature name" : undefined}
										data-side="left"
									>
										{name}
									</span>
								</th>
								{values.map((v, i) => (
									<td key={PLANS[i]} data-hot={i === 1 ? "" : undefined}>
										{v === true ? (
											<span
												data-s={
													name === "Free repair" && i === 2
														? "Checkmark"
														: undefined
												}
												data-side="right"
												role="img"
												aria-label="Included"
											>
												<Icon of="tick" size={16} />
											</span>
										) : v === false ? (
											<span role="img" aria-label="Not included">
												<i />
											</span>
										) : (
											v
										)}
									</td>
								))}
							</tr>
						) : (
							<tr key={name} className="gp">
								<th scope="rowgroup">
									<span
										data-s={name === "Days out" ? "Category row" : undefined}
										data-side="left"
									>
										{name}
									</span>
								</th>
								<td />
								<td data-hot="" />
								<td />
							</tr>
						),
					)}
				</tbody>
			</table>
		</div>
	);
}

const APPS: [keyof typeof ICONS, string, string][] = [
	["calendar", "Calendar", "Adds each flight"],
	["sun", "Weather", "Warns you of gusts"],
	["chat", "Messages", "Asks who joins"],
	["map", "Maps", "Finds the way there"],
	["picture", "Photos", "Fills your album"],
	["card", "Wallet", "Pays the club fee"],
];

function AppsPart() {
	return (
		<div data-p="integrations-section" className="bare ig">
			<b className="big">Works with what you use</b>
			<div className="g">
				{APPS.map(([icon, name, text], i) => (
					<div key={name} className="box">
						<i data-s={i === 0 ? "App logo" : undefined} data-side="left">
							<Icon of={icon} size={20} />
						</i>
						<b data-s={i === 1 ? "App name" : undefined} data-side="right">
							{name}
						</b>
						<small
							data-s={i === 3 ? "Description" : undefined}
							data-side="right"
							className="dim"
						>
							{text}
						</small>
					</div>
				))}
			</div>
			<button
				data-s="View all link"
				data-side="bottom"
				type="button"
				className="lk"
			>
				See all 24 <Icon of="right" size={13} />
			</button>
		</div>
	);
}

function MockupPart() {
	return (
		<div data-p="device-mockup" className="bare dm" data-ay=".3">
			<div data-s="Frame" data-side="left" data-ay=".6" className="lap">
				<div data-s="Address bar" data-side="left" className="fx">
					<i />
					<i />
					<i />
					<small>updraft.example</small>
				</div>
				<div className="see">
					<Photo of="lastFlight" />
				</div>
			</div>
			<div data-s="Shadow" data-side="bottom" className="ph-one">
				<div data-s="Screen" data-side="right" className="in">
					<Photo of="launch" />
					<b>Good wind until six</b>
					<Bars of={[90, 60]} />
				</div>
			</div>
		</div>
	);
}

/** Looks like a QR code. It is only a drawing and holds no address. */
const CODE = Array.from({ length: 169 }, (_, i) => {
	const [x, y] = [i % 13, Math.floor(i / 13)];
	const corner = (x < 5 && y < 5) || (x > 7 && y < 5) || (x < 5 && y > 7);
	return !corner && (x * 7 + y * 11 + ((x * y) % 5) * 3) % 5 < 2
		? `M${x} ${y}h1v1h-1Z`
		: "";
}).join("");
const EYES = [
	[0, 0],
	[9, 0],
	[0, 9],
];

function DownloadPart() {
	return (
		<div data-p="app-download" className="box dl" data-ay=".12">
			<div className="tx">
				<b data-s="Headline" data-side="top">
					Your wind, in your pocket
				</b>
				<div className="fx">
					<svg
						data-s="QR code"
						data-in="qr-code"
						data-side="left"
						viewBox="-1 -1 15 15"
						width="104"
						aria-hidden="true"
					>
						<path
							data-in-s="Dots"
							data-side="right"
							data-ax=".9"
							data-ay=".6"
							d={CODE}
							fill="currentColor"
						/>
						{EYES.map(([x, y], i) => (
							<g
								key={`${x}-${y}`}
								data-in-s={i ? undefined : "Corner"}
								data-side="left"
								transform={`translate(${x} ${y})`}
							>
								<path
									d="M.5 .5h3v3h-3Z"
									fill="none"
									stroke="currentColor"
									strokeWidth="1"
								/>
								<path d="M1.500 1.500h1v1h-1Z" fill="currentColor" />
							</g>
						))}
					</svg>
					<div className="bd">
						<button data-s="Store badge" data-side="bottom" type="button">
							<Icon of="phone" size={22} />
							<span>
								<small>Get it for</small>
								iPhone
							</span>
						</button>
						<button type="button">
							<Icon of="phone" size={22} />
							<span>
								<small>Get it for</small>
								Android
							</span>
						</button>
					</div>
				</div>
			</div>
			<div data-s="App screenshot" data-side="right" className="ph-two">
				<b>Castle hill</b>
				<strong>
					24<small> km/h</small>
				</strong>
				<div>
					<Photo of="fort" />
				</div>
			</div>
		</div>
	);
}

function OfferPart() {
	const id = React.useId();
	const drawn = { mail: "", sent: false };
	const [{ mail, sent }, set] = React.useState(drawn);
	const [open, setOpen, ref] = usePanel({ reset: () => set(drawn) });
	return (
		<div
			ref={ref}
			data-p="discount-popup"
			className="ofw"
			data-ax="0"
			data-ay=".5"
		>
			<div
				data-s="Overlay"
				data-side="left"
				data-ax=".02"
				data-ay=".9"
				className="box beh"
			>
				<Photo of="clubDay" wide />
				{open ? null : (
					<button
						type="button"
						className="btn"
						data-back=""
						onClick={() => {
							set(drawn);
							setOpen(true);
						}}
					>
						Show the offer again
					</button>
				)}
			</div>
			{open ? (
				<>
					<i className="veil" />
					<div className="box of" role="dialog" aria-labelledby={`${id}t`}>
						<div data-s="Image" data-side="left" className="im">
							<svg viewBox="0 0 200 270" className="pic" aria-hidden="true">
								<g>
									<path d="M-200 -200H400V500H-200Z" fill="var(--pl-at)" />
									<g transform="translate(96 108) rotate(14) scale(.92)">
										<Kite tail={24} />
									</g>
								</g>
							</svg>
						</div>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								if (mail.trim()) set({ mail, sent: true });
							}}
						>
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
							<b data-s="Headline" data-side="top" id={`${id}t`}>
								{sent ? "Check your inbox" : "10% off your first kite"}
							</b>
							<p data-s="Description" data-side="right">
								{sent
									? "Your code is on its way. It works for a month."
									: "Get our letter about wind, once a month, and we send you a code."}
							</p>
							{sent ? null : (
								<>
									<label className="sr-only" htmlFor={id}>
										Email
									</label>
									<span
										data-s="Email field"
										data-side="right"
										className="fld fr"
									>
										<input
											id={id}
											type="email"
											autoComplete="off"
											placeholder="you@example.com"
											value={mail}
											onChange={(e) => set({ mail: e.target.value, sent })}
										/>
									</span>
									<button
										data-s="Submit button"
										data-side="right"
										type="submit"
										className="btn go"
									>
										Send me the code
									</button>
								</>
							)}
							<button
								data-s="Decline link"
								data-side="bottom"
								type="button"
								className="lk"
								onClick={() => setOpen(false)}
							>
								{sent ? "Back to the shop" : "No, thanks"}
							</button>
						</form>
					</div>
				</>
			) : null}
		</div>
	);
}

export function Product() {
	return (
		<div className="sc bn bn-prod">
			<Tile at="1/1/2/13">
				<AnnouncementPart />
			</Tile>
			<Tile at="2/1/3/8">
				<SectionHeaderPart />
			</Tile>
			<Tile at="2/8/3/13">
				<CountdownPart />
			</Tile>
			<Tile at="3/1/4/9">
				<StepsPart />
			</Tile>
			<Tile at="3/9/4/13">
				<CasePart />
			</Tile>
			<Tile at="4/1/5/13">
				<OfferPart />
			</Tile>
			<Tile at="5/1/6/7">
				<ComparePart />
			</Tile>
			<Tile at="5/7/6/13">
				<AppsPart />
			</Tile>
			<Tile at="6/1/7/7" className="low">
				<MockupPart />
			</Tile>
			<Tile at="6/7/7/13">
				<DownloadPart />
			</Tile>
		</div>
	);
}
