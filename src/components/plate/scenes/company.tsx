import * as React from "react";
import { type ICONS, Icon, Tile, useDrawn } from "./bento";
import { Photo, type PhotoName } from "./photo";
import "./company.css";

/** A portrait in the few colors of the photographs. */
function Face({
	hair,
	top,
	back,
}: {
	hair: string;
	top: string;
	back: string;
}) {
	return (
		<svg
			className="ph"
			viewBox="0 0 100 100"
			preserveAspectRatio="xMidYMid slice"
			aria-hidden="true"
		>
			<g>
				<path d="M0 0H100V100H0Z" fill={`var(--ph-${back})`} />
				<path d="M14 104Q14 74 40 71V58H60V71Q86 74 86 104Z" fill={top} />
				<path d="M40 71V56H60V71Q50 81 40 71Z" fill="var(--ph-mid)" />
				<ellipse cx="50" cy="43" rx="17" ry="20" fill="var(--ph-light)" />
				<path d={hair} fill="var(--ph-dark)" />
			</g>
		</svg>
	);
}

const TEAM = [
	{
		name: "Mia Okafor",
		job: "Runs the club",
		back: "warm",
		top: "var(--ph-dark)",
		hair: "M50 14a24 23 0 0 1 24 25q0 9-6 14q2-16-9-20q-15 1-21 6q-6 4-6 14q-7-6-7-15a25 24 0 0 1 25-24Z",
	},
	{
		name: "Jonas Berg",
		job: "Plans the days out",
		back: "deep",
		top: "var(--pl-a)",
		hair: "M32 41q-3-20 18-21q22 0 18 21q-3-9-8-11q-12 3-22-1q-5 4-6 12ZM35 50q15 9 30 0q1 14-15 15q-15-1-15-15Z",
	},
	{
		name: "Li Wei",
		job: "Mends the kites",
		back: "mid",
		top: "var(--ph-land)",
		hair: "M50 18q23 0 22 28l2 26q-9 1-12-3l5-24q-2-9-9-13q-10 6-24 5l1 32q-4 4-9 3l2-28q-2-26 22-26Z",
	},
	{
		name: "Ana Silva",
		job: "Takes the photos",
		back: "night",
		top: "var(--ph-warm)",
		hair: "M50 21q20 0 19 23q-4-9-8-11q-13 1-23-2q-6 4-7 13q-2-23 19-23ZM50 6a8.500 8.500 0 1 1 0 17a8.500 8.500 0 0 1 0-17Z",
	},
];

function TeamPart() {
	return (
		<div data-p="team-section" className="bare tm">
			<b className="big">Who holds the line</b>
			<div className="g">
				{TEAM.map(({ name, job, ...face }, i) => (
					<div key={name}>
						<span data-s={i ? undefined : "Photo"} data-side="left">
							<Face {...face} />
						</span>
						<b data-s={i ? undefined : "Name"} data-side="left">
							{name}
						</b>
						<small
							data-s={i ? undefined : "Role"}
							data-side="left"
							className="dim"
						>
							{job}
						</small>
						<button
							data-s={i === 3 ? "Profile link" : undefined}
							data-side="right"
							type="button"
							className="lk"
							aria-label={`Profile of ${name}`}
						>
							Profile <Icon of="right" size={11} />
						</button>
					</div>
				))}
			</div>
		</div>
	);
}

