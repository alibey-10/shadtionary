import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/plate/home";
import { parseHomeSearch } from "@/components/plate/links";
import { loadWords } from "@/lib/words.functions";

const description =
	"The visual dictionary for web UI, covering components, styles, and transitions. Learn the right names so you can steer AI agents with precise vocabulary.";

export const Route = createFileRoute("/")({
	component: Home,
	validateSearch: parseHomeSearch,
	loader: async ({ location }) => {
		const { view, page, item, at } = parseHomeSearch(location.search);
		const { sceneFor, SCENES } = await import("@/components/plate/scenes");
		const slug = item ?? at;
		const scene =
			(slug && sceneFor(slug, page)) ||
			(SCENES.find((s) => s.id === page) ?? SCENES[0]);
		// With its code here, the server can put the labelled page in the HTML.
		// Later on the drawing itself tells which parts it names.
		const first = typeof window === "undefined" && !view;
		const [words] = await Promise.all([
			loadWords({ data: first ? { open: item, page } : {} }),
			scene.load().catch(() => {}),
		]);
		return words;
	},
	head: async ({ match }) => {
		// Loaded when needed, to keep the pages out of every other page's code.
		const { titleFor } = await import("@/components/plate/title");
		const title = titleFor(match.search);
		return {
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
			],
		};
	},
});
