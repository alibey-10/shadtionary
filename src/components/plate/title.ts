import { componentTitle, descriptionOf, titleOf } from "@/lib/words";
import type { HomeSearch } from "./links";
import { pageName, SCENES, sceneFor, sceneOf } from "./scenes";

const HOME = "Web UI Visual Dictionary: Components & Styles - Shadtionary";

/** What the browser's tab, history and bookmarks call a view of the home page. */
export function titleFor({ page, item, at, quiz }: HomeSearch) {
	const named = (title: string) => `${title} - Shadtionary`;
	if (quiz && !item) {
		const scene = SCENES.find((s) => s.id === page) ?? SCENES[0];
		return named(`Guess the names on the ${pageName(scene)}`);
	}
	if (item && sceneOf.has(item)) return componentTitle(item);
	const lit = at ? sceneFor(at, page) : undefined;
	if (at && lit) return named(`${titleOf(at)} on the ${pageName(lit)}`);
	const scene = SCENES.find((s) => s.id === page);
	return scene ? named(`${pageName(scene)} with every part named`) : HOME;
}

/** Brief meta description for a selected component. */
export function descriptionFor({ item }: HomeSearch) {
	if (item && sceneOf.has(item)) return descriptionOf(item);
	return undefined;
}
