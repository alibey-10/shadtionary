import { createFileRoute, notFound } from "@tanstack/react-router";
import { ComparisonPage } from "@/components/entry/comparison-pages";
import comparisons from "@/contstants/comparisons.json";
import { loadComparison } from "@/lib/content.functions";
import { canonicalOrigin } from "@/lib/seo-middleware";

const COMPARISON_TITLES: Record<string, string> = {
	"dropdown-menu-vs-select":
		"Dropdown Menu vs Select: Actions vs Choices · Shadtionary",
	"drawer-vs-sheet": "Drawer vs Sheet: Bottom vs Side Panel · Shadtionary",
	"logo-cloud-vs-marquee":
		"Logo Cloud vs Marquee: Static vs Scrolling · Shadtionary",
	"site-header-vs-navigation-bar":
		"Site Header vs Navigation Bar: Key Differences · Shadtionary",
	"tooltip-vs-popover-vs-hover-card":
		"Tooltip vs Popover vs Hover Card (UI Guide) · Shadtionary",
	"combobox-vs-select":
		"Combobox vs Select: Searchable vs Fixed List · Shadtionary",
	"tabs-vs-toggle-group": "Tabs vs Toggle Group: Views vs Modes · Shadtionary",
	"stepper-vs-wizard": "Stepper vs Wizard: Progress vs Flow · Shadtionary",
	"bar-chart-vs-histogram":
		"Bar Chart vs Histogram: Categories vs Ranges · Shadtionary",
	"alert-vs-dialog": "Alert vs Dialog: Inline Notice vs Modal · Shadtionary",
	"date-input-vs-date-picker":
		"Date Input vs Date Picker: Typed vs Calendar · Shadtionary",
	"checkbox-vs-switch":
		"Checkbox vs Switch: Submit vs Instant Toggle · Shadtionary",
	"bento-grid-vs-masonry-layout":
		"Bento Grid vs Masonry Layout: Key Differences · Shadtionary",
	"split-layout-vs-zigzag-layout":
		"Split vs Zigzag Layout: Key Differences · Shadtionary",
	"full-bleed-vs-split-layout":
		"Full-bleed vs Split Layout: When to Use Each · Shadtionary",
};

export const Route = createFileRoute("/comparison/$slug")({
	loader: async ({ params }) => {
		const comparison = comparisons.find((item) => item.slug === params.slug);
		if (!comparison) throw notFound();
		return {
			comparison,
			article: await loadComparison({ data: { slug: comparison.slug } }),
		};
	},
	// The text only changes with the site itself.
	staleTime: Number.POSITIVE_INFINITY,
	preloadStaleTime: Number.POSITIVE_INFINITY,
	head: ({ loaderData, match }) => {
		const comparison = loaderData?.comparison;
		if (!comparison) return {};
		const origin = canonicalOrigin(match.context.origin);
		const url = `${origin}/comparison/${comparison.slug}`;
		const fallback = `${comparison.title}: Key Differences · Shadtionary`;
		const title =
			COMPARISON_TITLES[comparison.slug] ??
			(fallback.length <= 60 ? fallback : `${comparison.title} · Shadtionary`);
		const raw = comparison.description.replace(/\s*\n\s*/g, " ").trim();
		const description =
			raw.length <= 114
				? `${raw} Compare key differences and when to use each.`
				: raw.length <= 122
					? `${raw} Compare key differences side by side.`
					: raw;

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
						"@type": "BreadcrumbList",
						itemListElement: [
							{
								"@type": "ListItem",
								position: 1,
								name: "Home",
								item: `${origin}/`,
							},
							{
								"@type": "ListItem",
								position: 2,
								name: "Comparisons",
								item: `${origin}/comparison`,
							},
							{
								"@type": "ListItem",
								position: 3,
								name: comparison.title,
								item: url,
							},
						],
					}).replace(/</g, "\\u003c"),
				},
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "Article",
						headline: comparison.title,
						description,
						url,
						mainEntityOfPage: url,
						publisher: {
							"@type": "Organization",
							name: "Shadtionary",
							url: `${origin}/`,
						},
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
	component: () => <ComparisonPage {...Route.useLoaderData()} />,
});
