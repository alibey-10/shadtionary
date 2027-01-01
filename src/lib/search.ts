import type { StyleItem } from "@/components/style-preview/style-stage";
import type { TransitionItem } from "@/components/transition-preview/transition-stage";
import comparisons from "@/contstants/comparisons.json";
import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import {
	describedAs,
	type MissingWord,
	missingWords,
	otherNames,
	synonyms,
} from "./search-words";
import { titleOf } from "./words";

export type SearchKind = "component" | "style" | "transition" | "comparison";

type Base = {
	slug: string;
	title: string;
	aliases: string[];
	/** A description first, then everything else worth matching. */
	body: string[];
};

export type SearchItem =
	| (Base & { kind: "component"; entry: (typeof entries)[number] })
	| (Base & { kind: "style"; item: StyleItem })
	| (Base & { kind: "transition"; item: TransitionItem })
	| (Base & { kind: "comparison"; comparison: (typeof comparisons)[number] });

/**
 * "Frosted glass, HUD" as ["frosted glass", "HUD"], to read inside a sentence.
 * Names of people and places keep their capital.
 */
const splitAka = (aka: string) =>
	aka
		.split(",")
		.map((name) =>
			name
				.trim()
				.replace(/^(?!Swiss|Bayer)[A-Z][^A-Z]*$/, (word) => word.toLowerCase()),
		)
		.filter(Boolean);

const styleCategories = new Map(styles.categories.map((c) => [c.id, c.name]));
const transitionCategories = new Map(
	transitions.categories.map((c) => [c.id, c.name]),
);

export const searchIndex: SearchItem[] = [
	...entries.map(
		(entry): SearchItem => ({
			kind: "component",
			slug: entry.slug,
			title: titleOf(entry.slug),
			aliases: entry.alsoCalled,
			body: [entry.description, entry.slug, ...entry.tags],
			entry,
		}),
	),
	...(styles.styles as StyleItem[]).map(
		(item): SearchItem => ({
			kind: "style",
			slug: item.slug,
			title: item.name,
			aliases: splitAka(item.aka),
			body: [item.desc, item.prompt, styleCategories.get(item.category) ?? ""],
			item,
		}),
	),
	...(transitions.transitions as TransitionItem[]).map(
		(item): SearchItem => ({
			kind: "transition",
			slug: item.slug,
			title: item.name,
			aliases: splitAka(item.aka),
			body: [
				item.desc,
				item.prompt,
				item.how ?? "",
				transitionCategories.get(item.category) ?? "",
			],
			item,
		}),
	),
	...comparisons.map(
		(comparison): SearchItem => ({
			kind: "comparison",
			slug: comparison.slug,
			title: comparison.title,
			aliases: [],
			body: [comparison.description, ...comparison.entries.map(titleOf)],
			comparison,
		}),
	),
];

/** Typing one of these lists every item of that kind, e.g. "transitions". */
const KIND_WORDS: Record<SearchKind, string> = {
	component: "component",
	style: "style",
	transition: "transition",
	comparison: "comparison",
};
/** What else the kinds are called: "comic look", "animation of a list". */
const KIND_NAMES: Record<SearchKind, string[]> = {
	component: [],
	style: ["look", "aesthetic", "design", "art", "drawing"],
	transition: ["animation", "effect", "page change", "screen change"],
	comparison: [],
};

const wordList = (text: string) => new Set(text.split(" "));
/** Words that carry no meaning in "that popup thing" or "a box with text". */
const FILLER = wordList(
	"a an and are as at be been being by can come comes do does for from get gets give gives go goes had has have how i if in into is it its itself just kind like looking looks me my of on or our really so some something sort than that the their them then there these they thing things thingy this those to type using use used very want was we were what when where which while who will with would you your s",
);
/** Words that may help a little, but are never needed for a match. */
const WEAK = wordList(
	"after all also another any app around away back before both called different each element everything find good has here look make makes me name need new no not nice off other out over page part people screen see show shows site up website when",
);

