import { createFileRoute } from "@tanstack/react-router";
import { ComparisonIndex } from "@/components/entry/comparison-pages";
import comparisons from "@/contstants/comparisons.json";
import { canonicalOrigin } from "@/lib/seo-middleware";

const title = "UI Component Comparisons: Side-by-Side Guide · Shadtionary";
const description =
	"Drawer or sheet? Dropdown menu or select? See UI components that look alike side by side, and find out which one you mean.";

export const Route = createFileRoute("/comparison/")({
	component: ComparisonIndex,
	head: ({ match }) => {
		const origin = canonicalOrigin(match.context.origin);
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
						name: "UI component comparisons",
						description,
						url: `${origin}/comparison`,
						mainEntity: {
							"@type": "ItemList",
							numberOfItems: comparisons.length,
							itemListElement: comparisons.map((comparison, index) => ({
								"@type": "ListItem",
								position: index + 1,
								name: comparison.title,
								url: `${origin}/comparison/${comparison.slug}`,
							})),
						},
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
});
