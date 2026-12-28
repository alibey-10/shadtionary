import { type ComponentType, lazy } from "react";
// The styles are not lazy: the server renders a page before its script arrives.
import "./scenes.css";
import "./app.css";
import "./booking.css";
import "./charts.css";
import "./dashboard.css";
import "./gallery.css";
import "./landing.css";
import "./layouts.css";
import "./overlays.css";
import "./phone.css";
import "./photo.css";
import "./shop.css";

export type Scene = {
	id: string;
	name: string;
	/** Not a page from a real site, but one kind of component side by side. */
	family?: true;
	/**
	 * Entry slugs named in each margin, from top to bottom, which is also the
	 * order for the Tab key. The scene marks them with `data-p`.
	 */
	left: string[];
	right: string[];
	/** Suspends until its code is here. */
	Lazy: ComponentType;
	/** The same page once loaded, so it can render without suspending. */
	loaded?: ComponentType;
	load: () => Promise<void>;
};

function scene(
	it: Pick<Scene, "id" | "name" | "family" | "left" | "right">,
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
				"alert",
				"navigation-menu",
				"breadcrumb",
				"carousel",
				"tabs",
				"card",
			],
			right: [
				"site-header",
				"search-bar",
				"star-rating",
				"radio-group",
				"toggle-group",
				"button",
				"accordion",
			],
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
				"site-header",
				"logo-cloud",
				"feature-grid",
				"marquee",
				"faq-section",
				"cta-section",
				"footer",
			],
		},
		() => import("./landing").then((m) => m.Landing),
	),
	scene(
		{
			id: "dashboard",
			name: "Dashboard",
			left: [
				"sparkline",
				"area-chart",
				"bar-list",
				"data-table",
				"activity-heatmap",
			],
			right: [
				"date-picker",
				"calendar",
				"radar-chart",
				"donut-chart",
				"dropdown-menu",
				"timeline",
			],
		},
		() => import("./dashboard").then((m) => m.Dashboard),
	),
	scene(
		{
			id: "app",
			name: "App",
			left: ["sidebar", "badge", "file-upload", "avatar"],
			right: ["search-bar", "command-palette", "chat", "toast"],
		},
		() => import("./app").then((m) => m.App),
	),
	scene(
		{
			id: "phone",
			name: "Phone app",
			left: ["login-form", "spinner", "progress-bar"],
			right: ["hamburger-menu", "skeleton", "empty-state"],
		},
		() => import("./phone").then((m) => m.Phone),
	),
	scene(
		{
			id: "booking",
			name: "Booking form",
			left: [
				"navigation-bar",
				"wizard",
				"stepper",
				"text-field",
				"date-input",
				"time-input",
				"checkbox-group",
				"textarea",
				"switch",
			],
			right: ["sheet", "combobox", "input-otp"],
		},
		() => import("./booking").then((m) => m.Booking),
	),
	scene(
		{
			id: "gallery",
			name: "Gallery",
			left: ["navigation-bar", "breadcrumb", "toggle-group", "card"],
			right: ["avatar-group", "slider", "select", "pagination", "logo-cloud"],
		},
		() => import("./gallery").then((m) => m.Gallery),
	),
	scene(
		{
			id: "layouts",
			name: "Layouts",
			family: true,
			left: ["full-bleed", "zigzag-layout", "bento-grid"],
			right: ["split-layout", "masonry-layout"],
		},
		() => import("./layouts").then((m) => m.Layouts),
	),
	scene(
		{
			id: "overlays",
			name: "Overlays",
			family: true,
			left: ["dialog", "lightbox", "hover-card"],
			right: ["sheet", "context-menu", "tooltip", "drawer", "popover"],
		},
		() => import("./overlays").then((m) => m.Overlays),
	),
	scene(
		{
			id: "charts",
			name: "Wind charts",
			family: true,
			left: ["bar-chart", "combo-chart", "histogram", "dot-plot"],
			right: ["line-chart", "waterfall-chart", "scatter-plot", "heatmap"],
		},
		() => import("./charts").then((m) => m.Charts),
	),
	scene(
		{
			id: "more-charts",
			name: "Season charts",
			family: true,
			left: ["gantt-chart", "funnel-chart", "treemap", "distribution-bar"],
			right: ["pie-chart", "sankey-diagram", "cohort-grid", "radial-chart"],
		},
		() => import("./more-charts").then((m) => m.MoreCharts),
	),
];

/** The page each entry is drawn on (its first one, if several). */
export const sceneOf = new Map<string, string>([
	// Next to Drawer, the thing it is mixed up with.
	["sheet", "overlays"],
	// The landing page shows it too, but this drawing came first.
	["logo-cloud", "gallery"],
	// With its clear and search buttons, which the one in the shop does not have.
	["search-bar", "app"],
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
