import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { NotFound } from "@/components/not-found";
import { PageFocus } from "@/components/page-focus";
import { ScrollToTop } from "@/components/scroll-to-top";
import { currentTheme, ThemeKeeper } from "@/hooks/use-theme";
import { canonicalOrigin, canonicalPathFor } from "@/lib/seo-middleware";
import { getOriginServerFn } from "@/lib/site";
import { loadStars } from "@/lib/stars.functions";
import { followSystemScript, getThemeServerFn } from "@/lib/theme";
import archivo from "../fonts/archivo-latin.woff2?url";
import sourceSerif from "../fonts/source-serif-latin.woff2?url";
import appCss from "../styles.css?url";

const siteDescription =
	"Shadtionary helps you name that UI, with live examples of components, styles and transitions, so you can save a lot of back and forth with your AI agents.";

const ogImageAlt = "Shadtionary — The Visual Dictionary for Web UI";

export const Route = createRootRoute({
	head: ({ match, matches }) => {
		// Social crawlers need absolute URLs, so build them from the origin the
		// page is served on (localhost, preview deploys, or production).
		const origin = canonicalOrigin(match.context.origin);
		const active = matches.at(-1);
		const canonicalPath = canonicalPathFor(
			active?.pathname ?? "/",
			active?.search as Record<string, unknown> | undefined,
		);
		const lost = matches.some(
			(m) => m.status === "notFound" || m.globalNotFound,
		);
		const title = lost ? "There is no page here - Shadtionary" : "Shadtionary";
		const ogImageUrl = `${origin}/og-image.png`;

		return {
			meta: [
				{
					charSet: "utf-8",
				},
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1",
				},
				{ title },
				{
					name: "description",
					content: siteDescription,
				},
				{
					property: "og:title",
					content: title,
				},
				{
					property: "og:description",
					content: siteDescription,
				},
				{ property: "og:type", content: "website" },
				...(lost
					? []
					: [{ property: "og:url", content: `${origin}${canonicalPath}` }]),
				{ property: "og:site_name", content: "Shadtionary" },
				{ property: "og:image", content: ogImageUrl },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ property: "og:image:type", content: "image/png" },
				{ property: "og:image:alt", content: ogImageAlt },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:site", content: "@alibey_10" },
				{ name: "twitter:creator", content: "@alibey_10" },
				// X reads the og: title, description and image, which every page sets.
			],
			links: [
				// One address per page: parameterized home views point to their own route.
				...(lost
					? []
					: [{ rel: "canonical", href: `${origin}${canonicalPath}` }]),
				{ rel: "manifest", href: "/manifest.json" },
				{ rel: "icon", href: "/favicon.ico" },
				{ rel: "apple-touch-icon", href: "/logo192.png" },
				{
					rel: "preload",
					href: archivo,
					as: "font",
					type: "font/woff2",
					crossOrigin: "anonymous",
				},
				{
					rel: "preload",
					href: sourceSerif,
					as: "font",
					type: "font/woff2",
					crossOrigin: "anonymous",
				},
				{
					rel: "stylesheet",
					href: appCss,
				},
			],
			scripts: [
				{
					src: "https://analytics.ahrefs.com/analytics.js",
					"data-key": "+t5Jd48OhgCF03neZwMy4g",
					async: true,
				},
			],
		};
	},
	beforeLoad: async () => {
		// Once in the browser both are known, so moving between pages never waits.
		if (typeof window !== "undefined")
			return {
				theme: currentTheme(),
				origin: canonicalOrigin(window.location.origin),
			};
		const [theme, origin] = await Promise.all([
			getThemeServerFn(),
			getOriginServerFn(),
		]);
		return { theme, origin };
	},
	loader: () => loadStars(),
	notFoundComponent: NotFound,
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const { theme } = Route.useRouteContext();
	const stars = Route.useLoaderData() ?? null;

	return (
		<html
			lang="en"
			className={theme === "dark" ? "dark" : undefined}
			suppressHydrationWarning
		>
			<head>
				{theme === "auto" ? (
					<script
						suppressHydrationWarning
						// biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant
						dangerouslySetInnerHTML={{ __html: followSystemScript }}
					/>
				) : null}
				<HeadContent />
			</head>
			<body className="flex min-h-screen flex-col font-sans antialiased">
				<ThemeKeeper />
				<PageFocus />
				<Header stars={stars} />
				<main id="main" className="flex flex-1 flex-col">
					{children}
				</main>
				<ScrollToTop />
				<Footer />
				<TanStackDevtools
					config={{
						position: "bottom-left",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
