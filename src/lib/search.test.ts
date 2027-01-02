import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mixUps } from "@/lib/mix-ups";
import { type SearchKind, search, searchIndex } from "@/lib/search";
import { describedAs, missingWords, otherNames } from "@/lib/search-words";

const slugs = (query: string, kind?: SearchKind) =>
	search(query)
		.hits.filter(({ item }) => !kind || item.kind === kind)
		.map(({ item }) => item.slug);

/** What people typed or might type, by what it should lead to. */
const descriptions: Record<"component" | "style" | "transition", string[][]> = {
	component: [
		["chatbox", "chat"],
		["artifact", "artifact-panel"],
		["canvas next to the chat", "artifact-panel"],
		["diff view", "diff-view"],
		["what changed in the code", "diff-view"],
		["agent plan", "agent-plan"],
		["steps the ai will take", "agent-plan"],
		["context meter", "context-meter"],
		["tokens left", "context-meter"],
		["ai asks me to choose", "question-card"],
		["smart compose", "ghost-text"],
		["grey text that finishes my sentence", "ghost-text"],
		["bubble menu", "selection-toolbar"],
		["floating toolbar", "selection-toolbar"],
		["toolbar over selected text", "selection-toolbar"],
		["regenerate", "response-actions"],
		["mic button", "voice-input"],
		["let the ai think longer", "model-picker"],
		["reasoning effort", "model-picker"],
		["thinking level", "model-picker"],
		["reasoning", "reasoning-steps"],
		["autocomplete", "combobox"],
		["tooltop", "tooltip"],
		["which tool did the ai use", "tool-call"],
		["ai asks before it sends an email", "approval-card"],
		["small numbers in an ai answer", "citation"],
		["ai is thinking", "thinking-indicator"],
		["typing indicator", "thinking-indicator"],
		["switch ai model", "model-picker"],
		["speak instead of typing", "voice-input"],
		["suggested questions in an empty chat", "prompt-suggestions"],
		["thumbs up under an ai answer", "response-actions"],
		["what the ai is thinking", "reasoning-steps"],
		["old price crossed out", "product-price"],
		["heart on a product", "wishlist-button"],
		["you may also like", "product-recommendations"],
		[
			"product in a small window without leaving the list",
			"product-quick-view",
		],
		["box with a picture price and buy button", "product-card"],
		["checkboxes to filter products", "product-filters"],
		["applied filters", "applied-filters"],
		["shop by category", "category-grid"],
		["dots on a photo", "product-hotspots"],
		["big picture with small ones below", "product-gallery"],
		["add to cart button and price", "buy-box"],
		["add to cart", "add-to-cart-button"],
		["mega menu", "mega-menu"],
		["size picker", "size-selector"],
		["questions below a product", "faq-accordion"],
		["product faq", "faq-accordion"],
		["faq accordion", "faq-accordion"],
		["tabs below a product", "product-details-tabs"],
		["search for products", "product-search"],
		["header with a cart", "store-header"],
		["shipping options", "delivery-options"],
		["how many to buy", "quantity-selector"],
		["color dots", "color-swatches"],
		["size chart", "size-guide"],
		["customer reviews", "product-reviews"],
		["free shipping icons", "trust-badges"],
		["shopping cart", "shopping-cart"],
		["cart drawer", "mini-cart"],
		["coupon code", "promo-code-field"],
		["subtotal and total", "order-summary"],
		["apple pay button", "express-checkout"],
		["card number and expiry date", "payment-form"],
		["checkout page", "checkout-form"],
		["thank you page", "order-confirmation"],
		["where is my package", "order-tracker"],
		["my old orders", "order-history"],
		["invoice", "invoice"],
		["plus and minus buttons", "number-field"],
		["quantity selector", "quantity-selector"],
		["phone number with a flag", "phone-input"],
		["big boxes to choose one", "radio-cards"],
		["free times as buttons", "time-slot-picker"],
		["10% off popup", "discount-popup"],
		["hero", "hero"],
		["hero image", "hero"],
		["big picture at the top of the homepage", "hero"],
		["big title at the top of the landing page", "hero"],
		["jumbotron", "hero"],
		["row of big numbers", "stats-section"],
		["how many customers we have in big numbers", "stats-section"],
		["three columns with icons", "feature-grid"],
		["icons with a title and text under them", "feature-grid"],
		["quote from a customer", "testimonials"],
		["what customers say about us", "testimonials"],
		["testimonial", "testimonials"],
		["price table", "pricing-table"],
		["pricing", "pricing-table"],
		["three plans next to each other", "pricing-table"],
		["free pro enterprise boxes", "pricing-table"],
		["faq", "faq-section"],
		["frequently asked questions", "faq-section"],
		["faq section", "faq-section"],
		["cta section", "cta-section"],
		["call to action banner", "cta-section"],
		["get started banner at the end", "cta-section"],
		["newsletter", "newsletter-signup"],
		["subscribe to our newsletter", "newsletter-signup"],
		["form to subscribe with your email", "newsletter-signup"],
		["footer", "footer"],
		["links at the bottom of the page", "footer"],
		["the bottom part with copyright and privacy", "footer"],
		["button", "button"],
		["heart button", "wishlist-button"],
		["call to action", "button"],
		["cta", "button"],
		["primary button", "button"],
		["secondary button", "button"],
		["ghost button", "button"],
		["popup that asks if you are sure", "alert-dialog"],
		["confirm delete", "alert-dialog"],
		["sticky header", "navbar"],
		["table with sorting", "data-table"],
		["login form", "login-form"],
		["login page", "login-form"],
		["sign in page", "login-form"],
		["password field", "password-field"],
		["sign up form", "text-field"],
		["round profile picture", "avatar"],
		["the number on the bell icon", "badge"],
		["little message in the corner that says saved", "toast"],
		["box where i drop my files", "file-upload"],
		["grey shapes while the page loads", "skeleton"],
		["nothing here yet", "empty-state"],
		["stars for reviews", "star-rating"],
		["chat like chatgpt", "chat"],
		["cmd k search", "command-palette"],
		["the menu on the left side of an app", "sidebar"],
		["side bar", "sidebar"],
		["sidebar menu", "sidebar"],
		["mobile menu", "hamburger-menu"],
		["three lines menu", "hamburger-menu"],
		["bar that fills up while uploading", "progress-bar"],
		["page 1 2 3 next", "pagination"],
		["arrows to change page in a table", "pagination"],
		["fixed column of app links beside the content", "sidebar"],
		["stars rating", "star-rating"],
		["page numbers", "pagination"],
		["loading circle", "spinner"],
		["message in the corner", "toast"],
		["message that pops up and disappears", "toast"],
		["three lines button on mobile", "hamburger-menu"],
		["grey boxes while loading", "skeleton"],
		["turning circle while waiting", "spinner"],
		["search", "search-bar"],
		["how do you call the menu with three lines", "hamburger-menu"],
		["upload a picture", "file-upload"],
		["drag and drop area", "file-upload"],
		["rate with stars", "star-rating"],
		["undo message at the bottom", "toast"],
		["cmd+k menu", "command-palette"],
		["burger menu", "hamburger-menu"],
		["chip", "badge"],
		["red dot with a number", "badge"],
		["little number on an icon", "badge"],
		["page numbers at the bottom", "pagination"],
		["spining loader", "spinner"],
		["tag you can remove", "badge"],
		["loading", "spinner"],
		["notification", "toast"],
		["upload", "file-upload"],
		["rating", "star-rating"],
		["three lines", "hamburger-menu"],
		["messages", "chat"],
		["search box", "search-bar"],
		["sign in", "login-form"],
		["tiny red circle with a 3 on it", "badge"],
		["place to drag a pdf", "file-upload"],
		["thing that spins while I wait", "spinner"],
		["five yellow stars under the product", "star-rating"],
		["talk to a robot window", "chat"],
		["menu that is always on the left", "sidebar"],
		["confirm my email and password to enter my account", "login-form"],
		["success note that fades after saving", "toast"],
		["round profile photo next to a comment", "avatar"],
		["empty list with a message about what to do", "empty-state"],
		["right panel", "sheet"],
		["image that opens big", "lightbox"],
		["steps at the top of checkout", "stepper"],
		["accordion menu", "accordion"],
		["listbox", "select"],
		["tab bar", "bottom-navigation"],
		["app bar", "navbar"],
		["menu bar", "menubar"],
		["navigation drawer", "drawer"],
		["disclosure", "accordion"],
		["roadmap", "gantt-chart"],
		["audit log", "timeline"],
		["toggletip", "tooltip"],
		["alluvial diagram", "sankey-diagram"],
		["action sheet", "action-sheet"],
		["picker", "select"],
		["bottom navigation", "bottom-navigation"],
		["that panel that slides in from the right", "sheet"],
		["slide in from right", "sheet"],
		["slides from the side", "sheet"],
		["thing that slides out from the side", "sheet"],
		["cart panel", "mini-cart"],
		["screen slides in from the right", "sheet"],
		["little message when you hover", "tooltip"],
		["box that appears when you hover over a name", "hover-card"],
		["logos that scroll", "marquee"],
		["date chooser", "date-picker"],
		["on off thing", "switch"],
		["slider for price", "slider"],
		["picture slideshow", "carousel"],
		["click to expand question", "accordion"],
		["menu with three dots", "dropdown-menu"],
		["grey text above title with arrows home > shoes", "breadcrumb"],
		["you are here links", "breadcrumb"],
		["circle chart", "pie-chart"],
		["graph with bars", "bar-chart"],
		["chart with dots", "dot-plot"],
		["github green squares", "activity-heatmap"],
		["big text box", "textarea"],
		["code from sms boxes", "input-otp"],
		["tabs at the top", "tabs"],
		["menu at bottom of phone", "bottom-navigation"],
		["side navigation", "sidebar"],
		["profile pictures overlapping", "avatar-group"],
		["boxes grid like apple", "bento-grid"],
		["difference between drawer and sheet", "drawer-vs-sheet"],
		["photo zoom", "lightbox"],
		["newsletter popup", "discount-popup"],
		["gauge", "gauge-chart"],
		["delete confirmation popup", "alert-dialog"],
		["the thing with arrows to swipe photos", "carousel"],
		["open image fullscreen", "lightbox"],
		["text that rolls across the screen like the news", "marquee"],
		["where do i type my email", "text-field"],
		["the row of circles with peoples faces", "avatar-group"],
		["menu that appears when you right click", "context-menu"],
		["box in the middle that blocks everything else", "dialog"],
		["a bar that shows how full my storage is", "distribution-bar"],
		["the little home > products > shoes thing", "breadcrumb"],
		["calendar that pops up when i click a field", "date-picker"],
		["choose how loud with a handle", "slider"],
		["drag a dot along a line to pick a number", "slider"],
		["buttons to switch between monthly and yearly", "toggle-group"],
		["six little boxes for the code they text you", "input-otp"],
		["questions you click to see the answers", "accordion"],
		["photos arranged like pinterest", "masonry-grid"],
		["boxes of different sizes like the apple website", "bento-grid"],
		["company logos trusted by", "logo-cloud"],
		["list of things that happened with dates", "timeline"],
		["bars showing tasks over weeks", "gantt-chart"],
		["donut with a hole showing percentages", "donut-chart"],
		["triangle that gets smaller with each step", "funnel-chart"],
		["chart that looks like a spider web", "radar-chart"],
		["tiny chart next to a number", "sparkline"],
		["flows splitting into other flows with thick lines", "sankey-diagram"],
		["colored squares table darker is more", "heatmap"],
		["rectangles inside a rectangle showing disk space", "treemap"],
		["how many users come back every week", "cohort-grid"],
		["chart with bars and a line together", "combo-chart"],
		["bars going up and down from the last total", "waterfall-chart"],
		["how often each age group appears", "histogram"],
		["form split into several screens with next button", "wizard"],
		["only one answer allowed circles", "radio-group"],
		["tick more than one answer", "checkbox-group"],
		["search field that suggests things while i type", "predictive-search"],
		["small box with settings that opens under a button", "popover"],
		["the thing at the top with logo and menu", "navbar"],
		["menu that slides up from the bottom on my phone", "drawer"],
		["shopping cart that slides in from the side", "mini-cart"],
		["huge menu with lots of columns", "mega-menu"],
		["yellow box with a warning in it", "alert"],
		["box with a photo a title and a button", "card"],
		["big field to write a long comment", "textarea"],
		["choose a time like 14:30", "time-input"],
		["type my birthday", "date-input"],
		["folder like labels to switch content", "tabs"],
		["three dots", "dropdown-menu"],
		["menu when you click your avatar", "dropdown-menu"],
		["website logo and links on top", "navbar"],
		["images move automatically", "carousel"],
		["swiping cards", "carousel"],
		["hide and show text", "accordion"],
		["read more button that expands", "accordion"],
		["expand section", "accordion"],
		["notification bar at top", "announcement-bar"],
		["success message green", "alert"],
		["error under the input", "field-error"],
		["popup with yes and no", "dialog"],
		["close button on a popup window", "dialog"],
		["black background behind popup", "dialog"],
		["bubble with an arrow pointing at the button", "popover"],
		["info icon with text", "tooltip"],
		["language selector", "language-switcher"],
		["country list", "select"],
		["choose one from many", "select"],
		["multiple choice question", "radio-group"],
		["size buttons S M L", "size-selector"],
		["airbnb date picker with two months", "date-picker"],
		["pick check in and check out", "date-picker"],
		["pick an hour", "time-input"],
		["enter phone number", "phone-input"],
		["address form", "text-field"],
		["message field", "textarea"],
		["2 factor code", "input-otp"],
		["list of users with columns", "data-table"],
		["excel table", "data-table"],
		["admin table with search", "data-table"],
		["menu on the left side", "sidebar"],
		["mobile menu that slides in", "hamburger-menu"],
		["filters that slide in from the side", "product-filters"],
		["netflix rows", "carousel"],
		["image grid", "image-gallery"],
		["photo that goes to the edges of the screen", "full-bleed"],
		["full width image", "full-bleed"],
		["text on the left and picture on the right", "split-layout"],
		["half text half image", "split-layout"],
		["image left then image right", "zigzag-layout"],
		["rows where the picture swaps sides", "zigzag-layout"],
		["photo gallery", "image-gallery"],
		["row of logos", "logo-cloud"],
		["stock ticker", "marquee"],
		["order status steps", "order-tracker"],
		["delivery tracking", "order-tracker"],
		["progress circle", "radial-chart"],
		["percent circle", "pie-chart"],
		["website visitors graph", "bar-chart"],
		["line graph", "line-chart"],
		["sales over time", "line-chart"],
		["budget pie", "pie-chart"],
		["github contributions", "activity-heatmap"],
		["map of money flows", "sankey-diagram"],
		["project plan", "gantt-chart"],
		["bars side by side", "bar-chart"],
		["bars standing up", "bar-chart"],
		["player stats hexagon", "radar-chart"],
		["zoom into picture", "lightbox"],
		["tooltip vs popover", "tooltip-vs-popover-vs-hover-card"],
		["checkbox or toggle", "checkbox-vs-switch"],
		["what is a dropdown called", "select"],
		["what is the name of the box that appears on hover", "hover-card"],
		["whats it called when a page darkens behind a box", "dialog"],
		["modal", "dialog"],
		["modl", "dialog"],
		["dropdwon", "select"],
		["tabel with sorting", "data-table"],
		["caroussel", "carousel"],
		["acordion", "accordion"],
		["tooltop", "tooltip"],
		["side bar", "sidebar"],
		["pop-up", "dialog"],
		["toggle", "switch"],
		["checkbox", "checkbox-group"],
		["breadcrumbs", "breadcrumb"],
		["avatar", "avatar"],
		["input", "text-field"],
		["form", "text-field"],
		["grid", "data-table"],
		["step", "stepper"],
		["where i pick my shirt size", "size-selector"],
		["the part of the page with facebook and google logos", "logo-cloud"],
		["button that turns green when on", "switch"],
		["grey bubble with help text", "tooltip"],
		["photo pops out bigger with dark background", "lightbox"],
		["cards with pictures next to each other you can swipe", "carousel"],
		["opens a list when i click the arrow", "select"],
		["popup asking to save changes", "alert-dialog"],
		["panel with filters on the left", "product-filters"],
		["strip at top that says free shipping", "announcement-bar"],
		["the thing where you drag the price from low to high", "slider"],
		["list where only one can be selected", "select"],
		["boxes where you can check several", "checkbox-group"],
		["profile card shows when hovering a username", "hover-card"],
		["address autocomplete", "combobox"],
		["search with suggestions like google", "predictive-search"],
		["pictures that dont line up in rows", "masonry-grid"],
		["percent of the total as a ring", "donut-chart"],
		["squares showing which days were busy", "activity-heatmap"],
		["line that goes up and down over months", "line-chart"],
		["each bar is split into colors", "distribution-bar"],
		["two dots joined by a line", "dot-plot"],
		["bubbles of different sizes chart", "bubble-chart"],
		["which pages got the most views with bars", "bar-list"],
		["text that keeps moving sideways", "marquee"],
		["steps shown as circles with numbers", "stepper"],
		["ask one question per page", "wizard"],
		["small path at top saying where i am", "breadcrumb"],
		["bottom sheet", "drawer"],
		["modal that slides from the bottom", "drawer"],
		["button group", "button-group"],
		["field with a calendar icon", "date-picker"],
		["month with days to click", "calendar"],
		["sort by price column", "data-table"],
		["faq dropdown", "accordion"],
		["collapsible sidebar", "sidebar"],
		[
			"list of links that opens under a word in the top menu",
			"navigation-menu",
		],
		["box that floats next to what i clicked", "popover"],
		["i want people to choose yes or no", "dialog"],
		["overlay asking for email address", "dialog"],
		["how to show a date range", "date-picker"],
		["grid where each day is a square", "calendar"],
		["column that sticks when you scroll", "data-table"],
		["bell curve", "histogram"],
		["menu with icons at the bottom of an iphone app", "bottom-navigation"],
		["tiny popup with the name of an icon", "tooltip"],
		["expandable list of questions", "faq-accordion"],
		["photos with arrows and dots", "carousel"],
		["area where i can write feedback", "textarea"],
		["one line box for a name", "text-field"],
		["bars for how many people of each age", "histogram"],
		["graph with two axes", "combo-chart"],
		["colored slices", "pie-chart"],
		["chart with the area below the line colored", "area-chart"],
		["bars that start where the last one ended", "waterfall-chart"],
		["speedometer", "gauge-chart"],
		["circles that overlap", "venn-diagram"],
		["map with colored countries", "choropleth-map"],
		["map showing where users come from", "choropleth-map"],
		["who reports to whom", "org-chart"],
		["boxes and arrows", "flowchart"],
		["tag cloud", "word-cloud"],
		["bars split into colored parts", "stacked-bar-chart"],
		["stock chart with little boxes and thin lines", "candlestick-chart"],
		["green bars on a status page", "uptime-bar"],
		["lines that cross as the ranking changes", "bump-chart"],
		["rings around rings", "sunburst-chart"],
		["100 little squares", "waffle-chart"],
		["bar with a line for the goal", "bullet-chart"],
		["dots joined by lines", "network-graph"],
		["box with whiskers", "box-plot"],
		["circles on a map", "bubble-map"],
		["wavy bands over time", "stream-graph"],
		["i forgot my password", "password-reset"],
		["square to scan with a phone", "qr-code"],
		["google authenticator setup", "two-factor-setup"],
		["what the ai is thinking", "reasoning-steps"],
		["comments under a post", "comment-thread"],
		["boxes you connect with lines", "node-editor"],
		["first second and third place", "leaderboard"],
		["happy and sad faces", "feedback-form"],
		["bar on the side to scroll", "scrollbar"],
		["button that stays pressed", "toggle-button"],
		["click on text to change it", "inline-edit"],
		["two lists with arrows between them", "transfer-list"],
		["speed gauge", "gauge-chart"],
		["person icons stacked", "avatar-group"],
		["type to search a country", "combobox"],
		["drop down with countries", "select"],
		["right click on a file", "context-menu"],
		["history of changes", "timeline"],
		["setup screens for a new user", "wizard"],
		["login code from text message", "input-otp"],
		["panel that covers half the screen from the right", "sheet"],
		["treeview", "tree-view"],
		["tree view", "tree-view"],
		["menubar", "menubar"],
		["folders inside folders", "tree-view"],
		["drag cards between columns", "kanban-board"],
		["bold italic underline buttons", "rich-text-editor"],
		["menu with file edit view", "menubar"],
		["before and after picture slider", "before-after-slider"],
		["before and after slider", "before-after-slider"],
		["settings page", "settings-page"],
		["round plus button in the corner", "floating-action-button"],
		["google maps on my page", "map"],
		["list on the left and the open message on the right", "list-detail"],
		["bell icon with a list", "notification-center"],
		["box where i ask the ai", "prompt-input"],
		["are you sure", "alert-dialog"],
		["button with a small arrow next to it", "split-button"],
		["rainbow strip to choose a color", "color-picker"],
		["box with one big number and an arrow", "kpi-card"],
		["calendar with meetings", "event-calendar"],
		["who has access", "member-list"],
		["sound wave with a play button", "audio-player"],
		["code with colors and a copy button", "code-block"],
		["bubbles that explain an app", "product-tour"],
		["line with or in the middle", "divider"],
		["drag the line between two areas", "resizable-panels"],
		["cookie message", "cookie-consent"],
		["arrow to go back to the top", "back-to-top"],
		["countdown timer", "countdown-timer"],
		["photos of the people in the company", "team-section"],
		["contact us", "contact-form"],
		["from our blog", "blog-section"],
		["list of headings next to an article", "table-of-contents"],
		["check marks and crosses in a table", "comparison-table"],
		["small text above the heading", "section-header"],
		["three steps to get started", "how-it-works"],
		["logos of apps it works with", "integrations-section"],
		["screenshot in a phone", "device-mockup"],
		["download on the app store button", "app-download"],
		["customer story with a big number", "case-study"],
		["5 min read", "article-header"],
		["big quote in the middle of an article", "pull-quote"],
		["box about the writer at the end of a post", "author-card"],
		["copy link button", "share-buttons"],
		["what is new in the app", "changelog"],
		["portfolio", "portfolio-section"],
		["we are hiring", "job-openings"],
		["instagram and youtube icons", "social-links"],
		["page not found", "error-page"],
	],
	style: [
		["apple glass effect", "liquid"],
		["blurry see-through glass look", "glass"],
		["see through blurry background", "glass"],
		["80s neon", "synth"],
		["cartoon 3d", "toon"],
		["comic look", "pop"],
		["paper look", "paper"],
		["old computer look", "term"],
		["brutalist", "brut"],
		["neo brutalist", "nb"],
		["neumorphism", "neu"],
		["cyberpunk", "cyber"],
		["great gatsby", "deco"],
		["70s", "seventies"],
		["japanese wave", "ukiyo"],
		["spray paint", "graf"],
		["cute", "kawaii"],
		["gears", "steam"],
		["old library", "academia"],
		["words that move", "kin"],
		["greek temple with white columns", "neocl"],
		["neoclassicism", "neocl"],
		["product design sketch", "concept"],
		["car designer drawing", "concept"],
		["thick and thin fashion letters", "luxtype"],
		["dreamy and heavenly", "ether"],
		["dark dashboard look", "darkui"],
		["dark mode interface", "darkui"],
		["objects with arms and legs", "anthro"],
		["cartoon mascot", "anthro"],
		["circuit board look", "cybercore"],
		["clear plastic gadgets", "cybercore"],
		["background gradient", "aurora"],
		["glass morphism", "glass"],
		["look like old video games", "pixel"],
		["old vhs tape look", "vhs"],
		["drawn by hand", "sketch"],
		["white lines on blue paper", "bp"],
		["shiny metal letters from 2000", "y2k"],
		["thick black outlines and bright colors", "nb"],
		["looks like cut out of paper", "paper"],
		["green letters on black like hackers", "term"],
		["glowing sign letters", "neon"],
		["only two colors photo", "duo"],
		["torn newspaper look", "collage"],
		["scrapbooking", "scrap"],
		["photo album with washi tape", "scrap"],
		["triangles 3d shapes", "lowpoly"],
		["blobs that melt together", "goo"],
		["paint with water", "wc"],
		["puffy 3d shapes", "clay"],
		["sunset with grid lines 80s", "synth"],
		["seen from above at an angle", "iso"],
		["japanese cartoon look", "cel"],
		["frosted glass card", "glass"],
		["transparent blurred card", "glass"],
		["retro computer", "term"],
		["minecraft look", "voxel"],
		["matrix code", "term"],
		["hand drawn doodles", "sketch"],
		["minimalist poster", "swiss"],
		["geometric shapes", "bau"],
		["80s shapes and squiggles", "memphis"],
		["newspaper dots", "riso"],
		["print look with dots", "half"],
		["plasticine", "clay"],
		["architect drawing", "bp"],
		["film grain", "grain"],
		["noise on gradient", "grain"],
		["hologram", "wire"],
		["stripe website background", "aurora"],
		["airport departure board", "led"],
		["lego stop motion", "stop"],
		["paint splash look", "wc"],
		["cheap photocopy look", "zine"],
		["stickers and tape", "collage"],
		["glowing purple grid", "synth"],
		["glossy balls", "gloss"],
		["origami", "paper"],
		["cassette look", "vhs"],
		["old green monitor", "term"],
		["simple flat drawings", "flat"],
		["drawing with only lines", "line"],
		["liquid metal", "chrome"],
		["cartoon with black outlines", "toon"],
		["bright comic book", "pop"],
		["neon sign", "neon"],
		["rainbow blur background", "aurora"],
		["frosted window", "glass"],
		["tv static", "vhs"],
		["typing text effect", "term"],
		["looks like real leather and buttons", "skeuo"],
		["skeuomorphism", "skeuo"],
		["liquid glass", "liquid"],
		["windows vista look", "aero"],
		["bento ui", "bento"],
		["google material", "material"],
		["people with tiny heads", "corp"],
		["picture made of letters", "ascii"],
		["glitch effect", "glitch"],
		["techno flyer", "acid"],
		["expensive black and gold brand", "luxe"],
		["soviet poster", "construct"],
		["mondrian", "stijl"],
		["optical illusion", "op"],
		["salvador dali", "surreal"],
		["looks like a monet painting", "impress"],
		["painting made of dots", "point"],
		["carved stamp print", "lino"],
		["church window", "stained"],
		["picture made of small tiles", "mosaic"],
		["cross stitch", "stitch"],
		["written with chalk", "chalk"],
		["old plant drawings", "botanic"],
		["made of small cubes", "voxel"],
		["red and blue 3d glasses", "ana"],
		["fighter jet screen", "hud"],
		["green city of the future", "solar"],
		["old detective movie", "noir"],
		["ransom note letters", "zine"],
		["japanese and scandinavian", "japandi"],
		["pink bows and lace", "coquette"],
		["industrial style", "indus"],
		["old factory look", "indus"],
		["concrete and steel", "indus"],
		["hazard stripes", "indus"],
	],
	transition: [
		["page slides over the other", "slide-over"],
		["new page slides on top", "slide-over"],
		["card flips", "flip"],
		["things appear one by one", "stagger"],
		["animation when page changes", "crossfade"],
		["one page pushes the other", "push"],
		["scroll animation", "fade-up"],
		["list you can drag", "reorder"],
		["photo grows into the next page", "shared-element"],
		["one page fades into another", "crossfade"],
		["circle grows when switching to dark mode", "circle-reveal"],
		["cards turning around", "flip"],
		["page opens like doors", "split"],
		["box spins to show the next page", "cube"],
		["stripes cover the page", "column-wipe"],
		["menu grows out of the button", "origin-scale"],
		["list moves when i sort it", "reorder"],
		["elements come in one after another", "stagger"],
		["text comes into focus", "blur-fade"],
		["squares cover the page", "tile-reveal"],
		["page slides left", "push"],
		["fade between pages", "crossfade"],
		["fade in from below", "fade-up"],
		["page curls", "page-curl"],
		["app opens from the icon", "shared-element"],
		["going back animation", "uncover"],
		["next page comes from the right", "push"],
		["new screen covers the old one", "slide-over"],
		["diamond shape opens to the next page", "shape-reveal"],
		["line sweeps over the page", "wipe"],
		["slide from the right and push the old one", "push"],
		["photo expands to fill the screen", "shared-element"],
		["content floats up when scrolling", "fade-up"],
		["soft fade with blur", "blur-fade"],
		["screen turns like a dice", "cube"],
		["black circle closes", "circle-reveal"],
		["puzzle pieces cover the page", "tile-reveal"],
		["popup grows a bit when opening", "scale-in"],
		["color curtain across the screen", "curtain"],
		["page flips like a book", "page-curl"],
		["image morphs into another", "shared-element"],
		["page slides up", "bottom-sheet"],
		["fade to black then next page", "fade-through"],
		["wipe from left to right", "wipe"],
		["animation that opens a dropdown", "origin-scale"],
		["highlight glides to the next tab", "tab-indicator"],
		["play button turns into pause", "icon-swap"],
		["spinner inside the button then a check", "button-loading"],
		["new row pushes the others down", "list-add"],
		["messages pile up in the corner", "toast-stacking"],
		["grey shapes turn into the real content", "skeleton-reveal"],
		["digits roll like an odometer", "rolling-digits"],
		["copy turns into copied letter by letter", "text-morph"],
		["words rise one by one from behind a line", "split-text"],
		["card stretches into the whole page", "container-transform"],
		["page moves aside for the menu", "push-menu"],
		["cards stack up while scrolling", "stacking-sections"],
		["footer hidden behind the page", "footer-reveal"],
		["paper folds over at the corner", "page-curl"],
		["window blinds close and open", "blinds"],
		["photo melts into the next one like water", "liquid-distortion"],
		["wave shape covers the page", "curved-curtain"],
	],
};
const noEntryYet = [
	["line plot", "line plot"],
	["social proof", "social proof"],
	["rounded corners", "border radius"],
	["border radius", "border radius"],
	["emoji picker", "emoji picker"],
	["load more button", "infinite scroll"],
	["light and dark mode button", "dark mode"],
	["video background", "video background"],
	["icon", "icon"],
	["link", "link"],
];

