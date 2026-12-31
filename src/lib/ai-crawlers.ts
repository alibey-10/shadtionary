export const CONTENT_SIGNAL = "search=yes, ai-input=no, ai-train=no";

/**
 * robots.txt-only control tokens, not User-Agent strings to match at runtime.
 * Notably, Applebot stays allowed for Apple Search and Siri; only
 * Applebot-Extended is opted out via robots.txt.
 */
export const ROBOTS_CONTROL_TOKENS = [
	"__usage_ai-training",
	"Google-Extended",
	"Applebot-Extended",
] as const;

export const AI_TRAINING_CRAWLERS = [
	"AI2Bot",
	"Ai2Bot-Dolma",
	"Amazonbot",
	"anthropic-ai",
	"Bytespider",
	"CCBot",
	"Claude-Web",
	"ClaudeBot",
	"cohere-ai",
	"cohere-training-data-crawler",
	"Diffbot",
	"FacebookBot",
	"Google-CloudVertexBot",
	"GoogleOther",
	"GoogleOther-Image",
	"GoogleOther-Video",
	"GPTBot",
	"ImagesiftBot",
	"img2dataset",
	"Meta-ExternalAgent",
	"Omgili",
	"Omgilibot",
	"PanguBot",
	"PetalBot",
	"Timpibot",
	"VelenPublicWebCrawler",
	"Webzio-Extended",
	"YouBot",
] as const;

export const AI_SEARCH_CRAWLERS = [
	"Claude-SearchBot",
	"OAI-SearchBot",
	"PerplexityBot",
] as const;

export const AI_ASSISTANT_FETCHERS = [
	"ChatGPT-User",
	"Claude-User",
	"DuckAssistBot",
	"Meta-ExternalFetcher",
	"MistralAI-User",
	"Perplexity-User",
] as const;

export const BLOCKED_AI_CRAWLERS = [
	...AI_TRAINING_CRAWLERS,
	...AI_SEARCH_CRAWLERS,
	...AI_ASSISTANT_FETCHERS,
] as const;

const escapeRegExp = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const AI_CRAWLER_UA_PATTERN = new RegExp(
	`(?:^|[^a-z0-9_-])(?:${BLOCKED_AI_CRAWLERS.map(escapeRegExp).join("|")})(?:$|[^a-z0-9_-])`,
	"i",
);

export function isAiCrawlerUserAgent(
	userAgent: string | null | undefined,
): boolean {
	return Boolean(userAgent && AI_CRAWLER_UA_PATTERN.test(userAgent));
}

export function getAiCrawlerBlock(request: Request): Response | null {
	const url = new URL(request.url);
	// Per RFC 9309, a 4xx on /robots.txt tells crawlers everything is allowed.
	if (url.pathname === "/robots.txt") return null;

	if (!isAiCrawlerUserAgent(request.headers.get("user-agent"))) return null;

	return new Response(
		request.method === "HEAD" ? null : "AI crawlers are not permitted.",
		{
			status: 403,
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff",
				"Content-Signal": CONTENT_SIGNAL,
			},
		},
	);
}
