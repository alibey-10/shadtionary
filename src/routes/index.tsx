import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/plate/home";
import { parseHomeSearch } from "@/components/plate/links";
import { canonicalOrigin } from "@/lib/seo-middleware";
import { loadWords } from "@/lib/words.functions";

export const Route = createFileRoute("/")({
	component: Home,
	validateSearch: parseHomeSearch,
	loader: async ({ location }) => {
		const { page, item, in: outer, at } = parseHomeSearch(location.search);
		const { placeOf, SCENES } = await import("@/components/plate/scenes");
		const slug = item ?? at;
		const scene =
			(slug && placeOf(slug, item && outer, page).scene) ||
			(SCENES.find((s) => s.id === page) ?? SCENES[0]);
		// With its code here, the server can put the labelled page in the HTML.
		// Later on the drawing itself tells which parts it names.
		const first = typeof window === "undefined";
		const [words] = await Promise.all([
			loadWords({ data: first ? { open: item, outer, page } : {} }),
			scene.load().catch(() => {}),
		]);
		return words;
	},
	head: async ({ match }) => {
		// Loaded when needed, to keep the pages out of every other page's code.
		const { descriptionFor, titleFor } = await import(
			"@/components/plate/title"
		);
		const { item, q, quiz } = match.search;
		const title = titleFor(match.search);
		const description = descriptionFor(match.search);
		const noindex = Boolean(q || quiz);
		const isHome = !item && !q && !quiz;
		const origin = canonicalOrigin(match.context.origin);

		return {
			meta: [
				{ title },
				{ property: "og:title", content: title },
				...(noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
				...(description
					? [
							{ name: "description", content: description },
							{ property: "og:description", content: description },
						]
					: []),
			],
			scripts: isHome
				? [
						{
							type: "application/ld+json",
							children: JSON.stringify({
								"@context": "https://schema.org",
								"@graph": [
									{
										"@type": "WebSite",
										"@id": `${origin}/#website`,
										name: "Shadtionary",
										url: `${origin}/`,
										description:
											"Shadtionary helps you name that UI, with live examples of components, styles and transitions, so you can save a lot of back and forth with your AI agents.",
									},
									{
										"@type": "DefinedTermSet",
										"@id": `${origin}/#terms`,
										name: "Shadtionary",
										url: `${origin}/`,
										description:
											"A visual dictionary of web UI components, visual styles, and transitions with labeled anatomy and copyable AI prompts.",
									},
								],
							}).replace(/</g, "\\u003c"),
						},
					]
				: [],
		};
	},
});
