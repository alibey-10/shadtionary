import { type SearchItem, type SearchResult, searchIndex } from "./search";
import { missingWords } from "./search-words";

/*
 * What the browser and the server both need for the AI search. The model only
 * ever chooses from the ids below, so nothing it writes itself reaches a page.
 */

export const MAX_DESCRIPTION = 200;
/** More than this many are no longer "the closest". */
export const MAX_PICKS = 3;
/**
 * From this score on the word list is right more often than the AI. Measured
 * with the phrases in search.test.ts and 50 that the word list never saw.
 */
const SURE = 45;

export const items = new Map(
	searchIndex.map((item): [string, SearchItem] => [
		`${item.kind}:${item.slug}`,
		item,
	]),
);
/** Words without an entry: the honest answer is that they are not here yet. */
export const missing = new Map(
	missingWords.map((word) => [
		`missing:${word.names[0].replaceAll(" ", "-")}`,
		word,
	]),
);

/** The description on one line, or nothing if there is too little to go on. */
export function tidy(text: string) {
	const line = text
		.replace(/[\p{Cc}\p{Cf}\s]+/gu, " ")
		.trim()
		.slice(0, MAX_DESCRIPTION)
		.trim();
	return line.length > 2 ? line : "";
}

/** Keeps the ids that exist, once each, whatever the model answered. */
export function knownPicks(answer: unknown): string[] {
	if (!Array.isArray(answer)) return [];
	const known = answer.filter((id) => items.has(id) || missing.has(id));
	return [...new Set<string>(known)].slice(0, MAX_PICKS);
}

/** What to ask the AI, or nothing if the word list already has the answer. */
export function toAsk(text: string, { hits, unsure }: SearchResult) {
	const described = text.trim().split(/\s+/).length > 2;
	const found = hits.length > 0 && !unsure;
	if (found && (!described || hits[0].score >= SURE)) return "";
	return tidy(text);
}

/**
 * What the AI chose, in place of guesses the word list was not sure of. Without
 * a choice those guesses stay.
 */
export function withPicks(
	result: SearchResult,
	picks: string[],
): SearchResult & { picked?: boolean } {
	if (!picks.length) return result;
	const lacking = missing.get(picks[0]);
	const near = (lacking?.near ?? []).map((slug) =>
		searchIndex.find((item) => item.slug === slug),
	);
	const chosen = [...near, ...picks.map((id) => items.get(id))]
		// A word without an entry is shown as a note, not in the list.
		.filter((item) => item !== undefined);
	return {
		hits: [...new Set(chosen)].map((item) => ({ item, score: 100 })),
		missing: lacking,
		picked: true,
	};
}
