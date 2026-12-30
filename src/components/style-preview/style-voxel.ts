/** Half the width of a cube on screen, and half the height of its top. */
const [C, H] = [4.33, 2.5];
export const VOXEL = [C, H];

/** The color of the cube at a place, or 0 for air. */
export type World = (x: number, y: number, z: number) => number;

/**
 * A world of cubes seen from the isometric angle. Only what can be seen is
 * drawn: a ray goes through every triangle of the grid that the edges of the
 * cubes lie on, to the first cube it meets. Returns a path for every color and
 * side (0 top, 1 left, 2 right), in units of `VOXEL`. The point 0 0 is the
 * back corner of the cube at 0 0 0, on its floor.
 */
export function voxels(
	world: World,
	size: [x: number, y: number, z: number],
): { color: number; side: number; d: string }[] {
	const [w, l, h] = size;
	const paths = new Map<string, string>();
	const seen = new Map<string, number[][]>();
	for (let k = -l; k < w; k++)
		for (let m = -2 * h; m <= w + l; m++) {
			const open = (((m - k) % 2) + 2) % 2 === 0;
			const hit = look(world, size, k + (open ? 2 / 3 : 1 / 3), m);
			if (!hit) continue;
			const corners = open
				? [
						[k, m],
						[k + 1, m - 1],
						[k + 1, m + 1],
					]
				: [
						[k + 1, m],
						[k, m - 1],
						[k, m + 1],
					];
			seen.set(hit, [...(seen.get(hit) ?? []), ...corners]);
		}
	for (const [hit, corners] of seen) {
		const kind = hit.split(" ").slice(3).join(" ");
		const outline = around(corners);
		const [[x, y], ...rest] = outline;
		let d = `M${x} ${y}`;
		let [px, py] = [x, y];
		for (const [nx, ny] of rest) {
			d += `l${nx - px} ${ny - py}`;
			[px, py] = [nx, ny];
		}
		paths.set(kind, `${paths.get(kind) ?? ""}${d}z`);
	}
	return [...paths].map(([kind, d]) => {
		const [side, color] = kind.split(" ").map(Number);
		return { color, side, d };
	});
}

/** The corners of one or two triangles, once each and in order. */
function around(corners: number[][]) {
	const once = corners.filter(
		([x, y], i) => corners.findIndex((c) => c[0] === x && c[1] === y) === i,
	);
	const mx = once.reduce((sum, c) => sum + c[0], 0) / once.length;
	const my = once.reduce((sum, c) => sum + c[1], 0) / once.length;
	return once.sort(
		(a, b) =>
			Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx),
	);
}

/** Follows one ray from the viewer: "x y z side color" of the first cube. */
function look(world: World, [w, l, h]: number[], u: number, v: number) {
	const x0 = (u + v) / 2;
	const y0 = (v - u) / 2;
	const starts = [y0, x0].map((n) => n - Math.floor(n));
	// Steps from one wall to the next: 0 crosses a top, 1 a left, 2 a right side.
	let t = h;
	let side = 0;
	while (t > -1) {
		const next = [
			Math.ceil(t) - 1,
			Math.ceil(t + starts[0]) - 1 - starts[0],
			Math.ceil(t + starts[1]) - 1 - starts[1],
		];
		const nearest = Math.max(...next);
		const middle = (t + nearest) / 2;
		const [x, y, z] = [x0 + middle, y0 + middle, middle].map(Math.floor);
		if (x >= 0 && y >= 0 && z >= 0 && x < w && y < l && z < h) {
			const color = world(x, y, z);
			if (color) return `${x} ${y} ${z} ${side} ${color}`;
		}
		side = next.indexOf(nearest);
		t = nearest;
	}
	return null;
}
