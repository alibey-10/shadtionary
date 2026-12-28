import entries from "@/contstants/data.json";
import type { Part } from "./words";

/*
 * Turns an article body (Markdown) into the pieces its page lays out. Every
 * string that ends in `Md` may still hold inline Markdown: bold, code, links.
 * Markdown that no page can show is an error, which the tests catch first.
 */

/** One line of a list: a name or condition, and what is said about it. */
export type Row = { termMd: string; textMd: string };
export type Block =
	| { kind: "p"; md: string }
	| { kind: "list"; rows: Row[] }
	| { kind: "table"; head: string[]; rows: string[][] };
type RowsOf = { list: Row[]; table: string[][] };
export type Section = { title: string; blocks: Block[] };
export type Article = { intro: Block[]; sections: Section[] };

export type EntryArticle = {
	defMd: string;
	/** The rest of the definition: what the thing is for. */
	purposeMd: string[];
	names: Row[];
	parts: Part[];
	partNotes: string[];
	useWhenMd: string;
	uses: Row[];
	/** Cases where another component is the better choice, and which. */
	instead: Row[];
	insteadNotes: string[];
	goodToKnow: string[];
	/** How it should behave, for the prompt. */
	ask: string;
};

/** The text without its markup. */
export const plain = (md: string) =>
	md
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/[*`]/g, "")
		.trim();

/** A term and its explanation are written "term — explanation". */
const DASH = /\s+[—–]\s+|:\s+/;
const capital = (text: string) =>
	text.replace(/^([*`[]*)(\p{Ll})/u, (_, marks, c) => marks + c.toUpperCase());

/** Splits on `at`, but never inside brackets or code. */
function splitOutside(text: string, at: (rest: string, i: number) => number) {
	const out: string[] = [];
	let depth = 0;
	let code = false;
	let from = 0;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === "`") code = !code;
		if (code) continue;
		if (c === "(" || c === "[") depth++;
		else if (c === ")" || c === "]") depth--;
		if (depth > 0) continue;
		const skip = at(text.slice(i), i);
		if (!skip) continue;
		out.push(text.slice(from, i + 1));
		from = i + skip;
		i = from - 1;
	}
	out.push(text.slice(from));
	return out.map((s) => s.trim()).filter(Boolean);
}

const sentencesOf = (text: string) =>
	splitOutside(text, (rest) =>
		/^[.!?]\s+[\p{Lu}`*[]/u.test(rest) ? rest.search(/\s/) : 0,
	);

function toRow(item: string): Row {
	const dash = item.search(DASH);
	if (dash < 0 || !item.startsWith("**")) return { termMd: "", textMd: item };
	return {
		termMd: item.slice(0, dash).replace(/\*\*/g, ""),
		textMd: capital(item.slice(dash).replace(DASH, "")),
	};
}

function toBlocks(md: string): Block[] {
	const chunks = md.trim().split(/\n\s*\n/);
	const blocks: Block[] = [];
	for (const chunk of chunks) {
		const lines = chunk.split("\n").filter((l) => l.trim());
		if (!lines.length) continue;
		if (lines.every((l) => l.startsWith("|")) && lines.length > 2) {
			const cells = lines.map((l) =>
				l
					.trim()
					.replace(/^\||\|$/g, "")
					.split(/(?<!\\)\|/)
					.map((c) => c.trim().replace(/\\\|/g, "|")),
			);
			blocks.push({ kind: "table", head: cells[0], rows: cells.slice(2) });
		} else if (lines.every((l) => /^[-*] /.test(l)))
			blocks.push({
				kind: "list",
				rows: lines.map((l) => toRow(l.slice(2).trim())),
			});
		else if (
			lines.some((l) => /^(\s*[-*+] |\d+\. |```|>|#|\||!\[|<\w)/.test(l))
		)
			throw new Error(`No page can show this Markdown: ${chunk}`);
		else blocks.push({ kind: "p", md: lines.join(" ") });
	}
	return blocks;
}

