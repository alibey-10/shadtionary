import { createFileRoute } from "@tanstack/react-router";
import comparisons from "@/contstants/comparisons.json";
import entries from "@/contstants/data.json";
import stylesData from "@/contstants/styles.json";
import transitionsData from "@/contstants/transitions.json";
import { motionUrlSlug } from "@/lib/motion-urls";

/** Every page with an address of its own, for search engines. */
const paths = [
	"/",
	"/styles",
	"/styles/quick-view",
	"/text",
	"/transitions",
	"/transitions/quick-view",
	"/comparison",
	...entries.map(({ slug }) => `/content/${slug}`),
	...comparisons.map(({ slug }) => `/comparison/${slug}`),
	...stylesData.styles.map(
		(item) => `/styles/${motionUrlSlug("styles", item)}`,
	),
	...transitionsData.transitions.map(({ slug }) => `/transitions/${slug}`),
];

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: ({ request }) => {
				const url = new URL(request.url);
				const origin =
					url.hostname === "shadtionary.com" ||
					url.hostname === "www.shadtionary.com"
						? "https://shadtionary.com"
						: url.origin;
				const urls = paths.map(
					(path) => `\t<url><loc>${origin}${path}</loc></url>`,
				);
				return new Response(
					`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
					{
						headers: {
							"Content-Type": "application/xml; charset=utf-8",
							"Cache-Control": "public, max-age=3600",
						},
					},
				);
			},
		},
	},
});
