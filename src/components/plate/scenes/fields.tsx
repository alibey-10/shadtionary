import * as React from "react";
import { Icon, Tile, useDrawn } from "./bento";
import { useOnVisit } from "./on-visit";
import { Photo } from "./photo";
import "./fields.css";

const MARKS = [
	["B", "Bold"],
	["I", "Italic"],
	["U", "Underline"],
] as const;

function RichTextPart() {
	const [on, setOn, ref] = useDrawn(["Bold"]);
	const [linked, setLinked] = React.useState(false);
	return (
		<div ref={ref} data-p="rich-text-editor" className="box rte">
			<div data-s="Toolbar" data-ax=".985" data-side="right" className="tools">
				<button data-s="Block menu" type="button" className="blk">
					Paragraph <Icon of="down" size={13} />
				</button>
				<i className="vr" />
				{MARKS.map(([sign, name], i) => (
					<button
						key={name}
						data-s={i ? undefined : "Mark button"}
						type="button"
						className="ib"
						data-mark={sign}
						aria-label={name}
						aria-pressed={on.includes(name)}
						onClick={() =>
							setOn(
								on.includes(name)
									? on.filter((m) => m !== name)
									: [...on, name],
							)
						}
					>
						{sign}
					</button>
				))}
				<i className="vr" />
				<button
					data-s="Link button"
					data-ay=".1"
					type="button"
					className="ib"
					aria-label="Link"
					aria-pressed={linked}
					onClick={() => setLinked(!linked)}
				>
					<Icon of="link" />
				</button>
				<button type="button" className="ib" aria-label="Quote">
					<Icon of="quote" />
				</button>
				<button type="button" className="ib" aria-label="List">
					<Icon of="list" />
				</button>
			</div>
			<div data-s="Editing area" data-side="left" data-ay=".4" className="page">
				<b className="big">Flying in a strong wind</b>
				<p>
					Before you launch,{" "}
					<span
						className="sel"
						style={{
							fontWeight: on.includes("Bold") ? 750 : undefined,
							fontStyle: on.includes("Italic") ? "italic" : undefined,
							textDecoration:
								on.includes("Underline") || linked ? "underline" : undefined,
							color: linked ? "var(--pl-a-text)" : undefined,
						}}
					>
						check the line for knots
					</span>
					. A small one breaks first.
				</p>
				<ul>
					<li>Stand with your back to the wind</li>
					<li>Let the kite pull the line out</li>
				</ul>
			</div>
			<small data-s="Word count" data-side="right" className="dim count">
				32 words
			</small>
		</div>
	);
}

function PromptPart() {
	const drawn = { text: "Which kite should I take out today?", file: true };
	const [{ text, file }, set, ref] = useDrawn(drawn);
	const [busy, setBusy] = React.useState(false);
	return (
		<div ref={ref} data-p="prompt-input" className="box ask">
			{file ? (
				<span data-s="Attachment" data-side="left" className="att">
					<span>
						<Photo of="lowTide" />
					</span>
					beach.jpg
					<button
						type="button"
						aria-label="Remove beach.jpg"
						onClick={() => set({ text, file: false })}
					>
						<Icon of="cross" size={11} />
					</button>
				</span>
			) : null}
			<textarea
				data-s="Text area"
				data-side="left"
				rows={1}
				aria-label="Ask anything"
				placeholder="Ask anything"
				value={text}
				onChange={(e) => set({ text: e.target.value, file })}
			/>
			<div className="fx">
				<button
					data-s="Attach button"
					type="button"
					className="ib plus"
					aria-label="Add a file"
					onClick={() => set({ text, file: true })}
				>
					<Icon of="plus" />
				</button>
				<button data-s="Model picker" type="button" className="mdl">
					Breeze 2 <Icon of="down" size={13} />
				</button>
				<button
					data-s="Send button"
					type="button"
					className="send gap"
					aria-label={busy ? "Stop" : "Send"}
					onClick={() => setBusy(!busy)}
				>
					{busy ? <i /> : <Icon of="up" />}
				</button>
			</div>
		</div>
	);
}

