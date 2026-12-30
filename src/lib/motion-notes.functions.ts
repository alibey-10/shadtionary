import { createServerFn } from "@tanstack/react-start";
import styles from "@/contstants/style-notes.json";
import transitions from "@/contstants/transition-notes.json";
import type { MotionUrlKind } from "./motion-urls";

/**
 * What the page of a style or transition says beyond its card:
 * `src/contstants/style-notes.json` and `transition-notes.json`.
 */
export type MotionNotes = {
	/** What it is recognized by. */
	signs: { name: string; text: string }[];
	uses: string[];
	avoid: string[];
	/** Others of its kind that it is taken for, and how they differ. */
	confused: { slug: string; text: string }[];
};

const NOTES: Record<MotionUrlKind, Record<string, MotionNotes>> = {
	styles,
	transitions,
};

/** The notes on one of them, so that a page does not bring those on all others. */
export const loadMotionNotes = createServerFn({ method: "GET" })
	.validator((data: { kind: MotionUrlKind; slug: string }) => data)
	.handler(({ data: { kind, slug } }): MotionNotes => {
		const found = NOTES[kind][slug];
		if (!found) throw new Error(`No notes in ${kind} for: ${slug}`);
		return found;
	});
