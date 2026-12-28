import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { componentTitle, descriptionOf, titleOf } from "@/lib/words";
import type { HomeSearch } from "./links";
import { SCENES, sceneFor, sceneOf } from "./scenes";

const HOME = "Web UI Visual Dictionary: Components & Styles · Shadtionary";

const pageOf = (name: string) =>
	name.toLowerCase().endsWith(" page") ? name : `${name} page`;

const itemIn = <T extends { slug: string }>(list: T[], slug?: string) =>
	list.find((it) => it.slug === slug);

/** What the browser's tab, history and bookmarks call a view of the home page. */
export function titleFor({ view, page, item, at, quiz }: HomeSearch) {
	const named = (title: string) => `${title} · Shadtionary`;
	if (quiz && !view && !item) {
		const scene = SCENES.find((s) => s.id === page) ?? SCENES[0];
		return named(`Guess the names on the ${pageOf(scene.name)}`);
	}
	if (view === "styles") {
		const name = itemIn(styles.styles, item)?.name;
		return named(name ? `${name} style` : "Visual styles by name");
	}
	if (view === "transitions") {
		const name = itemIn(transitions.transitions, item)?.name;
		return named(name ? `${name} transition` : "Transitions by name");
	}
	if (item && sceneOf.has(item)) return componentTitle(item);
	const lit = at ? sceneFor(at, page) : undefined;
	if (at && lit) return named(`${titleOf(at)} on the ${pageOf(lit.name)}`);
	const scene = SCENES.find((s) => s.id === page);
	return scene ? named(`${pageOf(scene.name)} with every part named`) : HOME;
}

/** Brief meta description for a selected component, style or transition view. */
export function descriptionFor({ view, item }: HomeSearch) {
	if (view === "styles") return itemIn(styles.styles, item)?.desc;
	if (view === "transitions")
		return itemIn(transitions.transitions, item)?.desc;
	if (item && sceneOf.has(item)) return descriptionOf(item);
	return undefined;
}
