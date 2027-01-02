import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { CONTENT_SIGNAL } from "./ai-crawlers";
import { RENAMED } from "./motion-urls";
import { MOVED_COMPARISONS, RENAMED_ENTRIES } from "./renamed-entries";

export const CANONICAL_HOST = "shadtionary.com";
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;

const WWW_HOST = `www.${CANONICAL_HOST}`;
const THEME_COOKIE = /(?:^|;\s*)app-theme=/;

const kebab = (name: string) =>
	name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

export function canonicalOrigin(originOrUrl: string): string {
	const url = new URL(originOrUrl);
	if (url.hostname === CANONICAL_HOST || url.hostname === WWW_HOST) {
		return CANONICAL_ORIGIN;
	}
	return url.origin;
}

/** Where styles or transitions are shown one at a time. */
const QUICK_VIEW = /^\/(styles|transitions)\/quick-view$/;

/** The page of a style or transition, by its slug or its name. */
function motionPageOf(kind: string, item: unknown): string | undefined {
	if (typeof item !== "string" || !item) return undefined;
	const key = kebab(item);
	const same = (it: { slug: string; name: string }) =>
		it.slug === item || (key !== "" && kebab(it.name) === key);
	if (kind === "styles") {
		const found = styles.styles.find(same);
		return found && `/styles/${kebab(found.name)}`;
	}
	const found =
		transitions.transitions.find(({ slug }) => slug === RENAMED[key]) ??
		transitions.transitions.find(same);
	return found && `/transitions/${found.slug}`;
}

export function canonicalPathFor(
	pathname: string,
	search?: Record<string, unknown>,
): string {
	const path = pathname.replace(/\/+$/, "") || "/";
	const item = search?.item;
	// What a quick view shows of one item is on that one's own page.
	const kind = QUICK_VIEW.exec(path)?.[1];
	if (kind) return motionPageOf(kind, item) ?? path;
	if (path !== "/") return path;

	if (
		typeof item === "string" &&
		entries.some((entry) => entry.slug === item)
	) {
		return `/content/${item}`;
	}

	return "/";
}

function canonicalMotionPathname(pathname: string): string | null {
	const match = /^\/(styles|transitions)\/([^/]+)$/.exec(pathname);
	if (!match) return null;

	const kind = match[1];
	const rawSegment = match[2];
	let segment: string;
	try {
		segment = decodeURIComponent(rawSegment);
	} catch {
		return null;
	}

	const key = kebab(segment);
	if (kind === "styles") {
		const exact = styles.styles.find((style) => kebab(style.name) === segment);
		if (exact) return null;
		const found = styles.styles.find(
			(style) =>
				style.slug === segment || (key !== "" && kebab(style.name) === key),
		);
		if (!found) return null;
		const canonical = kebab(found.name);
		return canonical !== segment ? `/styles/${canonical}` : null;
	}

	const exact = transitions.transitions.find(
		(transition) => transition.slug === segment,
	);
	if (exact) return null;
	const found = transitions.transitions.find(
		(transition) =>
			transition.slug === segment ||
			transition.slug === RENAMED[key] ||
			(key !== "" &&
				(transition.slug === key || kebab(transition.name) === key)),
	);
	if (!found) return null;
	return found.slug !== segment ? `/transitions/${found.slug}` : null;
}

/** The new address of an entry or a comparison that had another name. */
function renamedPathname(pathname: string): string | undefined {
	const [, kind, slug] =
		/^\/(content|comparison)\/([^/]+)$/.exec(pathname) ?? [];
	if (!slug) return undefined;
	if (kind === "comparison") return MOVED_COMPARISONS[slug];
	const now = RENAMED_ENTRIES[slug];
	return now && `/content/${now}`;
}

export function getSeoRedirect(request: Request): Response | null {
	if (request.method !== "GET" && request.method !== "HEAD") return null;

	const url = new URL(request.url);
	if (url.pathname.startsWith("/_serverFn/")) return null;

	const isProdHost =
		url.hostname === CANONICAL_HOST || url.hostname === WWW_HOST;
	const needsHttps = isProdHost && url.protocol === "http:";
	const needsApex = url.hostname === WWW_HOST;
	const normalizedPath =
		url.pathname.length > 1 && url.pathname.endsWith("/")
			? url.pathname.replace(/\/+$/, "") || "/"
			: url.pathname;
	const needsSlashStrip = normalizedPath !== url.pathname;
	// The quick views were on the home page until 2026-12-30.
	const view = url.searchParams.get("view");
	const wasQuickView =
		normalizedPath === "/" && (view === "styles" || view === "transitions");
	const newPath = wasQuickView
		? `/${view}/quick-view`
		: (canonicalMotionPathname(normalizedPath) ??
			renamedPathname(normalizedPath));

	if (!needsHttps && !needsApex && !needsSlashStrip && !newPath) {
		return null;
	}

	const target = new URL(url.toString());
	if (needsHttps || needsApex) {
		target.protocol = "https:";
		target.hostname = CANONICAL_HOST;
		target.port = "";
	}
	target.pathname = newPath ?? normalizedPath;
	if (wasQuickView) target.searchParams.delete("view");
	return Response.redirect(target.toString(), 301);
}

export function applySeoHeaders(request: Request, response: Response): void {
	try {
		const { headers } = response;
		if (!headers.has("X-Content-Type-Options")) {
			headers.set("X-Content-Type-Options", "nosniff");
		}
		if (!headers.has("Referrer-Policy")) {
			headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
		}
		if (!headers.has("Content-Signal")) {
			headers.set("Content-Signal", CONTENT_SIGNAL);
		}

		const url = new URL(request.url);
		if (url.protocol === "https:" && url.hostname === CANONICAL_HOST) {
			headers.set(
				"Strict-Transport-Security",
				"max-age=31536000; includeSubDomains",
			);
		}

		if (
			(request.method === "GET" || request.method === "HEAD") &&
			response.status === 200 &&
			!headers.has("Cache-Control") &&
			(headers.get("Content-Type") ?? "").toLowerCase().startsWith("text/html")
		) {
			const hasThemeCookie = THEME_COOKIE.test(
				request.headers.get("cookie") ?? "",
			);
			headers.set(
				"Cache-Control",
				hasThemeCookie
					? "private, no-cache"
					: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
			);
		}
	} catch {
		// Response headers may be immutable (e.g. redirects); leave them untouched.
	}
}
