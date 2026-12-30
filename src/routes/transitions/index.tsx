import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";
import transitionsData from "@/contstants/transitions.json";

const title = "26 Web UI Transitions: Live Previews & Prompts - Shadtionary";
const description =
	"26 web transitions by name, each with a live example and a prompt to copy: crossfade, shared element, circle reveal and more.";

function normalizeOrigin(rawOrigin: string) {
	try {
		const { hostname, origin } = new URL(rawOrigin);
		return hostname === "shadtionary.com" || hostname === "www.shadtionary.com"
			? "https://shadtionary.com"
			: origin;
	} catch {
		return rawOrigin;
	}
}

export const Route = createFileRoute("/transitions/")({
	component: TransitionsIndex,
	head: ({ match }) => {
		const origin = normalizeOrigin(match.context.origin);
		return {
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
			],
			scripts: [
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "CollectionPage",
						name: title,
						description,
						url: `${origin}/transitions`,
						mainEntity: {
							"@type": "ItemList",
							numberOfItems: transitionsData.transitions.length,
							itemListElement: transitionsData.transitions.map(
								(item, index) => ({
									"@type": "ListItem",
									position: index + 1,
									name: item.name,
									url: `${origin}/transitions/${item.slug}`,
								}),
							),
						},
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
});

function TransitionsIndex() {
	return (
		<MotionGallery
			kind="transitions"
			intro="Ways for one page or view to turn into the next. Each example goes from the view before to the view after, then back again. Copy a prompt to ask an AI tool for one on your own page."
		/>
	);
}