function TextFieldPart() {
	const id = React.useId();
	const [{ name, mail }, set, ref] = useDrawn({
		name: "Kestrel",
		mail: "mia@updraft",
	});
	const fine = /@.+\..+/.test(mail);
	return (
		<div ref={ref} data-p="text-field" className="two" data-ax="0" data-ay=".5">
			<div data-s="Field" data-side="left" data-ax="0" data-ay=".95">
				<label data-s="FieldLabel" data-side="left" htmlFor={`${id}n`}>
					Name of your kite
				</label>
				<span className="fld fr">
					<input
						data-s="Input"
						data-side="left"
						data-ax=".01"
						id={`${id}n`}
						autoComplete="off"
						value={name}
						onChange={(e) => set({ name: e.target.value, mail })}
					/>
				</span>
				<small data-s="FieldDescription" data-side="bottom" className="dim">
					The whole club can see it
				</small>
			</div>
			<div>
				<label htmlFor={`${id}m`}>Email</label>
				<span className="fld fr" data-bad={fine ? undefined : ""}>
					<input
						id={`${id}m`}
						type="email"
						autoComplete="off"
						aria-invalid={!fine}
						value={mail}
						onChange={(e) => set({ name, mail: e.target.value })}
					/>
				</span>
				{fine ? (
					<small className="dim">Looks good</small>
				) : (
					<small data-s="FieldError" data-side="right" className="bad">
						Add the end, such as .com
					</small>
				)}
			</div>
		</div>
	);
}

const MOST = 160;

function TextareaPart() {
	const id = React.useId();
	const [text, set, ref] = useDrawn(
		"Two hours over the north beach. The new tail kept it calm, even in the gusts after four.",
	);
	return (
		<div ref={ref} data-p="textarea" className="one" data-ay=".5">
			<label data-s="FieldLabel" data-side="right" htmlFor={id}>
				How was the flight?
			</label>
			<textarea
				data-s="Textarea"
				data-side="right"
				id={id}
				rows={3}
				maxLength={MOST}
				value={text}
				onChange={(e) => set(e.target.value)}
			/>
			<small data-s="FieldDescription" data-side="right" className="dim">
				{MOST - text.length} letters left
			</small>
		</div>
	);
}

function OtpPart() {
	const id = React.useId();
	const [code, set, ref] = useDrawn("4071");
	return (
		<div className="one">
			<label htmlFor={id}>Code we texted you</label>
			<div ref={ref} data-p="input-otp" className="otp" data-ay=".85">
				{[0, 3].map((from) => (
					<React.Fragment key={from}>
						{from ? (
							<i data-s="InputOTPSeparator" data-side="top" className="dash" />
						) : null}
						<div data-s={from ? undefined : "InputOTPGroup"} data-side="left">
							{[from, from + 1, from + 2].map((i) => (
								<span
									key={i}
									data-s={i === 5 ? "InputOTPSlot" : undefined}
									data-side="right"
									data-on={i === Math.min(code.length, 5) ? "" : undefined}
								>
									{code[i]}
								</span>
							))}
						</div>
					</React.Fragment>
				))}
				<input
					id={id}
					inputMode="numeric"
					autoComplete="one-time-code"
					maxLength={6}
					value={code}
					onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 6))}
				/>
			</div>
		</div>
	);
}

function TagPart() {
	const id = React.useId();
	const [tags, setTags, ref] = useDrawn(["Mia", "Jonas", "Li Wei"]);
	const [text, setText] = React.useState("");
	return (
		<div ref={ref} data-p="tag-input" className="tags">
			<label data-s="Label" htmlFor={id}>
				Who is flying with you?
			</label>
			<div className="fld fr">
				{tags.map((tag, i) => (
					<span key={tag} data-s={i ? undefined : "Tag"} className="tag">
						{tag}
						<button
							data-s={i === tags.length - 1 ? "Remove button" : undefined}
							type="button"
							aria-label={`Remove ${tag}`}
							onClick={() => setTags(tags.filter((t) => t !== tag))}
						>
							<Icon of="cross" size={11} />
						</button>
					</span>
				))}
				<input
					data-s="Input"
					data-side="right"
					id={id}
					placeholder="Add a name"
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={(e) => {
						const name = text.trim().replace(/,$/, "");
						if (e.key === "Enter" || e.key === ",") {
							e.preventDefault();
							if (name && !tags.includes(name)) setTags([...tags, name]);
							setText("");
						} else if (e.key === "Backspace" && !text)
							setTags(tags.slice(0, -1));
					}}
				/>
			</div>
			<small data-s="Hint" className="dim">
				Press Enter after each name
			</small>
		</div>
	);
}

