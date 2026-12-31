import * as React from "react";

import { cn } from "@/lib/utils";

export type TransitionItem = {
	slug: string;
	category: string;
	name: string;
	aka: string;
	desc: string;
	prompt: string;
	how?: string;
	/** What it is good for, to read after "For". Only transitions have one. */
	for?: string;
	/** How long it takes, as its prompt says. Left out if it follows the scroll. */
	ms?: number;
};

type TransitionStageProps = {
	item: TransitionItem;
	className?: string;
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

const COLUMNS = 5;
const TILE_COLS = 8;
const TILE_ROWS = 4;
const SLATS = 8;
/** The liquid: into how many strips it is cut, of what height, in how many waves. */
const STRIPS = 28;
const STRIP = 256.5 / STRIPS;
const WAVES = 1.35;

/**
 * Looping, read-only preview of a web transition. What moves decides what is
 * drawn: a whole page that changes is a page with a big A and one with a big B,
 * something that opens is a B on top of the A, and parts that move are rows
 * with a letter each. What happens inside a page is drawn as the thing itself,
 * such as tabs or a button. The colors have one meaning in all of them, see
 * `transition-preview.css`, which also has all motion, keyed by `t-{slug}`.
 */
export function TransitionStage({ item, className }: TransitionStageProps) {
	const { slug } = item;

	return (
		<div
			role="img"
			aria-label={`${item.name} example`}
			className={cn("trx", `t-${slug}`, className)}
			style={{ "--base": "3s" } as Vars}
		>
			<Views slug={slug} />
		</div>
	);
}

function Views({ slug }: { slug: string }) {
	switch (slug) {
		// The page that lies below is dimmed.
		case "slide-over":
		case "bottom-sheet":
		case "scale-in":
			return (
				<>
					<View of="A" dims />
					<View of="B" />
				</>
			);
		case "uncover":
			return (
				<>
					<View of="A" />
					<View of="B" dims />
				</>
			);
		case "cube":
			return (
				<>
					<View of="A" dims />
					<View of="B" dims />
				</>
			);
		case "split":
			return (
				<>
					<View of="A" className="l" />
					<View of="A" className="r" />
					<View of="B" />
				</>
			);
		case "curtain":
			return (
				<>
					<View of="A" />
					<View of="B" />
					<i className="curtain" />
				</>
			);
		case "column-wipe":
			return (
				<>
					<View of="A" />
					<View of="B" />
					{Array.from({ length: COLUMNS }, (_, i) => (
						<i
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative list
							key={i}
							className="col"
							style={{ left: `${i * 20}%`, "--i": i } as Vars}
						/>
					))}
				</>
			);
		case "blinds":
			return (
				<>
					<View of="A" />
					<View of="B" />
					{Array.from({ length: SLATS }, (_, i) => (
						<i
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative list
							key={i}
							className="slat"
							style={{ top: `${(i * 100) / SLATS}%` }}
						/>
					))}
				</>
			);
		case "curved-curtain":
			return (
				<>
					<View of="A" />
					<View of="B" />
					<i className="cover">
						<i className="cap up" />
						<i className="cap down" />
					</i>
				</>
			);
		case "liquid-distortion":
			return (
				<>
					<Liquid of="A" />
					<Liquid of="B" />
				</>
			);
		case "page-curl":
			return (
				<>
					<div className="scr b">
						<Top />
						<b className="letter">B</b>
						<i className="crease" />
					</div>
					<View of="A" />
					<div className="flap">
						<i className="crease" />
					</div>
				</>
			);
		case "push-menu":
			return (
				<>
					<div className="scr a">
						<i className="burger" />
						<i className="btn" />
						<b className="letter">A</b>
						<i className="veil" />
					</div>
					<div className="scr b">
						<i className="bar m0" />
						<i className="bar m1" />
						<i className="bar m2" />
						<i className="bar m3" />
					</div>
				</>
			);
		case "stacking-sections":
			return (
				<>
					<div className="scr" />
					{["A", "B", "C"].map((letter, i) => (
						<div key={letter} className={`sec s${i}`}>
							<i className="bar" />
							<b className="letter">{letter}</b>
						</div>
					))}
					<i className="thumb" />
				</>
			);
		case "footer-reveal":
			return (
				<>
					<div className="scr b">
						<b className="letter">B</b>
						{[0, 1, 2, 3, 4, 5].map((i) => (
							<i
								key={i}
								className="bar"
								style={{
									left: `${50 + (i % 2) * 22}%`,
									top: `${24 + Math.floor(i / 2) * 20}%`,
								}}
							/>
						))}
					</div>
					<View of="A" />
					<i className="thumb" />
				</>
			);
		case "tab-indicator": {
			const names = ["A", "B", "C"].map((name) => (
				<span key={name}>{name}</span>
			));
			return (
				<div className="scr a">
					<div className="tabs">
						{names}
						<div className="pill">
							<div>{names}</div>
						</div>
					</div>
					<div className="pane">
						<b className="letter">A</b>
					</div>
					<div className="pane next">
						<b className="letter">B</b>
					</div>
				</div>
			);
		}
		case "icon-swap":
			return (
				<div className="scr a">
					<Top />
					<div className="round">
						<svg viewBox="0 0 24 24" className="old" aria-hidden="true">
							<path d="M7 4.4v15.2a1 1 0 0 0 1.5.86l12.6-7.6a1 1 0 0 0 0-1.72L8.5 3.54A1 1 0 0 0 7 4.4Z" />
						</svg>
						<svg viewBox="0 0 24 24" className="new" aria-hidden="true">
							<path d="M6.5 3.5h2.8a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM14.7 3.5h2.8a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-2.8a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" />
						</svg>
					</div>
				</div>
			);
		case "button-loading":
			return (
				<div className="scr a">
					<Top />
					<div className="press">
						<span>Save</span>
						<div className="wheel">
							<svg viewBox="0 0 24 24" aria-hidden="true">
								<circle cx="12" cy="12" r="9" className="ring" />
								<path d="M12 3a9 9 0 0 1 9 9" />
							</svg>
						</div>
						<svg viewBox="0 0 24 24" className="check" aria-hidden="true">
							<path d="m4.5 12.8 5 5 10-11" />
						</svg>
					</div>
				</div>
			);
		case "list-add":
			return (
				<div className="scr a">
					<Top />
					<Row at={0} letter="A" />
					<Row at={1} letter="B" />
					<Row at={2} letter="C" />
					<div className="fresh">
						<Row at={0} letter="D" lead />
					</div>
				</div>
			);
		case "toast-stacking":
			return (
				<div className="scr a">
					<Top />
					{["A", "B", "C"].map((letter, i) => (
						<div
							key={letter}
							className={cn("toast", `t${i}`, i === 2 && "lead")}
						>
							<i className="tag">
								<b>{letter}</b>
							</i>
							<i className="bar" />
							<i className="bar two" />
							<i className="veil" />
						</div>
					))}
				</div>
			);
		case "skeleton-reveal":
			return (
				<div className="scr a">
					{["pic", "name", "line", "line two", "price"].map((part) => (
						<i key={part} className={`bone ${part}`} />
					))}
					<i className="real pic">
						<b>A</b>
					</i>
					<span className="real name">Kestrel</span>
					<span className="real line">A light kite</span>
					<span className="real line two">for a light wind</span>
					<span className="real price">$104</span>
				</div>
			);
		case "rolling-digits":
			return (
				<div className="scr a">
					<div className="count">
						{["1", "23", "89012345"].map((digits, i) => (
							<div key={digits} className="wheelbox">
								<div className={`reel d${i}`}>
									{[...digits].map((digit) => (
										<span key={digit}>{digit}</span>
									))}
								</div>
							</div>
						))}
					</div>
				</div>
			);
		case "text-morph":
			return (
				<div className="scr a">
					<Top />
					<div className="label">
						<div>
							<span className="stays">C</span>
							<span className="stays">o</span>
							<span className="stays">
								p<span className="goes">y</span>
							</span>
							<span className="comes">i</span>
							<span className="comes">e</span>
							<span className="comes">d</span>
						</div>
					</div>
				</div>
			);
		case "split-text":
			return (
				<div className="scr a">
					<Top />
					<div className="title">
						{["Made", "for", "days", "with", "wind"].map((word, i) => (
							<React.Fragment key={word}>
								{i === 2 ? <br /> : null}
								<span className="slot">
									<span style={{ "--i": i } as Vars}>{word}</span>
								</span>{" "}
							</React.Fragment>
						))}
					</div>
					<i className="bar b1" />
					<i className="bar b2" />
				</div>
			);
		case "container-transform":
			return (
				<>
					<div className="scr a">
						<Top />
						{[0, 1, 2, 3, 5].map((i) => (
							<i
								key={i}
								className="tile-card"
								style={{
									left: `${6 + (i % 3) * 30.5}%`,
									top: `${i < 3 ? 20 : 58}%`,
								}}
							/>
						))}
						<i className="veil" />
					</div>
					<div className="box">
						<b className="old">A</b>
						<div className="new">
							<Top />
							<b className="letter">B</b>
						</div>
					</div>
				</>
			);
		case "tile-reveal":
			return (
				<>
					<View of="A" />
					<View of="B" />
					{Array.from({ length: TILE_COLS * TILE_ROWS }, (_, i) => {
						const x = i % TILE_COLS;
						const y = Math.floor(i / TILE_COLS);
						const d = (x + y) / (TILE_COLS + TILE_ROWS - 2);
						return (
							<i
								// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative grid
								key={i}
								className="tile"
								style={
									{
										left: `${x * 12.5}%`,
										top: `${y * 25}%`,
										"--d": d.toFixed(3),
									} as Vars
								}
							/>
						);
					})}
				</>
			);
		case "shared-element":
			return (
				<>
					<List />
					<div className="scr b">
						<Top />
						<i className="bar b1" />
						<i className="bar b2" />
					</div>
					<i className="morph">
						<b>A</b>
					</i>
				</>
			);
		case "stagger":
			return (
				<>
					<View of="A" />
					<div className="scr b">
						<Top />
						<Row at={0} letter="B" lead />
						<Row at={1} letter="C" lead />
						<Row at={2} letter="D" lead />
					</div>
				</>
			);
		case "expand":
			return (
				<List>
					<i className="bar m1" />
					<i className="bar m2" />
				</List>
			);
		case "reorder":
			return <List />;
		default:
			return (
				<>
					<View of="A" />
					<View of="B" />
				</>
			);
	}
}

/**
 * A picture in strips, which each move sideways a little later than the one
 * above. So it ripples without a filter, which would be drawn again for every
 * frame.
 */
function Liquid({ of }: { of: "A" | "B" }) {
	return (
		<div className={cn("scr", of.toLowerCase())}>
			{Array.from({ length: STRIPS }, (_, i) => {
				const at = ((i + 0.5) / STRIPS) * WAVES * 2 * Math.PI;
				return (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative list
						key={i}
						className="strip"
						style={
							{
								top: i * STRIP,
								// Over the next one a little, so that no line shows between.
								height: STRIP + 1.6,
								"--sin": Math.sin(at).toFixed(3),
								"--cos": Math.cos(at).toFixed(3),
							} as Vars
						}
					>
						<b className="letter" style={{ top: -i * STRIP }}>
							{of}
						</b>
					</div>
				);
			})}
		</div>
	);
}

/** A whole page: enough of a header to be one, and a letter to follow. */
function View({
	of,
	dims,
	className,
}: {
	of: "A" | "B";
	dims?: boolean;
	className?: string;
}) {
	return (
		<div className={cn("scr", of.toLowerCase(), className)}>
			<Top />
			<b className="letter">{of}</b>
			{dims ? <i className="veil" /> : null}
		</div>
	);
}

function Top() {
	return (
		<>
			<i className="head" />
			<i className="btn" />
		</>
	);
}

/** A page with a list, of which A is the row to follow. */
function List({ children }: { children?: React.ReactNode }) {
	return (
		<div className="scr a">
			<Top />
			<Row at={0} letter="A" lead>
				{children}
			</Row>
			<Row at={1} letter="B" />
			<Row at={2} letter="C" />
		</div>
	);
}

function Row({
	at,
	letter,
	lead,
	children,
}: {
	at: number;
	letter: string;
	/** One to follow, so it stands out. */
	lead?: boolean;
	children?: React.ReactNode;
}) {
	return (
		<div
			className={cn("row", `r${at}`, lead && "lead")}
			style={{ "--i": at } as Vars}
		>
			<i className="card" />
			<i className="tag">
				<b>{letter}</b>
			</i>
			<i className="bar" />
			{children}
		</div>
	);
}
