import { createServerFn } from "@tanstack/react-start";
import { drawnParts } from "./content.drawn.server";
import { wordBodies } from "./words.server";

/** Every word, and which parts of the open one its drawing on `page` names. */
export const loadWords = createServerFn({ method: "GET" })
	.validator((data: { open?: string; outer?: string; page?: string }) => data)
	.handler(async ({ data: { open, outer, page } }) => ({
		bodies: wordBodies,
		drawn: open ? await drawnParts(open, page, outer) : undefined,
	}));
