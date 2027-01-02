import entries from "@/contstants/data.json";
import type { MissingWord } from "@/lib/search-words";

export type Part = { name: string; role: string };
/** What the pages need to know about every Entry, parsed on the server. */
export type WordBody = {
	slug: string;
	def: string;
	parts: Part[];
	/** How it should behave, as part of a prompt. */
	ask: string;
};
export type Word = WordBody & { title: string; aka: string[] };

const entryBySlug = new Map(entries.map((entry) => [entry.slug, entry]));

export const titleOf = (slug: string) =>
	entryBySlug.get(slug)?.title.replace(/ \(.+\)$/, "") ?? slug;

const LAYOUT_OR_SECTION =
	/-(layout|grid|section|signup|header|cloud)$|^(full-bleed|hero|footer|testimonials|marquee|pricing-table)$/;
const pick = (candidates: string[]) =>
	candidates.find((c) => c.length <= 60) ?? candidates[candidates.length - 1];

export function componentTitle(slug: string) {
	const raw = entryBySlug.get(slug)?.title ?? slug;
	const clean = titleOf(slug);
	if (raw !== clean) {
		return pick([
			`${raw} UI: Parts & Uses - Shadtionary`,
			`${raw} UI - Shadtionary`,
		]);
	}
	if (CHARTS.test(slug) || LAYOUT_OR_SECTION.test(slug)) {
		const base = /Section$/.test(clean) ? clean : `${clean} UI`;
		return pick([
			`${base}: Anatomy & When to Use - Shadtionary`,
			`${base}: Parts & Examples - Shadtionary`,
			`${base} - Shadtionary`,
		]);
	}
	return pick([
		`${clean} UI Component: Parts & Uses - Shadtionary`,
		`${clean} UI Component: Examples - Shadtionary`,
		`${clean} UI Component - Shadtionary`,
	]);
}

export const descriptionOf = (slug: string) =>
	entryBySlug.get(slug)?.description;

export function metaDescriptionOf(slug: string): string | undefined {
	const desc = descriptionOf(slug);
	if (!desc) return undefined;
	if (desc.length <= 96) {
		return `${desc} See its labeled parts, when to use it, and copy an AI prompt.`;
	}
	if (desc.length <= 108) {
		return `${desc} See its labeled parts, examples, and AI prompt.`;
	}
	return desc;
}

export const akaOf = (slug: string): string[] =>
	entryBySlug.get(slug)?.alsoCalled ?? [];

export const splitAka = (aka: string): string[] =>
	aka
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean);

export function toWord(body: WordBody): Word {
	return {
		...body,
		title: titleOf(body.slug),
		aka: entryBySlug.get(body.slug)?.alsoCalled ?? [],
	};
}

/** The anatomy entry for a name written on a drawing, e.g. "Chart". */
export const partFor = (parts: Part[], name: string) =>
	parts.find((p) => p.name === name) ??
	parts.find((p) => p.name.startsWith(name));

/**
 * A part's name in code as plain words: "InputOTPSlot" of the Input OTP is its
 * "Slot", and "DropOffIndicator" a "Drop-off indicator".
 */
export const plainName = (name: string, title: string) =>
	name.replace(/\b[A-Z][a-z]*[A-Z]\w*/g, (code) => {
		const own = title.replaceAll(" ", "").toLowerCase();
		const rest = code.toLowerCase().startsWith(own)
			? code.slice(own.length)
			: code;
		if (!rest)
			return title.replace(/ [A-Z][a-z]+/g, (word) => word.toLowerCase());
		if (!/^[A-Z]/.test(rest) || /^[A-Z]+$/.test(rest)) return code;
		const words = rest
			.replace(/([a-z])([A-Z])/g, "$1 $2")
			.replace(/^([XY])(?=Axis)/, "$1 ")
			.replace("Drop Off", "Drop-off");
		return words[0] + words.slice(1).toLowerCase();
	});

/** "Input OTP" without its capitals, but for names: "input OTP". */
export const lowerName = (title: string) =>
	title.replace(/\b(?!Gantt|Sankey|Venn)[A-Z][a-z]+/g, (w) => w.toLowerCase());

