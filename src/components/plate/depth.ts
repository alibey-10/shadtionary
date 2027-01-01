/*
 * How deep the Plate is zoomed in, as one word: nothing for the whole page,
 * "prompt-input" for a component, and "prompt-input/model-picker" for a
 * component inside a component. It goes no deeper: what is left in there has
 * hardly any parts of its own.
 */

/** The word for a component, and for the one it is opened from, if any. */
export const depthKey = (slug: string, outer?: string | null) =>
	outer ? `${outer}/${slug}` : slug;

/** The component this one is opened from, or null if that is the page. */
export const outerOf = (key: string) =>
	key.includes("/") ? key.slice(0, key.indexOf("/")) : null;

/** The component itself. */
export const slugOf = (key: string) => key.slice(key.indexOf("/") + 1);

/** Finds it in a Scene. The first one counts, if it is drawn more than once. */
export function selectorOf(key: string) {
	const outer = outerOf(key);
	const slug = slugOf(key);
	return outer
		? `[data-p="${outer}"] :is([data-p="${slug}"],[data-in="${slug}"])`
		: `[data-p="${slug}"]`;
}

/**
 * The name of an element as a part of the open component. One that is a `data-p`
 * marks its parts with `data-s`, wherever it is opened from. One that is a
 * `data-in` uses `data-in-s`, as its parts can be parts of the outer one, too.
 */
export const partMark = (owner: Element) =>
	owner.hasAttribute("data-p")
		? { part: "data-s", owner: "[data-p]" }
		: { part: "data-in-s", owner: "[data-in]" };