/** Plain words that look like a typo of a name, but are not. */
const PLAIN = wordList(
	"add adding always anything apply attention before between bigger bring bringing certain charge class clean clear closer common contrast cost customers deal divide divided divides doing dots during earlier early effects enter entry etc even every extra faces facts fake few fly flying free general going great grab hang happens hello help inside internal item keep lately later learn less list logged lose loss lots lying making matters more most near never newer nothing notion offer often old older onto open opened option optional orders overall own paid pair pay person place please pointer pointing press pretty quick rather reader really right same second selling sending separate shopping shorter showing simple simpler since single size skip slower smaller smallest smooth song special spend spent start stays still stop style system team tell testing think though through tight together trial trip twice under until upper usual want wants week well went whole without word world would write written wrong yearly",
);

/**
 * "sliding", "slides" and "slide" all become "slid". The results are only
 * ever compared with each other, so they need not be words.
 */
function stem(word: string) {
	let out = word;
	if (out.length < 4 || /\d/.test(out)) return out;
	if (out.endsWith("ies")) out = `${out.slice(0, -3)}y`;
	else if (/(ch|sh|ss|x)es$/.test(out)) out = out.slice(0, -2);
	else if (/[^siu]s$/.test(out)) out = out.slice(0, -1);
	const bare = out.replace(/(?:ing|(?<!e)ed)$/, "");
	if (bare !== out && bare.length > 2 && /[aeiouy]/.test(bare))
		// "dropping" and "drop", but "filling" and "fill"
		out = bare.replace(/([^aeioulsz])\1$/, "$1");
	return out.length > 3 ? out.replace(/e$/, "") : out;
}

type Word = { raw: string; stem: string };