function PasswordPart() {
	const id = React.useId();
	const [{ word, shown }, set, ref] = useDrawn({
		word: "northwind",
		shown: false,
	});
	const rules: [boolean, string][] = [
		[word.length >= 8, "Use at least 8 characters"],
		[/\d/.test(word), "Add a number to make it stronger"],
		[/[^\w\s]/.test(word), "Add a sign such as ! or ?"],
	];
	const good = rules.filter(([ok]) => ok).length;
	return (
		<div ref={ref} data-p="password-field" className="pass">
			<label data-s="Label" htmlFor={id}>
				New password
			</label>
			<span className="fld fr">
				<input
					data-s="Input"
					data-side="left"
					data-ax=".1"
					id={id}
					type={shown ? "text" : "password"}
					autoComplete="new-password"
					value={word}
					onChange={(e) => set({ word: e.target.value, shown })}
				/>
				<button
					data-s="Show button"
					type="button"
					aria-label={shown ? "Hide password" : "Show password"}
					onClick={() => set({ word, shown: !shown })}
				>
					<Icon of={shown ? "eyeOff" : "eye"} size={20} />
				</button>
			</span>
			<div data-s="Strength bar" className="str" data-good={good}>
				<i />
				<i />
				<i />
			</div>
			<small data-s="Hint" className="dim">
				{rules.find(([ok]) => !ok)?.[1] ?? "Strong password"}
			</small>
		</div>
	);
}

function SearchBar() {
	const [text, setText] = React.useState("North beach");
	const input = React.useRef<HTMLInputElement>(null);
	const ref = useOnVisit(() => setText("North beach"));
	const clear = () => {
		setText("");
		input.current?.focus();
	};
	return (
		<div ref={ref} data-p="search-bar" data-ax="0" data-ay=".5" className="se">
			{/* biome-ignore lint/a11y/useSemanticElements: `search` is too new for older browsers */}
			<form role="search" onSubmit={(e) => e.preventDefault()}>
				<span data-s="Icon">
					<Icon of="search" />
				</span>
				<input
					ref={input}
					data-s="Input"
					type="search"
					aria-label="Search photos and members"
					placeholder="Search photos and members"
					autoComplete="off"
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={(e) => {
						if (e.key !== "Escape" || !text) return;
						// Only the box is emptied; the plate stays zoomed in.
						e.preventDefault();
						clear();
					}}
				/>
				{text ? (
					<button
						data-s="Clear button"
						type="button"
						aria-label="Clear"
						className="ib"
						onClick={clear}
					>
						<Icon of="cross" size={17} />
					</button>
				) : null}
				<button data-s="Search button" type="submit" className="sm">
					Search
				</button>
			</form>
		</div>
	);
}

const LIMIT = "Photos, up to 10 MB each";

const FIRST_FILES = [{ id: 0, name: "castle-hill-noon.jpg" }];

