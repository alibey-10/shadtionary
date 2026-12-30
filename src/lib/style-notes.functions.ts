import { createServerFn } from "@tanstack/react-start";
import notes from "@/contstants/style-notes.json";

/** What a style page says beyond the card: `src/contstants/style-notes.json`. */
export type StyleNotes = {
	/** What it is recognized by. */
	signs: { name: string; text: string }[];
	uses: string[];
	avoid: string[];
	/** Styles it is taken for, and how they differ. */
	confused: { slug: string; text: string }[];
};

/** The notes on one style, so that a page does not bring those on all others. */
export const loadStyleNotes = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(({ data: { slug } }): StyleNotes => {
		const found = (notes as Record<string, StyleNotes>)[slug];
		if (!found) throw new Error(`No notes for the style: ${slug}`);
		return found;
	});
