import type * as React from "react";
import { Kite } from "./kite";
import { Line } from "./photo";

const INK = "var(--pl-ink)";
const PAPER = "var(--pl-paper)";
const RED = "var(--pl-a)";
const WARM = "var(--pl-at)";
const edge = {
	stroke: INK,
	strokeWidth: 4,
	strokeLinejoin: "round",
	strokeLinecap: "round",
} as const;

const diamond = (color: number) => () => (
	<g className="dia">
		<g transform="translate(98 84) rotate(12) scale(.5)">
			<Kite color={color} tail={12} />
		</g>
	</g>
);

/** Everything the club's shop sells, each around the middle of 200 by 200. */
const DRAWN = {
	ember: diamond(0),
	chalk: diamond(1),
	coal: diamond(2),
	// A wide one that glides.
	delta: () => (
		<g transform="translate(100 104) rotate(-8)" {...edge}>
			<path d="M0 -56L-84 36L-22 24L0 40Z" fill={PAPER} />
			<path d="M0 -56L84 36L22 24L0 40Z" fill={RED} />
			<path d="M0 -56V40M-22 24L0 -56L22 24" fill="none" />
		</g>
	),
	box: () => (
		<g transform="translate(94 104) rotate(14) scale(2.1)">
			<path d="M-17 -26H9V-8H-17ZM-17 8H9V26H-17Z" fill={RED} />
			<path d="M9 -26L19 -32V-14L9 -8ZM9 8L19 2V20L9 26Z" fill={PAPER} />
			<Line
				d="M-17 -26V26M9 -26V26M19 -32V20M-17 -26L-7 -32H19L9 -26ZM-17 -8H9L19 -14M-17 8H9L19 2M-17 26H9L19 20"
				w={2}
				c={INK}
			/>
		</g>
	),
	stunt: () => (
		<g transform="translate(100 108) scale(1.02)" {...edge}>
			<path d="M0 -46L-84 28L-22 12L0 30Z" fill={INK} />
			<path d="M0 -46L84 28L22 12L0 30Z" fill={WARM} />
			<path d="M0 -46L-28 -21L0 30L28 -21Z" fill={RED} />
		</g>
	),
	pocket: () => (
		<g transform="translate(100 88)" {...edge}>
			<path d="M-70 14L0 84M-24 20L0 84M24 20L0 84M70 14L0 84" fill="none" />
			<path d="M-74 -34Q0 -62 74 -34V16Q0 -8 -74 16Z" fill={WARM} />
			<path d="M-26 -46Q0 -49 26 -46V6Q0 2 -26 6Z" fill={INK} />
		</g>
	),
	reel: () => (
		<g transform="translate(100 104)" fill="none" stroke={INK}>
			<path d="M0 -84V-52" strokeWidth="15" strokeLinecap="round" />
			<circle r="50" strokeWidth="13" fill={PAPER} />
			<path d="M0 -50V50" strokeWidth="9" />
			<circle r="14" fill={RED} strokeWidth="6" />
			<path d="M48 20Q64 66 110 58" strokeWidth="3.500" />
		</g>
	),
	tail: () => (
		<g transform="scale(1.68) translate(-2 4)">
			<path
				d="M-4 88Q22 20 52 58T124 26"
				stroke={INK}
				strokeWidth="2.500"
				fill="none"
			/>
			{[
				[15, 53, -50],
				[43, 48, 38],
				[70, 70, 14],
				[98, 53, -52],
			].map(([x, y, r], n) => (
				<path
					key={x}
					d="M0 0L-17 -10Q-13 0 -17 10ZM0 0L17 -10Q13 0 17 10Z"
					fill={n % 2 ? RED : INK}
					stroke={INK}
					strokeWidth="2"
					strokeLinejoin="round"
					transform={`translate(${x} ${y}) rotate(${r})`}
				/>
			))}
		</g>
	),
	tape: () => (
		<g transform="translate(96 98)" {...edge}>
			<path d="M0 54H92V28H46Z" fill={RED} />
			<circle r="54" fill={RED} />
			<circle r="34" fill={PAPER} />
			<circle r="22" fill="var(--pl-n2)" />
		</g>
	),
	jacket: () => (
		<g transform="translate(100 102)" {...edge}>
			<path
				d="M-22 -62L-50 -50L-78 32L-54 42L-44 14V64H44V14L54 42L78 32L50 -50L22 -62Q0 -44 -22 -62Z"
				fill={RED}
			/>
			<path d="M-22 -62Q0 -44 22 -62L14 -30H-14Z" fill={INK} />
			<path d="M0 -30V64M-32 30H-16M16 30H32" fill="none" />
		</g>
	),
};

export type GoodName = keyof typeof DRAWN;

export const GOODS = {
	ember: { name: "Kestrel", price: 64 },
	chalk: { name: "Kestrel, chalk", price: 64 },
	coal: { name: "Kestrel, coal", price: 64 },
	delta: { name: "Swift", price: 58 },
	box: { name: "Box kite", price: 72 },
	stunt: { name: "Stunt kite", price: 96 },
	pocket: { name: "Pocket kite", price: 24 },
	reel: { name: "Hand reel", price: 18 },
	tail: { name: "Spare tail", price: 9 },
	tape: { name: "Repair tape", price: 6 },
	jacket: { name: "Club jacket", price: 84 },
} satisfies Record<GoodName, { name: string; price: number }>;

/** A picture of one product. Its parent gives it a size; `.good` crops it. */
export const Good = ({
	of,
	on = "n2",
	className = "",
	...rest
}: {
	of: GoodName;
	/** What it stands on. */
	on?: "n1" | "n2" | "at";
} & React.HTMLAttributes<HTMLSpanElement>) => (
	<span className={`good ${className}`} {...rest}>
		<svg
			className="pic"
			viewBox="0 0 200 200"
			preserveAspectRatio="xMidYMid slice"
			aria-hidden="true"
		>
			<g>
				<path d="M-400 -400H600V600H-400Z" fill={`var(--pl-${on})`} />
				{DRAWN[of]()}
			</g>
		</svg>
	</span>
);