/** Each name from the "Also known as" list of an article, with its note. */
const articleNames = readdirSync("src/content")
	.filter((file) => file.endsWith(".md"))
	.flatMap((file) => {
		const slug = file.slice(0, -3);
		const list =
			readFileSync(`src/content/${file}`, "utf8")
				.split("## Also known as\n")[1]
				?.split("\n## ")[0] ?? "";
		return [...list.matchAll(/^- \*\*(.+?)\*\*(?: \u2014 (.*))?$/gm)].map(
			([, name, note = ""]) => ({ slug, name, note }),
		);
	});

/** Notes that say the name really belongs to something else. */
const ELSEWHERE =
	/^(a )?different|^looks similar|in US schools|; see \[|\]\(\/content\/dialog\)/;
/** Names with an answer of their own, better than the entry that lists them. */
const EXCEPTIONS = new Set(["Hamburger menu"]);

describe("search", () => {
	it("indexes every kind", () => {
		const kinds = new Set(searchIndex.map((item) => item.kind));
		expect([...kinds].sort()).toEqual([
			"comparison",
			"component",
			"style",
			"transition",
		]);
	});

	it("finds every word by its own name", () => {
		for (const { title, slug } of searchIndex) {
			expect(slugs(title).slice(0, 2), title).toContain(slug);
		}
	});

	it("finds items by another name and says which", () => {
		expect(search("modal").hits[0]).toMatchObject({
			item: { slug: "dialog" },
			via: "modal",
		});
		expect(slugs("dissolve", "transition")).toContain("crossfade");
		expect(slugs("combination chart")[0]).toBe("combo-chart");
		for (const [query, slug] of [
			["theme river", "stream-graph"],
			["ThemeRiver", "stream-graph"],
			["to-do list", "task-list"],
			["todo list", "task-list"],
			["slope graph", "slope-chart"],
			["slopegraph", "slope-chart"],
			["bee swarm chart", "beeswarm-plot"],
			["beeswarm chart", "beeswarm-plot"],
			["side nav", "sidebar"],
			["sidenav", "sidebar"],
			["navbar", "navbar"],
			["nav bar", "navbar"],
			["inquiry form", "contact-form"],
			["enquiry form", "contact-form"],
		]) {
			expect(slugs(query)[0], query).toBe(slug);
		}
	});

	it("starts with calm defaults when someone asks for a page transition", () => {
		const loud = new Set(
			searchIndex.flatMap((item) =>
				item.kind === "transition" && item.item.category === "reveal"
					? item.slug
					: [],
			),
		);
		for (const query of [
			"page transition",
			"page transitions",
			"smooth transition between pages",
			"smooth page transition",
		]) {
			const found = slugs(query);
			expect(found.slice(0, 2), query).toEqual(["crossfade", "slide-over"]);
			expect(
				found.slice(0, 3).filter((slug) => loud.has(slug)),
				query,
			).toEqual([]);
		}
	});

	it.each([
		["tabs animation", ["tab-indicator"]],
		["toast animation", ["toast-stacking", "fade-up"]],
		["modal animation", ["scale-in", "container-transform"]],
		["list animation", ["list-add", "reorder", "stagger"]],
		["button turns into check", ["button-loading", "icon-swap"]],
		["number counting up", ["rolling-digits"]],
		["accordion animation", ["expand"]],
		["pop", ["scale-in"]],
		["number ticker", ["rolling-digits"]],
		["scroll reveal", ["fade-up"]],
		["drag to reorder", ["reorder"]],
	])("answers “%s” with a fitting transition near the top", (query, fitting) => {
		const top = search(query).hits.slice(0, 3);
		expect(
			top.some(
				({ item }) => item.kind === "transition" && fitting.includes(item.slug),
			),
			top.map(({ item }) => item.slug).join(),
		).toBe(true);
	});

	it("means the thing by a name that a component and a transition share", () => {
		expect(slugs("bottom sheet").slice(0, 2)).toEqual([
			"drawer",
			"bottom-sheet",
		]);
		expect(slugs("bottom sheet animation")[0]).toBe("bottom-sheet");
	});

	it("does not explain a match on the name itself", () => {
		expect(search("dialog").hits[0].via).toBeUndefined();
	});

	it.each([
		["popup", "dialog"],
		["that popup thing", "dialog"],
		["side panel", "sheet"],
		["tooltip on hover", "tooltip"],
		["pick a date", "date-picker"],
		["on off button", "switch"],
		["on/off", "switch"],
		["swipe between images", "carousel"],
		["bread crumbs", "breadcrumb"],
		["datepicker", "date-picker"],
		["table", "data-table"],
		["header", "navbar"],
		["text on hover", "tooltip"],
		["three dots menu", "dropdown-menu"],
		["photo grid like pinterest", "masonry-grid"],
	])("understands “%s” as %s", (query, slug) => {
		expect(slugs(query)[0]).toBe(slug);
	});

	it("offers both readings of an ambiguous word", () => {
		expect(slugs("dropdown", "component").slice(0, 2).sort()).toEqual([
			"dropdown-menu",
			"select",
		]);
		expect(slugs("slider").slice(0, 2)).toEqual(["slider", "carousel"]);
	});

	it.each([
		["accordian", "accordion"],
		["carosel", "carousel"],
		["dialouge", "dialog"],
		["calender", "calendar"],
		["toogle", "switch"],
		["tabel", "data-table"],
	])("forgives the typo “%s”", (query, slug) => {
		const { corrected, hits } = search(query);
		expect(corrected).toBeTruthy();
		expect(hits[0].item.slug).toBe(slug);
	});

	it("does not correct words that are spelled right", () => {
		for (const word of [
			"modal",
			"popup",
			"dial",
			"caro",
			"transitions",
			"listbox",
			"treeview",
			"menubar",
			"searchbar",
			"bring",
			"trial",
		]) {
			expect(search(word).corrected, word).toBeUndefined();
		}
	});

	it("names real words that have no entry, and the nearest ones", () => {
		expect(slugs("toast")[0]).toBe("toast");
		expect(slugs("stars")[0]).toBe("star-rating");
		expect(slugs("loading circle")[0]).toBe("spinner");
		expect(slugs("three lines menu")[0]).toBe("hamburger-menu");
		expect(search("line plot").missing?.names[0]).toBe("line plot");
		expect(search("modal").missing).toBeUndefined();
	});

	it("matches comparisons through their entries", () => {
		expect(slugs("drawer", "comparison")).toContain("drawer-vs-sheet");
		expect(slugs("difference between drawer and sheet")[0]).toBe(
			"drawer-vs-sheet",
		);
	});

	it("lists a whole kind by its name", () => {
		for (const kind of ["style", "transition", "component"] as const) {
			const all = searchIndex.filter((i) => i.kind === kind);
			expect(slugs(kind)).toEqual(all.map((i) => i.slug));
			expect(slugs(` ${kind}S `)).toHaveLength(all.length);
		}
	});

	it("narrows a kind with another word", () => {
		const fades = slugs("fade transition", "transition");
		expect(fades).toContain("crossfade");
		expect(fades.length).toBeLessThan(15);
	});

	it("finds nothing for words it does not know", () => {
		for (const query of ["zzzz", "zzzz qqqq", "??", "", "  "]) {
			expect(slugs(query), query).toEqual([]);
		}
	});

	it("overlooks a word it does not know next to one it does", () => {
		expect(slugs("sheet zzzz")[0]).toBe("sheet");
		expect(slugs("floofy popup with a dark background")[0]).toBe("dialog");
	});

	it("only refers to entries that exist", () => {
		const known = new Set(searchIndex.map((i) => i.slug));
		const used = [
			...Object.values(describedAs).flatMap(Object.keys),
			...Object.keys(otherNames),
			...missingWords.flatMap((m) => m.near),
		];
		expect(used.filter((slug) => !known.has(slug))).toEqual([]);
	});

	it("says so when nothing comes close", () => {
		expect(search("modal").unsure).toBe(false);
		const sure = Object.values(descriptions).flat();
		const doubted = sure.filter(([query]) => search(query).unsure);
		expect(doubted.length / sure.length).toBeLessThan(0.05);
		for (const query of ["yellow star", "pink fluffy thing", "car on a road"])
			expect(search(query).unsure, query).toBe(true);
	});

	it("does not call a word missing once it has an entry", () => {
		const titles = new Set(searchIndex.map((i) => i.title.toLowerCase()));
		expect(missingWords.filter((m) => titles.has(m.names[0]))).toEqual([]);
	});

	it("answers the suggested mix-ups with the word shown next to them", () => {
		for (const { typed, slug } of mixUps) {
			expect(slugs(typed)[0], typed).toBe(slug);
		}
	});

	it("finds an entry by every name in its article", () => {
		expect(articleNames.length).toBeGreaterThan(250);
		const lost = articleNames.filter(
			({ slug, name, note }) =>
				!ELSEWHERE.test(note) &&
				!EXCEPTIONS.has(name) &&
				!slugs(name).slice(0, 3).includes(slug),
		);
		expect(lost).toEqual([]);
	});

	describe.each(
		Object.entries(descriptions),
	)("understands descriptions of a %s", (kind, cases) => {
		it.each(cases)("%s: %s", (query, slug) => {
			const { hits, missing } = search(query);
			expect(missing).toBeUndefined();
			expect(hits[0].item.slug).toBe(slug);
			if (kind !== "component") expect(hits[0].item.kind).toBe(kind);
		});
	});

	it.each(noEntryYet)("says there is no entry for “%s”", (query, name) => {
		expect(search(query).missing?.names[0]).toBe(name);
	});
});
