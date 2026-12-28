import * as React from "react";
import { useOnVisit } from "./on-visit";
import { Photo, type PhotoName } from "./photo";
import { usePanel } from "./use-panel";
import "./phone.css";

const EMAIL = "maya@updraft.example";
const PASSWORD = "east wind";

function LoginPart() {
	const id = React.useId();
	const [email, setEmail] = React.useState(EMAIL);
	const [password, setPassword] = React.useState(PASSWORD);
	const [shown, setShown] = React.useState(false);
	const [note, setNote] = React.useState<"" | "error" | "done" | "sent">("");
	const ref = useOnVisit(() => {
		setEmail(EMAIL);
		setPassword(PASSWORD);
		setShown(false);
		setNote("");
	});
	const wrong = note === "error";
	return (
		<div ref={ref} data-p="login-form" className="log" data-ax="0" data-ay=".3">
			{/* Only drawn: nothing typed here is sent or kept anywhere. */}
			<form
				aria-labelledby={`${id}title`}
				autoComplete="off"
				noValidate
				onSubmit={(e) => {
					e.preventDefault();
					setNote(email.includes("@") && password ? "done" : "error");
				}}
			>
				<h3 data-s="Title" id={`${id}title`}>
					Welcome back
				</h3>
				<div
					data-s="Email field"
					data-side="left"
					data-ax="0"
					data-ay=".68"
					className="fd"
				>
					<label htmlFor={`${id}email`}>Email</label>
					<input
						id={`${id}email`}
						type="email"
						autoComplete="off"
						data-1p-ignore=""
						data-lpignore="true"
						value={email}
						aria-invalid={(wrong && !email.includes("@")) || undefined}
						aria-describedby={wrong ? `${id}note` : undefined}
						onChange={(e) => {
							setEmail(e.target.value);
							setNote("");
						}}
					/>
				</div>
				<div
					data-s="Password field"
					data-side="left"
					data-ax="0"
					data-ay=".68"
					className="fd"
				>
					<label htmlFor={`${id}password`}>Password</label>
					<div className="pw">
						<input
							id={`${id}password`}
							type={shown ? "text" : "password"}
							autoComplete="off"
							data-1p-ignore=""
							data-lpignore="true"
							value={password}
							aria-invalid={(wrong && !password) || undefined}
							aria-describedby={wrong ? `${id}note` : undefined}
							onChange={(e) => {
								setPassword(e.target.value);
								setNote("");
							}}
						/>
						<button
							data-s="Show password"
							data-side="right"
							type="button"
							aria-label={shown ? "Hide password" : "Show password"}
							onClick={() => setShown(!shown)}
						>
							{shown ? "Hide" : "Show"}
						</button>
					</div>
				</div>
				<button
					data-s="Forgot password link"
					data-side="right"
					type="button"
					className="lnk"
					onClick={() => setNote("sent")}
				>
					Forgot password?
				</button>
				<button data-s="Log in button" type="submit" className="go">
					Log in
				</button>
				{wrong ? (
					<p
						data-s="Error message"
						id={`${id}note`}
						role="alert"
						className="nt"
					>
						{email.includes("@")
							? "Type your password first."
							: "Type your full email address."}
					</p>
				) : (
					<output className="nt">
						{note === "done" ? (
							"You are in. Good wind today!"
						) : note === "sent" ? (
							"We would email you a new one."
						) : (
							<>
								New here?{" "}
								<span data-s="Sign-up link" className="lnk">
									Join the club
								</span>
							</>
						)}
					</output>
				)}
			</form>
		</div>
	);
}

function SpinnerPart() {
	return (
		<output data-p="spinner" className="spn">
			<svg
				data-s="Circle"
				data-side="top"
				data-ax=".5"
				data-ay="0"
				viewBox="0 0 28 28"
				width="26"
				aria-hidden="true"
			>
				<circle cx="14" cy="14" r="11" />
				<path className="arc" d="M14 3A11 11 0 0 1 25 14" />
			</svg>
			<span data-s="Label" data-side="bottom">
				Looking up the wind
			</span>
		</output>
	);
}

const SENT = 62;

function ProgressPart() {
	const id = React.useId();
	const [value, setValue] = React.useState(SENT);
	const [running, setRunning] = React.useState(false);
	const ref = useOnVisit(() => {
		setRunning(false);
		setValue(SENT);
	});
	React.useEffect(() => {
		if (!running) return;
		// Without motion it still counts, only in a few large steps.
		const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const step = calm ? 24 : 1;
		const timer = setInterval(
			() => setValue((now) => Math.min(100, now + step)),
			calm ? 1000 : 45,
		);
		return () => clearInterval(timer);
	}, [running]);
	const done = value === 100;
	React.useEffect(() => {
		if (done) setRunning(false);
	}, [done]);
	return (
		<div ref={ref} data-p="progress-bar" className="prg">
			<div className="row">
				<b data-s="ProgressLabel" id={id}>
					{done ? "Photo uploaded" : "Uploading photo"}
				</b>
				<span data-s="ProgressValue">{value}%</span>
			</div>
			<div
				data-s="ProgressTrack"
				data-side="right"
				data-ax=".97"
				data-ay=".5"
				className="trk"
				role="progressbar"
				aria-labelledby={id}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={value}
			>
				<i
					data-s="ProgressIndicator"
					data-side="left"
					data-ax="0"
					data-ay=".5"
					style={{ width: `${value}%` }}
				/>
			</div>
			<div className="row">
				<span>{((value * 5) / 100).toFixed(1)} of 5 MB</span>
				<button
					type="button"
					className="lnk"
					onClick={() => {
						setValue(4);
						setRunning(true);
					}}
				>
					Start again
				</button>
			</div>
		</div>
	);
}

