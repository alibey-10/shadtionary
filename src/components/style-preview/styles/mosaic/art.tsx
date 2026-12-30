import { kiteAt } from "../../style-kite";
import { type Art, dice, Sheet } from "../../style-parts";

const TILE = 5.2;

/** One layer of small stones: `ink` says which colors may lie at a place. */
function lay(
	cols: number,
	rows: number,
	seed: number,
	ink: (x: number, y: number) => string[] | undefined,
) {
	const roll = dice(seed);
	const paths = new Map<string, string>();
	for (let row = 0; row < rows; row++)
		for (let col = 0; col < cols; col++) {
			const inks = ink((col + 0.5) * TILE, (row + 0.5) * TILE);
			// Crooked by up to a fifth of a stone.
			const [a, b, c, d] = [roll(), roll(), roll(), roll()].map((v) =>
				Math.round(v * 9),
			);
			const pick = roll();
			if (!inks) continue;
			const fill = inks[Math.floor(pick * inks.length)];
			const [x, y] = [col, row].map((v) => Math.round(v * TILE * 10));
			paths.set(
				fill,
				`${paths.get(fill) ?? ""}M${x + a} ${y + b}l${45 - a} ${c - b}l${d - 8} ${44 - c}l${a - 38} ${b - 7}z`,
			);
		}
	return [...paths].map(([fill, d]) => (
		<path key={fill} d={d} fill={fill} transform="scale(.1)" />
	));
}

const KEY = ["#######.", "#.....#.", "#.###.#.", "#...#.#.", "#####.##"];

const STONE = {
	sky: ["#7db3c9", "#91c0d1", "#6ea7c0", "#9fcad6"],
	sea: ["#1f5f86", "#2b7299", "#174c6e", "#3a86a8"],
	sun: ["#e9a23b", "#f0b75a", "#df8d2c"],
	red: ["#b5442c", "#c45337", "#a13a25"],
	cream: ["#f3e6c8", "#eadab6", "#f8efd9"],
	ink: ["#17344d", "#1f4260", "#122a40"],
};

const PICTURE = lay(37, 38, 5, (x, y) => {
	const sun = Math.hypot(x - 28, y - 34);
	if (sun < 17) return STONE.sun;
	if (sun < 23.5) return STONE.cream;
	const wave = 158 + Math.sin(x / 11) * 5;
	if (y > wave + 7)
		return Math.floor((y - wave) / 14) % 2 ? STONE.cream : STONE.sea;
	if (y > wave) return STONE.ink;
	return STONE.sky;
});

const KEY_BORDER = lay(89, 5, 9, (x, y) =>
	KEY[Math.floor(y / TILE)][Math.floor(x / TILE) % 8] === "#"
		? STONE.ink
		: STONE.cream,
);

const KITE_STONES = lay(34, 38, 13, (left, top) => {
	// A little smaller, so that the tail ends above the border.
	const [x, y] = [left / 0.93 + 4, top / 0.93];
	const on = kiteAt(x, y);
	if (on === 5) return STONE.ink;
	if (on) {
		const edge = [
			[3, 0],
			[-3, 0],
			[0, 4],
			[0, -4],
		].some(([dx, dy]) => {
			const near = kiteAt(x + dx, y + dy);
			return !near || near === 5;
		});
		if (edge) return STONE.ink;
		return on === 1 || on === 4 ? STONE.red : STONE.cream;
	}
});

export const art: Art = {
	back: (
		<Sheet>
			<g transform="translate(268 36)">{PICTURE}</g>
			<g transform="translate(-2 232)">{KEY_BORDER}</g>
		</Sheet>
	),
	kite: (
		<svg viewBox="0 0 172 206" aria-hidden="true">
			<g>{KITE_STONES}</g>
		</svg>
	),
	front: <div className="glare" />,
};