/** Names that are plural already, so they take no "a". */
const PLURAL =
	/^(Tabs|Testimonials|Resizable Panels|Share Buttons|Social Links|Job Openings|Applied Filters|Product Filters|Product Hotspots|Color Swatches|Product Details Tabs|Delivery Options|Product Recommendations|Product Reviews|Trust Badges|Radio Cards|Reasoning Steps|Prompt Suggestions|Response Actions)$/;

/** Uncountable names that take no "a" in a sentence, while still singular. */
const UNCOUNTABLE =
	/^(Circle Packing|Cookie Consent|Express Checkout|Ghost Text|Pagination|Predictive Search)$/;

/** "Input OTP" as it reads inside a sentence: "an input OTP". */
export function inSentence(title: string) {
	const words = lowerName(title);
	if (PLURAL.test(title) || UNCOUNTABLE.test(title)) return words;
	// Said letter by letter: "an eff-ay-cue".
	return `${/^([aeiou]|FAQ)/i.test(words) ? "an" : "a"} ${words}`;
}

/** "A tooltip is a tiny label. It ..." without the name: "is a tiny label." */
function gistOf(word: Word) {
	const name = word.title.toLowerCase();
	const start = word.def.toLowerCase().indexOf(name);
	if (start < 0 || start > 3) return "";
	const rest = word.def.slice(start + name.length).trim();
	const sentence = rest.match(/^.+?[.](?=\s|$)/)?.[0] ?? rest;
	// Leave out "like a light switch", which gives it away.
	const again = sentence.toLowerCase().indexOf(name);
	return again > 0
		? `${sentence.slice(0, sentence.lastIndexOf(",", again))}.`
		: sentence;
}

/** What it is without saying its name, for the guessing game. */
export function clueFor(word: Word) {
	const gist = gistOf(word);
	return gist && `${gist.startsWith("are ") ? "They" : "It"} ${gist}`;
}

/** Whether a part is one you can see, and not just the component itself. */
const isVisible = ({ name, role }: Part) =>
	!/^(Root|FieldSet)$|(Provider|Portal|Positioner|Viewport|Anchor|Spacer|Def)$/.test(
		name,
	) &&
	!/^(The whole|Invisible|Holds) |^Keeps the label,|^Top part with|together$/.test(
		role,
	);

const CHARTS =
	/-(chart|plot|diagram|graph)$|heatmap|^(cohort-grid|sparkline|bar-list|distribution-bar|histogram|treemap|flowchart|choropleth-map|bubble-map|parallel-coordinates|population-pyramid|circle-packing|word-cloud|uptime-bar)$/;

