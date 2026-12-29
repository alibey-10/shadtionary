# Component to-do list

The dictionary has 197 components, and each is drawn on a page. 40 are still missing: 28 charts and 12 small ones in App UI. E-commerce and Marketing are done, so Charts come next.

| Section | Pages | Names on them | Missing | First | Next | Later |
| --- | --- | --- | --- | --- | --- | --- |
| E-commerce | 6 | 40 | 0 | 0 | 0 | 0 |
| Marketing | 6 | 50 | 0 | 0 | 0 | 0 |
| App UI | 12 | 103 | 12 | 0 | 0 | 12 |
| Charts | 3 | 22 | 28 | 6 | 11 | 11 |

A component on pages of two sections counts in both.

"First" is what people would be surprised not to find. "Later" can wait for months.

## What is drawn

**E-commerce**

- Shop: Alert, Navigation Menu, Breadcrumb, Carousel, Tabs, Card, Site Header, Search Bar, Star Rating, Radio Group, Toggle Group (Segmented Control), Button, Accordion
- Browse: Filter Panel, Category Grid, Filter Chips, Search Suggestions, Image Hotspots
- Products: Product Card, Price, Quick View, Wishlist Button, Product Recommendations
- Details: Product Gallery, Swatch Picker, Product Reviews, Buy Box, Trust Badges, Size Guide
- Checkout: Shopping Cart, Mini Cart, Checkout Form, Promo Code Field, Express Checkout, Payment Form, Order Summary
- Orders: Order Confirmation, Order History, Order Tracker, Invoice

**Marketing**

- Landing: Hero, Stats Section, Testimonials, Pricing Table, Newsletter Signup, Site Header, Logo Cloud, Feature Grid, Marquee, FAQ Section, CTA Section, Footer
- Product: Announcement Bar, Section Header, How It Works Section, Offer Popup, Comparison Table, Device Mockup, Countdown Timer, Case Study Card, Integrations Section, App Download Section
- Blog: Article Header, Pull Quote, Blog Section, Changelog, Table of Contents, Author Card, Back to Top Button, Share Buttons
- Company: Team Section, Project Grid, Cookie Banner, Contact Form, Job Openings, Social Links, Language Switcher
- Gallery: Navigation Bar, Breadcrumb, Toggle Group (Segmented Control), Card, Avatar Group, Slider, Select, Pagination, Logo Cloud
- Layouts: Full-bleed Section, Zigzag Layout, Bento Grid, Split Layout, Masonry Layout

**App UI**

- Actions: Button, Bulk Action Bar, Floating Action Button, Toggle Group (Segmented Control), Split Button, Toolbar, Button Group, Keyboard Key
- Fields: Rich Text Editor, Prompt Input, Text Field, Tag Input, Search Bar, Phone Input, File Upload, Textarea, Password Field, Input OTP, Number Field
- Pickers: Select, Color Picker, Checkbox Group, Combobox (Autocomplete), Radio Cards, Slider, Switch, Radio Group
- Dates: Time Slot Picker, Time Picker, Date Picker, Calendar, Date Input, Time Input
- Navigation: Navigation Bar, Sidebar, Menubar, Wizard, Stepper, Bottom Navigation, Tabs, Command Palette, Breadcrumb, Pagination, Tree View, Hamburger Menu
- Overlays: Dialog, Alert Dialog, Hover Card, Dropdown Menu, Sheet, Context Menu, Tooltip, Drawer, Popover, Product Tour, Action Sheet
- Feedback: Alert, Notification Center, Skeleton, Badge, Toast, Progress Bar, Spinner, Empty State
- Errors: Error Page, Field Error, Error State, Offline Banner, Maintenance Page, Crash Screen, Error Summary, Access Denied, Session Expired
- Data: Data Table, Kanban Board, Event Calendar, Member List, Task List, KPI Card, Onboarding Checklist, Timeline, Description List, List
- Layout: App Shell, Page Header, Resizable Panels, Accordion, List-Detail Layout, Card, Divider
- Content: Video Player, Lightbox, Audio Player, Before/After Slider, Image Gallery, Chat, Code Block, Map
- Account: Login Form, Settings Page, Profile Page, Avatar, Avatar Group

**Charts**

