import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sceneFor } from "@/components/plate/scenes";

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
): Promise<string[]> {
	const scene = sceneFor(slug, page);
	if (!scene) return [];
	const id = `${scene.id}/${slug}`;
	const known = drawn.get(id);
	if (known) return known;
	if (!scene.loaded) await scene.load();
	if (!scene.loaded) return [];

	const html = renderToStaticMarkup(createElement(scene.loaded));
	const names = new Set<string>();
	const owners: (string | undefined)[] = [];
	for (const [, close, tag, attrs, selfClosed] of html.matchAll(
		/<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>/g,
	)) {
		if (close) {
			owners.pop();
			continue;
		}
		const attr = (name: string) =>
			new RegExp(`\\sdata-${name}="([^"]*)"`).exec(attrs)?.[1];
		const part = attr("s");
		if (part && owners.at(-1) === slug) names.add(part);
		if (!selfClosed && !VOID.test(tag)) owners.push(attr("p") ?? owners.at(-1));
	}
	const list = [...names];
	drawn.set(id, list);
	return list;
}
