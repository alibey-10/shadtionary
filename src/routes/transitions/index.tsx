import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";
import transitionsData from "@/contstants/transitions.json";

const title = "Web UI Transitions: Names, Examples, Prompts - Shadtionary";
const description =
	"Find the name of a page transition, watch it live, and copy a prompt: crossfade, push, shared element, circle reveal and more.";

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
			intro="Crossfade is. So are curtain and circle reveal. Watch each one, then copy a prompt that says what you mean."
		/>
	);
}