function ContactPart() {
	const id = React.useId();
	const [sent, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="contact-form" className="box cf">
			<b className="big">Write to us</b>
			{sent ? (
				<div className="ty">
					<Icon of="tick" size={30} />
					<b>Thank you, it is on its way.</b>
					<p className="dim">We answer within two days.</p>
					<button type="button" className="btn" onClick={() => set(false)}>
						Write another
					</button>
				</div>
			) : (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						set(true);
					}}
				>
					<div className="two">
						<label data-s="Name field" data-side="left">
							Name
							<span className="fld">
								<input defaultValue="Sam Reed" autoComplete="off" />
							</span>
						</label>
						<label data-s="Email field" data-side="right">
							Email
							<span className="fld">
								<input defaultValue="sam@kite.example" autoComplete="off" />
							</span>
						</label>
					</div>
					<label htmlFor={id}>Message</label>
					<textarea
						id={id}
						data-s="Message field"
						data-side="left"
						className="fld"
						defaultValue="Can my daughter come along? She is nine and has never flown."
					/>
					<button
						data-s="Send button"
						data-side="right"
						type="submit"
						className="btn go"
					>
						<Icon of="send" size={16} /> Send
					</button>
				</form>
			)}
			<div data-s="Contact details" data-side="bottom" className="fx dim">
				<Icon of="pin" size={16} /> 4 Harbor Road, or call 555 0148
			</div>
		</div>
	);
}

const WORK: { of: PhotoName; name: string; kind: string; year: string }[] = [
	{ of: "tails", name: "A mile of tails", kind: "Festivals", year: "2026" },
	{ of: "fort", name: "Castle box kite", kind: "Kites", year: "2025" },
	{ of: "closeUp", name: "The ember sail", kind: "Kites", year: "2025" },
	{
		of: "lastFlight",
		name: "The last one down",
		kind: "Festivals",
		year: "2024",
	},
];

function WorkPart() {
	const [kind, set, ref] = useDrawn("All");
	return (
		<div ref={ref} data-p="portfolio-section" className="bare pj">
			<div className="fx">
				<b className="big">Our work</b>
				<div data-s="Filter" data-side="top" className="fx gap ft">
					{["All", "Kites", "Festivals"].map((name) => (
						<button
							key={name}
							type="button"
							aria-pressed={name === kind}
							onClick={() => set(name)}
						>
							{name}
						</button>
					))}
				</div>
			</div>
			<div className="g">
				{WORK.filter((w) => kind === "All" || w.kind === kind).map((w) => (
					<button key={w.name} type="button">
						<span
							data-s={w.of === "tails" ? "Project image" : undefined}
							data-side="left"
						>
							<Photo of={w.of} />
						</span>
						<b
							data-s={w.of === "closeUp" ? "Project name" : undefined}
							data-side="left"
						>
							{w.name}
						</b>
						<small
							data-s={w.of === "lastFlight" ? "Metadata" : undefined}
							data-side="right"
							className="dim"
						>
							{w.kind}, {w.year}
						</small>
					</button>
				))}
			</div>
		</div>
	);
}

const JOBS: [string, [string, string, string][]][] = [
	[
		"Workshop",
		[
			["Sail maker", "Harbor Road", "Full time"],
			["Repair helper", "Harbor Road", "Mondays"],
		],
	],
	[
		"Beach",
		[
			["Flying teacher", "North beach", "Summer"],
			["Van driver", "Everywhere", "Part time"],
		],
	],
];

function JobsPart() {
	return (
		<div data-p="job-openings" className="box jo">
			<b className="big">Come and work with us</b>
			{JOBS.map(([team, jobs], t) => (
				<div key={team}>
					<small data-s={t ? undefined : "Department"} data-side="left">
						{team}
					</small>
					{jobs.map(([job, place, type], i) => (
						<div key={job} className="fx">
							<span>
								<b data-s={!t && !i ? "Job title" : undefined} data-side="left">
									{job}
								</b>
								<br />
								<small className="dim">
									<span
										data-s={!t && i ? "Location" : undefined}
										data-side="left"
									>
										{place}
									</span>
									{", "}
									<span
										data-s={t && !i ? "Employment type" : undefined}
										data-side="right"
									>
										{type}
									</span>
								</small>
							</span>
							<button
								data-s={!t && !i ? "Apply button" : undefined}
								data-side="right"
								type="button"
								className="btn sm gap"
							>
								Apply
							</button>
						</div>
					))}
				</div>
			))}
		</div>
	);
}

