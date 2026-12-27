import type { SearchItem } from "@/lib/search";

declare module "@tanstack/history" {
	interface HistoryState {
		/** A part was opened from its page, so Back leads there. */
		fromPage?: boolean;
	}
}

/** The home page's URL state. Everything on it can be linked to. */
export type HomeSearch = {
	/** Prefills the site search, for links from older versions of the site. */
	q?: string;
	/** What is being looked up; absent means components. */
	view?: "styles" | "transitions";
	/**
	 * Which labelled page is showing (a Scene id). If absent, or if `item` is not
	 * on it, the page that `item` is on.
	 */
	page?: string;
	/** The open component, or the selected style or transition. */
	item?: string;
	/** A component to point out on its page, with the whole page in view. */
	at?: string;
	/** The guessing game is on, for the page named by `page`. */
	quiz?: true;
};

const text = (value: unknown) =>
	typeof value === "string" && value ? value : undefined;

const flag = (value: unknown) =>
	value === true || value === "true" || value === "" || value === "1"
		? true
		: undefined;

export function parseHomeSearch(search: Record<string, unknown>): HomeSearch {
	const view = search.view;
	return {
		q: text(search.q),
		view: view === "styles" || view === "transitions" ? view : undefined,
		page: text(search.page),
		item: text(search.item),
		at: text(search.at),
		quiz: flag(search.quiz),
	};
}

/** Starts the guessing game, on `page` if that is not the first. */
export const guessSearch = (page?: string): HomeSearch =>
	page ? { page, quiz: true } : { quiz: true };

/** The address of a component, for a plain link; `page` if not its first. */
export const hrefTo = (slug: string, page?: string) =>
	`/?${new URLSearchParams({ ...(page ? { page } : {}), item: slug })}`;

/** Where choosing something from the search box or the word list goes. */
export function linkTo(item: Pick<SearchItem, "kind" | "slug">) {
	if (item.kind === "comparison")
		return {
			to: "/comparison/$slug" as const,
			params: { slug: item.slug },
			search: {},
		};
	const view =
		item.kind === "style"
			? ("styles" as const)
			: item.kind === "transition"
				? ("transitions" as const)
				: undefined;
	return {
		to: "/" as const,
		params: {},
		search: { view, item: item.slug } satisfies HomeSearch,
	};
}
