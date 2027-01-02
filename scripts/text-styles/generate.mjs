/*
 * Draws the samples of the text styles: `src/components/text-styles/samples/{slug}.svg`.
 * Takes letter outlines from open fonts on Google Fonts,
 * so the page itself loads none of them.
 *
 *   cd scripts/text-styles && bun install
 *   bun run generate              all of them
 *   bun run generate drip chalk   only these
 *
 * Colors are variables that text-gallery.css sets for light and dark:
 *   --t-ink, --t-paper   what is written, and the page under it
 *   --t-a, --t-a-dark, --t-a-pale   the one accent
 *   --t-soft             the one gray
 *   --t-board, --t-rim   dark panels, dark in both themes, and their edge
 *   --t-muted, --t-lead  small gray text, and graphite
 *   --t-plate            the second color of a print that went wrong
 *   --t-mix, --t-end     the middle and the end of a gradient that starts at --t-ink
 *   --t-shine, --t-glare light on ink, and on ribbed glass
 * What has to stay dark or light in both themes (shadows, a scene, chrome) has
 * a color of its own and not --t-ink, which turns light on a dark page.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import paper from "paper/dist/paper-core.js";

paper.setup(new paper.Size(240, 120));
const OUT = new URL("../../src/components/text-styles/samples/", import.meta.url);
const W = 240;
const H = 120;
const K = "#171611";
const INK = "var(--t-ink)";
const PAPER = "var(--t-paper)";
const A = "var(--t-a)";
const AD = "var(--t-a-dark)";
const AP = "var(--t-a-pale)";
const SOFT = "var(--t-soft)";
const BOARD = "var(--t-board)";

// Letters -------------------------------------------------------------------
const FONTS = {
	sans: "Archivo:wght@800",
	semi: "Archivo:wght@600",
	thin: "Archivo:wght@200",
	tall: "Anton",
	round: "Bagel+Fat+One",
	script: "Pacifico",
	black: "UnifrakturCook:wght@700",
	slab: "Alfa+Slab+One",
	serif: "Instrument+Serif",
	italic: "Instrument+Serif:ital@1",
	mono: "Geist+Mono:wght@500",
	fat: "Abril+Fatface",
	heavy: "Archivo:wdth,wght@100,900",
	dense: "Archivo:wdth,wght@80,900",
	wide: "Archivo:wdth,wght@125,900",
	stencil: "Saira+Stencil+One",
	neon: "Tilt+Neon",
	hand: "Londrina+Solid:wght@900",
	marker: "Permanent+Marker",
	didone: "DM+Serif+Display",
	code: "Geist+Mono:wght@700",
};
const fonts = {};
for (const [name, family] of Object.entries(FONTS)) {
	const css = await (
		await fetch(
			`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent("WORDNEnew ord.:-=+*%#@")}`,
		)
	).text();
	const url = /url\(([^)]+)\)/.exec(css)?.[1];
	if (!url) throw new Error(`No font for ${family}`);
	fonts[name] = opentype.parse(await (await fetch(url)).arrayBuffer());
}

const n = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
/** Path data, rounded and short. */
const short = (d) =>
	d
		.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (v) => ` ${n(Number(v))}`)
		.replace(/\s*,\s*/g, " ")
		.replace(/([a-z])\s+/gi, "$1")
		.replace(/\s+([a-z])/gi, "$1")
		.replace(/\s+-/g, "-")
		.replace(/\s+/g, " ")
		.trim();

/**
 * Letters on one line: `w` wide or `h` high (that of the capitals), around
 * `cx`, `cy`. Overlapping strokes inside a letter are joined.
 */
function word(
	text = "WORD",
	{ font = "sans", w, h, track = -0.02, cx = 120, cy = 60 } = {},
) {
	const size = 100;
	const glyphs = [];
	let x = 0;
	const f = fonts[font];
	const list = f.stringToGlyphs(text);
	list.forEach((glyph, i) => {
		if (i) x += (f.getKerningValue(list[i - 1], glyph) / f.unitsPerEm) * size;
		const d = glyph.getPath(x, 0, size).toPathData(3);
		x += (glyph.advanceWidth / f.unitsPerEm) * size + track * size;
		if (!d) return;
		const raw = new paper.CompoundPath(d);
		raw.fillRule = "nonzero";
		glyphs.push(raw.unite());
	});
	const all = new paper.Group(glyphs);
	const s = w ? w / all.bounds.width : h / all.bounds.height;
	all.scale(s, new paper.Point(0, 0));
	all.translate(new paper.Point(cx, cy).subtract(all.bounds.center));
	return make(glyphs);
}
const make = (glyphs) => {
	const d = short(glyphs.map((g) => g.pathData).join(""));
	const b = glyphs.reduce((r, g) => r.unite(g.bounds), glyphs[0].bounds);
	return { glyphs, d, b };
};
/** The same letters with every point moved by `move`. */
function bend({ glyphs }, move, step = 2.5) {
	return make(
		glyphs.map((g) => {
			const out = new paper.CompoundPath("");
			for (const c of g.children ?? [g]) {
				const pts = [];
				for (const curve of c.curves) {
					const k = Math.max(1, Math.ceil(curve.length / step));
					for (let i = 0; i < k; i++) {
						const p = curve.getPointAtTime(i / k);
						pts.push(new paper.Point(...move(p.x, p.y)));
					}
				}
				const path = new paper.Path({ segments: pts, closed: true });
				out.addChild(path);
			}
			return out;
		}),
	);
}
let seed = 1;
/** The same numbers every time, so a new run changes nothing by itself. */
const rnd = (a = 0, b = 1) => {
	seed = (seed * 16807) % 2147483647;
	return a + ((seed - 1) / 2147483646) * (b - a);
};

// Small helpers for markup ----------------------------------------------------
const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
const fill = (c) => `fill="${c}"`;
const line = (c, w, more = "") =>
	`fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}`;
const board = (x = 24, y = 24, w = 192, h = 72, r = 8) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${BOARD}" stroke="var(--t-rim)"/>`;
const grad = (id, stops, dir = 'x2="0" y2="1"') =>
	`<linearGradient id="${id}" ${dir}>${stops
		.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
		.join("")}</linearGradient>`;
const defs = (s) => `<defs>${s}</defs>`;
const filter = (id, body) =>
	`<filter id="${id}" x="-20%" y="-40%" width="140%" height="180%" color-interpolation-filters="sRGB">${body}</filter>`;
const clip = (id, d) => `<clipPath id="${id}">${path(d)}</clipPath>`;

/** One plain word and the one that the style is about: "One word". */
function pair({ second = "sans", gap = 9, h = 24, scale = 1, dy = 0, track } = {}) {
	const one = word("One", { h, track: -0.03 });
	const two = word("word", { font: second, h: h * scale, track: track ?? -0.03 });
	const total = one.b.width + gap + two.b.width;
	const place = (o, x, base) => {
		for (const g of o.glyphs)
			g.translate(new paper.Point(x - o.b.left, base - o.b.bottom));
		return make(o.glyphs);
	};
	const left = 120 - total / 2;
	const a = place(one, left, 72);
	return { one: a, two: place(two, left + a.b.width + gap, 72 + dy) };
}

/**
 * A crisp light along the upper left edges, inside the shape `from`. Blurred and
 * cut off instead of feMorphology, which takes Safari a quarter of a second.
 */
const shine = (from, inset, color, dx = 1.3, dy = 1.9) =>
	`<feGaussianBlur in="${from}" stdDeviation="${inset}"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 14 -11.5" result="e"/><feOffset in="e" dx="${dx}" dy="${dy}" result="f"/><feComposite in="e" in2="f" operator="out"/><feGaussianBlur stdDeviation=".45"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.8 -.25" result="g"/><feFlood flood-color="${color}"/><feComposite in2="g" operator="in" result="shine"/>`;

/**
 * Block letters with straight ends, for signs: their shape, the line along the
 * middle of every stroke, and bulbs on that line, `step` apart.
 */