- Trends: Area Chart, Combo Chart, Sparkline, Activity Heatmap, Line Chart, Gantt Chart, Cohort Grid
- Compare: Bar Chart, Dot Plot, Histogram, Radar Chart, Bar List, Heatmap, Scatter Plot, Waterfall Chart
- Shares: Distribution Bar, Pie Chart, Funnel Chart, Donut Chart, Treemap, Sankey Diagram, Radial Chart

## How to draw the rest

Boards, not single pages: components of the same kind share a bento grid (see "Boards" in [design.md](../design.md)). "Page" after a component is an older suggestion, from before the boards. For Charts, the missing ones fit the three pages there are (Trends, Compare, Shares), plus a page for diagrams.

**How the numbers after each component work.** I opened 52 component lists and compared the names in them: 8 about shops, 12 about websites, 25 about apps and 15 about charts (eight of them count in two groups). "5 of 8 shop" means that five of the eight shop lists name it. A low number does not always mean rare. No app list names a notification center, for example, although many apps have one.

**How the order was chosen.** First by how likely people are to see it and look for its name, which is a judgement, then by the number of sources and the size of the category on shadcnblocks.com. "First" is what people would be surprised not to find. "Later" can wait for months.

**What shadcnblocks.com adds.** It has 4,163 blocks in about 140 categories, with a count for each, so it shows how much of everything a busy library needs. "shadcnblocks: Product Card 28" means 28 blocks in that category. Most small categories hold exactly 10, which looks like the size of one batch, so a 10 only proves that the thing exists. "(component)" means the number comes from its shelf of small components.

The 25 entries marked "added later, not counted" come from that second look. I did not search the 52 lists for them.

## E-commerce

Nothing missing. The 32 components that were listed here are drawn. Five of them are not on an E-commerce page, because they are not only for shops: Number Field (listed as Quantity Selector) and Phone Input are under Fields, Radio Cards under Pickers, and Time Slot Picker under Dates. Offer Popup is a marketing piece, under Product.

## Marketing

Nothing missing.

## App UI

**Later** (12)

- [ ] **Two-Factor Setup** (`two-factor-setup`): scan a code, type six digits, save the backup codes. Also called: 2FA setup, two-step verification, authenticator setup. Page: Account. Seen in: added later, not counted; shadcnblocks: Two Factor 10.
- [ ] **Password Reset** (`password-reset`): "Forgot your password?", then the email, then a new one. Also called: forgot password form, reset password page, account recovery. Page: Account. Seen in: added later, not counted; shadcnblocks: Forgot Password 10, Reset Password 10.
- [ ] **QR Code** (`qr-code`): the square of dots that a phone can read. Also called: quick response code, 2D barcode, scan code. Page: Account. Seen in: 5 of 25 app; shadcnblocks: Qr Code 10 (component).
- [ ] **Reasoning Steps** (`reasoning-steps`): the fold-out that shows what an AI is thinking or doing. Also called: chain of thought, thinking block, agent steps, trace. Page: Content. Seen in: 2 of 25 app.
- [ ] **Comment Thread** (`comment-thread`): comments with replies under them. Also called: comments section, discussion, replies. Page: Content. Seen in: 1 of 25 app.
- [ ] **Node Editor** (`node-editor`): boxes on a canvas that you join with lines to build a workflow. Also called: workflow builder, flow editor, node canvas, automation builder. Page: Content. Seen in: added later, not counted.
- [ ] **Leaderboard** (`leaderboard`): people in order of points, with the top three on a podium. Also called: ranking list, high scores, scoreboard. Page: Data. Seen in: added later, not counted; shadcnblocks: Leaderboard 10.
- [ ] **Feedback Form** (`feedback-form`): five faces or stars and a box for one more sentence. Also called: survey, NPS survey, satisfaction survey, feedback widget. Page: Fields. Seen in: added later, not counted; shadcnblocks: Feedback 10, Survey 10.
- [ ] **Scrollbar** (`scrollbar`): the track and thumb that show where you are. Also called: scroll area, scroll bar, custom scrollbar. Page: Layout. Seen in: 8 of 25 app; shadcnblocks: Scroll Area 10 (component).
- [ ] **Toggle Button** (`toggle-button`): a button that stays pressed, such as Bold. Also called: press button, on/off button. Page: Actions. Seen in: 6 of 25 app; shadcnblocks: Toggle 10 (component).
- [ ] **Inline Edit** (`inline-edit`): text that turns into a field when you click it. Also called: edit in place, editable text, click to edit. Page: Fields. Seen in: 3 of 25 app.
- [ ] **Transfer List** (`transfer-list`): two lists with arrows to move things between them. Also called: dual listbox, pick list, shuttle. Page: Pickers. Seen in: 3 of 25 app.

