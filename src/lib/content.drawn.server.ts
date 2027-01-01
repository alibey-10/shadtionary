import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { placeOf } from "@/components/plate/scenes";

const VOID = /^(area|br|col|hr|img|input|link|meta|source|wbr)$/;
const drawn = new Map<string, string[]>();

/**
 * The part names (`data-s`) that an entry's drawing points at. The page needs
 * them on the server, to give those parts a picture without moving anything
 * once the drawing has loaded.
 */
export async function drawnParts(
	slug: string,
	/** The page to look on, if it is there; else its first one. */
	page?: string,
	/** The component to look in, if it is opened from there. */
	within?: string,
): Promise<string[]> {
	const { scene, outer } = placeOf(slug, within, page);
	if (!scene) return [];
	const id = `${scene.id}/${outer ?? ""}/${slug}`;
	const known = drawn.get(id);
	if (known) return known;
	if (!scene.loaded) await scene.load();
	if (!scene.loaded) return [];

	const html = renderToStaticMarkup(createElement(scene.loaded));
	/** The component that each open tag is in, and the one around that. */
	type Owner = { p?: string; up?: string; in?: string };
	const owners: Owner[] = [];
	const names = new Set<string>();
	for (const [, close, tag, attrs, selfClosed] of html.matchAll(
		/<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g,
	)) {
		if (close) {
			owners.pop();
			continue;
		}
		const attr = (name: string) =>
			new RegExp(`\\sdata-${name}="([^"]*)"`).exec(attrs)?.[1];
		const own = owners.at(-1) ?? {};
		const isIt = own.p === slug && (!outer || own.up === outer);
		const part =
			(isIt && attr("s")) ||
			(outer && own.p === outer && own.in === slug && attr("in-s"));
		if (part) names.add(part);
		if (selfClosed || VOID.test(tag)) continue;
		const p = attr("p");
		owners.push(p ? { p, up: own.p } : { ...own, in: attr("in") ?? own.in });
	}
	const list = [...names];
	drawn.set(id, list);
	return list;
}
