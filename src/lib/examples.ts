/**
 * The category each component has on Shoogle's Explore page, by entry slug. The
 * keyword has to be one from `exploreItems` in Shoogle, letter for letter: with
 * any other it opens the list of all categories instead.
 */
const EXPLORE: Record<string, string> = {
	accordion: "accordion",
	"activity-heatmap": "activity graph",
	alert: "alert",
	"area-chart": "area chart",
	avatar: "avatar",
	"avatar-group": "avatar group",
	badge: "badge",
	"bar-chart": "bar chart",
	breadcrumb: "breadcrumb",
	button: "button",
	calendar: "calendar",
	card: "card",
	carousel: "carousel",
	chat: "chat",
	"checkbox-group": "checkbox",
	"cohort-grid": "cohort retention",
	"combo-chart": "composed chart",
	combobox: "combobox",
	"cta-section": "cta",
	"data-table": "table",
	"date-picker": "date picker",
	dialog: "dialog",
	"donut-chart": "ring chart",
	"dropdown-menu": "dropdown menu",
	"faq-section": "faq",
	"feature-grid": "feature",
	"file-upload": "file upload",
	footer: "footer",
	"funnel-chart": "funnel chart",
	"gantt-chart": "gantt",
	hero: "hero",
	"input-otp": "otp",
	"line-chart": "line chart",
	"login-form": "login",
	"navigation-bar": "header",
	"navigation-menu": "header",
	pagination: "pagination",
	"pie-chart": "pie chart",
	popover: "popover",
	"pricing-table": "pricing",
	"progress-bar": "progress",
	"radar-chart": "radar chart",
	"radial-chart": "radial chart",
	"sankey-diagram": "sankey chart",
	"scatter-plot": "scatter chart",
	select: "select",
	sidebar: "sidebar",
	"site-header": "header",
	slider: "slider",
	sparkline: "sparkline",
	"stats-section": "stats",
	switch: "switch",
	tabs: "tabs",
	testimonials: "testimonial",
	"text-field": "input",
	textarea: "textarea",
	timeline: "timeline",
	tooltip: "tooltip",
};

/** What to search for where the name itself finds nothing, or something else. */
const SEARCH: Record<string, string> = {
	"date-input": "date field",
	"full-bleed": "hero image",
	"response-actions": "message actions",
	"split-layout": "split hero",
	"zigzag-layout": "feature alternating",
};

/**
 * Where to see real examples of a component on Shoogle: its Explore category,
 * or a search for its name if it has none. Not `/explore`, which redirects and
 * loses the keyword on the way.
 */
export function examplesUrl(slug: string) {
	const kw = EXPLORE[slug];
	return `https://shoogle.dev/search?${new URLSearchParams({
		...(kw
			? { tab: "explore", kw }
			: { tab: "search", q: SEARCH[slug] ?? slug.replaceAll("-", " ") }),
		utm_source: "shadtionary",
		utm_medium: "referral",
	})}`;
}
