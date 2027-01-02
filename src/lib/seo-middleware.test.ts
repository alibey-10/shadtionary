import { describe, expect, it } from "vitest";
import comparisons from "@/contstants/comparisons.json";
import entries from "@/contstants/data.json";
import styles from "@/contstants/styles.json";
import transitions from "@/contstants/transitions.json";
import { CONTENT_SIGNAL } from "./ai-crawlers";
import { MOVED_COMPARISONS, RENAMED_ENTRIES } from "./renamed-entries";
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

		it("resolves parameterized views to canonical paths", () => {
			expect(canonicalPathFor("/")).toBe("/");

			const views = {
				styles: "/styles/quick-view",
				transitions: "/transitions/quick-view",
			};
			for (const view of Object.values(views)) {
				expect(canonicalPathFor(view)).toBe(view);
				expect(canonicalPathFor(view, { item: "missing" })).toBe(view);
			}
			expect(canonicalPathFor(views.styles, { item: "flat" })).toBe(
				"/styles/flat-2d",
			);
			expect(canonicalPathFor(views.styles, { item: "flat-2d" })).toBe(
				"/styles/flat-2d",
			);
			expect(canonicalPathFor(views.transitions, { item: "push" })).toBe(
				"/transitions/push",
			);
			expect(
				canonicalPathFor(views.transitions, { item: "Circle Reveal" }),
			).toBe("/transitions/circle-reveal");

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

		it("leads renamed transitions to their new address", () => {
			const at = (path: string) =>
				getSeoRedirect(new Request(`https://shadtionary.com${path}`));
			for (const [old, now] of [
				["pop", "scale-in"],
				["sheet", "bottom-sheet"],
			]) {
				const res = at(`/transitions/${old}`);
				expect(res?.status).toBe(301);
				expect(res?.headers.get("location")).toBe(
					`https://shadtionary.com/transitions/${now}`,
				);
				expect(canonicalPathFor("/transitions/quick-view", { item: old })).toBe(
					`/transitions/${now}`,
				);
				expect(at(`/transitions/${now}`)).toBeNull();
			}
		});

		it("leads renamed entries to their new address", () => {
			const slugs = entries.map(({ slug }) => slug);
			for (const [old, now] of Object.entries(RENAMED_ENTRIES)) {
				expect(slugs).toContain(now);
				expect(slugs).not.toContain(old);
				const res = getSeoRedirect(
					new Request(`http://www.shadtionary.com/content/${old}/`),
				);
				expect(res?.status).toBe(301);
				expect(res?.headers.get("location")).toBe(
					`https://shadtionary.com/content/${now}`,
				);
				expect(
					getSeoRedirect(new Request(`https://shadtionary.com/content/${now}`)),
				).toBeNull();
			}
		});

		it("leads moved comparisons to their new address", () => {
			const pages = [
				...comparisons.map(({ slug }) => `/comparison/${slug}`),
				...entries.map(({ slug }) => `/content/${slug}`),
			];
			for (const [old, now] of Object.entries(MOVED_COMPARISONS)) {
				expect(pages).toContain(now);
				expect(pages).not.toContain(`/comparison/${old}`);
				const res = getSeoRedirect(
					new Request(`https://shadtionary.com/comparison/${old}`),
				);
				expect(res?.status).toBe(301);
				expect(res?.headers.get("location")).toBe(
					`https://shadtionary.com${now}`,
				);
				expect(
					getSeoRedirect(new Request(`https://shadtionary.com${now}`)),
				).toBeNull();
			}
		});

		it("leads the old addresses of the quick views to their pages", () => {
			const at = (path: string) =>
				getSeoRedirect(
					new Request(`https://shadtionary.com${path}`),
				)?.headers.get("location");
			expect(at("/?view=transitions")).toBe(
				"https://shadtionary.com/transitions/quick-view",
			);
			expect(at("/?view=transitions&item=push")).toBe(
				"https://shadtionary.com/transitions/quick-view?item=push",
			);
			expect(at("/transitions/quick-view?item=push")).toBeUndefined();
			expect(at("/?view=styles&item=flat")).toBe(
				"https://shadtionary.com/styles/quick-view?item=flat",
			);
			expect(at("/styles/quick-view?item=flat")).toBeUndefined();
			expect(at("/?view=nope")).toBeUndefined();
			// Their addresses must not be those of a style or a transition.
			for (const { slug, name } of [
				...styles.styles,
				...transitions.transitions,
			])
				expect([slug, name.toLowerCase()]).not.toContain("quick-view");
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
			expect(prodHttps.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);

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

		it("does not cache 404 responses or override existing Cache-Control or Content-Signal", () => {
			const notFound = new Response("<html>404</html>", {
				status: 404,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
			applySeoHeaders(new Request("https://shadtionary.com/missing"), notFound);
			expect(notFound.headers.get("Cache-Control")).toBeNull();
			expect(notFound.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);

			const custom = new Response("<html></html>", {
				status: 200,
				headers: {
					"Content-Type": "text/html; charset=utf-8",
					"Cache-Control": "no-store",
					"Content-Signal": "search=yes, ai-input=yes, ai-train=no",
				},
			});
			applySeoHeaders(new Request("https://shadtionary.com/"), custom);
			expect(custom.headers.get("Cache-Control")).toBe("no-store");
			expect(custom.headers.get("Content-Signal")).toBe(
				"search=yes, ai-input=yes, ai-train=no",
			);
		});
	});
});