const rawWords = (text: string) =>
	text
		.normalize("NFKD")
		.replace(/[\u0300-\u036f'’]/g, "")
		.toLowerCase()
		.split(/[^a-z0-9]+/)
		.filter(Boolean);

const describedOf = (item: SearchItem) =>
	item.kind === "comparison"
		? [`difference between ${item.title}`]
		: (describedAs[item.kind][item.slug] ?? []);
const otherNamesOf = (item: SearchItem) =>
	item.kind === "component" ? (otherNames[item.slug] ?? []) : [];

/** Every single word that is used in some name. */
const nameParts = new Set(
	[
		...searchIndex.flatMap((item) => [
			item.title,
			...item.aliases,
			...otherNamesOf(item),
			...describedOf(item),
		]),
		...missingWords.flatMap((word) => word.names),
	].flatMap(rawWords),
);

/** Splits into words that mean something, with their stems. */
function toWords(text: string): Word[] {
	const words: string[] = [];
	for (const word of rawWords(text)) {
		const before = words.at(-1);
		// "drop down" and "pops up" are "dropdown" and "popup".
		const joined =
			before &&
			[before + word, stem(before) + word].find((w) => nameParts.has(w));
		if (joined) words[words.length - 1] = joined;
		else words.push(word);
	}
	const useful = words.filter((word) => !FILLER.has(word));
	return (useful.length ? useful : words).map((raw) => ({
		raw,
		stem: stem(raw),
	}));
}

/**
 * A name ready for matching. `keys` are its words run together, from each word
 * on, so "datepicker" finds "date picker"; `stems` is all of it, word by word.
 */
type Phrase = { text: string; words: Word[]; keys: string[]; stems: string };

const join = (words: Word[], part: keyof Word) =>
	words.map((word) => word[part]).join("");
const toPhrase = (text: string): Phrase => {
	const words = toWords(text);
	return {
		text: rawWords(text).join(" "),
		words,
		keys: words.map((_, i) => join(words.slice(i), "raw")),
		stems: join(words, "stem"),
	};
};

type Prepared = {
	title: Phrase[];
	aliases: Phrase[];
	described: Phrase[];
	kind: Phrase[];
	body: Phrase[];
	/** For the start of a name, compared with a word that has an entry. */
	begun?: number;
};

const prepared = searchIndex.map((item) => ({
	item,
	names: [...item.aliases, ...otherNamesOf(item)],
	title: [toPhrase(item.title)],
	aliases: [...item.aliases, ...otherNamesOf(item)].map(toPhrase),
	described: describedOf(item).map(toPhrase),
	kind: [KIND_WORDS[item.kind], ...KIND_NAMES[item.kind]].map(toPhrase),
	body: item.body.map(toPhrase),
}));

const missing = missingWords.map((word) => ({
	word,
	title: [],
	aliases: word.names.slice(0, 1).map(toPhrase),
	described: word.names.slice(1).map(toPhrase),
	kind: [],
	body: [toPhrase(word.note)],
	// "menu" is not yet "menubar", which has no entry.
	begun: 0.65,
}));

const vocabulary = (phrases: Phrase[]) => phrases.flatMap((p) => p.words);
const everything = [...prepared, ...missing].map((entry) => [
	...vocabulary(entry.title),
	...vocabulary(entry.aliases),
	...vocabulary(entry.described),
	...vocabulary(entry.kind),
	...vocabulary(entry.body),
]);

const weakStems = new Set([...WEAK].map(stem));
const isWeak = (word: Word) => weakStems.has(word.stem);

/** In how many entries a word is used. */
const uses = new Map<string, number>();
for (const words of everything)
	for (const word of new Set(words.map((w) => w.stem)))
		uses.set(word, (uses.get(word) ?? 0) + 1);

/** How much a word says, up to 1: "sticky" says more than "box". */
function weigh(word: Word) {
	if (isWeak(word)) return 0.12;
	const rarity = Math.log(everything.length / (uses.get(word.stem) ?? 1));
	return Math.max(0.25, Math.min(1, rarity / Math.log(everything.length / 2)));
}

const sameThing = new Map<string, Set<string>>();
for (const group of synonyms.map((words) => words.map(stem)))
	for (const word of group)
		sameThing.set(word, new Set([...(sameThing.get(word) ?? []), ...group]));

/** How well a word of the query fits a word of a name, up to 1. */
function likeness(typed: Word, word: Word, unfinished: boolean) {
	if (typed.raw === word.raw) return 1;
	if (typed.stem === word.stem) return 0.97;
	if (
		word.raw.startsWith(typed.raw) &&
		(unfinished ? typed.raw.length > 1 : typed.raw.length > 3)
	)
		return 0.8;
	if (sameThing.get(typed.stem)?.has(word.stem)) return 0.75;
	if (typed.stem.length > 3 && word.raw.startsWith(typed.stem)) return 0.7;
	return 0;
}

/** Scores for: the exact name, its start, the start of a later word, anywhere. */
type Ladder = [exact: number, start: number, word: number, inside: number];

function scorePhrase(phrase: Phrase, query: Phrase, ladder: Ladder) {
	const { text, keys, stems } = phrase;
	const [key = ""] = keys;
	const [typed = ""] = query.keys;
	if (text === query.text) return ladder[0];
	// "menubar" is not quite "menu bar".
	if (key === typed) return ladder[0] - 6;
	// "pricing" is close to "price", but a name that is just "pricing" is closer.
	if (stems === query.stems) return ladder[0] - 11;
	if (key.startsWith(typed)) return ladder[1];
	if (keys.some((k) => k.startsWith(typed))) return ladder[2];
	if (typed.length > 2 && key.includes(typed)) return ladder[3];
	return 0;
}

const bestOf = (phrases: Phrase[], score: (phrase: Phrase) => number) =>
	phrases.reduce((best, phrase) => Math.max(best, score(phrase)), 0);

/** One word of the query, and how much it counts. */
type Asked = { word: Word; weight: number; last: boolean };

/**
 * How much of a name and of the query are the same words, from 0 to 1. All of
 * both is 1; "popup" is half of "popup window".
 */
function overlap({ words }: Phrase, asked: Asked[], total: number) {
	let found = 0;
	const used = new Set<Word>();
	for (const { word, weight, last } of asked) {
		let best = 0;
		let match: Word | undefined;
		for (const candidate of words) {
			const how = likeness(word, candidate, last);
			if (how > best) [best, match] = [how, candidate];
		}
		found += weight * best;
		if (match) used.add(match);
	}
	if (!found) return 0;
	const all = words.reduce((sum, word) => sum + weigh(word), 0);
	const covered = [...used].reduce((sum, word) => sum + weigh(word), 0) / all;
	const answered = found / total;
	return (2 * covered * answered) / (covered + answered);
}

const weightOf = (asked: Asked[]) =>
	asked.reduce((sum, { weight }) => sum + weight, 0);

/** The best place where one word of the query is found, up to 48. */
function wordScore(entry: Prepared, word: Word, last: boolean) {
	const fields: [Phrase[], number][] = [
		[entry.title, 48],
		[entry.aliases, 44],
		[entry.described, 40],
		[entry.kind, 18],
		[entry.body, 18],
	];
	return Math.max(
		...fields.map(
			([phrases, value]) =>
				value *
				bestOf(phrases, (p) =>
					Math.max(0, ...p.words.map((w) => likeness(word, w, last))),
				),
		),
	);
}

/**
 * Relevance from 0 to 100. The whole query as (the start of) a name beats
 * everything; otherwise its words are looked up one by one, and names that
 * hold many of them at once come first.
 */
function scoreItem(entry: Prepared, query: Phrase, asked: Asked[]) {
	const best = (phrases: Phrase[], [exact, ...parts]: Ladder) =>
		bestOf(phrases, (phrase) => {
			const [start, word, inside] = parts.map((n) => n * (entry.begun ?? 1));
			return scorePhrase(phrase, query, [exact, start, word, inside]);
		});
	const whole = Math.max(
		best(entry.title, [100, 80, 60, 40]),
		best(entry.aliases, [90, 70, 50, 30]),
		best(entry.described, [85, 55, 45, 0]),
	);
	const total = weightOf(asked);
	const each = asked.reduce(
		(sum, { word, weight, last }) =>
			sum + weight * wordScore(entry, word, last),
		0,
	);
	const together = Math.max(
		72 * bestOf(entry.title, (p) => overlap(p, asked, total)),
		70 * bestOf(entry.aliases, (p) => overlap(p, asked, total)),
		68 * bestOf(entry.described, (p) => overlap(p, asked, total)),
	);
	return Math.max(whole, 0.6 * (each / total) + 0.65 * together);
}

/** The other name that explains a match, unless the title already does. */
function matchedAlias(
	{ names, title, aliases }: (typeof prepared)[number],
	query: Phrase,
	asked: Asked[],
) {
	const total = weightOf(asked);
	const rank = (phrase: Phrase) =>
		scorePhrase(phrase, query, [4, 3, 2, 1]) || overlap(phrase, asked, total);
	const ranks = aliases.map(rank);
	const best = Math.max(0, ...ranks);
	return best > bestOf(title, rank) ? names[ranks.indexOf(best)] : undefined;
}

/** Edits between two words; swapping two neighboring letters counts as one. */
function distance(a: string, b: string) {
	let before: number[] = [];
	let last = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			row[j] = Math.min(row[j - 1] + 1, last[j] + 1, last[j - 1] + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
				row[j] = Math.min(row[j], before[j - 2] + 1);
		}
		before = last;
		last = row;
	}
	return last[b.length];
}

const rawOf = (phrases: Phrase[]) => vocabulary(phrases).map((w) => w.raw);
/** Words a typo may stand for, the most important names first. */
const nameWords = [
	...new Set([
		...prepared.flatMap((p) => rawOf(p.title)),
		...prepared.flatMap((p) => rawOf(p.aliases)),
		...missing.flatMap((m) => rawOf(m.aliases)),
		...missing.flatMap((m) => rawOf(m.described)),
		...prepared.flatMap((p) => rawOf(p.described)),
	]),
].filter((word) => word.length > 3);
/** Words of real names, without those that only describe something. */
const titleWords = new Set(
	prepared.flatMap((p) => [...rawOf(p.title), ...rawOf(p.aliases)]),
);
const allWords = [
	...new Set([...nameWords, ...everything.flat().map((w) => w.raw)]),
];

/** Whether the word, or the start of it, means anything here. */
const isKnown = ({ raw, stem }: Word) =>
	uses.has(stem) ||
	sameThing.has(stem) ||
	weakStems.has(stem) ||
	allWords.some((w) => w.startsWith(raw));

/** "treeview" as "tree" and "view", if both are words we know. */
function splitWord({ raw }: Word): Word[] | undefined {
	for (let at = 3; at <= raw.length - 3; at++) {
		const parts = [raw.slice(0, at), raw.slice(at)];
		if (parts.every((part) => nameParts.has(part)))
			return parts.map((part) => ({ raw: part, stem: stem(part) }));
	}
}

/** Typos one letter away from two names, and the one people mean. */
const MEANT: Record<string, string> = { modl: "modal" };

/** The word that was probably meant, or nothing. */
function correct({ raw }: Word) {
	if (raw.length < 4 || PLAIN.has(raw)) return;
	if (MEANT[raw]) return MEANT[raw];
	const short = raw.length === 4;
	const limit = raw.length < 7 ? 1 : 2;
	let best: string | undefined;
	let bestCost = limit + 1;
	for (const name of nameWords) {
		if (Math.abs(name.length - raw.length) <= limit) {
			// Too many short words are one letter apart: "cars" is not "card".
			const swapped = [...raw].sort().join() === [...name].sort().join();
			if (short && !swapped && name.length < 5) continue;
			const cost = distance(raw, name) + (name[0] === raw[0] ? 0 : 0.6);
			if (cost < bestCost) [best, bestCost] = [name, cost];
		} else if (
			raw.length > 5 &&
			name.length > raw.length &&
			name[0] === raw[0]
		) {
			// Still typing: compare with the start of the longer word.
			const cost = distance(raw, name.slice(0, raw.length)) + 0.5;
			if (cost < 2 && cost < bestCost) [best, bestCost] = [name, cost];
		}
	}
	return best;
}

export type Hit = {
	item: SearchItem;
	/** 0 to 100; below 30 only the description matched, or part of a name. */
	score: number;
	/** The other name that matched, e.g. "modal" for Dialog. */
	via?: string;
};

export type SearchResult = {
	/** Best first. */
	hits: Hit[];
	/** What was searched for instead, when the query was misspelled. */
	corrected?: string;
	/** Nothing fits well, so even the best hit is only a guess. */
	unsure?: boolean;
	/** A real word that has no entry yet; `hits` then starts with the nearest. */
	missing?: MissingWord;
};

/** Words that say which kind of thing is meant. */
const KIND_HINT: Partial<Record<SearchKind, RegExp>> = {
	style: /\b(look|style|aesthetic|design)\b/i,
	transition: /\b(animations?|transitions?|animates?|effect)\b/i,
};

/** Every name of a component, such as "bottom sheet", another name of the Drawer. */
const componentNames = new Set(
	prepared
		.filter(({ item }) => item.kind === "component")
		.flatMap(({ title, aliases }) => [...title, ...aliases].map((p) => p.text)),
);

/** "tabs or toggle group", "difference between a modal and a drawer" */
const COMPARING = /\b(vs|versus|or|difference|differ|compared?)\b/i;

/**
 * Below this score a hit only shares a word or two with the query. A long
 * description that is right scores lower than a few words that are right.
 */
const unsureBelow = (words: number) => (words > 4 ? 30 : 43);

export function search(text: string): SearchResult {
	const guesses = new Set<Word>();
	const words = toWords(text).flatMap((word) => {
		if (isKnown(word)) return word;
		const meant = correct(word);
		// "tooltop" is a tooltip with one wrong letter, not a tool and a top.
		const slip =
			meant && titleWords.has(meant) && distance(word.raw, meant) === 1;
		const parts = slip ? undefined : splitWord(word);
		if (parts) return parts;
		if (!meant) return word;
		const guess = { raw: meant, stem: stem(meant) };
		guesses.add(guess);
		return guess;
	});
	// Words that mean nothing here must not spoil a good description.
	const known = words.filter(isKnown);
	if (
		!known.length ||
		known.every((word) => isWeak(word) && words.length > known.length)
	)
		return { hits: [] };

	const query: Phrase = {
		text: rawWords(text).join(" "),
		words: known,
		keys: known.map((_, i) => join(known.slice(i), "raw")),
		stems: join(known, "stem"),
	};
	const instead = guesses.size
		? words.map((word) => word.raw).join(" ")
		: undefined;

	const kind = searchIndex.filter(
		(item) => stem(KIND_WORDS[item.kind]) === query.stems,
	);
	if (kind.length)
		return {
			hits: kind.map((item) => ({ item, score: 20 })),
			corrected: instead,
		};

	const asked = known.map((word, i) => ({
		word,
		// In a long description a guess should not outweigh the other words.
		weight: weigh(word) * (guesses.has(word) && known.length > 2 ? 0.5 : 1),
		last: i === known.length - 1,
	}));
	const comparing = COMPARING.test(text);
	const scored = prepared
		.map((entry) => {
			const score = scoreItem(entry, query, asked);
			// A comparison is the answer to a question about two words.
			const { kind } = entry.item;
			const hinted = KIND_HINT[kind]?.test(text);
			const factor =
				kind === "comparison"
					? comparing
						? 1.3
						: 0.8
					: hinted
						? 1.25
						: // The thing itself is meant, unless they ask how it moves.
							kind === "transition" && componentNames.has(query.text)
							? 0.85
							: 1;
			return { entry, score: Math.min(100, score * factor) };
		})
		.sort((a, b) => b.score - a.score);
	const top = scored[0].score;
	const hits = scored
		.filter(({ score }) => score > 0 && score >= top * 0.45)
		.slice(0, 12)
		.map(({ entry, score }) => ({
			item: entry.item,
			score,
			via: matchedAlias(entry, query, asked),
		}));

	// To say "there is no word for this yet", most of the query must be about it.
	const share = (entry: Prepared) => {
		const about = asked.filter((a) => wordScore(entry, a.word, a.last));
		const part = weightOf(about) / weightOf(asked);
		return 0.5 + 0.5 * part * (known.length / words.length);
	};
	const [unlisted] = missing
		.map((entry) => ({
			entry,
			score: scoreItem(entry, query, asked) * share(entry),
		}))
		.sort((a, b) => b.score - a.score);
	if (unlisted.score <= top || query.keys[0].length < 3)
		return {
			hits,
			corrected: instead,
			unsure: top < unsureBelow(rawWords(text).length),
		};

	const { word } = unlisted.entry;
	const nearest = word.near.flatMap(
		(slug) => searchIndex.find((item) => item.slug === slug) ?? [],
	);
	return {
		corrected: instead,
		missing: word,
		hits: [
			...nearest.map((item) => ({ item, score: 50 })),
			...(top < 50 || unlisted.score > 80
				? []
				: hits.filter(({ item }) => !nearest.includes(item))),
		],
	};
}