const PAGES: [string, PhotoName, string][] = [
	["Flights", "launch", "Good wind until six"],
	["Photos", "lowTide", "48 from this summer"],
	["Club days", "clubDay", "Next one on Saturday"],
	["Members", "lastFlight", "Ines, Jonas, Ruth and you"],
];

function HamburgerPart() {
	const id = React.useId();
	const [at, setAt] = React.useState(0);
	const [open, setOpen, root] = usePanel({ reset: () => setAt(0) });
	const [name, photo, text] = PAGES[at];
	return (
		<div
			ref={root}
			data-p="hamburger-menu"
			className="hmb"
			data-ax=".975"
			data-ay=".085"
		>
			<header className="top">
				<span className="brand">Updraft</span>
				<button
					data-s="Menu button"
					data-back=""
					data-side="right"
					type="button"
					className="mb"
					aria-expanded={open}
					aria-controls={id}
					onClick={() => setOpen(!open)}
				>
					<svg
						data-s="Icon"
						data-side="top"
						viewBox="0 0 20 20"
						width="20"
						aria-hidden="true"
					>
						<path
							d="M2 4.5H18M2 10H18M2 15.5H18"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.4"
						/>
					</svg>
					<span>Menu</span>
				</button>
			</header>
			<div className="pg" inert={open}>
				<div className="pic-box">
					<Photo of={photo} />
				</div>
				<b>{name}</b>
				<p>{text}</p>
			</div>
			<nav
				data-s="Panel"
				data-side="right"
				data-ax="1"
				data-ay=".86"
				id={id}
				aria-label="Main"
				className="pnl"
				data-closed={open ? undefined : ""}
			>
				{PAGES.map(([page], i) => (
					<button
						key={page}
						data-s={i === at ? "Current page" : "Link"}
						data-side="left"
						data-enter={i === at ? "" : undefined}
						type="button"
						aria-current={i === at ? "page" : undefined}
						onClick={() => {
							setAt(i);
							setOpen(false);
						}}
					>
						{page}
					</button>
				))}
			</nav>
		</div>
	);
}

function SkeletonPart() {
	return (
		<output data-p="skeleton" className="skl" aria-label="Loading flights">
			<i data-s="Block" className="blk" />
			{[0, 1].map((row) => (
				<span key={row} className="rw">
					<i data-s="Circle" className="cir" />
					<span>
						<i data-s="Line" className="ln" />
						<i className="ln short" />
					</span>
				</span>
			))}
		</output>
	);
}

function EmptyPart() {
	const [full, setFull] = React.useState(false);
	const ref = useOnVisit(() => setFull(false));
	return (
		<div
			ref={ref}
			data-p="empty-state"
			className="emp"
			data-ax="1"
			data-ay=".5"
		>
			{full ? (
				<div className="first">
					<Photo of="firstLight" />
				</div>
			) : (
				<svg
					data-s="EmptyMedia"
					viewBox="0 0 64 48"
					width="58"
					aria-hidden="true"
				>
					<rect x="2" y="2" width="60" height="44" rx="7" />
					<path d="M37 8L48 18L33 32L28 15ZM37 8L33 32M28 15L48 18" />
					<path d="M33 32Q22 31 24 37T12 41" />
				</svg>
			)}
			<div aria-live="polite">
				<b data-s={full ? undefined : "EmptyTitle"}>
					{full ? "Your first photo" : "No photos yet"}
				</b>
				<p data-s={full ? undefined : "EmptyDescription"}>
					{full
						? "Taken at dawn, North beach."
						: "Your kite photos will show up here."}
				</p>
			</div>
			<div data-s={full ? undefined : "EmptyContent"}>
				<button type="button" onClick={() => setFull(!full)}>
					{full ? "Take it out" : "Add a photo"}
				</button>
			</div>
		</div>
	);
}

/** One phone, with a screen of the club's app on it. */
const Device = ({
	low = false,
	children,
}: {
	low?: boolean;
	children: React.ReactNode;
}) => (
	<div className={low ? "dev low" : "dev"}>
		<div className="scr">{children}</div>
	</div>
);

export function Phone() {
	return (
		<div className="sc phone">
			<Device>
				<div className="pic-box hi">
					<Photo of="twoLines" />
				</div>
				<LoginPart />
			</Device>
			<Device low>
				<div className="top">
					<b>New photo</b>
				</div>
				<div className="pic-box new">
					<Photo of="fort" />
				</div>
				<div className="cap">
					<b>A box kite over the old walls</b>
					<p>Castle hill, today</p>
				</div>
				<SpinnerPart />
				<ProgressPart />
			</Device>
			<Device>
				<HamburgerPart />
				<div className="day">
					<b>Saturday</b>
					<p>
						North beach, 9:00 <span>Ines</span>
					</p>
					<p>
						Castle hill, 14:30 <span>Ruth</span>
					</p>
				</div>
			</Device>
			<Device low>
				<div className="top">
					<b>My page</b>
				</div>
				<b className="hd">Club flights</b>
				<SkeletonPart />
				<b className="hd">My photos</b>
				<EmptyPart />
			</Device>
		</div>
	);
}
