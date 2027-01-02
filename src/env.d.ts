/** What wrangler.jsonc and the secrets give the server. Never sent to browsers. */
declare module "cloudflare:workers" {
	type RateLimit = import("./lib/describe.server").RateLimit;
	export const env: {
		OPENROUTER_API_KEY?: string;
		GITHUB_TOKEN?: string;
		AI_PER_VISITOR?: RateLimit;
		AI_EVERYONE?: RateLimit;
	};
}