function signs(width, step) {
	const P = paper.Path;
	const bar = (x, x2, y = 0, y2 = 72, w = 17) =>
		new P({ segments: [[x, y], [x + w, y], [x2 + w, y2], [x2, y2]], closed: true });
	const bowl = (x, y, w, h, r, left = 0) => {
		const p = new paper.CompoundPath(
			`M${x + left} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + left}${left ? `A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + left} ${y}` : ""}Z`,
		);
		return p;
	};
	const join = (...list) => list.reduce((a, b) => a.unite(b));
	const [o, r, d] = [82, 136, 190];
	const letters = [
		join(bar(0, 14), bar(28, 14), bar(28, 42), bar(56, 42)),
		bowl(o, 0, 48, 72, 22, 22).subtract(bowl(o + 16, 16, 16, 40, 7, 7)),
		join(bowl(r, 0, 46, 45, 21), bar(r, r), bar(r + 14, r + 31, 38)).subtract(bowl(r + 16, 15, 14, 15, 6)),
		bowl(d, 0, 48, 72, 22).subtract(bowl(d + 16, 16, 16, 40, 7)),
	];
	const mids = [
		`M9.5 7L22.5 63L36.5 10L50.5 63L63.5 7`,
		`M${o + 22} 8H${o + 26}A14 14 0 0 1 ${o + 40} 22V50A14 14 0 0 1 ${o + 26} 64H${o + 22}A14 14 0 0 1 ${o + 8} 50V22A14 14 0 0 1 ${o + 22} 8Z`,
		`M${r + 8} 65V7.5H${r + 24}A14 15 0 0 1 ${r + 24} 37.5H${r + 8}M${r + 25} 41L${r + 36.5} 65`,
		`M${d + 8} 8H${d + 26}A14 14 0 0 1 ${d + 40} 22V50A14 14 0 0 1 ${d + 26} 64H${d + 8}Z`,
	].map((x) => new paper.CompoundPath(x.replace(/\.5/g, ".5")));
	const k = width / 238;
	const at = new paper.Matrix(k, 0, 0, k, 120 - width / 2, 60 - 36 * k);
	for (const x of [...letters, ...mids]) x.transform(at);
	const bulbs = [];
	if (step)
		for (const m of mids)
			for (const c of m.children ?? [m]) {
				// one on every corner and the rest evenly between them
				const stops = [0, ...c.segments.filter((s) => s.previous && !s.isSmooth()).map((s) => s.location.offset), c.length];
				const list = [...new Set(stops)].sort((a, b) => a - b);
				list.slice(1).forEach((end, i) => {
					const from = list[i];
					const count = Math.max(1, Math.round((end - from) / step));
					for (let j = 0; j <= count; j++) {
						const p = c.getPointAt(from + ((end - from) * j) / count);
						if (!bulbs.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < step * 0.62)) bulbs.push([p.x, p.y]);
					}
				});
			}
	const join2 = (list) => short(list.map((x) => x.pathData).join(""));
	return { shape: join2(letters), mid: join2(mids), bulbs };
}

// Letters in squares: thick ones for pixel type, thin ones for the lights.
const BLOCKS = {
	W: ["##....##", "##....##", "##....##", "##.##.##", "##.##.##", "########", "###..###", "##....##"],
	O: [".#####.", "#######", "##...##", "##...##", "##...##", "##...##", "#######", ".#####."],
	R: ["######.", "#######", "##...##", "##..###", "######.", "#####..", "##.###.", "##..###"],
	D: ["#####..", "######.", "##..###", "##...##", "##...##", "##..###", "######.", "#####.."],
};
const BITS = {
	W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
	O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
	R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
	D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
};
const cells = [..."WORD"].flatMap((c, i) =>
	BITS[c].flatMap((row, y) =>
		[...row].flatMap((on, x) => (on === "1" ? [[i * 6 + x, y]] : [])),
	),
);

