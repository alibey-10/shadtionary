import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { titleOf } from "@/lib/words";
import type { HomeSearch } from "./links";
import { SCENES, sceneFor, sceneOf } from "./scenes";

const HOME = "Shadtionary - The Visual Dictionary for Web UI";

const nameIn = (list: { slug: string; name: string }[], slug?: string) =>
	list.find((it) => it.slug === slug)?.name;

/** What the browser's tab, history and bookmarks call a view of the home page. */
export function titleFor({ view, page, item, at, quiz }: HomeSearch) {
	const named = (title: string) => `${title} · Shadtionary`;
	if (quiz && !view && !item) {
		const scene = SCENES.find((s) => s.id === page) ?? SCENES[0];
		return named(`Guess the names on the ${scene.name} page`);
	}
	if (view === "styles") {
		const name = nameIn(styles.styles, item);
		return named(name ? `${name} style` : "Visual styles by name");
	}
	if (view === "transitions") {
		const name = nameIn(transitions.transitions, item);
		return named(name ? `${name} transition` : "Transitions by name");
	}
	if (item && sceneOf.has(item))
		return named(`${titleOf(item)} and the names of its parts`);
	const lit = at ? sceneFor(at, page) : undefined;
	if (at && lit) return named(`${titleOf(at)} on the ${lit.name} page`);
	const scene = SCENES.find((s) => s.id === page);
	return scene ? named(`${scene.name} page with every part named`) : HOME;
}