function FileUpload() {
	const [files, setFiles] = React.useState(FIRST_FILES);
	const [over, setOver] = React.useState(false);
	const input = React.useRef<HTMLInputElement>(null);
	const next = React.useRef(1);
	const ref = useOnVisit(() => {
		setFiles(FIRST_FILES);
		setOver(false);
	});
	// Only the names are used. Nothing is read or sent anywhere.
	const add = (list: FileList | null) => {
		const added = [...(list ?? [])].map(({ name }) => ({
			id: next.current++,
			name,
		}));
		setFiles((old) => [...added, ...old]);
	};
	return (
		<div
			ref={ref}
			data-p="file-upload"
			data-ax=".985"
			data-ay=".2"
			className="fu"
		>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: dropping is extra, the button does the same */}
			<div
				data-s="Dropzone"
				data-side="left"
				data-ax=".02"
				data-ay=".14"
				data-over={over ? "" : undefined}
				className="dz"
				onDragOver={(e) => {
					e.preventDefault();
					setOver(true);
				}}
				onDragLeave={(e) => {
					if (!e.currentTarget.contains(e.relatedTarget as Node))
						setOver(false);
				}}
				onDrop={(e) => {
					e.preventDefault();
					setOver(false);
					add(e.dataTransfer.files);
				}}
			>
				<span data-s="Icon" data-side="right">
					<Icon of="upload" size={30} />
				</span>
				<b data-s="Instructions" data-side="right">
					{over ? "Let go to add them" : "Drop your photos here"}
				</b>
				<label data-s="Browse button" data-side="left">
					Choose files
					<input
						ref={input}
						type="file"
						accept="image/*"
						multiple
						onChange={(e) => {
							add(e.target.files);
							// So that the same file can be chosen again.
							e.target.value = "";
						}}
					/>
				</label>
				<span data-s="Hint" data-side="right" className="dim">
					{LIMIT}
				</span>
			</div>
			{files.length ? (
				<ul data-s="File list" data-side="left" aria-label="Chosen files">
					{files.map((file, i) => (
						<li key={file.id}>
							<Icon of="picture" />
							<span>{file.name}</span>
							<button
								data-s={i ? undefined : "Remove button"}
								data-side="right"
								type="button"
								aria-label={`Remove ${file.name}`}
								className="ib"
								onClick={() => {
									setFiles(files.filter((f) => f !== file));
									input.current?.focus({ preventScroll: true });
								}}
							>
								<Icon of="cross" size={17} />
							</button>
						</li>
					))}
				</ul>
			) : (
				<p className="dim none">No photos chosen yet.</p>
			)}
		</div>
	);
}

/** Drawn in the few tones the page has, so only flags that fit them. */
const LANDS: [string, string, string, React.ReactNode][] = [
	[
		"Germany",
		"+49",
		"151 234 5678",
		<React.Fragment key="de">
			<path d="M0 0H30V7H0Z" fill="var(--pl-ink)" />
			<path d="M0 7H30V14H0Z" fill="var(--pl-a)" />
			<path d="M0 14H30V21H0Z" fill="var(--pl-am)" />
		</React.Fragment>,
	],
	[
		"Austria",
		"+43",
		"664 123 456",
		<path key="at" d="M0 0H30V7H0ZM0 14H30V21H0Z" fill="var(--pl-a)" />,
	],
	[
		"Denmark",
		"+45",
		"20 12 34 56",
		<path
			key="dk"
			d="M0 0H9V8.500H0ZM13 0H30V8.500H13ZM0 12.500H9V21H0ZM13 12.500H30V21H13Z"
			fill="var(--pl-a)"
		/>,
	],
	[
		"Japan",
		"+81",
		"90 1234 5678",
		<circle key="jp" cx="15" cy="10.500" r="6" fill="var(--pl-a)" />,
	],
	[
		"Poland",
		"+48",
		"512 345 678",
		<path key="pl" d="M0 10.500H30V21H0Z" fill="var(--pl-a)" />,
	],
];

function PhonePart() {
	const id = React.useId();
	const [{ land, text }, set, ref] = useDrawn({ land: 0, text: "151 23" });
	const [name, code, example, flag] = LANDS[land];
	return (
		<div
			ref={ref}
			data-p="phone-input"
			className="one"
			data-ax="0"
			data-ay=".5"
		>
			<div className="fx hd">
				<label data-s="Label" data-side="left" htmlFor={id}>
					Mobile phone
				</label>
				<small data-s="Hint" data-side="right" className="dim gap">
					Only if the wind turns. Such as {example}
				</small>
			</div>
			<div className="fld tel">
				<span data-s="Country button" data-side="left" className="fx ct">
					<svg
						data-s="Flag"
						data-side="bottom"
						viewBox="0 0 30 21"
						width="27"
						className="pic"
						aria-hidden="true"
					>
						<g>
							<path d="M0 0H30V21H0Z" fill="var(--pl-paper)" />
							{flag}
						</g>
					</svg>
					<span data-s="Country code" data-side="bottom">
						{code}
					</span>
					<Icon of="down" size={12} />
					<select
						aria-label={`Country: ${name}`}
						value={land}
						onChange={(e) => set({ land: Number(e.target.value), text: "" })}
					>
						{LANDS.map(([country, plus], i) => (
							<option key={country} value={i}>
								{country} ({plus})
							</option>
						))}
					</select>
				</span>
				<input
					data-s="Number field"
					data-side="right"
					id={id}
					type="tel"
					autoComplete="off"
					placeholder={example}
					value={text}
					onChange={(e) => set({ land, text: e.target.value })}
				/>
			</div>
		</div>
	);
}