// The styles ------------------------------------------------------------------
const STYLES = {
	"gradient-text"() {
		const t = word("WORD", { font: "heavy", w: 186 });
		return `${defs(grad("g", [[0.02, INK], [0.36, "var(--t-mix)"], [0.66, A], [1, "var(--t-end)"]], 'y1=".2" y2=".8"'))}${path(t.d, 'fill="url(#g)"')}`;
	},
	"serif-accent"() {
		const { one, two } = pair({ second: "italic", h: 31, scale: 1.06, gap: 9, track: -0.01 });
		return path(one.d, fill(INK)) + path(two.d, fill(A));
	},
	"two-tone-headline"() {
		const { one, two } = pair({ h: 31 });
		return path(one.d, fill(INK)) + path(two.d, fill(SOFT));
	},
	"tight-grotesk"() {
		return path(word("Word", { w: 168, track: -0.085 }).d, fill(INK));
	},
	"silver-fade"() {
		const t = word("Word", { font: "semi", w: 138, track: -0.045 });
		return `${defs(grad("g", [[0.1, "#fff"], [0.45, "#edeae0"], [1, "#6b685f"]]) + '<radialGradient id="l" cx=".5" cy="0" r=".7"><stop stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>')}${board()}<rect x="24" y="24" width="192" height="72" rx="8" fill="url(#l)"/>${path(t.d, 'fill="url(#g)"')}`;
	},
	"editorial-serif"() {
		return path(word("Word", { font: "serif", w: 152, track: -0.03 }).d, fill(INK));
	},
	"highlighted-text"() {
		const { one, two } = pair({ h: 29, gap: 13 });
		const { left, top, width, height } = two.b;
		return `<path fill="${AP}" d="M${n(left - 6)} ${n(top - 5)}h${n(width + 12)}v${n(height + 10)}h-${n(width + 12)}z"/>${path(one.d, fill(INK))}${path(two.d, fill(K))}`;
	},
	"mono-label"() {
		const t = word("ONE WORD", { font: "mono", w: 132, track: 0.07, cx: 130 });
		const { left, center, height } = t.b;
		const s = height * 0.6;
		return `<path fill="var(--t-muted)" d="M${n(left - s - 9)} ${n(center.y - s / 2)}h${n(s)}v${n(s)}h-${n(s)}z"/>${path(t.d, fill("var(--t-muted)"))}`;
	},
	"hand-drawn-underline"() {
		const { one, two } = pair({ h: 31, gap: 10 });
		const { left: l, right: r, bottom: b } = two.b;
		const w = r - l;
		const at = (x, y) => `${n(l + x * w)} ${n(b + y)}`;
		return `${path(one.d, fill(INK))}${path(two.d, fill(INK))}<path fill="${A}" d="M${at(-0.03, 11.5)}C${at(0.2, 6.5)} ${at(0.62, 4.2)} ${at(1.04, 5.4)}C${at(1.05, 5.5)} ${at(1.05, 6.1)} ${at(1.03, 6.2)}C${at(0.78, 7)} ${at(0.5, 8.8)} ${at(0.3, 11.2)}C${at(0.5, 10.4)} ${at(0.68, 10.2)} ${at(0.84, 10.8)}C${at(0.86, 10.9)} ${at(0.86, 11.6)} ${at(0.84, 11.7)}C${at(0.6, 12.2)} ${at(0.36, 13.6)} ${at(0.13, 16.6)}C${at(0.1, 16.9)} ${at(0.09, 16.1)} ${at(0.11, 15.6)}C${at(0.17, 14)} ${at(0.24, 12.3)} ${at(0.33, 10.9)}C${at(0.2, 12)} ${at(0.08, 13.3)} ${at(-0.02, 14.2)}C${at(-0.05, 14.3)} ${at(-0.06, 12.4)} ${at(-0.03, 11.5)}z"/>`;
	},
	"inline-image"() {
		const { one, two } = pair({ h: 27, gap: 62 });
		const { top: y, right } = one.b;
		const x = right + 8;
		const at = (dx, dy) => `${n(x + dx)} ${n(y + dy)}`;
		return `${defs(`<clipPath id="c"><rect x="${n(x)}" y="${n(y)}" width="46" height="27" rx="13.5"/></clipPath>${grad("s", [[0, AP], [1, A]])}`)}${path(one.d, fill(INK))}${path(two.d, fill(INK))}<g clip-path="url(#c)"><path fill="url(#s)" d="M${at(0, 0)}h46v27h-46z"/><circle cx="${n(x + 32)}" cy="${n(y + 9)}" r="4.5" fill="#fff"/><path fill="${AD}" d="M${at(-2, 20)}c10-9 17-8 25-2s16 4 28-4v20h-53z"/><path fill="${K}" d="M${at(-2, 25)}c14-5 26 1 52-3v12h-52z"/></g>`;
	},
	"light-display"() {
		return path(word("Word", { font: "thin", w: 164, track: -0.03 }).d, fill(INK));
	},
	"giant-wordmark"() {
		const t = word("Word", { w: 168, track: -0.05 });
		const g = make(t.glyphs.map((x) => (x.translate(new paper.Point(0, 72 - t.b.top)), x)));
		return `${defs(`<clipPath id="c"><rect x="28" y="16" width="184" height="88" rx="7"/></clipPath>`)}<g clip-path="url(#c)">${path(g.d, fill(INK))}</g><path ${line(SOFT, 3, 'opacity=".45"')} d="M42 30h22M42 38h34M42 46h27M150 30h20M150 38h30"/><rect x="28" y="16" width="184" height="88" rx="7" ${line(SOFT, 1)}/>`;
	},
	"pixel-type"() {
		const s = 5;
		const list = [..."WORD"].reduce(
			(r, c) => {
				BLOCKS[c].forEach((row, y) => {
					[...row].forEach((on, x) => on === "#" && r.out.push([r.x + x, y]));
				});
				r.x += BLOCKS[c][0].length + 2;
				return r;
			},
			{ x: 0, out: [] },
		);
		const x0 = Math.round(120 - ((list.x - 1) * s) / 2);
		const at = ([x, y], k = 0) => `M${x0 + (x + k) * s} ${37 + (y + k) * s}h${s}v${s}h-${s}z`;
		return `<g shape-rendering="crispEdges">${path(list.out.map((c) => at(c, 1)).join(""), fill(A))}${path(list.out.map((c) => at(c)).join(""), fill(INK))}</g>`;
	},
	"outline-text"() {
		const { one, two } = pair({ h: 31, gap: 11, track: 0 });
		return path(one.d, fill(INK)) + path(two.d, line(INK, 1.5));
	},
	"image-filled-text"() {
		const t = word("WORD", { font: "dense", w: 204, track: -0.015 });
		const { top: y, height: h } = t.b;
		const at = (k) => n(y + h * k);
		const glowR = n(Math.min(42, Math.max(22, h * 0.55)));
		const ridge = (pts) => `M14 ${pts.map(([x, k], i) => `${i ? "L" : ""}${i ? x : ""}${i ? " " : ""}${at(k)}`).join("")}L226 120L14 120z`;
		const wave = [0.8, 0.87, 0.94].map((k, i) => `M${116 + i * 6} ${at(k)}h${50 - i * 12}`).join("");
		return `${defs(
			clip("c", t.d) +
				grad(
					"s",
					[
						[0, "#4c1400"],
						[0.45, "#a82f00"],
						[0.82, A],
						[1, "#e08256"],
					],
					`gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${at(0)}" y2="${at(0.72)}"`,
				) +
				`<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="140" cy="${at(0.56)}" r="${glowR}"><stop offset="0" stop-color="#eba37c" stop-opacity="0.82"/><stop offset="0.48" stop-color="#e27948" stop-opacity="0.42"/><stop offset="1" stop-color="#e27948" stop-opacity="0"/></radialGradient>`,
		)}<g clip-path="url(#c)"><path fill="url(#s)" d="M0 0h240v120H0z"/><rect x="0" y="0" width="${W}" height="${H}" fill="url(#g)"/><path fill="#b8491f" d="${ridge([[14, 0.58], [34, 0.42], [52, 0.56], [74, 0.38], [98, 0.62], [140, 0.64], [166, 0.4], [184, 0.52], [204, 0.36], [226, 0.55]])}"/><path fill="${AD}" d="${ridge([[14, 0.52], [30, 0.62], [48, 0.55], [84, 0.74], [150, 0.74], [178, 0.56], [196, 0.66], [226, 0.5]])}"/><path fill="#4d1600" d="M0 ${at(0.74)}h240v60H0z"/><path ${line("#d97b4e", 1.4)} opacity="0.78" d="${wave}"/><path fill="#2d0b02" d="M0 ${at(0.84)}c40-3 66 2 82 20H0zM240 ${at(0.8)}c-40-2-70 6-84 24h84z"/></g>`;
	},
	"pill-word"() {
		const { one, two } = pair({ h: 27, gap: 18 });
		const { left, width } = two.b;
		return `<rect x="${n(left - 12)}" y="40.5" width="${n(width + 24)}" height="41" rx="20.5" fill="${A}"/>${path(one.d, fill(INK))}${path(two.d, fill("#fff"))}`;
	},
	"chrome-text"() {
		const t = word("WORD", { font: "wide", w: 206, track: 0.005 });
		const { top: y, height: h } = t.b;
		const at = (k) => n(y + h * k);
		const box = `gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${at(0)}" y2="${at(1)}"`;
		let wave = `M10 ${at(0.52)}`;
		for (let x = 10; x < 230; x += 22) wave += `q5.5-${x % 4 ? 5 : 3} 11 0t11 0`;
		const star = (x, yy, r) => `M${x} ${n(yy - r)}q${n(r * 0.1)} ${n(r * 0.9)} ${r} ${r}q-${n(r * 0.9)} ${n(r * 0.1)}-${r} ${r}q-${n(r * 0.1)}-${n(r * 0.9)}-${r}-${r}q${n(r * 0.9)}-${n(r * 0.1)} ${r}-${r}z`;
		return `${defs(
			grad("b", [[0, "#fff"], [0.35, "#b9b5a8"], [0.5, "#4a473f"], [0.62, AD], [0.8, "#eab69d"], [1, "#77746a"]], box) +
				grad("u", [[0, "#8d8a80"], [0.3, "#f4f2ea"], [0.52, "#fff"]], box) +
				grad("l", [[0.48, K], [0.64, "#6a1c00"], [0.82, "#e3875f"], [1, "#fff0e6"]], box) +
				`<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="120">${path(t.d, 'fill="#fff" stroke="#000" stroke-width="5"')}</mask>`,
		)}${path(t.d, `fill="${K}" stroke="${K}" stroke-width="3.4" stroke-linejoin="round" transform="translate(1.2 2)"`)}${path(t.d, `fill="url(#b)" stroke="#d8d5ca" stroke-width=".8"`)}<g mask="url(#m)"><path fill="url(#u)" d="M0 0h240v120H0z"/><path fill="url(#l)" d="${wave}V120H10z"/></g><path fill="#fff" d="${star(46, y + 3, 9)}${star(191, y + 5, 7)}"/>`;
	},
	"glass-text"() {
		const t = word("WORD", { font: "heavy", w: 178 });
		const balls = `<circle cx="66" cy="54" r="37" fill="${A}"/><circle cx="174" cy="52" r="35" fill="${AD}"/><circle cx="121" cy="70" r="34" fill="#8b8672"/>`;
		return `${defs(clip("c", t.d) + filter("b", '<feGaussianBlur stdDeviation="5"/>') + filter("s", '<feGaussianBlur stdDeviation="2.4"/>') + grad("e", [[0, "#fff"], [0.5, "#fff4"], [1, "#fff9"]]))}${balls}${path(t.d, `fill="${K}" opacity=".34" transform="translate(1 3.5)" filter="url(#s)"`)}<g clip-path="url(#c)"><path fill="#e9e5d8" d="M0 0h240v120H0z"/><g filter="url(#b)">${balls}</g><path fill="#fff" opacity=".56" d="M0 0h240v120H0z"/>${path(t.d, `fill="none" stroke="url(#e)" stroke-width="2.6"`)}</g>`;
	},
	"grainy-gradient-text"() {
		const t = word("WORD", { font: "wide", w: 196 });
		return `${defs(grad("g", [[0, AP], [0.5, A], [1, "#5f1a00"]], 'x2=".35" y2="1"') + filter("n", '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .06 0 0 0 0 .01 1.9 1.9 0 0 -1.72"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge>'))}${path(t.d, 'fill="url(#g)" filter="url(#n)"')}`;
	},
	"halftone-text"() {
		const t = word("WORD", { font: "heavy", w: 186 });
		const s = 4.8;
		const { left, width } = t.b;
		const cols = Math.ceil(width / (s / 2)) + 1;
		let dots = "";
		for (let i = 0; i <= cols; i++) {
			const k = Math.max(0, i / cols - 0.16) / 0.84;
			const r = n(2.8 - 2 * k);
			for (const y of i % 2 ? [s / 2] : [0, s])
				dots += `<circle cx="${n((i * s) / 2)}" cy="${n(y)}" r="${r}"/>`;
		}
		return `${defs(`<pattern id="p" x="${n(left)}" y="0" width="${W}" height="${s}" patternUnits="userSpaceOnUse"><g fill="${A}">${dots}</g></pattern>`)}${path(t.d, 'fill="url(#p)"')}`;
	},
	"glow-text"() {
		const t = word("WORD", { font: "neon", w: 150, track: 0.05 });
		return `${defs(filter("b", '<feGaussianBlur stdDeviation="7"/>') + filter("s", '<feGaussianBlur stdDeviation="2"/>') + filter("c", '<feMorphology operator="erode" radius=".9"/><feGaussianBlur stdDeviation=".35"/>'))}${board(20, 20, 200, 80, 9)}${path(t.d, `${line(A, 7)} filter="url(#b)"`)}${path(t.d, `fill="${A}" stroke="${A}" stroke-width="2.4" filter="url(#s)"`)}${path(t.d, `fill="#ff8a5c" stroke="#ff8a5c" stroke-width=".6"`)}${path(t.d, `fill="#fff6ef" filter="url(#c)"`)}`;
	},
	"sticker-text"() {
		const t = word("WORD", { font: "heavy", w: 158, track: 0.02 });
		const round = (c, w) => path(t.d, `fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`);
		return `${defs(filter("s", '<feDropShadow dx="-1" dy="2.5" stdDeviation="2" flood-color="#171611" flood-opacity=".38"/>').replace('height="180%"', 'height="230%"'))}<g transform="rotate(4 120 60)"><g filter="url(#s)">${round("#fff", 23)}</g>${round(A, 16)}${path(t.d, fill("#fff"))}</g>`;
	},
	"inset-text"() {
		const t = word("WORD", { w: 176 });
		return `${defs(filter("i", `<feOffset dx="1" dy="2.5"/><feGaussianBlur stdDeviation="1.3"/><feComposite in="SourceAlpha" operator="out" result="o"/><feFlood flood-color="#171611" flood-opacity=".6"/><feComposite in2="o" operator="in" result="h"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="h"/></feMerge>`))}${path(t.d, 'fill="var(--t-edge)" transform="translate(.8 1.2)"')}${path(t.d, `fill="var(--t-dent)" filter="url(#i)"`)}`;
	},
	"condensed-caps"() {
		return path(word("WORD", { font: "tall", h: 88, track: -0.005 }).d, fill(INK));
	},
	"inline-text"() {
		const { shape, mid } = signs(206, 0);
		return path(shape, fill(INK)) + path(mid, `fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-miterlimit="8"`);
	},
	"liquid-text"() {
		const t = bend(word("WORD", { font: "heavy", w: 184, track: -0.02 }), (x, y) => [
			x + 2.2 * Math.sin(y / 7),
			y + 3 * Math.sin(x / 10 + 1),
		]);
		return `${defs(filter("g", `<feGaussianBlur stdDeviation="2.4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -9" result="a"/>${shine("a", 2, "var(--t-shine)", 0.7, 1.3)}<feMerge><feMergeNode in="a"/><feMergeNode in="shine"/></feMerge>`))}<g filter="url(#g)" fill="${INK}">${path(t.d)}<path d="M88 71q3-3 6 0v6q-3-3-6 0z"/><circle cx="34" cy="94" r="4.6"/><circle cx="43" cy="101" r="2.6"/><circle cx="215" cy="26" r="5"/><circle cx="225" cy="35" r="2.8"/></g>`;
	},
	"bubble-text"() {
		const t = word("WORD", { font: "round", w: 200, track: -0.06 });
		return `${defs(filter("p", `<feOffset in="SourceAlpha" dx="-2" dy="-4.5"/><feGaussianBlur stdDeviation="2.8"/><feComposite in="SourceAlpha" operator="out" result="o"/><feFlood flood-color="#7a1e00" flood-opacity=".8"/><feComposite in2="o" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="d"/><feOffset in="SourceAlpha" dx="3" dy="5"/><feGaussianBlur stdDeviation="3"/><feComposite in="SourceAlpha" operator="out" result="q"/><feFlood flood-color="#ffab85" flood-opacity=".75"/><feComposite in2="q" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="l"/>${shine("SourceAlpha", 3, "#fff")}<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="l"/><feMergeNode in="d"/><feMergeNode in="shine"/></feMerge>`))}${t.glyphs.map((g) => path(short(g.pathData), `fill="${A}" filter="url(#p)"`)).join("")}`;
	},
	"keycap-text"() {
		return [..."WORD"]
			.map((c, i) => {
				const x = 29 + i * 46;
				const on = i === 3;
				// one key is held down
				const y = i === 1 ? 5 : 0;
				const t = word(c, { h: 15, cx: x + 22, cy: 53 + y });
				return `<path fill="${on ? "#7e2000" : "#1b1a16"}" stroke="var(--t-rim)" d="M${x + 7} ${35 + y}h30a7 7 0 0 1 7 7V80a7 7 0 0 1-7 7H${x + 7}a7 7 0 0 1-7-7V${42 + y}a7 7 0 0 1 7-7z"/><rect x="${x + 4}" y="${36.5 + y}" width="36" height="34" rx="6" fill="${on ? A : "#3d3a32"}"/><path ${line("#fff", 1, 'opacity=".28"')} d="M${x + 10} ${37.2 + y}h24"/>${path(t.d, fill("#f6f1e4"))}`;
			})
			.join("");
	},
	"contour-text"() {
		const t = word("WORD", { w: 146, track: 0.03 });
		const [gap, w] = [3.2, 1.4];
		return [3, 2, 1]
			.flatMap((i) => [[2 * i * (gap + w), A], [2 * (i * (gap + w) - w), PAPER]])
			.map(([k, c]) => path(t.d, line(c, n(k))))
			.join("") + path(t.d, fill(INK));
	},
	"script-text"() {
		const t = word("Word", { font: "script", w: 142, track: 0, cy: 54 });
		return `<g transform="rotate(-5 120 60)">${path(t.d, fill(A))}<path fill="${A}" d="M60 99C96 86 146 81 196 86.5c1.6.3 1.5 1.5 0 1.7C150 87 104 91 62 100.5c-2 .4-3.5-.8-2-1.5z"/></g>`;
	},
	"patch-text"() {
		const t = word("WORD", { w: 142, track: 0.035 });
		const edge = '<rect x="24" y="22" width="192" height="76" rx="38"';
		return `${defs(`<pattern id="p" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path fill="#f8f3e7" d="M0 0h3v3H0z"/><path fill="#d3c9b2" d="M0 0h.8v3H0z"/></pattern><pattern id="q" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path fill="${A}" d="M0 0h3v3H0z"/><path fill="${AD}" opacity=".4" d="M0 0h1.2v1.2H0zM1.2 1.2h1.2v1.2H1.2z"/></pattern>`)}${edge} fill="url(#q)" stroke="#4d1500" stroke-width="7"/>${edge} fill="none" stroke="${AD}" stroke-width="7" stroke-dasharray="1.5 .7"/>${path(t.d, `${line("#4d1500", 3.4)} opacity=".55" transform="translate(.5 1.2)"`)}${path(t.d, 'fill="url(#p)" stroke="#f8f3e7" stroke-width="1.6" stroke-dasharray="1 .4"')}`;
	},
	"long-shadow-text"() {
		const t = word("WORD", { font: "heavy", w: 146, cx: 112, cy: 50 });
		const copies = Array.from({ length: 62 }, (_, i) => `<use href="#w" x="${i + 1}" y="${i + 1}"/>`).join("");
		return `${defs(`<path id="w" d="${t.d}"/><clipPath id="c"><rect x="22" y="14" width="196" height="92" rx="14"/></clipPath>`)}<rect x="22" y="14" width="196" height="92" rx="14" fill="${A}"/><g clip-path="url(#c)" fill="${AD}">${copies}</g>${path(t.d, fill("#fff"))}`;
	},
	"stencil-text"() {
		seed = 7;
		const t = word("WORD", { font: "stencil", w: 196, track: 0.01 });
		let dots = "";
		for (let i = 0; i < 300; i++) {
			const g = t.glyphs[Math.floor(rnd(0, 4))];
			const list = g.children ?? [g];
			const c = list[Math.floor(rnd(0, list.length))];
			const at = rnd(0, c.length);
			const p = c.getPointAt(at).add(c.getNormalAt(at).multiply(rnd(-9, 9) * rnd(0.3, 1)));
			if (t.glyphs.some((x) => x.contains(p))) continue;
			dots += `M${n(p.x)} ${n(p.y)}h0`;
		}
		const cut = Math.floor(dots.length / 3);
		const mid = dots.indexOf("M", cut);
		return `${defs(filter("m", '<feGaussianBlur stdDeviation="2.6"/>'))}${path(t.d, `fill="${INK}" stroke="${INK}" stroke-width="3" opacity=".26" filter="url(#m)"`)}${path(t.d, fill(INK))}${path(dots.slice(0, mid), line(INK, 1.3, 'opacity=".55"'))}${path(dots.slice(mid), line(INK, 0.7, 'opacity=".7"'))}`;
	},
	"low-poly-text"() {
		seed = 11;
		const t = word("WORD", { font: "wide", w: 208 });
		const { left, top, width, height } = t.b;
		const cols = 15;
		const rows = 4;
		const pt = Array.from({ length: rows + 1 }, (_, y) =>
			Array.from({ length: cols + 1 }, (_, x) => [
				left + (x / cols) * width + (x % cols ? rnd(-3.6, 3.6) : 0),
				top + (y / rows) * height + (y % rows ? rnd(-3.2, 3.2) : 0),
				// peaks and hollows, so the light from the upper left has something to fall on
				((x + y) % 2 ? 9 : 0) + rnd(-2, 2) + (y === 0 || y === rows ? -5 : 2),
			]),
		);
		const tones = ["#f3cdb9", "#e3875f", A, "#a82c00", "#741e00", "#46170a"];
		const by = tones.map(() => "");
		const tone = ([a, b, c]) => {
			const [u, v] = [b, c].map((p) => p.map((k, i) => k - a[i]));
			const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
			const s = Math.sign(m[2]) / Math.hypot(...m);
			return (m[0] * -0.55 + m[1] * -0.6 + m[2] * 0.58) * s;
		};
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < cols; x++) {
				const [a, b, c, d] = [pt[y][x], pt[y][x + 1], pt[y + 1][x + 1], pt[y + 1][x]];
				for (const tri of (x + y) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
					const i = Math.max(0, Math.min(5, Math.floor((1 - tone(tri)) * 3 + (((tri[0][1] + tri[1][1] + tri[2][1]) / 3 - top) / height) * 3.1 - 0.5)));
					by[i] += `M${tri.map((p) => p.slice(0, 2).map(n).join(" ")).join("L")}z`;
				}
			}
		return `${defs(clip("c", t.d))}<g clip-path="url(#c)" stroke-width=".4">${by.map((d, i) => (d ? path(d, `fill="${tones[i]}" stroke="${tones[i]}"`) : "")).join("")}</g>`;
	},
	"chalk-text"() {
		const t = word("WORD", { font: "marker", w: 150, track: 0.03, cy: 54 });
		return `${defs(filter("r", '<feTurbulence type="fractalNoise" baseFrequency=".7 1.1" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.9" result="h"/><feComposite in="d" in2="h" operator="in"/>') + filter("d", '<feGaussianBlur stdDeviation="2.5"/>'))}${board(20, 20, 200, 80, 6)}${path(t.d, 'fill="#f4f1e6" opacity=".22" filter="url(#d)"')}<g filter="url(#r)">${path(t.d, 'fill="#f4f1e6"')}<path ${line("#f4f1e6", 2.6)} d="M48 87c34-4 88-5 142-2"/></g>`;
	},
	"drip-text"() {
		const t = word("WORD", { font: "heavy", w: 184, cy: 44 });
		const base = t.b.bottom;
		// where the letters stand on the line
		const feet = t.glyphs.flatMap((g) => {
			const cut = new paper.Path.Line([0, g.bounds.bottom - 1.2], [240, g.bounds.bottom - 1.2]);
			const xs = g.getIntersections(cut).map((i) => i.point.x).sort((a, b) => a - b);
			return xs.flatMap((x, i) => (i % 2 ? [] : [[x, xs[i + 1]]]));
		});
		const plan = [[[0.5, 27, 2.5]], [[0.55, 15, 2.1]], [[0.28, 20, 2.3], [0.74, 36, 2.7]], [[0.5, 30, 2.4]], [[0.55, 13, 2]], [[0.22, 38, 2.6], [0.7, 17, 2.2]]];
		let d = "";
		let gloss = "";
		feet.forEach(([a, b], i) => {
			for (const [k, l, r] of plan[i % plan.length]) {
				const x = a + (b - a) * k;
				const y = base - 1.6;
				const q = Math.min(r + 3.6, x - a, b - x);
				const c = y + l;
				d += `M${n(x - q)} ${n(y)}Q${n(x - r)} ${n(y + 1.8)} ${n(x - r)} ${n(y + 7)}L${n(x - r * 0.8)} ${n(c - 7)}C${n(x - r * 0.9)} ${n(c - 3)} ${n(x - r * 1.55)} ${n(c - 2)} ${n(x - r * 1.5)} ${n(c + 1)}A${n(r * 1.5)} ${n(r * 1.5)} 0 0 0 ${n(x + r * 1.5)} ${n(c + 1)}C${n(x + r * 1.55)} ${n(c - 2)} ${n(x + r * 0.9)} ${n(c - 3)} ${n(x + r * 0.8)} ${n(c - 7)}L${n(x + r)} ${n(y + 7)}Q${n(x + r)} ${n(y + 1.8)} ${n(x + q)} ${n(y)}z`;
				gloss += `M${n(x - r * 0.75)} ${n(c - 0.5)}q.1 1.7 1.3 2.5`;
			}
		});
		const fall = feet[0][0] + (feet[0][1] - feet[0][0]) / 2;
		return `${path(t.d, fill(A))}${path(d, fill(A))}${path(`M${n(fall)} 99q3.4 5 3.4 7.5a3.4 3.4 0 0 1-6.8 0q0-2.5 3.4-7.5z`, fill(A))}${path(gloss, line("#ffdcca", 1.1))}`;
	},
	"ransom-note"() {
		seed = 31;
		const torn = (x, y, w, h) => {
			const at = [];
			const side = (x1, y1, x2, y2) => {
				const k = Math.round(Math.hypot(x2 - x1, y2 - y1) / 4);
				for (let i = 0; i < k; i++) at.push([x1 + ((x2 - x1) * i) / k + rnd(-0.9, 0.9), y1 + ((y2 - y1) * i) / k + rnd(-0.9, 0.9)]);
			};
			const [l, r, u, b] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
			side(l, u + 2, r, u);
			side(r, u, r - 2, b);
			side(r - 2, b, l + 1, b - 1);
			side(l + 1, b - 1, l, u + 2);
			return `M${at.map((p) => p.map(n).join(" ")).join("L")}z`;
		};
		const S = [
			["W", "fat", A, "#fff", 52, 57, 5, 54, 46],
			["o", "slab", "#fff", K, 103, 64, -6, 42, 46],
			["R", "tall", "#3d3930", "#f3cdb9", 144, 56, 4, 38, 56],
			["D", "sans", "#ddd8c8", A, 187, 62, -5, 46, 44],
		];
		return `${defs(filter("s", '<feDropShadow dx=".8" dy="1.6" stdDeviation="1" flood-color="#171611" flood-opacity=".35"/>'))}${S.map(([c, font, bg, fg, x, y, r, w, h]) => {
			const t = word(c, { font, h: h * 0.64, cx: x, cy: y });
			return `<g transform="rotate(${r} ${x} ${y})"><path filter="url(#s)" fill="${bg}" d="${torn(x, y, w, h)}"/>${path(t.d, fill(fg))}</g>`;
		}).join("")}`;
	},
	"vector-text"() {
		const t = word("Word", { font: "didone", w: 182, track: 0.01, cy: 58 });
		let nodes = "";
		let arms = "";
		let ends = "";
		const kept = [];
		for (const g of t.glyphs)
			for (const c of g.children ?? [g])
				for (const s of c.segments) {
					const p = s.point;
					const i = s.previous.curve.getTangentAtTime(1);
					const o = s.curve.getTangentAtTime(0);
					const turn = Math.abs(i.getDirectedAngle(o));
					const flat = Math.min(Math.abs(o.x), Math.abs(o.y)) < 0.06;
					const round = turn < 8 && flat && s.curve.hasHandles() && s.previous.curve.hasHandles();
					if (!(turn > 24 || round)) continue;
					if (kept.some((k) => k.getDistance(p) < 7.5)) continue;
					kept.push(p);
					nodes += `M${n(p.x - 1.9)} ${n(p.y - 1.9)}h3.8v3.8h-3.8z`;
					if (!round || c.length < 60) continue;
					const arm = Math.abs(o.x) > 0.5 ? 13 : 15;
					for (const k of [-arm, arm]) {
						const e = p.add(o.multiply(k));
						arms += `M${n(p.x)} ${n(p.y)}L${n(e.x)} ${n(e.y)}`;
						ends += `M${n(e.x)} ${n(e.y)}h0`;
					}
				}
		return path(t.d, `fill="var(--t-tint)" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"`) + path(arms, line(A, 0.9)) + path(ends, line(A, 3.6)) + path(nodes, `fill="${PAPER}" stroke="${A}" stroke-width="1.1"`);
	},
	"stamp-text"() {
		const t = word("WORD", { font: "slab", w: 138, track: 0.03 });
		const star = (x, y, r) =>
			`M${Array.from({ length: 10 }, (_, i) => {
				const a = (i * Math.PI) / 5 - Math.PI / 2;
				const k = i % 2 ? r * 0.42 : r;
				return `${n(x + Math.cos(a) * k)} ${n(y + Math.sin(a) * k)}`;
			}).join("L")}z`;
		return `${defs(`${filter("r", '<feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -11 7.4" result="h"/><feComposite in="d" in2="h" operator="in"/>')}<clipPath id="c"><path d="M60 0h120v38H60zM60 82h120v38H60z"/></clipPath>`)}<g transform="rotate(-7 120 60)" filter="url(#r)">${path(t.d, fill(A))}<g clip-path="url(#c)"><circle cx="120" cy="60" r="50" ${line(A, 3.2)}/><circle cx="120" cy="60" r="44.5" ${line(A, 1.1)}/></g><path ${line(A, 2.6)} d="M38 39.5h164M38 80.500h164"/><path fill="${A}" d="${star(120, 27, 5.5)}${star(103, 30, 3.4)}${star(137, 30, 3.4)}${star(120, 93, 5.5)}${star(103, 90, 3.4)}${star(137, 90, 3.4)}"/></g>`.replace("80.500", "80.5");
	},
	"striped-text"() {
		const t = word("WORD", { font: "heavy", w: 190 });
		const k = 9;
		const s = t.b.height / k;
		const bars = Array.from({ length: k }, (_, i) => {
			const h = s * (0.34 + 0.54 * (i / (k - 1)));
			return `M20 ${n(t.b.top + i * s + (s - h))}h200v${n(h)}H20z`;
		}).join("");
		return `${defs(clip("c", t.d))}<g clip-path="url(#c)">${path(bars, fill(INK))}</g>`;
	},
	"bulge-text"() {
		const lens = (x, y) => {
			const [u, v] = [(x - 120) / 108, (y - 60) / 62];
			const k = Math.max(0, 1 - (u * u + v * v));
			const s = 1 + 0.78 * k * k;
			return [120 + (x - 120) * s * (1 - 0.1 * k), 60 + (y - 60) * s * 1.06];
		};
		const t = bend(word("WORD", { font: "heavy", w: 156, track: 0 }), lens, 1.6);
		let grid = "";
		const row = (list) => `M${list.map(([x, y]) => lens(x, y).map(n).join(" ")).join("L")}`;
		const steps = (a, b, k) => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
		for (let x = 20; x <= 220; x += 10) grid += row(steps(14, 106, 16).map((y) => [x, y]));
		for (let y = 14; y <= 107; y += 9.2) grid += row(steps(20, 220, 28).map((x) => [x, y]));
		return path(grid, line(SOFT, 0.6, 'opacity=".75"')) + path(t.d, fill(A));
	},
	"fuzzy-text"() {
		seed = 23;
		const t = word("WORD", { font: "round", w: 196, track: 0.05 });
		const tones = ["#5f1a00", AD, A, "#e3875f", AP];
		const by = tones.map(() => "");
		const hair = (p, dir, len, tone) => {
			// every hair leans down a little, as if it has weight
			const v = new paper.Point({ angle: dir + rnd(-26, 26), length: len }).add([0, len * 0.22]);
			const bow = v.rotate(rnd(-32, 32)).multiply(0.55);
			by[tone] += `M${n(p.x)} ${n(p.y)}q${n(bow.x)} ${n(bow.y)} ${n(v.x)} ${n(v.y)}`;
		};
		for (const g of t.glyphs) {
			const { left, top, width, height } = g.bounds;
			for (const c of g.children ?? [g])
				for (let at = 0; at < c.length; at += 1.3) {
					const p = c.getPointAt(at);
					let o = c.getNormalAt(at);
					if (g.contains(p.add(o.multiply(0.8)))) o = o.multiply(-1);
					const lit = -(o.x * 0.5 + o.y * 0.85);
					// short where the letter faces itself, so the inside stays open
					const near = [4, 6, 8, 10].some((k) => g.contains(p.add(o.multiply(k))));
					hair(p.subtract(o.multiply(2)), o.angle, near ? rnd(2.4, 3.4) : rnd(4.5, 7), lit > 0.45 ? 3 : lit > -0.3 ? 2 : lit > -0.75 ? 1 : 0);
				}
			for (let i = 0; i < 200; i++) {
				const p = new paper.Point(left + rnd() * width, top + rnd() * height);
				if (!g.contains(p)) continue;
				const k = (p.y - top) / height + rnd(-0.22, 0.22);
				hair(p, rnd(40, 140), rnd(3.5, 6), k < 0.22 ? 4 : k < 0.45 ? 3 : k < 0.72 ? 2 : k < 0.95 ? 1 : 0);
			}
		}
		return `${defs(grad("g", [[0, "#e3875f"], [0.5, A], [1, "#7e2000"]]))}${path(t.d, 'fill="url(#g)"')}${by.map((d, i) => path(short(d), line(tones[i], 0.75))).join("")}`;
	},
	"led-text"() {
		const s = 6.4;
		const x0 = 120 - 11 * s;
		const y0 = 60 - 3 * s;
		const at = ([x, y]) => `M${n(x0 + x * s)} ${n(y0 + y * s)}h0`;
		const lit = cells.map(at).join("");
		const off = Array.from({ length: 27 * 11 }, (_, i) => [(i % 27) - 2, Math.floor(i / 27) - 2]);
		return `${defs(filter("b", '<feGaussianBlur stdDeviation="2.4"/>'))}${board(26, 21, 188, 78, 8)}${path(off.map(at).join(""), line("#3b3831", 3.8))}${path(lit, `${line(A, 6)} opacity=".8" filter="url(#b)"`)}${path(lit, line("#ee5f2c", 4.6))}${path(lit, line("#ffe3d3", 1.9))}`;
	},
	"scribble-text"() {
		seed = 5;
		const t = word("WORD", { font: "hand", w: 176, track: 0.05 });
		const shake = (k, a, b) => bend(t, (x, y) => [x + k * Math.sin(y / a + x / 19 + b), y + k * Math.sin(x / (a + 2) + b)], 3.4).d;
		const fills = t.glyphs.map((g, i) => {
			const { left, right, top, bottom } = g.bounds;
			const lean = [17, 12, 22, 14][i];
			let d = `M${n(left - lean)} ${n(bottom)}`;
			let up = true;
			for (let x = left - lean; x < right + 2; x += rnd(1.5, 3)) {
				const [y, dx] = up ? [top - rnd(0, 3), lean] : [bottom + rnd(0, 3), 0];
				d += `Q${n(x + lean / 2 + rnd(-3, 3))} ${n((top + bottom) / 2)} ${n(x + dx)} ${n(y)}`;
				up = !up;
			}
			return `<g clip-path="url(#c${i})">${path(d, line(A, 1.5))}</g>`;
		});
		return `${defs(t.glyphs.map((g, i) => `<clipPath id="c${i}">${path(short(g.pathData), "")}</clipPath>`).join("") )}<g transform="translate(1.4 1)">${fills.join("")}</g>${path(shake(0.9, 7, 0), line(INK, 1.8))}${path(shake(1.5, 11, 2), line(INK, 0.9))}`;
	},
	"blackletter"() {
		return path(word("Word", { font: "black", w: 142, track: 0 }).d, fill(INK));
	},
	"marquee-text"() {
		const { shape, mid, bulbs } = signs(206, 9.6);
		const at = bulbs.map(([x, y]) => `M${n(x)} ${n(y)}h0`).join("");
		const side = [5, 4, 3, 2, 1].map((i) => `<use href="#w" x="-${i}" y="${i}"/>`).join("");
		return `${defs(`<path id="w" d="${shape}"/>${filter("b", '<feGaussianBlur stdDeviation="1.8"/>')}`)}<g transform="translate(2 -2)"><g fill="${AD}" stroke="${AD}" stroke-width="3" stroke-linejoin="round">${side}</g>${path(shape, `fill="${A}" stroke="${A}" stroke-width="3" stroke-linejoin="round"`)}${path(shape, fill("#2b2822"))}${path(at, `${line("#ff8a5c", 7.4)} opacity=".8" filter="url(#b)"`)}${path(at, line("#fff3df", 4.8))}</g>`;
	},
	"reeded-glass-text"() {
		const t = word("WORD", { font: "heavy", w: 178 });
		const k = 16;
		const s = 196 / k;
		let clips = "";
		let strips = "";
		let ribs = "";
		for (let i = 0; i < k; i++) {
			const x = 22 + i * s;
			const c = x + s / 2;
			clips += `<clipPath id="c${i}"><path d="M${n(x)} 20h${n(s)}v80h-${n(s)}z"/></clipPath>`;
			strips += `<g clip-path="url(#c${i})"><use href="#w" transform="translate(${n(c * -0.7)} 0) scale(1.7 1)"/></g>`;
			ribs += `M${n(x)} 20h${n(s)}v80h-${n(s)}z`;
		}
		return `${defs(`<path id="w" d="${t.d}"/>${grad("f", [[0, AD], [0.5, A], [1, "var(--t-a-mid)"]], 'gradientUnits="userSpaceOnUse" x1="28" x2="212" y1="0" y2="0"')}${clips}<linearGradient id="l" gradientUnits="userSpaceOnUse" x1="22" x2="${n(22 + s)}" y1="0" y2="0" spreadMethod="repeat"><stop stop-color="#fff" stop-opacity="var(--t-glare)"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset=".75" stop-color="${K}" stop-opacity="0"/><stop offset="1" stop-color="${K}" stop-opacity=".26"/></linearGradient>`)}<path fill="var(--t-tint)" d="M22 20h196v80H22z"/><g fill="url(#f)">${strips}</g>${path(ribs, 'fill="url(#l)"')}`;
	},
	"isometric-text"() {
		const t = word("WORD", { font: "heavy", w: 172 });
		const flat = new paper.Matrix(0.8, 0.34, -0.62, 0.54, 0, 0);
		for (const g of t.glyphs) {
			g.translate(new paper.Point(-120, -60));
			g.transform(flat);
			g.translate(new paper.Point(120, 50));
		}
		const d = make(t.glyphs).d;
		const stack = (from, to) => Array.from({ length: to - from }, (_, i) => `<use href="#w" y="${to - i}"/>`).join("");
		return `${defs(`<path id="w" d="${d}"/>`)}<g fill="#5a1900" stroke="#5a1900" stroke-width=".6">${stack(9, 18)}</g><g fill="${AD}" stroke="${AD}" stroke-width=".6">${stack(0, 9)}</g>${path(d, `fill="${A}" stroke="var(--t-a-mid)" stroke-width=".7"`)}`;
	},
	"emboss-text"() {
		const t = word("WORD", { font: "heavy", w: 188 });
		const edge = (c, x, y) => path(t.d, `fill="none" stroke="${c}" stroke-width="2.6" transform="translate(${x} ${y})" filter="url(#i)"`);
		return `${defs(clip("c", t.d) + filter("s", '<feGaussianBlur stdDeviation="1.7"/>') + filter("i", '<feGaussianBlur stdDeviation=".7"/>'))}${path(t.d, 'fill="var(--t-shade)" transform="translate(2.4 3.2)" filter="url(#s)"')}${path(t.d, 'fill="var(--t-lift)" transform="translate(-1.6 -2)" filter="url(#s)"')}${path(t.d, fill("var(--t-face)"))}<g clip-path="url(#c)">${edge("var(--t-shade)", -0.5, -0.7).replace("/>", ' opacity=".55"/>')}${edge("var(--t-lift)", 0.9, 1.2)}</g>`;
	},
	"bauhaus-text"() {
		const s = 46;
		const [y, b] = [37, 83];
		const x = [0, 1, 2, 3].map((i) => 25 + i * 48);
		const cream = "#f6f1e4";
		const box = (i, c) => `<path fill="${c}" d="M${x[i]} ${y}h${s}v${s}h-${s}z"/>`;
		return `${box(0, A)}<path fill="${cream}" d="M${x[0]} ${y}h23L${x[0] + 11.5} ${b}z"/><path fill="${K}" d="M${x[0] + 23} ${y}h23L${x[0] + 34.5} ${b}z"/>${box(1, AP)}<circle cx="${x[1] + 23}" cy="60" r="23" fill="${A}"/><path fill="${K}" d="M${x[1] + 23} ${y}a23 23 0 0 1 0 46z"/><circle cx="${x[1] + 23}" cy="60" r="8" fill="${AP}"/>${box(2, "#3d3930")}<path fill="${cream}" d="M${x[2]} ${y}h14v${s}h-14z"/><path fill="${A}" d="M${x[2] + 14} ${y}h12a13 13 0 0 1 0 26h-12z"/><path fill="${AP}" d="M${x[2] + 14} ${y + 26}h12l20 20H${x[2] + 14}z"/>${box(3, "#cfcaba")}<path fill="${K}" d="M${x[3]} ${y}h14v${s}h-14z"/><path fill="${A}" d="M${x[3] + 14} ${y}h9a23 23 0 0 1 0 46h-9z"/><circle cx="${x[3] + 23}" cy="60" r="8" fill="#cfcaba"/>`;
	},
	"misprint-text"() {
		const t = word("WORD", { font: "heavy", w: 174, track: 0.02 });
		return `${path(t.d, `fill="var(--t-plate)" transform="translate(-3.5 3)"`)}${path(t.d, `fill="${A}" transform="translate(4 -3.5)"`)}${path(t.d, line(INK, 1.9))}<g ${line(INK, 0.9)}><circle cx="222" cy="92" r="4"/><path d="M215 92h14M222 85v14"/></g>`;
	},
	"varsity-text"() {
		const t = bend(word("WORD", { font: "slab", w: 158, track: 0.04, cy: 64 }), (x, y) => {
			const a = ((x - 120) / 130) * 1.05;
			const r = 150 + (64 - y) * 1.35;
			return [120 + Math.sin(a) * r * 0.85, 200 - Math.cos(a) * r * 0.92];
		}, 3);
		const sharp = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-miterlimit="2.4"`;
		return path(t.d, sharp(INK, 13)) + path(t.d, sharp(PAPER, 7.4)) + path(t.d, fill(A));
	},
	"label-tape"() {
		const t = word("WORD", { font: "sans", w: 112, track: 0.16 });
		return `${defs(filter("e", '<feDropShadow dx=".8" dy="1.2" stdDeviation=".5" flood-color="#5d1400" flood-opacity=".7"/>') + grad("g", [[0, "#fff"], [0.14, "#fff0"], [0.86, "#0000"], [1, "#0005"]]))}<g transform="rotate(-3 120 60)"><path fill="${A}" d="M28 38l3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4H212l-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4z"/><path opacity=".4" fill="url(#g)" d="M31 38h178v44H31z"/>${path(t.d, 'fill="#fffaf2" filter="url(#e)"')}</g>`;
	},
	"cutout-text"() {
		const t = word("WORD", { w: 178 });
		return `${defs(clip("c", t.d) + filter("s", '<feGaussianBlur stdDeviation="2.2"/>'))}<g clip-path="url(#c)"><path fill="${A}" d="M0 0h240v120H0z"/><path filter="url(#s)" fill="${K}" opacity=".62" fill-rule="evenodd" transform="translate(2.5 4)" d="M-20-20h280v160H-20z${t.d}"/></g>`;
	},
	"overprint-text"() {
		const t = word("WORD", { w: 182, track: -0.17 });
		const over = t.glyphs.slice(1).map((g, i) => g.intersect(t.glyphs[i]).pathData).join("");
		return t.glyphs.map((g, i) => path(short(g.pathData), fill(i % 2 ? "var(--t-a-mid)" : A))).join("") + path(short(over), fill("var(--t-over)"));
	},
	"glitch-text"() {
		const t = word("WORD", { font: "heavy", w: 178, track: 0.01 });
		const { top, height, right } = t.b;
		// Most of the word stays where it is. Only what has moved shows the other inks.
		const cuts = [[0, 0.2, 0], [0.2, 0.34, 8], [0.34, 0.66, 0], [0.66, 0.78, -6], [0.78, 1, 0]];
		const y = (k) => n(top + k * height);
		const c = cuts.map(([a, b], i) => `<clipPath id="c${i}"><path d="M0 ${y(a)}h240v${n((b - a) * height)}H0z"/></clipPath>`).join("");
		const rows = cuts.map(([, , x], i) => {
			const at = (dx, color) => `<use href="#w"${dx ? ` x="${dx}"` : ""} fill="${color}"/>`;
			return `<g clip-path="url(#c${i})">${x ? at(x + Math.sign(x) * 4, A) : ""}${at(x, INK)}</g>`;
		}).join("");
		return `${defs(`<path id="w" d="${t.d}"/>${c}`)}${rows}<path fill="${A}" d="M${n(right + 3)} ${y(0.42)}h9v2h-9zM20 ${y(0.5)}h6v2h-6z"/>`;
	},
	"pencil-text"() {
		seed = 41;
		const LEAD = "var(--t-lead)";
		const t = word("WORD", { font: "heavy", w: 182, track: 0.015 });
		const { left, right, top, bottom } = t.b;
		const shake = (k, a, b) => bend(t, (x, y) => [x + k * Math.sin(y / a + x / 23 + b), y + k * Math.sin(x / (a + 3) + b)], 4).d;
		const hatch = (from, to, gap, lean) => {
			let d = "";
			for (let x = left - lean; x < right + 4; x += rnd(gap * 0.7, gap * 1.3))
				d += `M${n(x + lean + rnd(-1, 1))} ${n(from + rnd(-3, 3))}L${n(x + rnd(-1, 1))} ${n(to + rnd(-3, 3))}`;
			return d;
		};
		const ruled = (y, a, b) => `M${n(left - a)} ${n(y)}L${n(right + b)} ${n(y + 0.5)}`;
		return `${defs(clip("c", t.d) + filter("g", '<feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="2" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".7" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.7" result="h"/><feComposite in="d" in2="h" operator="in"/>'))}<g filter="url(#g)">${path(ruled(top, 14, 10) + ruled(bottom, 9, 15) + ruled((top + bottom) / 2, 11, 6), line(LEAD, 0.5, 'opacity=".55"'))}<g clip-path="url(#c)">${path(hatch(top - 2, bottom + 2, 1.25, 15), line(LEAD, 0.65, 'opacity=".8"'))}${path(hatch((top + bottom) / 2 + 2, bottom + 2, 1.5, 12), line(LEAD, 0.6))}${path(hatch(bottom - 9, bottom + 2, 1.7, -5), line(LEAD, 0.65))}</g>${path(shake(0.5, 9, 0), line(LEAD, 1))}${path(shake(0.9, 13, 2), line(LEAD, 0.6))}</g>`;
	},
	"watercolor-text"() {
		const t = word("WORD", { font: "round", w: 190, track: 0.02 });
		const wet = (id, s, scale) => `<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="${s}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d"/>`;
		// Where the water stood the color is thin, and it gathers at the edge.
		return `${defs(`${filter("a", `${wet("a", 4, 6)}<feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4.5 0 0 0 -1.55" result="m"/><feComposite in="d" in2="m" operator="in" result="p"/><feMerge><feMergeNode in="p"/></feMerge>`)}${filter("b", wet("b", 4, 6))}${filter("e", '<feGaussianBlur stdDeviation="3"/>')}${clip("c", t.d)}`)}<g filter="url(#b)">${path(t.d, `fill="${A}" opacity=".42"`)}<g clip-path="url(#c)">${path(t.d, `${line(AD, 7)} opacity=".4" filter="url(#e)"`)}${path(t.d, `${line(AD, 1.8)} opacity=".55"`)}</g></g>${path(t.d, `fill="${A}" opacity=".7" filter="url(#a)"`)}<g fill="${A}" filter="url(#b)"><circle cx="30" cy="94" r="3.6" opacity=".5"/><circle cx="40" cy="101" r="1.6" opacity=".7"/><circle cx="214" cy="24" r="4.4" opacity=".42"/><circle cx="203" cy="17" r="1.8" opacity=".65"/><circle cx="126" cy="99" r="2.2" opacity=".5"/></g>`;
	},
	"particle-text"() {
		seed = 19;
		const t = word("WORD", { font: "dense", w: 172, track: 0.01, cx: 104, cy: 64 });
		const { left, top, width, height } = t.b;
		const sizes = [2, 1.5, 1.1, 0.8];
		const by = sizes.map(() => "");
		let loose = "";
		const gap = 1.75;
		for (let y = top; y < top + height; y += gap)
			for (let x = left; x < left + width; x += gap) {
				const p = new paper.Point(x + rnd(-0.3, 0.3), y + rnd(-0.3, 0.3));
				if (!t.glyphs.some((g) => g.contains(p))) continue;
				// From the R on, more and more of it is carried off up and to the right.
				const k = Math.max(0, Math.min(1, (p.x - 96 + (62 - p.y) * 0.5) / 112));
				const far = rnd() < k * 0.62 ? k * rnd(0.15, 1) ** 2 : 0;
				if (rnd() < k * 0.12) continue;
				const at = [p.x + far * 62 + rnd(-1, 1) * k, p.y - far * 44 + rnd(-9, 9) * far];
				if (at[0] > 236 || at[1] < 4) continue;
				const d = `M${n(at[0])} ${n(at[1])}h0`;
				if (far > 0.12 && rnd() < 0.3) loose += d;
				else by[Math.min(3, Math.floor(k * 1.6 + far * 4))] += d;
			}
		return by.map((d, i) => (d ? path(d, line(A, sizes[i])) : "")).join("") + path(loose, line(INK, 1));
	},
	"ascii-text"() {
		seed = 13;
		const t = word("WORD", { font: "heavy", w: 212, track: 0.05 });
		const { left, top, width, height } = t.b;
		const [cols, rows] = [56, 11];
		const [cw, ch] = [width / cols, height / rows];
		const ramp = [".", ":", "-", "=", "+", "*", "%", "#", "@"];
		const used = new Map();
		const put = ["", ""];
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < cols; x++) {
				let hit = 0;
				for (let i = 0; i < 16; i++) {
					const p = new paper.Point(left + (x + ((i % 4) + 0.5) / 4) * cw, top + (y + (Math.floor(i / 4) + 0.5) / 4) * ch);
					if (t.glyphs.some((g) => g.contains(p))) hit++;
				}
				if (!hit) continue;
				const full = hit > 14;
				const c = full ? ["@", "#", "%", "@", "#"][Math.floor(rnd(0, 5))] : ramp[Math.floor((hit / 16) * 6.9)];
				if (!used.has(c)) used.set(c, String.fromCharCode(97 + used.size));
				put[full ? 0 : 1] += `<use href="#${used.get(c)}" x="${n(left + x * cw)}" y="${n(top + (y + 0.8) * ch)}"/>`;
			}
		const f = fonts.code;
		const marks = [...used].map(([c, id]) => `<path id="${id}" d="${short(f.charToGlyph(c).getPath(0, 0, cw / 0.52).toPathData(2)).trim()}"/>`).join("");
		return `${defs(marks)}<g fill="${A}">${put[0]}</g><g fill="var(--t-a-mid)">${put[1]}</g>`;
	},
};

/** An outline that is drawn more than once is written once. */
function shared(svg) {
	const ds = [...svg.matchAll(/<path d="([^"]{200,})"/g)].map((m) => m[1]);
	const twice = [...new Set(ds.filter((d, i) => ds.indexOf(d) !== i))];
	const kept = twice.map((d, i) => {
		svg = svg.replaceAll(`<path d="${d}"`, `<use href="#s${i}"`);
		return `<path id="s${i}" d="${d}"/>`;
	});
	return kept.length ? defs(kept.join("")) + svg : svg;
}

const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [slug, draw] of Object.entries(STYLES)) {
	if (only.length && !only.includes(slug)) continue;
	seed = 1;
	// Ids are for the whole page, so each has the slug in front.
	const art = shared(draw())
		.replace(/\bid="/g, `id="${slug}-`)
		.replace(/url\(#/g, `url(#${slug}-`)
		.replace(/href="#/g, `href="#${slug}-`)
		.replace(/ +\/>/g, "/>");
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${art}</svg>\n`;
	if (/NaN|undefined/.test(svg)) throw new Error(`Broken drawing: ${slug}`);
	writeFileSync(new URL(`${slug}.svg`, OUT), svg);
	total += svg.length;
	if (svg.length > 6000) console.log(`${slug}: ${svg.length} bytes`);
}
console.log(`${Object.keys(STYLES).length} styles, ${Math.round(total / 1024)} kB`);
