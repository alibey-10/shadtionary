import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";
import stylesData from "@/contstants/styles.json";
import { motionUrlSlug } from "@/lib/motion-urls";

const title = `${stylesData.styles.length} Visual Styles Built for AI Agents - Shadtionary`;
const description =
	"Browse curated visual styles built for AI agents and vibe coders. No design skills needed, just copy, prompt, and ship polished UIs in seconds.";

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

export const Route = createFileRoute("/styles/")({
	component: StylesIndex,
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
						url: `${origin}/styles`,
						mainEntity: {
							"@type": "ItemList",
							numberOfItems: stylesData.styles.length,
							itemListElement: stylesData.styles.map((item, index) => ({
								"@type": "ListItem",
								position: index + 1,
								name: item.name,
								url: `${origin}/styles/${motionUrlSlug("styles", item)}`,
							})),
						},
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
});

function StylesIndex() {
	return (
		<MotionGallery
			kind="styles"
			intro="Give your AI coding agent clear design direction, no Figma or design skills needed. Copy, paste, and build better-looking apps fast."
		/>
	);
}
