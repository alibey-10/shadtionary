import * as React from "react";
import { Portrait, Switch, Tile, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo, type PhotoName } from "./photo";
import { QrCode } from "./qr";
import "./account.css";

const EMAIL = "mia@updraft.example";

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
					data-in="password-field"
					data-side="left"
					data-ax="0"
					data-ay=".68"
					className="fd"
				>
					<label data-in-s="Label" data-side="left" htmlFor={`${id}password`}>
						Password
					</label>
					<div className="pw">
						<input
							data-in-s="Input"
							data-side="left"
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
							data-s="Show password button"
							data-in-s="Show password button"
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

const SETTINGS = [
	["wind", "Wind warnings", "When it blows harder than your kite likes"],
	["posts", "New photos", "When a friend adds to an album"],
	["mail", "Sunday email", "The week in the club, in one page"],
] as const;

function SettingsPart() {
	const saved = { wind: true, posts: false, mail: true };
	const [now, set, ref] = useDrawn({ ...saved, posts: true });
	const [old, setOld] = React.useState(saved);
	const changes = SETTINGS.filter(([key]) => now[key] !== old[key]).length;
	return (
		<div ref={ref} data-p="settings-page" className="box prefs">
			<b data-s="Section title" className="big">
				Alerts
			</b>
			{SETTINGS.map(([key, name, text], i) => (
				<div
					key={key}
					data-s={i === 1 ? "Setting row" : undefined}
					data-side="left"
					className="fx set"
				>
					<div>
						<b>{name}</b>
						<p data-s={i ? undefined : "Description"} className="dim">
							{text}
						</p>
					</div>
					<span data-s={i ? undefined : "Control"} className="gap">
						<Switch
							on={now[key]}
							label={name}
							onChange={() => set({ ...now, [key]: !now[key] })}
						/>
					</span>
				</div>
			))}
			<div
				data-s="Save bar"
				className="fx save"
				data-off={changes ? undefined : ""}
			>
				<span>
					{changes
						? `${changes} ${changes > 1 ? "changes" : "change"} not saved`
						: "All changes saved"}
				</span>
				<button
					type="button"
					className="btn gap"
					disabled={!changes}
					onClick={() => set(old)}
				>
					Reset
				</button>
				<button
					type="button"
					className="btn go"
					disabled={!changes}
					onClick={() => setOld(now)}
				>
					Save
				</button>
			</div>
		</div>
	);
}

function ProfilePart() {
	const [on, set, ref] = useDrawn(false);
	return (
		<div ref={ref} data-p="profile-page" className="box pf" data-ay=".5">
			<div data-s="Cover image" data-side="right" className="cov">
				<Photo of="lastFlight" />
			</div>
			<div className="in">
				<div className="fx">
					<span data-s="Avatar" data-side="left" className="me">
						<Photo of="launch" />
					</span>
					<button
						data-s="Follow button"
						data-side="right"
						type="button"
						className={on ? "btn gap" : "btn go gap"}
						aria-pressed={on}
						onClick={() => set(!on)}
					>
						{on ? "Following" : "Follow"}
					</button>
				</div>
				<div data-s="Name" data-side="left">
					<b className="big">Mia Okafor</b>
					<br />
					<span className="dim">@windward</span>
				</div>
				<p data-s="Bio" data-side="right">
					Builds deltas, flies box kites. On the north beach most Sundays.
				</p>
				<div data-s="Stats" data-side="left" className="fx nm">
					<span>
						<b>86</b> flights
					</span>
					<span>
						<b>{on ? 313 : 312}</b> followers
					</span>
				</div>
				<div className="shots">
					<span>
						<Photo of="closeUp" />
					</span>
					<span>
						<Photo of="tails" />
					</span>
					<span>
						<Photo of="reel" />
					</span>
				</div>
			</div>
		</div>
	);
}

function AvatarPart() {
	const [here, set, ref] = useDrawn(true);
	return (
		<div ref={ref}>
			<div data-p="avatar" className="fx avs" data-ay=".5">
				<button
					data-s="Avatar"
					data-side="left"
					type="button"
					className="face xl"
					aria-label={here ? "Mia, online" : "Mia, away"}
					onClick={() => set(!here)}
				>
					<span data-s="AvatarImage" data-side="top">
						<Portrait />
					</span>
					<i
						data-s="AvatarBadge"
						data-side="bottom"
						data-off={here ? undefined : ""}
					/>
				</button>
				<span data-s="AvatarFallback" data-side="top" className="face lg">
					JB
				</span>
				<span className="face sm">
					<Photo of="launch" />
				</span>
				<span className="face sq">UP</span>
			</div>
		</div>
	);
}

const FLYING: [string, PhotoName | ""][] = [
	["Mia Okafor", ""],
	["Ana Silva", "closeUp"],
	["Li Wei", "nightKite"],
	["Jonas Berg", ""],
];

function AvatarGroupPart() {
	const [joined, set, ref] = useDrawn(false);
	return (
		<div ref={ref} className="grp">
			<div
				data-p="avatar-group"
				className="avg"
				role="img"
				aria-label={`${joined ? 10 : 9} people are coming`}
				data-ay=".5"
			>
				{FLYING.map(([name, photo], i) => (
					<span
						key={name}
						data-s={i === 0 ? "Avatar" : i === 3 ? "AvatarFallback" : undefined}
						data-side={i ? "bottom" : "left"}
						className="face"
					>
						{i === 0 ? (
							<span>
								<Portrait />
							</span>
						) : photo ? (
							<span
								data-s={i === 1 ? "AvatarImage" : undefined}
								data-side="top"
							>
								<Photo of={photo} />
							</span>
						) : (
							"JB"
						)}
					</span>
				))}
				<span data-s="AvatarGroupCount" data-side="right" className="face more">
					+{joined ? 6 : 5}
				</span>
			</div>
			<button
				type="button"
				className="btn sm"
				aria-pressed={joined}
				onClick={() => set(!joined)}
			>
				{joined ? "You are in" : "Join them"}
			</button>
		</div>
	);
}

