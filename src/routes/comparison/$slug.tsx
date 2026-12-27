import { createFileRoute, notFound } from "@tanstack/react-router";
import { ComparisonPage } from "@/components/entry/comparison-pages";
import comparisons from "@/contstants/comparisons.json";
import { loadComparison } from "@/lib/content.functions";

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
	head: ({ loaderData }) => {
		const comparison = loaderData?.comparison;
		if (!comparison) return {};
		const title = `${comparison.title}: what is the difference? · Shadtionary`;
		const description = comparison.description.replace(/\s*\n\s*/g, " ");
		return {
			meta: [
				{ title },
				{ name: "description", content: description },
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
			],
		};
	},
	component: () => <ComparisonPage {...Route.useLoaderData()} />,
});
