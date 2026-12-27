/** The guessing game's rounds. No React in here, so it can be unit tested. */

export type Question = { answer: string; options: string[] };

/** A round needs the right name and at least one other to choose from. */
export const MIN_QUIZ_PARTS = 2;
export const canQuiz = (names: readonly string[]) =>
	new Set(names).size >= MIN_QUIZ_PARTS;

/** Names to pick from for each part. */
const CHOICES = 4;
/** Long enough to be a game, short enough to finish. */
const LONGEST = 10;

function shuffle<T>(list: T[], random: () => number) {
	const out = [...list];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/**
 * Questions about the parts of one page. The names get filled in as the game
 * goes on, so the wrong options are names that are still missing. A few parts
 * are never asked about, or the last answers would give themselves away.
 */
export function makeRound(names: string[], random = Math.random): Question[] {
	const order = shuffle([...new Set(names)], random);
	const length = Math.min(LONGEST, Math.max(1, order.length - 2));
	return order.slice(0, length).map((answer, i) => {
		const missing = shuffle(order.slice(i + 1), random);
		const known = shuffle(order.slice(0, i), random);
		const others = [...missing, ...known].slice(0, CHOICES - 1);
		return { answer, options: shuffle([answer, ...others], random) };
	});
}
