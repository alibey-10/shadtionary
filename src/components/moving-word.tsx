import type * as React from "react";
import "./moving-word.css";

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Transitions from the list that are also something a view does. */
export const MOVES = ["push", "flip", "zoom", "wipe", "expand"] as const;

/** Every word once, then back to the first, where it stays. */
const ROUND = [...MOVES, MOVES[0]];

/**
 * The end of "Transitions that push": the next word takes the place of the last
 * one with the transition it names. Plays once, so it does not compete with the
 * examples below it. Without motion it is the first word.
 */
export function MovingWord() {
	return (
		<>
			<span className="mword" aria-hidden="true">
				{ROUND.map((word, i) => {
					const next = ROUND[i + 1];
					return (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed list, with the first word twice
							key={i}
							style={
								{
									"--i": i,
									"--in": i ? `mword-${word}-in` : "none",
									"--out": next ? `mword-${next}-out` : "none",
								} as Vars
							}
						>
							{word}
						</span>
					);
				})}
			</span>
			<span className="sr-only">
				{`${MOVES.slice(0, -1).join(", ")} and ${MOVES[MOVES.length - 1]}`}
			</span>
		</>
	);
}
