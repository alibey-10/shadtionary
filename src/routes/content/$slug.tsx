import { createFileRoute, notFound } from "@tanstack/react-router";
import { EntryPage } from "@/components/entry/entry-page";
import entries from "@/contstants/data.json";
import { loadEntry } from "@/lib/content.functions";
import { titleOf } from "@/lib/words";

/** Search results show about this many characters of a title. */
const TITLE_MAX = 72;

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
		const names = alsoCalled[0] ? `${name} (${alsoCalled[0]})` : name;
		const title =
			[
				`${names}: what it is and what its parts are called · Shadtionary`,
				`${names}: what it is and its parts · Shadtionary`,
				`${name}: what it is and what its parts are called · Shadtionary`,
			].find((t) => t.length <= TITLE_MAX) ??
			`${name}: what it is and its parts · Shadtionary`;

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
