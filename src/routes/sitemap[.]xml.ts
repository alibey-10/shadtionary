import { createFileRoute } from "@tanstack/react-router";
import comparisons from "@/contstants/comparisons.json";
import entries from "@/contstants/data.json";

/** Every page with an address of its own, for search engines. */
const paths = [
	"/",
	"/styles",
	"/transitions",
	"/comparison",
	...entries.map(({ slug }) => `/content/${slug}`),
	...comparisons.map(({ slug }) => `/comparison/${slug}`),
];

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: ({ request }) => {
				const { origin } = new URL(request.url);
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
