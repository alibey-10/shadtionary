import { createServerFn } from "@tanstack/react-start";
import { askGithub } from "./stars";

const HOUR = 60 * 60 * 1000;
/** A page never waits longer than this for the number. */
const PATIENCE = 800;

/** Kept while this copy of the server runs, so most pages do not ask at all. */
let known: number | null = null;
let askAgainAt = 0;

/** The stars on GitHub, at most an hour old, or null if GitHub does not say. */
export const loadStars = createServerFn({ method: "GET" }).handler(
	async (): Promise<number | null> => {
		if (Date.now() < askAgainAt) return known;
		// Only exists inside a Worker, so not in the browser or the tests.
		const { env } = await import("cloudflare:workers");
		const headers: Record<string, string> = {
			Accept: "application/vnd.github+json",
			// GitHub turns away requests without one.
			"User-Agent": "shadtionary",
		};
		if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
		try {
			known = await askGithub({
				headers,
				signal: AbortSignal.timeout(PATIENCE),
			});
			askAgainAt = Date.now() + HOUR;
		} catch (error) {
			const reason = error instanceof Error ? error.message : "unknown";
			console.error(`No star count: ${reason.slice(0, 200)}`);
			askAgainAt = Date.now() + HOUR / 12;
		}
		return known;
	},
);
