import * as z from "zod";
import { urls } from "@/contstants/urls";

const repo = z.object({ stargazers_count: z.number().int().nonnegative() });

/** How many stars the repository has on GitHub. Throws when there is no answer. */
export async function askGithub(init?: RequestInit): Promise<number> {
	const response = await fetch(urls.githubApi, init);
	if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
	return repo.parse(await response.json()).stargazers_count;
}

const compact = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});

/** As GitHub writes it: 118, 1.2k. */
export const formatStars = (stars: number) =>
	compact.format(stars).toLowerCase();