function CookiePart() {
	const [answer, set, ref] = useDrawn("");
	return (
		<div ref={ref} className="box site">
			<div className="fx hd">
				<i />
				<i />
				<i />
			</div>
			<Photo of="firstLight" />
			{answer ? (
				<button type="button" className="btn sm" onClick={() => set("")}>
					{answer}. Change it
				</button>
			) : (
				<section
					data-p="cookie-consent"
					className="box ck-b"
					aria-label="Cookies"
				>
					<p data-s="Message" data-side="left">
						<b>May we count your visit?</b> It shows us which pages help.{" "}
						<button
							data-s="Privacy policy link"
							data-side="right"
							type="button"
							className="lk"
						>
							Read more
						</button>
					</p>
					<div className="fx">
						<button
							data-s="Reject button"
							data-side="left"
							type="button"
							className="btn"
							onClick={() => set("Not counted")}
						>
							Reject
						</button>
						<button
							data-s="Accept button"
							data-side="bottom"
							type="button"
							className="btn"
							onClick={() => set("Counted")}
						>
							Accept
						</button>
						<button
							data-s="Manage preferences button"
							data-side="right"
							type="button"
							className="lk gap"
						>
							Choose
						</button>
					</div>
				</section>
			)}
		</div>
	);
}

const SOCIAL: [keyof typeof ICONS, string][] = [
	["camera", "Photos"],
	["film", "Videos"],
	["note", "Music"],
	["chat", "Forum"],
	["mail", "Letters"],
];

function SocialPart() {
	return (
		<div className="bare so">
			<b className="big">Follow the wind</b>
			<div data-p="social-links" className="fx">
				{SOCIAL.map(([icon, name], i) => (
					<button
						key={name}
						data-s={
							i === 0 ? "Icon link" : i === 4 ? "Accessible name" : undefined
						}
						data-side={i ? "right" : "left"}
						type="button"
						aria-label={`Updraft: ${name}`}
						title={name}
					>
						<Icon
							data-s={i === 2 ? "Icon" : undefined}
							data-side="bottom"
							of={icon}
							size={21}
						/>
					</button>
				))}
			</div>
		</div>
	);
}

const TONGUES = ["English", "Deutsch", "Español", "日本語"];

function LanguagePart() {
	const [{ open, at }, set, ref] = useDrawn({ open: true, at: 0 });
	return (
		<div
			ref={ref}
			data-p="language-switcher"
			className="la"
			data-ax=".985"
			data-ay=".12"
		>
			<button
				data-s="Trigger"
				data-side="left"
				type="button"
				className="btn"
				aria-expanded={open}
				onClick={() => set({ open: !open, at })}
			>
				<Icon of="globe" /> {TONGUES[at]} <Icon of="down" size={12} />
			</button>
			<div
				data-s="Language list"
				data-side="right"
				data-ay=".8"
				className="menu"
				style={{ visibility: open ? undefined : "hidden" }}
			>
				{TONGUES.map((name, i) => (
					<button
						key={name}
						data-s={i === at ? "Selected language" : undefined}
						data-side="left"
						type="button"
						aria-pressed={i === at}
						data-on={i === at ? "" : undefined}
						onClick={() => set({ open: false, at: i })}
					>
						{name}
						{i === at ? <Icon of="tick" size={14} className="gap" /> : null}
					</button>
				))}
			</div>
		</div>
	);
}

export function Company() {
	return (
		<div className="sc bn bn-co">
			<Tile at="1/1/2/8">
				<TeamPart />
			</Tile>
			<Tile at="1/8/2/13">
				<ContactPart />
			</Tile>
			<Tile at="2/1/3/8">
				<WorkPart />
			</Tile>
			<Tile at="2/8/3/13">
				<JobsPart />
			</Tile>
			<Tile at="3/1/5/8">
				<CookiePart />
			</Tile>
			<Tile at="3/8/4/13">
				<SocialPart />
			</Tile>
			<Tile at="4/8/5/13">
				<LanguagePart />
			</Tile>
		</div>
	);
}
