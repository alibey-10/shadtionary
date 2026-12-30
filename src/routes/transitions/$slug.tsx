import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { MotionDetail } from "@/components/motion-detail";
import { MOTION } from "@/components/plate/motion-preview";
import { loadMotionNotes } from "@/lib/motion-notes.functions";
import {
	motionPageDescription,
	motionPageTitle,
	motionUrlSlug,
	resolveMotionItem,
} from "@/lib/motion-urls";
import { splitAka } from "@/lib/words";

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

export const Route = createFileRoute("/transitions/$slug")({
	beforeLoad: ({ params }) => {
		const resolved = resolveMotionItem("transitions", params.slug);
		if (!resolved) throw notFound();
		if (resolved.needsRedirect) {
			throw redirect({
				to: "/transitions/$slug",
				params: { slug: resolved.canonicalSlug },
				statusCode: 301,
			});
		}
	},
	loader: async ({ params }) => {
		const resolved = resolveMotionItem("transitions", params.slug);
		if (!resolved) throw notFound();
		const { slug } = resolved.item;
		return {
			slug,
			urlSlug: resolved.canonicalSlug,
			notes: await loadMotionNotes({ data: { kind: "transitions", slug } }),
		};
	},
	staleTime: Number.POSITIVE_INFINITY,
	preloadStaleTime: Number.POSITIVE_INFINITY,
	head: ({ loaderData, match }) => {
		const item = MOTION.transitions.items.find(
			(entry) => entry.slug === loaderData?.slug,
		);
		if (!item) return {};

		const rawOrigin = match.context.origin;
		const origin = normalizeOrigin(rawOrigin);
		const urlSlug = loaderData?.urlSlug ?? motionUrlSlug("transitions", item);
		const url = `${origin}/transitions/${urlSlug}`;
		const title = motionPageTitle("transitions", item);
		const description = motionPageDescription("transitions", item);
		const alternates = splitAka(item.aka);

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
						name: item.name,
						...(alternates.length ? { alternateName: alternates } : {}),
						description: item.desc,
						inDefinedTermSet: {
							"@type": "DefinedTermSet",
							name: "Shadtionary Web Transitions",
							url: `${origin}/transitions`,
						},
					}).replace(/</g, "\\u003c"),
				},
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
								name: "Transitions",
								item: `${origin}/transitions`,
							},
							{
								"@type": "ListItem",
								position: 3,
								name: item.name,
								item: url,
							},
						],
					}).replace(/</g, "\\u003c"),
				},
			],
		};
	},
	component: TransitionDetailPage,
});

function TransitionDetailPage() {
	const { slug, notes } = Route.useLoaderData();
	return (
		<MotionDetail key={slug} kind="transitions" slug={slug} notes={notes} />
	);
}
