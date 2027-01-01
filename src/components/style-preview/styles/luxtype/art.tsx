import { POSE } from "../../style-kite";
import { type Art, round, Sheet } from "../../style-parts";

type Point = [x: number, y: number];

const CORNERS: Point[] = [
	[0, -64],
	[46, -14],
	[0, 60],
	[-46, -14],
];
/** Fat and thin in turn, like the two sides of an A and of a V. */
const WEIGHTS = [14, 1.5, 14, 1.5];

/** The hole of the kite: every side moved inwards by its own weight. */
const COUNTER = (() => {
	const sides = CORNERS.map((a, i) => {
		const b = CORNERS[(i + 1) % 4];
		const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const [nx, ny] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
		return { nx, ny, c: nx * a[0] + ny * a[1] + WEIGHTS[i] };
	});
	return sides.map((p, i) => {
		const q = sides[(i + 3) % 4];
		const det = p.nx * q.ny - q.nx * p.ny;
		return [
			round((p.c * q.ny - q.c * p.ny) / det),
			round((p.nx * q.c - q.nx * p.c) / det),
		];
	});
})();

/**
 * A curve drawn with a pointed pen: a hairline on the way up and sideways, fat
 * on the way down. The points are the ends and handles of joined curves.
 */
function swash(points: Point[], fat: number, thin = 0.35) {
	const left: string[] = [];
	const right: string[] = [];
	for (let part = 0; part + 3 < points.length; part += 3) {
		const [a, b, c, d] = points.slice(part, part + 4);
		for (let step = part ? 1 : 0; step <= 14; step++) {
			const t = step / 14;
			const u = 1 - t;
			const on = (k: 0 | 1) =>
				u ** 3 * a[k] +
				3 * u * u * t * b[k] +
				3 * u * t * t * c[k] +
				t ** 3 * d[k];
			const to = (k: 0 | 1) =>
				u * u * (b[k] - a[k]) +
				2 * u * t * (c[k] - b[k]) +
				t * t * (d[k] - c[k]);
			const [x, y, dx, dy] = [on(0), on(1), to(0), to(1)];
			const long = Math.hypot(dx, dy) || 1;
			const half = thin + fat * Math.max(0, dy / long) ** 3;
			left.push(
				`${round(x - (dy / long) * half)} ${round(y + (dx / long) * half)}`,
			);
			right.unshift(
				`${round(x + (dy / long) * half)} ${round(y - (dx / long) * half)}`,
			);
		}
	}
	return `M${[...left, ...right].join("L")}Z`;
}

const TAIL = swash(
	[
		[0, 60],
		[4, 78],
		[30, 74],
		[26, 92],
		[21, 114],
		[-28, 104],
		[-24, 128],
		[-21, 146],
		[6, 146],
		[8, 134],
	],
	2.6,
);

const kite = `M${CORNERS.map((p) => p.join(" ")).join("L")}ZM${COUNTER.map((p) => p.join(" ")).join("L")}Z`;

export const art: Art = {
	back: (
		<Sheet>
			<text className="giant" x="214" y="296">
				f
			</text>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="hair" d="M0 -64V60M-46 -14H46" />
				<path className="hair" d="M0 -14C10 60 40 120 96 156" />
				<path className="glyph" d={kite} fillRule="evenodd" />
				<path className="glyph" d={TAIL} />
				<circle className="glyph" cx="8" cy="132" r="4.200" />
			</g>
		</svg>
	),
};
