# Component to-do list

The dictionary has 261 components, and each is drawn on a page. Nothing on this list is missing any more. What was left out, and why, is [at the end](#left-out-on-purpose).

| Section | Pages | Names on them | Missing |
| --- | --- | --- | --- |
| E-commerce | 6 | 39 | 0 |
| Marketing | 6 | 50 | 0 |
| App UI | 12 | 117 | 0 |
| AI | 2 | 18 | 0 |
| Charts | 5 | 50 | 0 |

A component on pages of two sections counts in both.

## What is drawn

**E-commerce**

- Shop: Announcement Bar, Mega Menu, Breadcrumb, Product Gallery, Product Details Tabs, Product Card, Store Header, Product Search, Buy Box, Star Rating, Color Swatches, Size Selector, Product FAQ
- Browse: Product Filters, Category Grid, Applied Filters, Predictive Search, Product Hotspots
- Products: Product Card, Product Price, Product Quick View, Wishlist Button, Product Recommendations
- Details: Product Gallery, Color Swatches, Product Reviews, Buy Box, Quantity Selector, Add to Cart Button, Trust Badges, Size Guide
- Checkout: Shopping Cart, Mini Cart, Checkout Form, Delivery Options, Promo Code Field, Express Checkout, Payment Form, Order Summary
- Orders: Order Confirmation, Order History, Order Tracker, Invoice

**Marketing**

- Landing: Hero, Stats Section, Testimonials, Pricing Table, Newsletter Signup, Site Header, Logo Cloud, Feature Grid, Marquee, FAQ Section, CTA Section, Footer
- Product: Announcement Bar, Section Header, How It Works Section, Offer Popup, Comparison Table, Device Mockup, Countdown Timer, Case Study Card, Integrations Section, App Download Section
- Blog: Article Header, Pull Quote, Blog Section, Changelog, Table of Contents, Author Card, Back to Top Button, Share Buttons
- Company: Team Section, Project Grid, Cookie Banner, Contact Form, Job Openings, Social Links, Language Switcher
- Gallery: Navigation Bar, Breadcrumb, Toggle Group (Segmented Control), Card, Avatar Group, Slider, Select, Pagination, Logo Cloud
- Layouts: Full-bleed Section, Zigzag Layout, Bento Grid, Split Layout, Masonry Layout

**App UI**

- Actions: Button, Bulk Action Bar, Floating Action Button, Toggle Group (Segmented Control), Split Button, Toolbar, Button Group, Toggle Button, Keyboard Key
- Fields: Rich Text Editor, Prompt Input, Text Field, Tag Input, Search Bar, Phone Input, File Upload, Textarea, Password Field, Input OTP, Number Field, Feedback Form, Inline Edit
- Pickers: Select, Color Picker, Checkbox Group, Combobox (Autocomplete), Radio Cards, Slider, Switch, Radio Group, Transfer List
- Dates: Time Slot Picker, Time Picker, Date Picker, Calendar, Date Input, Time Input
- Navigation: Navigation Bar, Sidebar, Menubar, Wizard, Stepper, Bottom Navigation, Tabs, Command Palette, Breadcrumb, Pagination, Tree View, Hamburger Menu, Navigation Menu
- Overlays: Dialog, Alert Dialog, Hover Card, Dropdown Menu, Sheet, Context Menu, Tooltip, Drawer, Popover, Product Tour, Action Sheet
- Feedback: Alert, Notification Center, Skeleton, Badge, Toast, Progress Bar, Spinner, Empty State
- Errors: Error Page, Field Error, Error State, Offline Banner, Maintenance Page, Crash Screen, Error Summary, Access Denied Message, Session Expired Message
- Data: Data Table, Kanban Board, Event Calendar, Member List, Task List, KPI Card, Onboarding Checklist, Timeline, Description List, List, Leaderboard
- Layout: App Shell, Page Header, Resizable Panels, Accordion, List-Detail Layout, Card, Divider, Scrollbar
- Content: Video Player, Lightbox, Audio Player, Before/After Slider, Reasoning Steps, Node Editor, Image Gallery, Chat, Code Block, Map, Comment Thread, Carousel
- Account: Login Form, Settings Page, Profile Page, Avatar, Avatar Group, Two-Factor Setup, Password Reset, QR Code

**AI**

- Chat: Chat, Reasoning Steps, Tool Call, Prompt Input, Prompt Suggestions, Model Picker, Thinking Indicator, Citation, Approval Card, Voice Input, Response Actions
- Workspace: Artifact Panel, Agent Plan, Question Card, Ghost Text, Diff View, Context Meter, Selection Toolbar

**Charts**

- Trends: Area Chart, Combo Chart, Sparkline, Activity Heatmap, Line Chart, Gantt Chart, Cohort Grid, Stream Graph, Bump Chart, Chart Card, Candlestick Chart, Slope Chart, Uptime Bar
- Compare: Bar Chart, Dot Plot, Radar Chart, Bar List, Heatmap, Waterfall Chart, Lollipop Chart, Bullet Chart, Gauge Chart, Choropleth Map, Bubble Map, Polar Area Chart, Radial Chart, Word Cloud
- Distribution: Histogram, Scatter Plot, Box Plot, Violin Plot, Bubble Chart, Beeswarm Plot, Parallel Coordinates Plot, Population Pyramid
- Shares: Distribution Bar, Pie Chart, Funnel Chart, Donut Chart, Treemap, Stacked Bar Chart, Sunburst Chart, Circle Packing, Waffle Chart
- Diagrams: Org Chart, Venn Diagram, Chord Diagram, Sankey Diagram, Flowchart, Network Graph

## How the list was made

New ones go on boards, not single pages: components of the same kind share a bento grid (see "Boards" in [design.md](../design.md)).

I opened 52 component lists and compared the names in them: 8 about shops, 12 about websites, 25 about apps and 15 about charts (eight of them count in two groups). The order came first from how likely people are to see a component and look for its name, which is a judgement, then from the number of lists that name it and the size of its category on shadcnblocks.com, which has 4,163 blocks in about 140 categories.

**AI** came later, on 31 December 2026, as none of these lists was about AI. I compared the libraries under [Sources](#sources), then counted how many of the 649 shadcn registries that could be read have each component, by its name. Tool Call (79), Approval Card (78), Citation (75), Thinking Indicator (72), Model Picker (58), Voice Input (53), Prompt Suggestions (50) and Response Actions (39) are drawn. The Workspace page followed, more for coding tools and agents: Diff View (66), Context Meter (52), Agent Plan (36), Question Card (31) and Artifact Panel (31). Ghost Text and Selection Toolbar were not counted; they are there as every writing tool with AI has them. Voice Orb (30) is only a search word that leads to Voice Input.

## Names to add to existing entries

Words for things we already have, which are neither in `alsoCalled` nor in `src/lib/search-words.ts` today.

- Accordion (`accordion`): details. Source: Component Gallery, Base UI, GOV.UK.
- Badge (`badge`): status dot, label. Source: Mobbin, Component Gallery.
- Bar Chart (`bar-chart`): grouped bar chart, clustered bar chart. Source: Data Viz Project, Data Visualisation Catalogue, Carbon Charts.
- Carousel (`carousel`): coverflow. Source: shadcnblocks.com.
- Combobox (Autocomplete) (`combobox`): multi-select. Source: Carbon, Mantine, Untitled UI, Component Gallery.
- Date Picker (`date-picker`): range calendar. Source: React Spectrum, HeroUI, Tremor.
- Distribution Bar (`distribution-bar`): proportional meter. Source: Carbon Charts, FT.
- Empty State (`empty-state`): blank slate. Source: Primer.
- Feature Grid (`feature-grid`): services section. Source: shadcnblocks.com.
- Heatmap (`heatmap`): correlogram. Source: From Data to Viz.
- Line Chart (`line-chart`): step chart, stepped line graph. Source: Carbon Charts, Data Viz Project.
- Newsletter Signup (`newsletter-signup`): waitlist form. Source: shadcnblocks.com.
- Sidebar (`sidebar`): navigation rail. Source: Material (Android).
- Toast (`toast`): flag. Source: Ant Design, Atlassian.

"chip" on Badge also fits Applied Filters, and "banner" on Alert also fits Announcement Bar. Both can keep the word.

## Left out on purpose

- **Sign-up Form**: removed. It is a login form with one more field, and the field parts have their own entries.
- **A version of something we have**: date range picker (Date Picker), multi-select (Combobox), listbox (Select), toggletip (Tooltip), collapsible (Accordion), navigation rail (Sidebar), progress ring (Radial Chart), sticky add to cart (Buy Box), product specs (Description List), compare products (Comparison Table), magic link and passkey (Login Form), awards (Logo Cloud), book a call (Time Slot Picker), code terminal (Code Block), sort menu (Select), price range filter (Slider), theme toggle (Switch), user menu (Dropdown Menu), copy button and social login buttons (Button), reading progress (Progress Bar).
- **A version of a chart we have**: grouped, horizontal and 100% stacked bars (Bar Chart, Distribution Bar), stacked area (Area Chart), step and spline lines (Line Chart), strip and dumbbell plots (Dot Plot), alluvial diagram (Sankey Diagram).
- **Not visible, or only a helper**: portal, focus trap, visually hidden text, skip link (you only see it when you press Tab), box, stack, container, aspect ratio, transitions.
- **Too small or too general**: link, label, icon, heading, image, thumbnail. People know these words, and they have no parts to name.
- **Parts of a drawing we have**: legend, axis, chart tooltip, brush and error bars belong in the chart articles. Address fields belong in Checkout Form.
- **A look or an effect, not a component**: border beam, animated text, confetti, patterned backgrounds, shaders, 3D cards. The styles and transitions pages are the place for these.
- **Too rare on the web**: cascader, knob, wheel picker, watermark, pull to refresh, emoji picker, seat map (in none of the lists), Kagi, Renko and Taylor charts.
- **Possible, but not worth a drawing yet**: meter, load more button, event list, splash screen, shipping calculator, returns policy, legal page, API key list, field mapping, usage meter, Marimekko, Pareto, ridgeline and pictogram charts, flow map.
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

**AI (7)**

- [AI Elements](https://github.com/vercel/ai-elements)
- [prompt-kit](https://github.com/ibelick/prompt-kit)
- [Tool UI](https://github.com/assistant-ui/tool-ui)
- [shadcn/ui, chat components](https://ui.shadcn.com/docs/changelog/2026-06-chat-components)
- [affectUI](https://www.affectui.com/)
- [Arc](https://uiarc.dev/)
- [shadcn registry directory](https://ui.shadcn.com/r/registries.json), for the counts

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