## Charts

**First** (6)

- [ ] **Stacked Bar Chart** (`stacked-bar-chart`): bars split into colored parts that add up. Also called: stacked column chart, stacked bar graph, segmented bar chart. Page: Shares. Seen in: 7 of 15 chart.
- [ ] **Gauge Chart** (`gauge-chart`): a half circle with a needle, like a speedometer. Also called: gauge, speedometer, dial chart, meter chart. Page: Compare. Seen in: 6 of 15 chart.
- [ ] **Choropleth Map** (`choropleth-map`): a map where each area is colored by its number. Also called: map chart, filled map, shaded map, geo chart. Page: Compare. Seen in: 11 of 15 chart (any map chart counted).
- [ ] **Bubble Chart** (`bubble-chart`): dots on two axes, where the size is a third number. Also called: bubble plot, bubble graph. Page: Compare. Seen in: 10 of 15 chart.
- [ ] **Box Plot** (`box-plot`): a box with a line on each side that sums up many numbers. Also called: boxplot, box-and-whisker plot, whisker chart. Page: Compare. Seen in: 10 of 15 chart.
- [ ] **Candlestick Chart** (`candlestick-chart`): red and green bars with thin lines for stock prices. Also called: candle chart, stock chart, K-line chart. Page: Compare. Seen in: 9 of 15 chart.

**Next** (11)

- [ ] **Chart Card** (`chart-card`): a chart with its title, one big number and a switch for the period. Also called: chart widget, analytics card, chart panel. Page: Trends. Seen in: added later, not counted; shadcnblocks: Chart Card 27.
- [ ] **Bullet Chart** (`bullet-chart`): a bar measured against a target line. Also called: bullet graph, target chart. Page: Compare. Seen in: 5 of 15 chart.
- [ ] **Uptime Bar** (`uptime-bar`): the row of thin green bars on a status page. Also called: status tracker, uptime chart, status page bars, incident history. Page: Trends. Seen in: 1 of 15 chart; shadcnblocks: Uptime 10.
- [ ] **Org Chart** (`org-chart`): boxes and lines that show who works for whom. Also called: organization chart, tree diagram, hierarchy chart. Page: Diagrams (new). Seen in: 9 of 15 chart (tree diagrams counted too).
- [ ] **Network Graph** (`network-graph`): dots joined by lines. Also called: network diagram, node-link diagram, force-directed graph, node graph. Page: Diagrams (new). Seen in: 8 of 15 chart.
- [ ] **Sunburst Chart** (`sunburst-chart`): rings around rings, each one splitting the one inside it. Also called: sunburst diagram, multi-level pie chart, radial treemap. Page: Shares. Seen in: 7 of 15 chart.
- [ ] **Lollipop Chart** (`lollipop-chart`): thin lines with a dot at the end, in place of bars. Also called: lollipop graph, lollipop plot. Page: Compare. Seen in: 6 of 15 chart.
- [ ] **Waffle Chart** (`waffle-chart`): 100 small squares, some of them colored in. Also called: square pie chart, dot matrix chart, grid plot, icon array. Page: Shares. Seen in: 6 of 15 chart (dot matrix charts counted too).
- [ ] **Word Cloud** (`word-cloud`): words in different sizes, the common ones biggest. Also called: tag cloud, wordle, text cloud. Page: Shares. Seen in: 5 of 15 chart.
- [ ] **Slope Chart** (`slope-chart`): two columns of points joined by lines: before and after. Also called: slope graph, before-and-after chart. Page: Compare. Seen in: 2 of 15 chart.
- [ ] **Flowchart** (`flowchart`): steps and decisions joined by arrows. Also called: flow chart, process diagram, workflow diagram, process map. Page: Diagrams (new). Seen in: 2 of 15 chart.

**Later** (11)

