import stylesData from "@/contstants/styles.json";
import transitionsData from "@/contstants/transitions.json";

export type MotionUrlKind = "styles" | "transitions";

export type MotionUrlItem = {
	slug: string;
	category: string;
	name: string;
	aka: string;
	desc: string;
	how?: string;
	prompt: string;
	pagePrompt?: string;
};

const ITEMS_BY_KIND: Record<MotionUrlKind, readonly MotionUrlItem[]> = {
	styles: stylesData.styles,
	transitions: transitionsData.transitions,
};

/** Transitions that had another name, by the slug they had. Their links still work. */
export const RENAMED: Record<string, string> = {
	pop: "scale-in",
	sheet: "bottom-sheet",
};

export const kebab = (name: string) =>
	name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

export function motionUrlSlug(
	kind: MotionUrlKind,
	item: { slug: string; name: string },
): string {
	return kind === "styles" ? kebab(item.name) : item.slug;
}

export function motionPath(
	kind: MotionUrlKind,
	item: { slug: string; name: string },
): string {
	return `/${kind}/${motionUrlSlug(kind, item)}`;
}

export function resolveMotionItem(
	kind: MotionUrlKind,
	param: string,
): {
	item: MotionUrlItem;
	canonicalSlug: string;
	needsRedirect: boolean;
} | null {
	const items = ITEMS_BY_KIND[kind];
	const renamed = kind === "transitions" ? RENAMED[kebab(param)] : undefined;
	const exact = items.find((item) => motionUrlSlug(kind, item) === param);
	if (exact) {
		return { item: exact, canonicalSlug: param, needsRedirect: false };
	}

	const key = kebab(param);
	if (!key) return null;

	const fallback =
		items.find((item) => item.slug === (renamed ?? param)) ??
		items.find(
			(item) => motionUrlSlug(kind, item) === key || kebab(item.slug) === key,
		);
	if (!fallback) return null;

	const canonicalSlug = motionUrlSlug(kind, fallback);
	return {
		item: fallback,
		canonicalSlug,
		needsRedirect: canonicalSlug !== param,
	};
}

/** The headline of its page, which the document title starts with. */
export function motionPageName(
	kind: MotionUrlKind,
	item: { name: string },
): string {
	return `${item.name} ${kind === "styles" ? "Style" : "Transition"}`;
}

export function motionPageTitle(
	kind: MotionUrlKind,
	item: { name: string },
): string {
	const section = kind === "styles" ? "Visual styles" : "UI transitions";
	const title = `${motionPageName(kind, item)} - ${section} - Shadtionary`;
	// A long name leaves room for a shorter word after it.
	return title.length <= 60 ? title : title.replace("UI trans", "Trans");
}

function clampDescription(text: string, maxLength = 160): string {
	if (text.length <= maxLength) return text;
	const firstSentence = text.match(/^.+?[.!?](?=\s|$)/)?.[0];
	if (firstSentence && firstSentence.length <= maxLength) return firstSentence;
	const cut = text.slice(0, maxLength - 1);
	const lastSpace = cut.lastIndexOf(" ");
	return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function motionPageDescription(
	kind: MotionUrlKind,
	item: { desc: string; how?: string },
): string {
	const base = clampDescription(item.desc.trim(), 160);
	const suffix =
		kind === "styles"
			? " Preview it live and copy a prompt for web or video."
			: " Preview it live and copy a prompt for your AI tool.";
	if (base.length <= 105 && base.length + suffix.length <= 160) {
		return `${base}${suffix}`;
	}
	return base;
}

/**
 * The address state of a quick view: `item` is the slug of the one that is shown.
 * Takes a spelled-out name too, for old links, and drops what it does not know.
 */
export const quickViewSearch =
	(kind: MotionUrlKind) =>
	(search: Record<string, unknown>): { item?: string } => ({
		item:
			typeof search.item === "string"
				? resolveMotionItem(kind, search.item)?.item.slug
				: undefined,
	});

export function quickViewMeta(kind: MotionUrlKind, slug?: string) {
	const items = ITEMS_BY_KIND[kind];
	const item = items.find((entry) => entry.slug === slug);
	const section = kind === "styles" ? "Styles" : "Transitions";
	const title = item
		? `${item.name} - ${section} quick view - Shadtionary`
		: `Quick view of ${items.length} ${kind === "styles" ? "visual styles" : "web UI transitions"} - Shadtionary`;
	const description =
		item?.desc ??
		(kind === "styles"
			? `Go through ${items.length} visual styles one at a time: see each one live on the same page, then copy a prompt for web or video.`
			: `Go through ${items.length} web UI transitions one at a time: play, slow down or scrub each one, then copy a prompt for it.`);
	return [
		{ title },
		{ name: "description", content: description },
		{ property: "og:title", content: title },
		{ property: "og:description", content: description },
	];
}
