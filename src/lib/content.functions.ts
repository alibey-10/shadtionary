import { createServerFn } from "@tanstack/react-start";
import { drawnParts } from "./content.drawn.server";
import { parseArticle, parseEntry } from "./content.parse";
import { getComparisonBody, getEntryBody } from "./content.server";
import { toWordBody } from "./words.server";

const bySlug = (data: { slug: string }) => data;

/** An entry's article, laid out, and the parts that its drawing names. */
export const loadEntry = createServerFn({ method: "GET" })
	.validator(bySlug)
	.handler(async ({ data: { slug } }) => {
		const article = parseEntry(getEntryBody(slug) ?? "", slug);
		return {
			article,
			body: toWordBody(slug, article),
			drawn: await drawnParts(slug),
		};
	});

export const loadComparison = createServerFn({ method: "GET" })
	.validator(bySlug)
	.handler(({ data }) => parseArticle(getComparisonBody(data.slug) ?? ""));
