import {
	AiBrain02Icon,
	AppWindowIcon,
	ChartColumnIcon,
	Megaphone01Icon,
	ShoppingBag01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { type ComponentType, lazy } from "react";
// The styles are not lazy: the server renders a page before its script arrives.
import "./scenes.css";
import "./bento.css";
import "./account.css";
import "./actions.css";
import "./ai-parts.css";
import "./ai.css";
import "./ai-work.css";
import "./app-layout.css";
import "./blog.css";
import "./browse.css";
import "./charts.css";
import "./checkout.css";
import "./company.css";
import "./content.css";
import "./data.css";
import "./dates.css";
import "./details.css";
import "./errors.css";
import "./feedback.css";
import "./fields.css";
import "./gallery.css";
import "./landing.css";
import "./layouts.css";
import "./navigation.css";
import "./orders.css";
import "./overlays.css";
import "./photo.css";
import "./pickers.css";
import "./product.css";
import "./products.css";
import "./shop.css";

export type Scene = {
	id: string;
	name: string;
	/**
	 * Entry slugs named in each margin, from top to bottom, which is also the
	 * order for the Tab key. The scene marks them with `data-p`.
	 */
	left: string[];
	right: string[];
	/**
	 * Components inside a component, which open from its close-up: by the slug of
	 * the outer one, the name of its part and the entry that this part is. The
	 * scene marks them with `data-in`, or with `data-p` if the margin names them.
	 */
	inside?: Record<string, Record<string, string>>;
	/** Suspends until its code is here. */
	Lazy: ComponentType;
	/** The same page once loaded, so it can render without suspending. */
	loaded?: ComponentType;
	load: () => Promise<void>;
};

function scene(
	it: Pick<Scene, "id" | "name" | "left" | "right" | "inside">,
	get: () => Promise<ComponentType>,
): Scene {
	let loading: Promise<ComponentType> | undefined;
	const once = () => {
		loading ??= get().then(
			(View) => {
				made.loaded = View;
				return View;
			},
			(error) => {
				loading = undefined;
				throw error;
			},
		);
		return loading;
	};
	const made: Scene = {
		...it,
		Lazy: lazy(async () => ({ default: await once() })),
		load: async () => {
			await once();
		},
	};
	return made;
}

export const SCENES: Scene[] = [
	scene(
		{
			id: "shop",
			name: "Shop",
			left: [
				"announcement-bar",
				"mega-menu",
				"breadcrumb",
				"product-gallery",
				"product-details-tabs",
				"product-card",
			],
			right: [
				"store-header",
				"product-search",
				"buy-box",
				"star-rating",
				"color-swatches",
				"size-selector",
				"faq-accordion",
			],
			inside: {
				"store-header": {
					"Nav links": "mega-menu",
					"Search bar": "product-search",
				},
				"buy-box": {
					Rating: "star-rating",
					Options: "color-swatches",
					"Add to cart button": "add-to-cart-button",
				},
			},
		},
		() => import("./shop").then((m) => m.Shop),
	),
	scene(
		{
			id: "landing",
			name: "Landing page",
			left: [
				"hero",
				"stats-section",
				"testimonials",
				"pricing-table",
				"newsletter-signup",
			],
			right: [
				"navbar",
				"logo-cloud",
				"feature-grid",
				"marquee",
				"faq-section",
				"cta-section",
				"footer",
			],
			inside: {
				"faq-section": { "FAQ accordion": "faq-accordion" },
			},
		},
		() => import("./landing").then((m) => m.Landing),
	),
	scene(
		{
			id: "browse",
			name: "Browse",
			left: ["product-filters", "category-grid"],
			right: ["applied-filters", "predictive-search", "product-hotspots"],
			inside: {
				"predictive-search": { "Search field": "search-bar" },
				"product-hotspots": { "Product card": "product-card" },
			},
		},
		() => import("./browse").then((m) => m.Browse),
	),
	scene(
		{
			id: "products",
			name: "Products",
			left: ["product-card", "product-price"],
			right: [
				"product-quick-view",
				"wishlist-button",
				"product-recommendations",
			],
			inside: {
				"product-card": { Rating: "star-rating" },
				"product-recommendations": { Product: "product-card" },
			},
		},
		() => import("./products").then((m) => m.Products),
	),
	scene(
		{
			id: "details",
			name: "Product details",
			left: ["product-gallery", "color-swatches", "product-reviews"],
			right: [
				"buy-box",
				"quantity-selector",
				"add-to-cart-button",
				"trust-badges",
				"size-guide",
			],
			inside: {
				"buy-box": {
					Rating: "star-rating",
					Quantity: "quantity-selector",
					"Add to cart button": "add-to-cart-button",
				},
			},
		},
		() => import("./details").then((m) => m.Details),
	),
	scene(
		{
			id: "checkout",
			name: "Checkout",
			left: ["shopping-cart", "mini-cart", "checkout-form", "delivery-options"],
			right: [
				"promo-code-field",
				"express-checkout",
				"payment-form",
				"order-summary",
			],
			inside: {
				"shopping-cart": { Quantity: "quantity-selector" },
				"checkout-form": { "Delivery options": "delivery-options" },
			},
		},
		() => import("./checkout").then((m) => m.Checkout),
	),
	scene(
		{
			id: "orders",
			name: "Orders",
			left: ["order-confirmation", "order-history"],
			right: ["order-tracker", "invoice"],
		},
		() => import("./orders").then((m) => m.Orders),
	),
	scene(
		{
			id: "gallery",
			name: "Gallery",
			left: ["navbar", "breadcrumb", "toggle-group", "card"],
			right: ["avatar-group", "slider", "select", "pagination", "logo-cloud"],
		},
		() => import("./gallery").then((m) => m.Gallery),
	),
	scene(
		{
			id: "layouts",
			name: "Layouts",
			left: ["full-bleed", "zigzag-layout", "bento-grid"],
			right: ["split-layout", "masonry-grid"],
		},
		() => import("./layouts").then((m) => m.Layouts),
	),
	scene(
		{
			id: "actions",
			name: "Actions",
			left: [
				"button",
				"bulk-action-bar",
				"floating-action-button",
				"toggle-button",
			],
			right: ["toggle-group", "split-button", "toolbar", "button-group", "kbd"],
		},
		() => import("./actions").then((m) => m.Actions),
	),
	scene(
		{
			id: "fields",
			name: "Fields",
			left: [
				"rich-text-editor",
				"prompt-input",
				"text-field",
				"tag-input",
				"search-bar",
				"phone-input",
				"feedback-form",
			],
			right: [
				"file-upload",
				"textarea",
				"password-field",
				"input-otp",
				"number-field",
				"inline-edit",
			],
			inside: {
				"prompt-input": { "Model picker": "model-picker" },
			},
		},
		() => import("./fields").then((m) => m.Fields),
	),
	scene(
		{
			id: "pickers",
			name: "Pickers",
			left: ["select", "color-picker", "checkbox-group", "transfer-list"],
			right: ["combobox", "radio-cards", "slider", "switch", "radio-group"],
		},
		() => import("./pickers").then((m) => m.Pickers),
	),
	scene(
		{
			id: "dates",
			name: "Dates",
			left: ["time-slot-picker", "time-picker"],
			right: ["date-picker", "calendar", "date-input", "time-input"],
			inside: {
				"date-picker": { PopoverContent: "calendar" },
			},
		},
		() => import("./dates").then((m) => m.Dates),
	),
	scene(
		{
			id: "navigation",
			name: "Navigation",
			left: [
				"navbar",
				"sidebar",
				"menubar",
				"wizard",
				"stepper",
				"bottom-navigation",
			],
			right: [
				"tabs",
				"command-palette",
				"breadcrumb",
				"pagination",
				"tree-view",
				"hamburger-menu",
				"navigation-menu",
			],
			inside: {
				wizard: { Stepper: "stepper" },
			},
		},
		() => import("./navigation").then((m) => m.Navigation),
	),
	scene(
		{
			id: "overlays",
			name: "Overlays",
			left: ["dialog", "alert-dialog", "hover-card", "dropdown-menu"],
			right: [
				"sheet",
				"context-menu",
				"tooltip",
				"drawer",
				"popover",
				"product-tour",
				"action-sheet",
			],
		},
		() => import("./overlays").then((m) => m.Overlays),
	),
	scene(
		{
			id: "feedback",
			name: "Feedback",
			left: ["alert", "notification-center", "skeleton"],
			right: ["badge", "toast", "progress-bar", "spinner", "empty-state"],
		},
		() => import("./feedback").then((m) => m.Feedback),
	),
	scene(
		{
			id: "errors",
			name: "Errors",
			left: [
				"error-page",
				"field-error",
				"error-state",
				"offline-banner",
				"maintenance-page",
			],
			right: [
				"crash-screen",
				"error-summary",
				"access-denied",
				"session-expired",
			],
		},
		() => import("./errors").then((m) => m.Errors),
	),
	scene(
		{
			id: "data",
			name: "Data",
			left: [
				"data-table",
				"kanban-board",
				"event-calendar",
				"member-list",
				"task-list",
				"leaderboard",
			],
			right: [
				"kpi-card",
				"onboarding-checklist",
				"timeline",
				"description-list",
				"list",
			],
			inside: {
				"data-table": { Pagination: "pagination" },
				"kanban-board": { Card: "card" },
				"onboarding-checklist": { Progress: "progress-bar" },
			},
		},
		() => import("./data").then((m) => m.Data),
	),
	scene(
		{
			id: "app-layout",
			name: "App layout",
			left: [
				"app-shell",
				"page-header",
				"resizable-panels",
				"accordion",
				"scrollbar",
			],
			right: ["list-detail", "card", "divider"],
			inside: {
				"app-shell": { Sidebar: "sidebar" },
				"page-header": { Breadcrumb: "breadcrumb" },
			},
		},
		() => import("./app-layout").then((m) => m.AppLayout),
	),
	scene(
		{
			id: "content",
			name: "Content",
			left: [
				"video-player",
				"lightbox",
				"audio-player",
				"before-after-slider",
				"reasoning-steps",
				"node-editor",
			],
			right: [
				"image-gallery",
				"chat",
				"code-block",
				"map",
				"comment-thread",
				"carousel",
			],
		},
		() => import("./content").then((m) => m.Content),
	),
	scene(
		{
			id: "account",
			name: "Account",
			left: ["login-form", "settings-page", "two-factor-setup"],
			right: [
				"profile-page",
				"avatar",
				"avatar-group",
				"password-reset",
				"qr-code",
			],
			inside: {
				"login-form": { "Password field": "password-field" },
				"two-factor-setup": { "QR code": "qr-code" },
			},
		},
		() => import("./account").then((m) => m.Account),
	),
	scene(
		{
			id: "ai",
			name: "AI chat",
			left: [
				"chat",
				"reasoning-steps",
				"tool-call",
				"prompt-input",
				"prompt-suggestions",
			],
			right: [
				"model-picker",
				"thinking-indicator",
				"citation",
				"approval-card",
				"voice-input",
				"response-actions",
			],
			inside: {
				chat: { Composer: "prompt-input" },
				"prompt-input": { "Model picker": "model-picker" },
			},
		},
		() => import("./ai").then((m) => m.Ai),
	),
	scene(
		{
			id: "ai-work",
			name: "AI workspace",
			left: ["artifact-panel", "agent-plan", "question-card", "ghost-text"],
			right: ["diff-view", "context-meter", "selection-toolbar"],
		},
		() => import("./ai-work").then((m) => m.AiWork),
	),
	scene(
		{
			id: "trends",
			name: "Trend charts",
			left: [
				"area-chart",
				"combo-chart",
				"sparkline",
				"activity-heatmap",
				"stream-graph",
				"chart-card",
				"slope-chart",
			],
			right: [
				"line-chart",
				"gantt-chart",
				"cohort-grid",
				"bump-chart",
				"candlestick-chart",
				"uptime-bar",
			],
		},
		() => import("./trends").then((m) => m.Trends),
	),
	scene(
		{
			id: "compare",
			name: "Comparison charts",
			left: [
				"bar-chart",
				"dot-plot",
				"radar-chart",
				"lollipop-chart",
				"gauge-chart",
				"radial-chart",
				"bubble-map",
			],
			right: [
				"bar-list",
				"heatmap",
				"waterfall-chart",
				"bullet-chart",
				"word-cloud",
				"choropleth-map",
				"polar-area-chart",
			],
		},
		() => import("./compare").then((m) => m.Compare),
	),
	scene(
		{
			id: "spread",
			name: "Distribution charts",
			left: ["histogram", "box-plot", "bubble-chart", "parallel-coordinates"],
			right: [
				"scatter-plot",
				"violin-plot",
				"beeswarm-plot",
				"population-pyramid",
			],
		},
		() => import("./spread").then((m) => m.Spread),
	),
	scene(
		{
			id: "shares",
			name: "Share charts",
			left: [
				"distribution-bar",
				"pie-chart",
				"funnel-chart",
				"donut-chart",
				"sunburst-chart",
			],
			right: ["treemap", "stacked-bar-chart", "waffle-chart", "circle-packing"],
		},
		() => import("./shares").then((m) => m.Shares),
	),
	scene(
		{
			id: "diagrams",
			name: "Diagrams",
			left: ["org-chart", "chord-diagram", "flowchart"],
			right: ["venn-diagram", "sankey-diagram", "network-graph"],
		},
		() => import("./diagrams").then((m) => m.Diagrams),
	),
	scene(
		{
			id: "product",
			name: "Product",
			left: [
				"announcement-bar",
				"section-header",
				"how-it-works",
				"discount-popup",
				"comparison-table",
				"device-mockup",
			],
			right: [
				"countdown-timer",
				"case-study",
				"integrations-section",
				"app-download",
			],
			inside: {
				"app-download": { "QR code": "qr-code" },
			},
		},
		() => import("./product").then((m) => m.Product),
	),
	scene(
		{
			id: "blog",
			name: "Blog",
			left: ["article-header", "pull-quote", "blog-section", "changelog"],
			right: [
				"table-of-contents",
				"author-card",
				"back-to-top",
				"share-buttons",
			],
		},
		() => import("./blog").then((m) => m.Blog),
	),
	scene(
		{
			id: "company",
			name: "Company",
			left: ["team-section", "portfolio-section", "cookie-consent"],
			right: [
				"contact-form",
				"job-openings",
				"social-links",
				"language-switcher",
			],
		},
		() => import("./company").then((m) => m.Company),
	),
];

/**
 * How the bar over the Plate groups the pages: by Scene id, with the label there,
 * which is shorter where the section says the rest. Kept apart from SCENES, as
 * the order of those decides where links to an entry lead.
 */
export const SECTIONS: {
	name: string;
	icon: IconSvgElement;
	pages: Record<string, string>;
}[] = [
	{
		name: "E-commerce",
		icon: ShoppingBag01Icon,
		pages: {
			shop: "Shop",
			browse: "Browse",
			products: "Products",
			details: "Details",
			checkout: "Checkout",
			orders: "Orders",
		},
	},
	{
		name: "Marketing",
		icon: Megaphone01Icon,
		pages: {
			landing: "Landing",
			product: "Product",
			blog: "Blog",
			company: "Company",
			gallery: "Gallery",
			layouts: "Layouts",
		},
	},
	{
		name: "App UI",
		icon: AppWindowIcon,
		pages: {
			actions: "Actions",
			fields: "Fields",
			pickers: "Pickers",
			dates: "Dates",
			navigation: "Navigation",
			overlays: "Overlays",
			feedback: "Feedback",
			errors: "Errors",
			data: "Data",
			"app-layout": "Layout",
			content: "Content",
			account: "Account",
		},
	},
	{
		name: "AI",
		icon: AiBrain02Icon,
		pages: {
			ai: "Chat",
			"ai-work": "Workspace",
		},
	},
	{
		name: "Charts",
		icon: ChartColumnIcon,
		pages: {
			trends: "Trends",
			compare: "Compare",
			spread: "Distribution",
			shares: "Shares",
			diagrams: "Diagrams",
		},
	},
];

/** The page each entry is drawn on (its first one, if several). */
export const sceneOf = new Map<string, string>([
	// Next to Drawer, the thing it is mixed up with.
	["sheet", "overlays"],
	// The landing page shows it too, but this drawing came first.
	["logo-cloud", "gallery"],
	// With its clear and search buttons, which the one in the shop does not have.
	["search-bar", "fields"],
	// The shop and the gallery are examples of whole pages. What every app has
	// is at home on the board of its own kind.
	["alert", "feedback"],
	["button", "actions"],
	["toggle-group", "actions"],
	["breadcrumb", "navigation"],
	["navbar", "navigation"],
	["pagination", "navigation"],
	["tabs", "navigation"],
	["radio-group", "pickers"],
	["select", "pickers"],
	["slider", "pickers"],
	["accordion", "app-layout"],
	["card", "app-layout"],
	["avatar-group", "account"],
	// On the boards of E-commerce they are larger and show more of their parts.
	["product-card", "products"],
	["buy-box", "details"],
	["product-gallery", "details"],
	["color-swatches", "details"],
	// The one in the shop has no button that closes it.
	["announcement-bar", "product"],
	// Fields and Content show them too, but only AI apps have them.
	["prompt-input", "ai"],
	["reasoning-steps", "ai"],
]);
for (const { id, left, right } of SCENES)
	for (const slug of [...left, ...right])
		if (!sceneOf.has(slug)) sceneOf.set(slug, id);

/** "Shop page", but not "Landing page page". */
export const pageName = ({ name }: Scene) =>
	/ page$/.test(name) ? name : `${name} page`;

/** Every name on a labelled page, left margin first. */
export const namesOn = (scene: Scene) => [...scene.left, ...scene.right];

/** The labelled page a component is on: `page` if it is there, else its first. */
export function sceneFor(slug: string, page?: string) {
	const here = SCENES.find((s) => s.id === page);
	if (here && namesOn(here).includes(slug)) return here;
	return SCENES.find((s) => s.id === sceneOf.get(slug));
}

/** The entry that a part of an open component is, if it can be opened too. */
export const insideOf = (scene: Scene, outer: string, part: string) =>
	scene.inside?.[outer]?.[part];

/** Everything that opens from a component's close-up on this page. */
export const allInside = (scene: Scene, outer: string) =>
	Object.values(scene.inside?.[outer] ?? {});

/**
 * Where an open component is: its page and, if it is opened from there, the
 * component around it. What an address says that is not so is left out.
 */
export function placeOf(slug: string, outer?: string, page?: string) {
	const scene = outer ? sceneFor(outer, page) : undefined;
	if (scene && outer && allInside(scene, outer).includes(slug))
		return { scene, outer };
	return { scene: sceneFor(slug, page), outer: null };
}
