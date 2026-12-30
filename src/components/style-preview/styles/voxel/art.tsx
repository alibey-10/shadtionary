import type * as React from "react";
import { type Art, Sheet } from "../../style-parts";
import { VOXEL, voxels, type World } from "./voxels";

const CUBES = [
	["", "", ""],
	["#7ccf4f", "#5aa838", "#478f2c"], // grass
	["#b07a4a", "#8f5f38", "#754b2b"], // earth
	["#5cc3f2", "#3a9fd6", "#2b86bd"], // water
	["#8a5a34", "#6d4526", "#57361d"], // trunk
	["#3f9e4d", "#2f8340", "#256c34"], // leaves
	["#ff7a5c", "#e8503a", "#c93d2b"], // red
	["#ffe07a", "#ffc93c", "#eaa91f"], // yellow
	["#fff", "#dcecf7", "#c3dcee"], // cloud
	["#f4e2b0", "#e0c98d", "#cdb474"], // sand
];

const Voxels = ({
	x,
	y,
	world,
	children,
	className,
}: {
	x: number;
	y: number;
	world: ReturnType<typeof voxels>;
	children?: React.ReactNode;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) scale(${VOXEL.join(" ")})`}>
		<g className={className}>
			{world.map(({ color, side, d }) => (
				<path
					key={`${color} ${side}`}
					d={d}
					fill={CUBES[color][side]}
					stroke={CUBES[color][side]}
					strokeWidth=".12"
				/>
			))}
			{children}
		</g>
	</g>
);

const inBall = (x: number, y: number, z: number, r: number) =>
	x * x + y * y + z * z < r * r;

const ISLAND = voxels(
	(x, y, z) => {
		const far = Math.hypot(x - 7.5, y - 7.5) + Math.sin(x * 1.7 + y) * 0.6;
		if (z < 5) {
			if (far > 4.6 + z * 0.85) return 0;
			if (z < 4) return z === 3 && far > 6 ? 1 : 2;
			const pond = Math.hypot(x - 10, y - 9);
			return pond < 2.9 ? 3 : pond < 4 ? 9 : 1;
		}
		// Two trees and a few flowers.
		for (const [tx, ty, tall] of [
			[3, 11, 4],
			[5, 4, 3],
		]) {
			if (x === tx && y === ty && z < 5 + tall) return 4;
			if (inBall(x - tx, y - ty, z - 5 - tall, 2.3)) return 5;
		}
		if (z === 5)
			return (x === 12 && y === 5) || (x === 7 && y === 12)
				? 6
				: x === 8 && y === 3
					? 7
					: 0;
		return 0;
	},
	[16, 16, 13],
);

/** The kite stands upright, 13 cubes wide and 17 tall, with its tail below. */
const KITE_CUBES = voxels(
	(x, y, z) => {
		if (x > 1) return 0;
		const across = 6 - y;
		const up = z - 19;
		const wide = up > 0 ? 7 - up : 7 + up * 0.7;
		if (up > -10 && Math.abs(across) < wide) {
			if (across === 0 || up === 0) return x ? 8 : 0;
			return up > 0 === across > 0 ? 7 : 6;
		}
		if (up > -10 || x) return 0;
		const swing = Math.round(Math.sin(z * 0.9));
		if (across === swing) return 8;
		return z % 4 === 2 && Math.abs(across - swing) === 1 ? 6 : 0;
	},
	[2, 13, 27],
);

const CLOUD: World = (x, y, z) =>
	inBall(x - 3, y - 4, (z - 1) * 1.6, 3.2) ||
	inBall(x - 3, y - 8, (z - 1) * 1.3, 4) ||
	inBall(x - 3, y - 12, (z - 1) * 1.7, 3)
		? 8
		: 0;

const CLOUD_CUBES = voxels(CLOUD, [7, 16, 5]);

export const art: Art = {
	back: (
		<Sheet>
			<Voxels x={432} y={66} world={CLOUD_CUBES} className="drift" />
			<Voxels x={286} y={196} world={CLOUD_CUBES} className="drift late" />
		</Sheet>
	),
	kite: (
		<>
			<svg viewBox="0 0 172 206" aria-hidden="true">
				<Voxels x={88} y={134} world={ISLAND} />
			</svg>
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<Voxels x={108} y={128} world={KITE_CUBES} />
			</svg>
		</>
	),
};
