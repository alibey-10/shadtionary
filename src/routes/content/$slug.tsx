import { createFileRoute, notFound } from "@tanstack/react-router";
import { EntryPage } from "@/components/entry/entry-page";
import entries from "@/contstants/data.json";
import { loadEntry } from "@/lib/content.functions";
import { componentTitle, titleOf } from "@/lib/words";

export const Route = createFileRoute("/content/$slug")({
	loader: async ({ params }) => {
		const entry = entries.find((item) => item.slug === params.slug);
		if (!entry) throw notFound();
		return { entry, ...(await loadEntry({ data: { slug: entry.slug } })) };
	},
	// The text only changes with the site itself.
	staleTime: Number.POSITIVE_INFINITY,
	preloadStaleTime: Number.POSITIVE_INFINITY,
	head: ({ loaderData, match }) => {
		const entry = loaderData?.entry;
		if (!entry) return {};
		const { slug, description, alsoCalled } = entry;
		const url = `${match.context.origin}/content/${slug}`;
		const name = titleOf(slug);
		const title = componentTitle(slug);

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
						"@type": "DefinedTerm",
						"@id": url,
						url,
						name,
						...(alsoCalled.length ? { alternateName: alsoCalled } : {}),
						description,
						inDefinedTermSet: {
							"@type": "DefinedTermSet",
							name: "Shadtionary",
							url: `${match.context.origin}/`,
						},
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
	component: ContentPage,
});

function ContentPage() {
	return <EntryPage {...Route.useLoaderData()} />;
}