const SEATS = 8;

function NumberPart() {
	const id = React.useId();
	const [n, set, ref] = useDrawn(3);
	return (
		<div ref={ref} className="one">
			<div data-p="number-field" className="nmb" data-ax="1" data-ay=".56">
				<label data-s="Label" data-side="left" htmlFor={id}>
					People
				</label>
				<div className="qty">
					<button
						data-s="Minus button"
						data-side="left"
						type="button"
						aria-label="One less"
						disabled={n <= 1}
						onClick={() => set(n - 1)}
					>
						<Icon of="minus" size={16} />
					</button>
					<input
						data-s="Number"
						data-side="top"
						id={id}
						role="spinbutton"
						inputMode="numeric"
						autoComplete="off"
						aria-valuemin={1}
						aria-valuemax={SEATS}
						aria-valuenow={n}
						aria-describedby={`${id}h`}
						value={n}
						onChange={(e) => {
							const next = Number(e.target.value.slice(-1));
							if (next) set(Math.min(SEATS, next));
						}}
						onKeyDown={(e) => {
							const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
							if (!by) return;
							e.preventDefault();
							set(Math.min(SEATS, Math.max(1, n + by)));
						}}
					/>
					<button
						data-s="Plus button"
						data-side="right"
						type="button"
						aria-label="One more"
						disabled={n >= SEATS}
						onClick={() => set(n + 1)}
					>
						<Icon of="plus" size={16} />
					</button>
				</div>
				<small
					data-s="Limit note"
					data-side="bottom"
					id={`${id}h`}
					className="dim"
				>
					Up to {SEATS} in one group
				</small>
			</div>
		</div>
	);
}

/** From sad to happy: the bend of the mouth is all that changes. */
const FACES = [
	["Bad", -5],
	["Not good", -2.5],
	["Okay", 0],
	["Good", 3],
	["Great", 5.5],
] as const;

function FeedbackPart() {
	const id = React.useId();
	const [{ face, text, sent }, set, ref] = useDrawn({
		face: 3,
		text: "More time with the big kites!",
		sent: false,
	});
	return (
		<div ref={ref} data-p="feedback-form" className="bare" data-ay=".5">
			<form
				className="box fbk"
				onSubmit={(e) => {
					e.preventDefault();
					set({ face, text, sent: !sent });
				}}
			>
				<fieldset disabled={sent}>
					<legend data-s="Question" data-side="left">
						How was your first lesson?
					</legend>
					<div
						data-s="Rating scale"
						data-side="left"
						data-ay=".4"
						className="fcs"
					>
						{FACES.map(([name, bend], i) => (
							<label
								key={name}
								data-s={i === face ? "Chosen face" : undefined}
								data-side="top"
							>
								<input
									type="radio"
									name={`${id}face`}
									checked={i === face}
									onChange={() => set({ face: i, text, sent })}
								/>
								<svg viewBox="0 0 40 40" aria-hidden="true">
									<circle cx="20" cy="20" r="17.5" />
									<path
										d={`M12.5 26Q20 ${26 + bend * 1.5} 27.5 26M14 15.5v1M26 15.5v1`}
									/>
								</svg>
								<span data-s={i === 0 ? "Label" : undefined} data-side="left">
									{i === 0 || i === 4 ? (
										name
									) : (
										<span className="hid">{name}</span>
									)}
								</span>
							</label>
						))}
					</div>
				</fieldset>
				<textarea
					data-s="Comment box"
					data-side="left"
					rows={2}
					aria-label="What could be better?"
					placeholder="What could be better?"
					value={text}
					disabled={sent}
					onChange={(e) => set({ face, text: e.target.value, sent })}
				/>
				<div className="fx">
					<output className="dim">
						{sent ? "Thank you, that helps." : "Two minutes, no name needed"}
					</output>
					<button
						data-s="Send button"
						data-side="bottom"
						type="submit"
						className={sent ? "btn gap" : "btn go gap"}
					>
						{sent ? "Change it" : "Send"}
					</button>
				</div>
			</form>
		</div>
	);
}

