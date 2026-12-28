import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import * as z from "zod";
import { MAX_DESCRIPTION, tidy } from "./describe";
import { askModel, mayAsk } from "./describe.server";

/**
 * The ids of the entries closest to a description, "off" where this site has no
 * key for the AI search, or nothing if there is no answer right now. It says no
 * more than that, so it is of no use as a free way to talk to a model.
 */
export const findClosest = createServerFn({ method: "POST" })
	.validator(z.string().max(MAX_DESCRIPTION))
	.handler(async ({ data }): Promise<string[] | "off" | null> => {
		// Only exists inside a Worker, so not in the browser or the tests.
		const { env } = await import("cloudflare:workers");
		if (!env.OPENROUTER_API_KEY) return "off";
		const description = tidy(data);
		if (!description) return [];
		// Set by Cloudflare itself, so a visitor cannot make one up.
		const ip = getRequestHeader("CF-Connecting-IP");
		if (!(await mayAsk(ip, env.AI_PER_VISITOR, env.AI_EVERYONE))) return null;
		try {
			return await askModel(description, env.OPENROUTER_API_KEY);
		} catch (error) {
			// Without the description: what people type stays out of the logs.
			const reason = error instanceof Error ? error.message : "unknown";
			console.error(`AI search failed: ${reason.slice(0, 200)}`);
			return null;
		}
	});
