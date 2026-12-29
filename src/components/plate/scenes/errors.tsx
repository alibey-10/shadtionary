import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { Photo } from "./photo";
import "./errors.css";

function ErrorPart() {
	return (
		<div data-p="error-page" className="box er" data-ax="0" data-ay=".5">
			<div>
				<small data-s="Error code" data-side="left">
					404
				</small>
				<b data-s="Heading" data-side="left">
					This page flew away
				</b>
				<p data-s="Text" data-side="left">
					The link is old or was typed with a mistake. The start page knows the
					way.
				</p>
				<button
					data-s="Home button"
					data-side="left"
					type="button"
					className="btn go"
				>
					<Icon of="home" size={16} /> Back to the start
				</button>
			</div>
			<svg
				data-s="Picture"
				data-side="right"
				viewBox="0 0 180 250"
				aria-hidden="true"
			>
				<path
					d="M-10 262Q30 226 44 184T84 150Q112 136 88 122T96 92L112 78"
					fill="none"
					stroke="var(--sc-line)"
					strokeWidth="2.500"
					strokeDasharray="2 9"
					strokeLinecap="round"
				/>
				<g
					transform="translate(126 52) rotate(24)"
					stroke="var(--sc-line)"
					strokeWidth="2.500"
					strokeLinejoin="round"
				>
					<path d="M0 -40L30 -8L0 42L-30 -8Z" fill="var(--pl-paper)" />
					<path d="M0 -40L30 -8H0ZM0 42L-30 -8H0Z" fill="var(--pl-a)" />
				</g>
			</svg>
		</div>
	);
}

function FieldErrorPart() {
	const id = React.useId();
	const [mail, set, ref] = useDrawn("mia@updraft");
	const fine = /@.+\..+/.test(mail);
	return (
		<div
			ref={ref}
			data-p="field-error"
			className="fe"
			data-ax="0"
			data-ay=".55"
		>
			<label data-s="Label" data-side="left" htmlFor={id}>
				Email
			</label>
			<span
				data-s="Marked field"
				data-side="right"
				className="fld fr"
				data-bad={fine ? undefined : ""}
			>
				<input
					id={id}
					type="email"
					autoComplete="off"
					aria-invalid={!fine}
					aria-describedby={`${id}e`}
					value={mail}
					onChange={(e) => set(e.target.value)}
				/>
			</span>
			<p id={`${id}e`} className="fx" data-ok={fine ? "" : undefined}>
				<Icon
					data-s={fine ? undefined : "Icon"}
					data-side="left"
					of={fine ? "tick" : "warn"}
					size={16}
				/>
				<span data-s={fine ? undefined : "Message"} data-side="bottom">
					{fine ? "That works" : "Add the end of the address, such as .com"}
				</span>
			</p>
		</div>
	);
}

const MISTAKES = [
	["Type your phone number", "Phone"],
	["Pick a day after today", "Day"],
];

