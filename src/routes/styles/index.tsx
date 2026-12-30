import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";
import stylesData from "@/contstants/styles.json";
import { motionUrlSlug } from "@/lib/motion-urls";

const title = "Visual Styles for Web UI, with Live Examples - Shadtionary";
const description = `${stylesData.styles.length} named visual styles, from glassmorphism to brutalism. See each one live and copy a prompt for web or video.`;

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
			intro="Glassmorphism, brutalism, clay 3D. Only the look changes, so you can compare them, then copy a prompt."
		/>
	);
}
