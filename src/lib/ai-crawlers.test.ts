import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	AI_ASSISTANT_FETCHERS,
	AI_SEARCH_CRAWLERS,
	AI_TRAINING_CRAWLERS,
	BLOCKED_AI_CRAWLERS,
	CONTENT_SIGNAL,
	getAiCrawlerBlock,
	isAiCrawlerUserAgent,
	ROBOTS_CONTROL_TOKENS,
} from "./ai-crawlers";

interface RobotsGroup {
	userAgents: string[];
	directives: Array<{ name: string; value: string }>;
}

function parseRobotsTxt(content: string): {
	groups: RobotsGroup[];
	sitemaps: string[];
} {
	const groups: RobotsGroup[] = [];
	const sitemaps: string[] = [];
	let current: RobotsGroup | null = null;
	let sawRuleInCurrent = false;

	for (const rawLine of content.split(/\r?\n/)) {
		const line = rawLine.replace(/#.*$/, "").trim();
		if (!line) continue;

		const separator = line.indexOf(":");
		if (separator === -1) continue;

		const name = line.slice(0, separator).trim().toLowerCase();
		const value = line.slice(separator + 1).trim();

		if (name === "sitemap") {
			sitemaps.push(value);
			continue;
		}

		if (name === "user-agent") {
			if (!current || sawRuleInCurrent) {
				current = { userAgents: [], directives: [] };
				groups.push(current);
				sawRuleInCurrent = false;
			}
			current.userAgents.push(value);
			continue;
		}

		if (current) {
			current.directives.push({ name, value });
			sawRuleInCurrent = true;
		}
	}

	return { groups, sitemaps };
}

describe("ai-crawlers", () => {
	describe("isAiCrawlerUserAgent", () => {
		it("matches every blocked crawler token case-insensitively", () => {
			for (const token of BLOCKED_AI_CRAWLERS) {
				expect(isAiCrawlerUserAgent(token)).toBe(true);
				expect(isAiCrawlerUserAgent(token.toLowerCase())).toBe(true);
				expect(isAiCrawlerUserAgent(token.toUpperCase())).toBe(true);
				expect(
					isAiCrawlerUserAgent(
						`Mozilla/5.0 (compatible; ${token}/1.0; +https://example.com/bot)`,
					),
				).toBe(true);
			}
		});

		it("matches realistic AI crawler user-agent strings across all categories", () => {
			const samples = [
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +support@anthropic.com)",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +support@anthropic.com)",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
				"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
				"CCBot/2.0 (https://commoncrawl.org/faq/)",
				"Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)",
				"meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
				"meta-externalfetcher/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
				"Mozilla/5.0 (compatible; FacebookBot/1.0; +https://developers.facebook.com/docs/sharing/webmasters/crawler)",
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_10_1) AppleWebKit/600.2.5 (KHTML, like Gecko) Version/8.0.2 Safari/600.2.5 (Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
				"Google-CloudVertexBot",
				"Mozilla/5.0 (compatible; GoogleOther)",
				"DuckAssistBot/1.0; (+http://duckduckgo.com/duckassistbot.html)",
				"MistralAI-User/1.0 (+https://docs.mistral.ai/robots)",
				"cohere-training-data-crawler",
			];

			for (const ua of samples) {
				expect(isAiCrawlerUserAgent(ua), ua).toBe(true);
			}
		});

		it("enforces token boundaries to prevent false positives", () => {
			expect(isAiCrawlerUserAgent("my-gptbot-client/1.0")).toBe(false);
			expect(isAiCrawlerUserAgent("notclaudebot/2.0")).toBe(false);
			expect(isAiCrawlerUserAgent("superccbot/1.0")).toBe(false);
			expect(isAiCrawlerUserAgent("custom_perplexitybot_proxy/1.0")).toBe(
				false,
			);
		});

		it("allows empty UAs, browsers, traditional search engines, and social previewers", () => {
			const allowed = [
				null,
				undefined,
				"",
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
				"Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
				"Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
				"Mozilla/5.0 (compatible; Bingbot/2.0; +http://www.bing.com/bingbot.htm)",
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)",
				"DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)",
				"Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)",
				"Twitterbot/1.0",
				"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
				"LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
				"Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
				"Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
				"WhatsApp/2.23.20.0",
				"TelegramBot (like TwitterBot)",
			];

			for (const ua of allowed) {
				expect(isAiCrawlerUserAgent(ua), String(ua)).toBe(false);
			}
		});
	});

	describe("getAiCrawlerBlock", () => {
		it("exempts /robots.txt even for blocked AI crawlers", () => {
			for (const ua of ["GPTBot/1.2", "ClaudeBot/1.0"]) {
				const res = getAiCrawlerBlock(
					new Request("https://shadtionary.com/robots.txt", {
						headers: { "user-agent": ua },
					}),
				);
				expect(res).toBeNull();
			}
		});

		it("returns null for non-AI user-agents", () => {
			const res = getAiCrawlerBlock(
				new Request("https://shadtionary.com/", {
					headers: { "user-agent": "Googlebot/2.1" },
				}),
			);
			expect(res).toBeNull();
		});

		it("blocks AI crawlers with 403 and expected headers for GET, HEAD, and POST", async () => {
			const cases = [
				{
					url: "https://shadtionary.com/",
					method: "GET",
					ua: "GPTBot/1.2",
					expectedBody: "AI crawlers are not permitted.",
				},
				{
					url: "https://shadtionary.com/sitemap.xml",
					method: "HEAD",
					ua: "ClaudeBot/1.0",
					expectedBody: "",
				},
				{
					url: "https://shadtionary.com/_serverFn/describe",
					method: "POST",
					ua: "PerplexityBot/1.0",
					expectedBody: "AI crawlers are not permitted.",
				},
			];

			for (const { url, method, ua, expectedBody } of cases) {
				const res = getAiCrawlerBlock(
					new Request(url, { method, headers: { "user-agent": ua } }),
				);
				expect(res).not.toBeNull();
				expect(res?.status).toBe(403);
				expect(res?.headers.get("Cache-Control")).toBe("no-store");
				expect(res?.headers.get("Content-Type")).toBe(
					"text/plain; charset=utf-8",
				);
				expect(res?.headers.get("X-Content-Type-Options")).toBe("nosniff");
				expect(res?.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);
				expect(await res?.text()).toBe(expectedBody);
			}
		});
	});

	describe("static file parity", () => {
		it("keeps public/robots.txt in sync with crawler lists and Content-Signal", () => {
			const robotsTxt = readFileSync(
				join(process.cwd(), "public/robots.txt"),
				"utf8",
			);
			const { groups, sitemaps } = parseRobotsTxt(robotsTxt);

			const wildcardGroup = groups.find((group) =>
				group.userAgents.includes("*"),
			);
			expect(wildcardGroup).toBeDefined();
			expect(wildcardGroup?.directives).toContainEqual({
				name: "content-signal",
				value: CONTENT_SIGNAL,
			});
			expect(wildcardGroup?.directives).toContainEqual({
				name: "allow",
				value: "/",
			});
			expect(wildcardGroup?.directives).not.toContainEqual({
				name: "disallow",
				value: "/",
			});

			const disallowedAgents = new Set(
				groups
					.filter((group) =>
						group.directives.some(
							(directive) =>
								directive.name === "disallow" && directive.value === "/",
						),
					)
					.flatMap((group) => group.userAgents),
			);

			const expectedBlocked = [
				...ROBOTS_CONTROL_TOKENS,
				...AI_TRAINING_CRAWLERS,
				...AI_SEARCH_CRAWLERS,
				...AI_ASSISTANT_FETCHERS,
			];
			for (const token of expectedBlocked) {
				expect(disallowedAgents.has(token), token).toBe(true);
			}

			for (const allowed of [
				"Googlebot",
				"Bingbot",
				"Applebot",
				"DuckDuckBot",
				"Twitterbot",
				"facebookexternalhit",
			]) {
				expect(disallowedAgents.has(allowed), allowed).toBe(false);
			}

			expect(sitemaps).toContain("https://shadtionary.com/sitemap.xml");
		});

		it("sets Content-Signal under /* in public/_headers", () => {
			const headersFile = readFileSync(
				join(process.cwd(), "public/_headers"),
				"utf8",
			);
			const blocks = headersFile.split(/\r?\n\r?\n/);
			const rootBlock = blocks.find((block) =>
				block
					.split(/\r?\n/)
					.map((line) => line.trim())
					.includes("/*"),
			);
			expect(rootBlock).toBeDefined();
			expect(rootBlock).toContain(`Content-Signal: ${CONTENT_SIGNAL}`);
		});
	});
});