function SummaryPart() {
	const [fixed, set, ref] = useDrawn<number[]>([]);
	const left = MISTAKES.length - fixed.length;
	return (
		<div ref={ref} data-p="error-summary" className="box sum" data-ay=".3">
			<div data-s="Box" data-side="right" data-ay=".85" className="top">
				<b data-s="Title" data-side="top">
					{left
						? `${left} ${left > 1 ? "things need" : "thing needs"} another look`
						: "All good now"}
				</b>
				<ul>
					{MISTAKES.map(([text], i) =>
						fixed.includes(i) ? null : (
							<li key={text}>
								<button
									data-s={i ? undefined : "Link to field"}
									data-side="left"
									type="button"
									onClick={() => set([...fixed, i])}
								>
									{text}
								</button>
							</li>
						),
					)}
				</ul>
			</div>
			<div className="flds">
				{MISTAKES.map(([, label], i) => (
					<div key={label}>
						<b>{label}</b>
						<span
							data-s={!i && !fixed.includes(0) ? "Marked field" : undefined}
							data-side="left"
							className="fld"
							data-bad={fixed.includes(i) ? undefined : ""}
						>
							{fixed.includes(i)
								? i
									? "June 20, 2026"
									: "555 0142"
								: i
									? "June 1, 2026"
									: ""}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

/** Waits like the real thing, then `then` runs. A new visit cancels it. */
function useLater(ms: number, busy: boolean, then: () => void) {
	const run = React.useEffectEvent(then);
	React.useEffect(() => {
		if (!busy) return;
		const id = setTimeout(() => run(), ms);
		return () => clearTimeout(id);
	}, [busy, ms]);
}

function StatePart() {
	const [now, set, ref] = useDrawn<"failed" | "busy" | "fine">("failed");
	useLater(900, now === "busy", () => set("fine"));
	return (
		<div ref={ref} className="dash">
			<div className="box">
				<small className="dim">Next club day</small>
				<b className="big">Saturday, 10:00</b>
				<p>Castle hill, 12 people</p>
			</div>
			<div className="box pho">
				<Photo of="lowTide" />
			</div>
			<div
				data-p="error-state"
				className="box es"
				data-ax="0"
				data-ay=".5"
				aria-live="polite"
			>
				{now === "fine" ? (
					<>
						<Icon of="wind" size={30} />
						<b>12 mph from the west</b>
						<p className="dim">Good for every kite until six</p>
						<button
							type="button"
							className="btn sm"
							onClick={() => set("failed")}
						>
							Break it again
						</button>
					</>
				) : (
					<>
						<Icon data-s="Icon" data-side="left" of="offline" size={30} />
						<b data-s="Title" data-side="top">
							The wind did not load
						</b>
						<p data-s="Text" data-side="right" className="dim">
							The rest of the page still works
						</p>
						<button
							data-s="Retry button"
							data-side="right"
							type="button"
							className="btn sm"
							disabled={now === "busy"}
							onClick={() => set("busy")}
						>
							<Icon of="redo" size={14} />
							{now === "busy" ? "Trying" : "Try again"}
						</button>
					</>
				)}
			</div>
		</div>
	);
}

function CrashPart() {
	const [open, set, ref] = useDrawn(true);
	return (
		<div ref={ref} data-p="crash-screen" className="box win" data-ay=".5">
			<div className="fx bar" aria-hidden="true">
				<i />
				<i />
				<i />
			</div>
			<div className="mid">
				<svg
					data-s="Picture"
					data-side="right"
					viewBox="0 0 120 84"
					width="120"
					aria-hidden="true"
				>
					<g
						stroke="var(--sc-line)"
						strokeWidth="2.500"
						strokeLinejoin="round"
						strokeLinecap="round"
					>
						<path d="M8 76H112" fill="none" />
						<path d="M52 12L74 30L58 50L40 36Z" fill="var(--pl-a)" />
						<path d="M66 54L84 38L94 60L82 76L62 72Z" fill="var(--pl-paper)" />
						<path d="M40 36L46 76Q30 70 26 62T10 66" fill="none" />
					</g>
				</svg>
				<b data-s="Heading" data-side="left" className="big">
					Updraft has crashed
				</b>
				<p data-s="Text" data-side="right">
					Your flights are saved. A fresh start usually helps.
				</p>
				<div className="fx">
					<button
						data-s="Reload button"
						data-side="left"
						type="button"
						className="btn go"
					>
						Start again
					</button>
					<button type="button" className="btn">
						Report it
					</button>
				</div>
				<button
					data-s="Error details"
					data-side="right"
					type="button"
					className="det"
					aria-expanded={open}
					onClick={() => set(!open)}
				>
					{open ? "Code 7F-203, 14:02" : "Show details"}
				</button>
			</div>
		</div>
	);
}

function OfflinePart() {
	const [now, set, ref] = useDrawn<"off" | "busy" | "on">("off");
	useLater(900, now === "busy", () => set("on"));
	const off = now !== "on";
	return (
		<div ref={ref} className="box app">
			{/* biome-ignore lint/a11y/useSemanticElements: an <output> may not hold blocks */}
			<div
				data-p="offline-banner"
				className="fx off"
				data-ax="0"
				data-ay=".5"
				data-on={off ? undefined : ""}
				role="status"
			>
				<Icon
					data-s={off ? "Icon" : undefined}
					data-side="left"
					of={off ? "offline" : "tick"}
				/>
				<b data-s={off ? "Message" : undefined} data-side="top">
					{off ? "You are offline" : "You are back"}
				</b>
				<span data-s={off ? "Saved note" : undefined} data-side="bottom">
					{off ? "2 flights wait to be sent" : "2 flights sent"}
				</span>
				<button
					data-s={off ? "Retry button" : undefined}
					data-side="right"
					type="button"
					className="gap"
					disabled={now === "busy"}
					onClick={() => set(off ? "busy" : "off")}
				>
					{now === "off" ? "Try now" : now === "busy" ? "Trying" : "Go offline"}
				</button>
			</div>
			<div className="rows">
				{["Two hours at the beach", "Too calm, went for tea"].map((note) => (
					<p key={note} className="fx">
						<b>{note}</b>
						<small className="gap dim">
							{off ? "Waits for a connection" : "Sent"}
						</small>
					</p>
				))}
			</div>
		</div>
	);
}

function DeniedPart() {
	const [asked, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="access-denied" className="box den" data-ay=".4">
			<span data-s="Lock icon" data-side="left" className="lock">
				<Icon of="lock" size={26} />
			</span>
			<b data-s="Heading" data-side="right" className="big">
				This album is private
			</b>
			<p data-s="Reason" data-side="right">
				Only the board can open it. Ruth Adler can let you in.
			</p>
			<button
				data-s="Request button"
				data-side="left"
				type="button"
				className="btn go"
				disabled={asked}
				onClick={() => set(true)}
			>
				{asked ? "Ruth has your request" : "Ask for access"}
			</button>
			<p className="dim">
				You are{" "}
				<span data-s="Current account" data-side="right">
					mia@updraft.example
				</span>
			</p>
		</div>
	);
}

function SessionPart() {
	const id = React.useId();
	const [word, set, ref] = useDrawn("");
	const [back, setBack] = React.useState(false);
	return (
		<div
			ref={ref}
			data-p="session-expired"
			className="ses"
			data-ax="1"
			data-ay=".5"
		>
			<div
				data-s="Page behind"
				data-side="left"
				data-ay=".94"
				className="box beh"
			>
				<b className="big">New flight</b>
				<p>
					Two hours over the north beach. The new tail kept it calm, even in the
					gusts
				</p>
				{back ? (
					<button
						type="button"
						className="btn"
						onClick={() => {
							setBack(false);
							set("");
						}}
					>
						Log out again
					</button>
				) : null}
			</div>
			{back ? null : (
				<>
					<i className="veil" />
					<form
						className="box ask"
						onSubmit={(e) => {
							e.preventDefault();
							setBack(true);
						}}
					>
						<b data-s="Title" data-side="left" className="big">
							Are you still there?
						</b>
						<p data-s="Text" data-side="right">
							We logged you out to be safe. Your text is still here.
						</p>
						<label htmlFor={id}>Password for mia@updraft.example</label>
						<span data-s="Password field" data-side="left" className="fld fr">
							<input
								id={id}
								type="password"
								autoComplete="off"
								data-1p-ignore=""
								value={word}
								onChange={(e) => set(e.target.value)}
							/>
						</span>
						<button
							data-s="Log in button"
							data-side="right"
							type="submit"
							className="btn go"
						>
							Carry on
						</button>
					</form>
				</>
			)}
		</div>
	);
}

function MaintenancePart() {
	const [on, set, ref] = useDrawn(false);
	return (
		<div
			ref={ref}
			data-p="maintenance-page"
			className="box mnt"
			data-ax="0"
			data-ay=".5"
		>
			<svg
				data-s="Picture"
				data-side="right"
				viewBox="0 0 130 150"
				width="130"
				aria-hidden="true"
			>
				<g
					stroke="var(--sc-line)"
					strokeWidth="2.500"
					strokeLinejoin="round"
					strokeLinecap="round"
				>
					<path d="M65 14L112 62L65 136L18 62Z" fill="var(--pl-paper)" />
					<path d="M65 14L112 62H65Z" fill="var(--pl-at)" />
					<path d="M18 62H112M65 14V136" fill="none" />
					<path
						d="M36 84l16-14M44 94l16-14M52 104l13-12"
						stroke="var(--pl-a)"
						strokeWidth="5"
					/>
				</g>
			</svg>
			<div>
				<b data-s="Heading" data-side="left">
					Mending a few seams
				</b>
				<p data-s="Text" data-side="top">
					Updraft is down while we move to a faster server.
				</p>
				<p data-s="Return time" data-side="left" className="when">
					Back today at 16:00
				</p>
				<button
					data-s="Status link"
					data-side="bottom"
					type="button"
					className="btn"
					aria-pressed={on}
					onClick={() => set(!on)}
				>
					{on ? "We will email you" : "Tell me when it is back"}
				</button>
			</div>
		</div>
	);
}

export function Errors() {
	return (
		<div className="sc bn bn-err">
			<Tile at="1/1/2/8">
				<ErrorPart />
			</Tile>
			<Tile at="1/8/2/13">
				<CrashPart />
			</Tile>
			<Tile at="2/1/3/6">
				<FieldErrorPart />
			</Tile>
			<Tile at="2/6/3/13">
				<SummaryPart />
			</Tile>
			<Tile at="3/1/4/8">
				<StatePart />
			</Tile>
			<Tile at="3/8/4/13">
				<DeniedPart />
			</Tile>
			<Tile at="4/1/5/7">
				<OfflinePart />
			</Tile>
			<Tile at="5/1/6/7">
				<MaintenancePart />
			</Tile>
			<Tile at="4/7/6/13">
				<SessionPart />
			</Tile>
		</div>
	);
}
