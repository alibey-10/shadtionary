import { describe, expect, it } from "vitest";
import {
	applySeoHeaders,
	CANONICAL_HOST,
	CANONICAL_ORIGIN,
	canonicalOrigin,
	canonicalPathFor,
	getSeoRedirect,
} from "./seo-middleware";

describe("seo-middleware", () => {
	it("exposes canonical host and origin constants", () => {
		expect(CANONICAL_HOST).toBe("shadtionary.com");
		expect(CANONICAL_ORIGIN).toBe("https://shadtionary.com");
	});

	describe("canonicalOrigin", () => {
		it("normalizes production HTTP and www origins to https://shadtionary.com", () => {
			expect(canonicalOrigin("http://shadtionary.com")).toBe(CANONICAL_ORIGIN);
			expect(canonicalOrigin("https://shadtionary.com")).toBe(CANONICAL_ORIGIN);
			expect(canonicalOrigin("http://www.shadtionary.com")).toBe(
				CANONICAL_ORIGIN,
			);
			expect(canonicalOrigin("https://www.shadtionary.com/styles")).toBe(
				CANONICAL_ORIGIN,
			);
		});

		it("preserves localhost and preview origins", () => {
			expect(canonicalOrigin("http://localhost:3000")).toBe(
				"http://localhost:3000",
			);
			expect(canonicalOrigin("https://preview-123.pages.dev/foo")).toBe(
				"https://preview-123.pages.dev",
			);
		});
	});

	describe("canonicalPathFor", () => {
		it("normalizes non-root paths by stripping trailing slashes", () => {
			expect(canonicalPathFor("/styles/")).toBe("/styles");
			expect(canonicalPathFor("/content/button///")).toBe("/content/button");
			expect(canonicalPathFor("/comparison")).toBe("/comparison");
		});

		it("resolves parameterized home views to canonical paths", () => {
			expect(canonicalPathFor("/")).toBe("/");
			expect(canonicalPathFor("/", { view: "styles" })).toBe("/styles");
			expect(canonicalPathFor("/", { view: "styles", item: "flat" })).toBe(
				"/styles/flat-2d",
			);
			expect(canonicalPathFor("/", { view: "styles", item: "flat-2d" })).toBe(
				"/styles/flat-2d",
			);
			expect(canonicalPathFor("/", { view: "styles", item: "unknown" })).toBe(
				"/styles",
			);

			expect(canonicalPathFor("/", { view: "transitions" })).toBe(
				"/transitions",
			);
			expect(
				canonicalPathFor("/", { view: "transitions", item: "crossfade" }),
			).toBe("/transitions/crossfade");
			expect(
				canonicalPathFor("/", { view: "transitions", item: "fade-through" }),
			).toBe("/transitions/fade-through");
			expect(
				canonicalPathFor("/", { view: "transitions", item: "Circle Reveal" }),
			).toBe("/transitions/circle-reveal");
			expect(
				canonicalPathFor("/", { view: "transitions", item: "missing" }),
			).toBe("/transitions");

			expect(canonicalPathFor("/", { item: "combobox" })).toBe(
				"/content/combobox",
			);
			expect(canonicalPathFor("/", { item: "not-an-entry" })).toBe("/");
			expect(canonicalPathFor("/", { page: "shop" })).toBe("/");
		});
	});

	describe("getSeoRedirect", () => {
		it("redirects HTTP to HTTPS with 301 on production hosts", () => {
			const res = getSeoRedirect(new Request("http://shadtionary.com/styles"));
			expect(res?.status).toBe(301);
			expect(res?.headers.get("location")).toBe(
				"https://shadtionary.com/styles",
			);
		});

		it("redirects www to apex with 301", () => {
			const res = getSeoRedirect(
				new Request("https://www.shadtionary.com/comparison?tab=1"),
			);
			expect(res?.status).toBe(301);
			expect(res?.headers.get("location")).toBe(
				"https://shadtionary.com/comparison?tab=1",
			);
		});

		it("combines HTTP, www, and trailing slash into a single 301 hop", () => {
			const res = getSeoRedirect(
				new Request("http://www.shadtionary.com/styles/"),
			);
			expect(res?.status).toBe(301);
			expect(res?.headers.get("location")).toBe(
				"https://shadtionary.com/styles",
			);
		});

		it("strips trailing slashes with 301 on localhost", () => {
			const res = getSeoRedirect(new Request("http://localhost:3000/styles/"));
			expect(res?.status).toBe(301);
			expect(res?.headers.get("location")).toBe("http://localhost:3000/styles");
		});

		it("redirects legacy style and transition slugs with 301", () => {
			const glass = getSeoRedirect(
				new Request("http://localhost:4173/styles/glass"),
			);
			expect(glass?.status).toBe(301);
			expect(glass?.headers.get("location")).toBe(
				"http://localhost:4173/styles/glassmorphism",
			);

			const combined = getSeoRedirect(
				new Request("http://www.shadtionary.com/styles/nb/"),
			);
			expect(combined?.status).toBe(301);
			expect(combined?.headers.get("location")).toBe(
				"https://shadtionary.com/styles/neo-brutalism",
			);

			const casedTransition = getSeoRedirect(
				new Request("https://shadtionary.com/transitions/Circle%20Reveal/"),
			);
			expect(casedTransition?.status).toBe(301);
			expect(casedTransition?.headers.get("location")).toBe(
				"https://shadtionary.com/transitions/circle-reveal",
			);

			expect(
				getSeoRedirect(
					new Request("https://shadtionary.com/styles/glassmorphism"),
				),
			).toBeNull();
			expect(
				getSeoRedirect(
					new Request("https://shadtionary.com/transitions/crossfade"),
				),
			).toBeNull();
		});

		it("does not redirect canonical URLs, root slash, POST requests, or serverFn calls", () => {
			expect(
				getSeoRedirect(new Request("https://shadtionary.com/")),
			).toBeNull();
			expect(
				getSeoRedirect(new Request("https://shadtionary.com/styles")),
			).toBeNull();
			expect(getSeoRedirect(new Request("http://localhost:3000/"))).toBeNull();
			expect(
				getSeoRedirect(
					new Request("http://www.shadtionary.com/styles/", { method: "POST" }),
				),
			).toBeNull();
			expect(
				getSeoRedirect(
					new Request("http://www.shadtionary.com/_serverFn/loadWords/"),
				),
			).toBeNull();
		});
	});

	describe("applySeoHeaders", () => {
		it("sets HSTS only on production HTTPS", () => {
			const prodHttps = new Response("ok", {
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(new Request("https://shadtionary.com/"), prodHttps);
			expect(prodHttps.headers.get("Strict-Transport-Security")).toBe(
				"max-age=31536000; includeSubDomains",
			);
			expect(prodHttps.headers.get("X-Content-Type-Options")).toBe("nosniff");
			expect(prodHttps.headers.get("Referrer-Policy")).toBe(
				"strict-origin-when-cross-origin",
			);

			const prodHttp = new Response("ok", {
				headers: { "Content-Type": "text/html" },
			});
			applySeoHeaders(new Request("http://shadtionary.com/"), prodHttp);
			expect(prodHttp.headers.get("Strict-Transport-Security")).toBeNull();

			const localhost = new Response("ok", {
				headers: { "Content-Type": "text/html" },
			});
			applySeoHeaders(new Request("https://localhost:3000/"), localhost);
			expect(localhost.headers.get("Strict-Transport-Security")).toBeNull();
		});

		it("sets Cache-Control for 200 HTML based on app-theme cookie", () => {
			const anon = new Response("<html></html>", {
				status: 200,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(new Request("https://shadtionary.com/"), anon);
			expect(anon.headers.get("Cache-Control")).toBe(
				"public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
			);

			const themed = new Response("<html></html>", {
				status: 200,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(
				new Request("https://shadtionary.com/", {
					headers: { cookie: "foo=bar; app-theme=dark" },
				}),
				themed,
			);
			expect(themed.headers.get("Cache-Control")).toBe("private, no-cache");

			const nonMatchingCookie = new Response("<html></html>", {
				status: 200,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(
				new Request("https://shadtionary.com/", {
					headers: { cookie: "my-app-theme=dark" },
				}),
				nonMatchingCookie,
			);
			expect(nonMatchingCookie.headers.get("Cache-Control")).toBe(
				"public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
			);
		});

		it("does not cache 404 responses or override existing Cache-Control", () => {
			const notFound = new Response("<html>404</html>", {
				status: 404,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(new Request("https://shadtionary.com/missing"), notFound);
			expect(notFound.headers.get("Cache-Control")).toBeNull();

			const custom = new Response("<html></html>", {
				status: 200,
				headers: {
					"Content-Type": "text/html; charset=utf-8",
					"Cache-Control": "no-store",
				},
			});
			applySeoHeaders(new Request("https://shadtionary.com/"), custom);
			expect(custom.headers.get("Cache-Control")).toBe("no-store");
		});
	});
});
