import { createFileRoute } from "@tanstack/react-router";
import { MotionGallery } from "@/components/motion-gallery";
import stylesData from "@/contstants/styles.json";
import { motionUrlSlug } from "@/lib/motion-urls";

const title = `${stylesData.styles.length} UI & Motion Visual Styles (Live Previews) - Shadtionary`;
const description = `${stylesData.styles.length} visual styles by name, each with a live example and a prompt to copy: glassmorphism, risograph, isometric, neon and more.`;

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
			intro="The look you have in mind probably has a name. Find it here, then copy a prompt that asks an AI tool for it, for your web page or for a video."
		/>
	);
}