const DETAILS: [string, string][] = [
	["Name", "Sunday flight"],
	["Meet at", "North beach"],
	["Bring", "Gloves and water"],
];

function InlineEditPart() {
	const [{ rows, at, draft }, set, ref] = useDrawn({
		rows: DETAILS,
		at: 1,
		draft: "North beach, by the",
	});
	const box = React.useRef<HTMLDListElement>(null);
	/** Closes the field and puts the focus back on the text it came from. */
	const close = (next: [string, string][]) => {
		const was = at;
		set({ rows: next, at: -1, draft: "" });
		requestAnimationFrame(() =>
			box.current?.querySelectorAll<HTMLElement>("dd > button")[was]?.focus(),
		);
	};
	const save = () =>
		close(
			rows.map((row, i) =>
				i === at && draft.trim() ? [row[0], draft.trim()] : row,
			),
		);
	return (
		<div ref={ref} className="bare">
			<dl
				ref={box}
				data-p="inline-edit"
				className="box ile"
				data-ax="1"
				data-ay=".17"
			>
				{rows.map(([name, value], i) => (
					<div key={name}>
						<dt data-s={i === 0 ? "Label" : undefined} data-side="left">
							{name}
						</dt>
						<dd>
							{i === at ? (
								<form
									className="fx"
									onSubmit={(e) => {
										e.preventDefault();
										save();
									}}
								>
									<input
										data-s="Field"
										data-side="left"
										aria-label={name}
										autoComplete="off"
										value={draft}
										onChange={(e) => set({ rows, at, draft: e.target.value })}
										onKeyDown={(e) => {
											if (e.key !== "Escape") return;
											e.preventDefault();
											e.stopPropagation();
											close(rows);
										}}
									/>
									<button
										data-s="Save button"
										data-side="bottom"
										type="submit"
										className="ib"
										data-on=""
										aria-label="Save"
									>
										<Icon of="tick" size={15} />
									</button>
									<button
										data-s="Cancel button"
										data-side="right"
										type="button"
										className="ib"
										aria-label="Cancel"
										onClick={() => close(rows)}
									>
										<Icon of="cross" size={14} />
									</button>
								</form>
							) : (
								<button
									type="button"
									className="val"
									aria-label={`${name}: ${value}. Edit`}
									onClick={(e) => {
										const row = e.currentTarget.closest("dd");
										set({ rows, at: i, draft: value });
										requestAnimationFrame(() =>
											row?.querySelector("input")?.select(),
										);
									}}
								>
									<span data-s={i === 0 ? "Value" : undefined} data-side="top">
										{value}
									</span>
									<Icon
										data-s={i === 2 ? "Edit icon" : undefined}
										data-side="right"
										of="pen"
										size={15}
									/>
								</button>
							)}
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

export function Fields() {
	return (
		<div className="sc bn bn-fields">
			<Tile at="1/1/2/8">
				<RichTextPart />
			</Tile>
			<Tile at="2/1/3/8">
				<PromptPart />
			</Tile>
			<Tile at="1/8/3/13">
				<FileUpload />
			</Tile>
			<Tile at="3/1/4/8">
				<TextFieldPart />
			</Tile>
			<Tile at="3/8/4/13">
				<TextareaPart />
			</Tile>
			<Tile at="4/1/5/8">
				<TagPart />
			</Tile>
			<Tile at="4/8/5/13">
				<PasswordPart />
			</Tile>
			<Tile at="5/1/6/8">
				<SearchBar />
			</Tile>
			<Tile at="5/8/6/13">
				<OtpPart />
			</Tile>
			<Tile at="6/1/7/8">
				<PhonePart />
			</Tile>
			<Tile at="6/8/7/13">
				<NumberPart />
			</Tile>
			<Tile at="7/1/8/8">
				<FeedbackPart />
			</Tile>
			<Tile at="7/8/8/13">
				<InlineEditPart />
			</Tile>
		</div>
	);
}
