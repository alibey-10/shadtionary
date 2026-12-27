import entries from "@/contstants/data.json";
import { type EntryArticle, parseEntry, plain } from "./content.parse";
import { getEntryBody } from "./content.server";
import type { WordBody } from "./words";

export const toWordBody = (
	slug: string,
	{ defMd, parts, ask }: EntryArticle,
): WordBody => ({ slug, def: plain(defMd), parts, ask });

export const wordBodies: WordBody[] = entries.map(({ slug }) =>
	toWordBody(slug, parseEntry(getEntryBody(slug) ?? "", slug)),
);
