import type * as React from "react";

import { cn } from "@/lib/utils";

export type TransitionItem = {
	slug: string;
	category: string;
	name: string;
	aka: string;
	desc: string;
	prompt: string;
	how?: string;
};

type TransitionStageProps = {
	item: TransitionItem;
	className?: string;
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

const COLUMNS = 5;
const TILE_COLS = 8;
const TILE_ROWS = 4;

/**
 * Looping, read-only preview of a web transition. What moves decides what is
 * drawn: a whole page that changes is a page with a big A and one with a big B,
 * something that opens is a B on top of the A, and parts that move are rows
 * with a letter each. The colors have one meaning in all of them, see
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
		case "sheet":
		case "pop":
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