const BACKUP = ["kite-4417", "wind-9025", "sand-3381", "gull-7760"];

function TwoFactorPart() {
	const id = React.useId();
	const [code, set, ref] = useDrawn("4182");
	const [done, setDone, end] = useDrawn(false);
	return (
		<div ref={ref} className="bare">
			<div
				ref={end}
				data-p="two-factor-setup"
				data-ax="0"
				data-ay=".5"
				className="box tfa"
			>
				<b data-s="Title" data-side="left" className="big">
					Turn on two-step login
				</b>
				{/* Only drawn: nothing typed here is sent or kept anywhere. */}
				<form
					className="tfa-in"
					autoComplete="off"
					onSubmit={(e) => {
						e.preventDefault();
						if (code.length === 6) setDone(true);
					}}
				>
					<div
						data-s="QR code"
						data-in="qr-code"
						data-side="left"
						className="tfa-qr"
					>
						<QrCode of="key" marks="in" />
					</div>
					<ol>
						<li data-s="Step" data-side="right">
							<b>Scan this with your login app</b>
							<span data-s="Setup key" data-side="right" className="dim">
								Or type KITE KITE KITE
							</span>
						</li>
						<li>
							<label htmlFor={`${id}code`}>
								<b>Type the six digits it shows</b>
							</label>
							<input
								data-s="Code field"
								data-side="right"
								id={`${id}code`}
								inputMode="numeric"
								autoComplete="off"
								data-1p-ignore=""
								data-lpignore="true"
								placeholder="000000"
								value={code}
								disabled={done}
								onChange={(e) =>
									set(e.target.value.replace(/\D/g, "").slice(0, 6))
								}
							/>
						</li>
						<li>
							<b>Save your backup codes</b>
							<span
								data-s="Backup codes"
								data-side="right"
								className="bk"
								data-off={done ? undefined : ""}
							>
								{BACKUP.map((c) => (
									<code key={c}>{done ? c : "•••••••••"}</code>
								))}
							</span>
						</li>
					</ol>
					<button
						data-s="Turn on button"
						data-side="bottom"
						type="submit"
						className="btn go"
						disabled={done || code.length < 6}
					>
						{done ? "It is on" : "Turn on"}
					</button>
				</form>
			</div>
		</div>
	);
}

function PasswordResetPart() {
	const id = React.useId();
	const [email, setEmail, ref] = useDrawn(EMAIL);
	const [sent, setSent, end] = useDrawn(false);
	return (
		<div ref={ref} className="bare">
			<div
				ref={end}
				data-p="password-reset"
				data-ax="1"
				data-ay=".5"
				className="box log"
			>
				<form
					autoComplete="off"
					noValidate
					onSubmit={(e) => {
						e.preventDefault();
						if (sent) setSent(false);
						else if (email.includes("@")) setSent(true);
					}}
				>
					<h3 data-s="Title" data-side="right">
						{sent ? "Look in your inbox" : "Forgot your password?"}
					</h3>
					<output data-s="Help text" data-side="right" className="hp">
						{sent
							? `If ${email} is a member, a link is on its way. It works for one hour.`
							: "Tell us your email, and we send you a link to choose a new one."}
					</output>
					{sent ? null : (
						<div data-s="Email field" data-side="left" className="fd">
							<label htmlFor={`${id}email`}>Email</label>
							<input
								id={`${id}email`}
								type="email"
								autoComplete="off"
								data-1p-ignore=""
								data-lpignore="true"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
							/>
						</div>
					)}
					<button
						data-s="Send button"
						data-side="left"
						type="submit"
						className="go"
					>
						{sent ? "Send it again" : "Send the link"}
					</button>
					<span data-s="Back link" data-side="right" className="nt lnk">
						Back to log in
					</span>
				</form>
			</div>
		</div>
	);
}

function QrPart() {
	return (
		<div
			data-p="qr-code"
			data-ax="1"
			data-ay=".3"
			className="box qrc"
			role="img"
			aria-label="QR code that opens updraft.example"
		>
			<div data-s="Quiet zone" data-side="top" data-ay=".03" className="qrz">
				<QrCode of="site" logo marks />
			</div>
			<span data-s="Caption" data-side="right">
				<b>Scan to join the club</b>
				<br />
				<span className="dim">updraft.example</span>
			</span>
		</div>
	);
}

export function Account() {
	return (
		<div className="sc bn bn-acc">
			<Tile at="1/1/2/8">
				<div className="box card">
					<LoginPart />
				</div>
			</Tile>
			<Tile at="1/8/2/13">
				<ProfilePart />
			</Tile>
			<Tile at="2/1/4/8">
				<SettingsPart />
			</Tile>
			<Tile at="2/8/3/13">
				<AvatarPart />
			</Tile>
			<Tile at="3/8/4/13">
				<AvatarGroupPart />
			</Tile>
			<Tile at="4/1/6/8">
				<TwoFactorPart />
			</Tile>
			<Tile at="4/8/5/13">
				<PasswordResetPart />
			</Tile>
			<Tile at="5/8/6/13">
				<QrPart />
			</Tile>
		</div>
	);
}