/** Components that people open, press or move through, not just read. */
const KEYBOARD = new Set([
	"access-denied",
	"accordion",
	"action-sheet",
	"add-to-cart-button",
	"agent-plan",
	"alert",
	"alert-dialog",
	"announcement-bar",
	"app-download",
	"app-shell",
	"applied-filters",
	"approval-card",
	"artifact-panel",
	"audio-player",
	"back-to-top",
	"before-after-slider",
	"blog-section",
	"bottom-navigation",
	"bulk-action-bar",
	"button",
	"button-group",
	"buy-box",
	"calendar",
	"card",
	"carousel",
	"case-study",
	"category-grid",
	"chart-card",
	"chat",
	"checkbox-group",
	"checkout-form",
	"citation",
	"code-block",
	"color-picker",
	"color-swatches",
	"combobox",
	"command-palette",
	"comment-thread",
	"comparison-table",
	"contact-form",
	"context-menu",
	"context-meter",
	"cookie-consent",
	"crash-screen",
	"data-table",
	"date-picker",
	"delivery-options",
	"dialog",
	"diff-view",
	"discount-popup",
	"drawer",
	"dropdown-menu",
	"error-page",
	"error-state",
	"error-summary",
	"event-calendar",
	"express-checkout",
	"faq-accordion",
	"faq-section",
	"feedback-form",
	"file-upload",
	"floating-action-button",
	"ghost-text",
	"hamburger-menu",
	"hover-card",
	"image-gallery",
	"inline-edit",
	"input-otp",
	"invoice",
	"job-openings",
	"kanban-board",
	"language-switcher",
	"leaderboard",
	"lightbox",
	"list",
	"list-detail",
	"login-form",
	"maintenance-page",
	"map",
	"mega-menu",
	"member-list",
	"menubar",
	"mini-cart",
	"model-picker",
	"navbar",
	"navigation-menu",
	"node-editor",
	"notification-center",
	"number-field",
	"offline-banner",
	"onboarding-checklist",
	"order-confirmation",
	"order-history",
	"order-summary",
	"order-tracker",
	"page-header",
	"pagination",
	"password-field",
	"password-reset",
	"payment-form",
	"phone-input",
	"popover",
	"portfolio-section",
	"predictive-search",
	"pricing-table",
	"product-card",
	"product-details-tabs",
	"product-filters",
	"product-gallery",
	"product-hotspots",
	"product-quick-view",
	"product-recommendations",
	"product-reviews",
	"product-search",
	"product-tour",
	"profile-page",
	"promo-code-field",
	"prompt-input",
	"prompt-suggestions",
	"quantity-selector",
	"question-card",
	"radio-cards",
	"radio-group",
	"reasoning-steps",
	"resizable-panels",
	"response-actions",
	"rich-text-editor",
	"scrollbar",
	"search-bar",
	"select",
	"selection-toolbar",
	"session-expired",
	"settings-page",
	"share-buttons",
	"sheet",
	"shopping-cart",
	"sidebar",
	"size-guide",
	"size-selector",
	"slider",
	"social-links",
	"split-button",
	"star-rating",
	"stepper",
	"store-header",
	"switch",
	"table-of-contents",
	"tabs",
	"tag-input",
	"task-list",
	"time-picker",
	"time-slot-picker",
	"toast",
	"toggle-button",
	"toggle-group",
	"tool-call",
	"toolbar",
	"tooltip",
	"transfer-list",
	"tree-view",
	"two-factor-setup",
	"video-player",
	"voice-input",
	"wishlist-button",
	"wizard",
]);

/** Only a reminder: AI tools know the details, but skip them if not asked. */
function accessFor({ slug, title }: Word) {
	const it = PLURAL.test(title) ? "them" : "it";
	return KEYBOARD.has(slug)
		? `Make ${it} accessible and fully usable with the keyboard.`
		: `Make ${it} accessible.`;
}

/** What only the person asking knows, left open at the end of the request. */
function blankFor(slug: string) {
	if (/^(tooltip|popover|hover-card|context-menu)$/.test(slug))
		return "Attach it to: [which element]";
	if (CHARTS.test(slug)) return "Show this data: [which data]";
	return undefined;
}

/**
 * A shorter request for a thing that has a name but no entry yet: its note says
 * what it is.
 */
export const promptForMissing = ({
	names,
	note,
	add,
}: Pick<MissingWord, "names" | "note" | "add">) =>
	[
		add ?? `Add ${inSentence(names[0])} to this page.`,
		// "It is called a color picker." tells an AI tool nothing.
		/^It is called/.test(note) ? "" : note,
		"Make it accessible and fully usable with the keyboard.",
	]
		.filter(Boolean)
		.join("\n");

/**
 * A request for the component that is ready to paste into an AI tool: what it
 * is, the parts it should have, how it should behave, and that everyone should
 * be able to use it.
 */
export function promptFor(word: Word) {
	const gist = gistOf(word);
	const what = /^(is|are) /.test(gist)
		? gist.replace(/^\w+ /, "")
		: `it ${gist}`;
	const parts = word.parts.filter(isVisible).map(({ name, role }) => {
		const start = role.slice(0, 2);
		return `- ${plainName(name, word.title)}: ${start.toLowerCase()}${role.slice(2)}`;
	});
	return [
		`Add ${inSentence(word.title)} to this page: ${what}`,
		"Its parts:",
		...parts,
		word.ask,
		accessFor(word),
		blankFor(word.slug),
	]
		.filter(Boolean)
		.join("\n");
}