- [ ] **Parallel Coordinates Plot** (`parallel-coordinates`): many upright axes with one line for each item. Also called: parallel plot, parallel axes chart. Page: Compare. Seen in: 8 of 15 chart.
- [ ] **Stream Graph** (`stream-graph`): wavy bands around a middle line. Also called: streamgraph, theme river, stream chart. Page: Trends. Seen in: 7 of 15 chart.
- [ ] **Chord Diagram** (`chord-diagram`): a circle with ribbons between its parts. Also called: chord chart, dependency wheel. Page: Diagrams (new). Seen in: 7 of 15 chart.
- [ ] **Circle Packing** (`circle-packing`): circles inside circles. Also called: packed circles, circle pack, packed bubble chart. Page: Shares. Seen in: 6 of 15 chart.
- [ ] **Bubble Map** (`bubble-map`): a map with bigger and smaller dots. Also called: proportional symbol map, dot size map. Page: Compare. Seen in: 6 of 15 chart.
- [ ] **Venn Diagram** (`venn-diagram`): circles that overlap where things are shared. Also called: Euler diagram, set diagram, overlapping circles. Page: Diagrams (new). Seen in: 5 of 15 chart.
- [ ] **Polar Area Chart** (`polar-area-chart`): slices with the same angle but different lengths. Also called: rose chart, Nightingale chart, coxcomb chart. Page: Compare. Seen in: 4 of 15 chart.
- [ ] **Population Pyramid** (`population-pyramid`): bars to the left and right of one middle line. Also called: butterfly chart, age pyramid, mirrored bar chart. Page: Shares. Seen in: 5 of 15 chart.
- [ ] **Violin Plot** (`violin-plot`): a rounded shape that is wide where most numbers are. Also called: violin chart, violin graph. Page: Compare. Seen in: 4 of 15 chart.
- [ ] **Beeswarm Plot** (`beeswarm-plot`): a dot for each item, pushed aside so none overlap. Also called: swarm plot, bee swarm chart. Page: Compare. Seen in: 4 of 15 chart.
- [ ] **Bump Chart** (`bump-chart`): lines that cross as the ranking changes. Also called: rank chart, ranking chart, position chart. Page: Trends. Seen in: 2 of 15 chart.

## Names to add to existing entries

These are words for things we already have. The search reads `alsoCalled`, and none of these are in it today. Some are in the text of the article, but the search does not read that.

- Accordion (`accordion`): collapsible, disclosure, details. Source: Component Gallery, Base UI, GOV.UK.
- Alert (`alert`): message bar, inline alert. Source: Fluent 2, React Spectrum.
- Area Chart (`area-chart`): stacked area chart. Source: Data Viz Project, Data Visualisation Catalogue.
- Badge (`badge`): status dot, label. Source: Mobbin, Component Gallery.
- Bar Chart (`bar-chart`): grouped bar chart, clustered bar chart, horizontal bar chart. Source: Data Viz Project, Data Visualisation Catalogue, Carbon Charts.
- Carousel (`carousel`): coverflow. Source: shadcnblocks.com.
- Combobox (Autocomplete) (`combobox`): multi-select, autosuggest. Source: Carbon, Mantine, Untitled UI, Component Gallery.
- Date Picker (`date-picker`): date range picker, range calendar. Source: React Spectrum, HeroUI, Tremor.
- Distribution Bar (`distribution-bar`): proportional meter, 100% stacked bar. Source: Carbon Charts, FT.
- Dot Plot (`dot-plot`): strip plot. Source: Data Viz Project, FT.
- Empty State (`empty-state`): blank slate. Source: Primer.
- Feature Grid (`feature-grid`): services section. Source: shadcnblocks.com.
- Heatmap (`heatmap`): correlation matrix, correlogram. Source: From Data to Viz.
- Line Chart (`line-chart`): step chart, stepped line graph. Source: Carbon Charts, Data Viz Project.
- Logo Cloud (`logo-cloud`): as seen in. Source: shadcnblocks.com.
- Newsletter Signup (`newsletter-signup`): waitlist form. Source: shadcnblocks.com.
- Radial Chart (`radial-chart`): progress ring, circular progress. Source: Mantine, Chakra UI, daisyUI, HeroUI.
- Sankey Diagram (`sankey-diagram`): alluvial diagram. Source: Data Viz Project, Carbon Charts.
- Select (`select`): picker, listbox. Source: React Spectrum, Base UI, NN/g.
- Sidebar (`sidebar`): navigation rail, navigation drawer. Source: Material (Android).
- Site Header (`site-header`): app bar. Source: MUI, Material (Android).
- Spinner (`spinner`): activity indicator. Source: NN/g.
- Toast (`toast`): notification, flag. Source: Ant Design, Atlassian.
- Tooltip (`tooltip`): toggletip. Source: Carbon, Chakra UI, Component Gallery.
- Wizard (`wizard`): onboarding flow. Source: Relume (as "Onboarding Forms").

