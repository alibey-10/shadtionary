import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";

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

export function canonicalPathFor(
	pathname: string,
	search?: Record<string, unknown>,
): string {
	const path = pathname.replace(/\/+$/, "") || "/";
	if (path !== "/") return path;

	const view = search?.view;
	const item = search?.item;

	if (view === "styles") {
		if (typeof item === "string" && item) {
			const key = kebab(item);
			const found = styles.styles.find(
				(style) =>
					style.slug === item || (key !== "" && kebab(style.name) === key),
			);
			if (found) return `/styles/${kebab(found.name)}`;
		}
		return "/styles";
	}

	if (view === "transitions") {
		if (typeof item === "string" && item) {
			const key = kebab(item);
			const found = transitions.transitions.find(
				(transition) =>
					transition.slug === item ||
					(key !== "" && kebab(transition.name) === key),
			);
			if (found) return `/transitions/${found.slug}`;
		}
		return "/transitions";
	}

	if (
		!view &&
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
			(key !== "" &&
				(transition.slug === key || kebab(transition.name) === key)),
	);
	if (!found) return null;
	return found.slug !== segment ? `/transitions/${found.slug}` : null;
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
	const canonicalMotionPath = canonicalMotionPathname(normalizedPath);

	if (!needsHttps && !needsApex && !needsSlashStrip && !canonicalMotionPath) {
		return null;
	}

	const target = new URL(url.toString());
	if (needsHttps || needsApex) {
		target.protocol = "https:";
		target.hostname = CANONICAL_HOST;
		target.port = "";
	}
	target.pathname = canonicalMotionPath ?? normalizedPath;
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