export function parseArticle(md: string): Article {
	const [intro = "", ...rest] = md.split(/^## /m);
	return {
		intro: toBlocks(intro),
		sections: rest.map((part) => {
			const end = part.indexOf("\n");
			return {
				title: (end < 0 ? part : part.slice(0, end)).trim(),
				blocks: end < 0 ? [] : toBlocks(part.slice(end)),
			};
		}),
	};
}

const linkable = entries
	.flatMap(({ slug, title }) =>
		title
			.split(/ \(|\)/)
			.filter(Boolean)
			.map((name) => ({ slug, name: name.toLowerCase() })),
	)
	.concat([
		{ slug: "radio-group", name: "radio button" },
		{ slug: "checkbox-group", name: "checkboxes" },
		{ slug: "checkbox-group", name: "checkbox" },
		{ slug: "bento-grid", name: "bento" },
		{ slug: "waterfall-chart", name: "waterfall" },
	])
	.sort((a, b) => b.name.length - a.name.length);
const linkableName = new RegExp(
	`(?<![\\w-]|alert )(${linkable.map((l) => l.name).join("|")})(?:s|es)?\\b(?! (?:to|dialog|buttons|combobox)\\b)(?!-)`,
	"gi",
);

/** Links the names of other entries, such as "use a select or radio group". */
export function linkNames(md: string, own: string) {
	const seen = new Set([own]);
	// Leave existing links and code alone.
	return md
		.split(/(\[[^\]]*\]\([^)]*\)|`[^`]*`)/)
		.map((piece, i) =>
			i % 2
				? piece
				: piece.replace(linkableName, (text, name: string) => {
						const slug = linkable.find(
							(l) => l.name === name.toLowerCase(),
						)?.slug;
						if (!slug || seen.has(slug)) return text;
						seen.add(slug);
						return `[${text}](/content/${slug})`;
					}),
		)
		.join("");
}

/**
 * "Avoid a dialog when the content is long (use a page), or for quick notes
 * (use a toast). Do not stack them." becomes one row per case, plus the
 * remaining sentences.
 */
function toInstead(paragraph: string, own: string) {
	const [first = "", ...notes] = sentencesOf(paragraph);
	const start = first.search(/ (when|for|if) /);
	if (start < 0) return null;
	// A new case starts at ", when", ", for" or right after a bracket.
	const cases = splitOutside(first.slice(start + 1), (rest) => {
		const hit =
			/^\),\s*(?:or |and )?/.exec(rest) ??
			/^[^\s,],\s*(?:or |and )?(?=(?:when|for|if) )/.exec(rest);
		return hit?.[0].length ?? 0;
	});
	// "when users pick from a list (…), need many lines (…)": repeat "when users".
	const [, subject = "", need = ""] =
		/^(for|when (?:you|users)|when the \w+ is)( need(?= \*))? /.exec(
			cases[0] ?? "",
		) ?? [];
	const rows = cases.map((text): Row | null => {
		let clause = text.replace(/[,.]\s*$/, "");
		if (subject && !/^(when|for|if|on|in) /.test(clause))
			clause = `${subject}${clause.startsWith("*") ? need : ""} ${clause}`;
		const bracket = clause.search(
			/\s*\((?!e\.g\.)[^()]*(?:\([^()]*\)[^()]*)*\)$/,
		);
		const dash = clause.search(/ [—–] /);
		const at = bracket < 0 ? dash : bracket;
		const termMd = (at < 0 ? clause : clause.slice(0, at)).trim();
		if (termMd.length > 170 || /\(use /.test(termMd)) return null;
		const note =
			at < 0
				? ""
				: at === bracket
					? clause.slice(at).trim().slice(1, -1)
					: clause.slice(at + 3);
		return { termMd: capital(termMd), textMd: linkNames(capital(note), own) };
	});
	if (rows.some((r) => !r)) return null;
	return { rows: rows as Row[], notes };
}

/** The Part/Role table: "Chart (Root)" is called Chart on this site. */
function toPart([name = "", role = ""]: string[]): Part {
	return {
		name: plain(name).replace(/\s*\([^)]*\)$/, ""),
		role: plain(role),
	};
}

/**
 * Lays out an entry's article. Fails if the article has anything that its page
 * has no place for, so that nothing gets lost without a word.
 */
export function parseEntry(md: string, slug: string): EntryArticle {
	const { intro, sections } = parseArticle(md);
	const must = <T>(found: T | false | undefined, what: string): T => {
		if (!found) throw new Error(`src/content/${slug}.md: ${what}`);
		return found;
	};
	const paragraphs = (blocks: Block[], where: string) =>
		blocks.map((b) => must(b.kind === "p" && b.md, `only text in ${where}`));
	const section = (title: string) =>
		must(
			sections.find((s) => s.title === title),
			`needs "## ${title}"`,
		).blocks;
	/** The one table or list of a section, and what is around it. */
	const only = <K extends keyof RowsOf>(title: string, kind: K) => {
		const blocks = section(title);
		const at = blocks.findIndex((b) => b.kind === kind);
		const block = must(blocks[at], `needs a ${kind} in "## ${title}"`);
		return {
			rows: ("rows" in block ? block.rows : []) as RowsOf[K],
			before: paragraphs(blocks.slice(0, at), `"## ${title}"`),
			after: paragraphs(blocks.slice(at + 1), `"## ${title}"`),
		};
	};

	const [defMd, ...purposeMd] = paragraphs(intro, "the introduction");
	const names = only("Also known as", "list");
	const anatomy = only("Component Anatomy", "table");
	const usage = only("Common use cases", "list");
	const prompt = paragraphs(section("In a prompt"), '"## In a prompt"');
	must(sections.length === 4, "has a section that its page does not show");
	for (const { length } of [names.before, names.after, anatomy.before])
		must(!length, "has text beside its names or parts");

	const avoid = usage.after.find((p) => /^(Avoid|Do not use) /.test(p));
	const instead = avoid ? toInstead(avoid, slug) : null;

	return {
		defMd: must(defMd, "needs a definition"),
		purposeMd,
		names: names.rows.map((r) =>
			r.termMd ? r : { termMd: r.textMd.replace(/\*\*/g, ""), textMd: "" },
		),
		parts: anatomy.rows.map(toPart),
		partNotes: anatomy.after,
		useWhenMd: usage.before.join(" ").replace(/:$/, "."),
		uses: usage.rows,
		instead: instead?.rows ?? [],
		insteadNotes: instead?.notes ?? (avoid ? sentencesOf(avoid) : []),
		goodToKnow: usage.after.filter((p) => p !== avoid).flatMap(sentencesOf),
		ask: prompt.join(" "),
	};
}