Some names should still move:

- "stat cards" from Stats Section to KPI Card.
- "chip" on Badge also fits Filter Chips, and "banner" on Alert also fits Announcement Bar. Both can keep the word.

Two articles already point at a missing entry in words, and can link to it once it is written: Radial Chart (Gauge Chart) and Scatter Plot (Bubble Chart).

## Left out on purpose

- **Sign-up Form**: removed. It is a login form with one more field, and the field parts have their own entries.
- **A version of something we have**: date range picker (Date Picker), multi-select (Combobox), listbox (Select), toggletip (Tooltip), collapsible (Accordion), navigation rail (Sidebar), progress ring (Radial Chart), sticky add to cart (Buy Box), product specs (Description List), compare products (Comparison Table), magic link and passkey (Login Form), awards (Logo Cloud), book a call (Time Slot Picker), code terminal (Code Block), sort menu (Select), price range filter (Slider), theme toggle (Switch), user menu (Dropdown Menu), copy button and social login buttons (Button), reading progress (Progress Bar).
- **A version of a chart we have**: grouped, horizontal and 100% stacked bars (Bar Chart, Distribution Bar), stacked area (Area Chart), step and spline lines (Line Chart), strip and dumbbell plots (Dot Plot), alluvial diagram (Sankey Diagram).
- **Not visible, or only a helper**: portal, focus trap, visually hidden text, skip link (you only see it when you press Tab), box, stack, container, aspect ratio, transitions.
- **Too small or too general**: link, label, icon, heading, image, thumbnail. People know these words, and they have no parts to name.
- **Parts of a drawing we have**: legend, axis, chart tooltip, brush and error bars belong in the chart articles. Address fields and delivery options belong in Checkout Form and Radio Cards.
- **A look or an effect, not a component**: border beam, animated text, confetti, patterned backgrounds, shaders, 3D cards. The styles and transitions pages are the place for these.
- **Too rare on the web**: cascader, knob, wheel picker, watermark, pull to refresh, emoji picker, seat map (in none of the lists), Kagi, Renko and Taylor charts.
- **Possible, but not worth a drawing yet**: meter, load more button, event list, tag cloud, splash screen, shipping calculator, returns policy, legal page, API key list, field mapping, usage meter, Marimekko, Pareto, ridgeline and pictogram charts, flow map.
- **A trick, not a component**: "Someone in Paris just bought this" popups. shadcnblocks.com has 10 of them.

## Sources

**Shop (8)**

