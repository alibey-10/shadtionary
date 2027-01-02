/** Entries that had another name, by the slug they had. Their links still work. */
export const RENAMED_ENTRIES: Record<string, string> = {
	"cookie-banner": "cookie-consent",
	"filter-chips": "applied-filters",
	"filter-panel": "product-filters",
	"image-hotspots": "product-hotspots",
	"masonry-layout": "masonry-grid",
	// Two entries for one strip until 2027-01-02.
	"navigation-bar": "navbar",
	"offer-popup": "discount-popup",
	price: "product-price",
	"product-faq": "faq-accordion",
	"project-grid": "portfolio-section",
	"quick-view": "product-quick-view",
	"search-suggestions": "predictive-search",
	"site-header": "navbar",
	"swatch-picker": "color-swatches",
};

/** Comparisons that had another address, by the slug they had. */
export const MOVED_COMPARISONS: Record<string, string> = {
	"bento-grid-vs-masonry-layout": "/comparison/bento-grid-vs-masonry-grid",
	// Both are the navbar now, so there is nothing left to compare.
	"site-header-vs-navigation-bar": "/content/navbar",
};
