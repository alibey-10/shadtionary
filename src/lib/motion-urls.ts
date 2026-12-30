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
	const exact = items.find((item) => motionUrlSlug(kind, item) === param);
	if (exact) {
		return { item: exact, canonicalSlug: param, needsRedirect: false };
	}

	const key = kebab(param);
	if (!key) return null;

	const fallback =
		items.find((item) => item.slug === param) ??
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

export function motionPageTitle(
	kind: MotionUrlKind,
	item: { name: string },
): string {
	if (kind === "styles") {
		return `${item.name} Style - Visual styles - Shadtionary`;
	}
	const candidates = [
		`${item.name} Transition: Live Preview & Prompt - Shadtionary`,
		`${item.name} Transition: Live Preview - Shadtionary`,
		`${item.name} Transition - Shadtionary`,
	];
	return (
		candidates.find((candidate) => candidate.length <= 60) ??
		candidates[candidates.length - 1]
	);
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
			: " Preview it live, scrub the timeline, and copy the prompt.";
	if (base.length <= 105 && base.length + suffix.length <= 160) {
		return `${base}${suffix}`;
	}
	return base;
}