- [Baymard, page types with design examples](https://baymard.com/ecommerce-design-examples)
- [Shopify Dawn, theme sections and snippets](https://github.com/Shopify/dawn)
- [Shopify Horizon, theme sections and blocks](https://github.com/Shopify/horizon)
- [WooCommerce, blocks reference](https://developer.woocommerce.com/docs/block-development/reference/block-references/)
- [Storefront UI, blocks](https://docs.storefrontui.io/v2/react/blocks)
- [HyperUI, marketing and shop collections](https://github.com/markmead/hyperui/tree/main/src/content/collection/marketing)
- [Relume, components](https://www.relume.ai/components)
- [Shopify checkout components](https://shopify.dev/docs/api/checkout-ui-extensions/latest/web-components)

**Website (12)**

- Relume, HyperUI, Dawn and Horizon, as above
- [Untitled UI](https://www.untitledui.com/react/components)
- [WordPress, blocks list](https://wordpress.org/documentation/article/blocks-list/)
- [Squarespace, blocks](https://support.squarespace.com/hc/en-us/articles/206543757-Add-content-to-your-site-with-blocks)
- [Bootstrap, examples](https://getbootstrap.com/docs/5.3/examples/)
- [Flowbite, docs in its repository](https://github.com/themesberg/flowbite/tree/main/content)
- [daisyUI](https://daisyui.com/components/)
- [Preline](https://preline.co/docs/)
- [Magic UI](https://magicui.design/docs/components)

**App (25)**

- Untitled UI, Flowbite, daisyUI and Preline, as above
- [shadcn/ui](https://ui.shadcn.com/docs/components)
- [Material UI](https://mui.com/material-ui/all-components/)
- [Ant Design](https://ant.design/components/overview/)
- [Shopify Polaris](https://shopify.dev/docs/api/app-home/latest/web-components)
- [Base UI](https://base-ui.com/react/overview/quick-start)
- [The Component Gallery](https://component.gallery/components/)
- [Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/overview/components)
- [HeroUI](https://heroui.com/en/docs/react/components)
- [Mantine](https://mantine.dev/core/package/)
- [Chakra UI](https://chakra-ui.com/docs/components/concepts/overview)
- [GOV.UK Design System](https://design-system.service.gov.uk/components/)
- [Primer](https://primer.style/product/components/)
- [React Spectrum](https://react-spectrum.adobe.com/getting-started)
- [Atlassian](https://atlassian.design/components)
- [Fluent 2](https://fluent2.microsoft.design/components/web/react)
- [PrimeReact](https://primereact.dev/docs/styled/components/button)
- [Material components on Android](https://developer.android.com/develop/ui/compose/components)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/components)
- [Mobbin, glossary](https://mobbin.com/glossary)
- [Nielsen Norman Group, glossary](https://www.nngroup.com/articles/ui-elements-glossary/)
- [HyperUI, application collections](https://github.com/markmead/hyperui/tree/main/src/content/collection/application)

**Chart (15)**

- [Data Viz Project](https://datavizproject.com/)
- [The Data Visualisation Catalogue](https://datavizcatalogue.com/)
- [From Data to Viz](https://www.data-to-viz.com/)
- [Financial Times, Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/tree/main/visual-vocabulary)
- [Observable Plot, docs in its repository](https://github.com/observablehq/plot/tree/main/docs/marks)
- [Recharts](https://recharts.github.io/en-US/api/)
- [Apache ECharts, chart types in its repository](https://github.com/apache/echarts/tree/master/src/chart)
- [MUI X Charts](https://mui.com/x/react-charts/)
- [Carbon Charts](https://www.carbondesignsystem.com/building-blocks/data-visualization/overview)
- [Google Charts](https://developers.google.com/chart/interactive/docs/gallery)
- [Highcharts](https://www.highcharts.com/docs/chart-and-series-types/chart-types)
- [nivo](https://nivo.rocks/components/)
- [shadcn charts](https://ui.shadcn.com/charts/area)
- [Chart.js, docs in its repository](https://github.com/chartjs/Chart.js/tree/master/docs/charts)
- [Tremor](https://www.tremor.so/docs/getting-started/installation)

**Read, but not counted**

- [shadcnblocks.com, blocks](https://www.shadcnblocks.com/blocks)
- [shadcnblocks.com, components](https://www.shadcnblocks.com/components)
- [shadcnblocks.com, pages](https://www.shadcnblocks.com/pages)
- [shadcnblocks.com, admin kit](https://www.shadcnblocks.com/admin-dashboard)
- [Baymard on product pages](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux)
- [Baymard on checkout](https://baymard.com/research-articles/current-state-of-checkout-ux)
- [Baymard on product lists and filters](https://baymard.com/research-articles/current-state-product-list-and-filtering)
- [Baymard on filter bars](https://baymard.com/research-articles/horizontal-filtering-sorting-design)
- [Baymard on home and category pages](https://baymard.com/research-articles/ecommerce-navigation-best-practice)
- [Nielsen Norman Group on carts](https://www.nngroup.com/articles/shopping-cart/)
- [shadcn/ui blocks](https://ui.shadcn.com/blocks)
- [Tremor Tracker](https://www.tremor.so/docs/visualizations/tracker)

Opened on 28 December 2026. Not used: Tailwind Plus (asks for a login), and the websites of Flowbite, Observable and Webflow Help, which refuse automated reading. For Flowbite and Observable Plot I read the docs in their public repositories instead. shadcnblocks.com was read in a normal browser: the names, counts and short descriptions, not the code.
