// One accent. Everything else is ink, white and three warm greys.
export const KITE_COLORS = [
	{ name: "Ember", a: "var(--pl-a)", b: "var(--pl-paper)", c: "var(--pl-ink)" },
	{
		name: "Chalk",
		a: "var(--pl-paper)",
		b: "var(--pl-n2)",
		c: "var(--pl-ink)",
	},
	{ name: "Coal", a: "var(--pl-ink)", b: "var(--pl-at)", c: "var(--pl-ink)" },
];

/**
 * The sails as swatches: the left and right half of each. The first ones are
 * KITE_COLORS, in the same order; the last one is sold out.
 */
export const SAILS = [
	{ name: "Ember", a: "var(--pl-a)", b: "var(--pic-light)" },
	{ name: "Chalk", a: "var(--pic-light)", b: "var(--pic-sky)" },
	{ name: "Coal", a: "var(--pic-dark)", b: "var(--pic-warm)" },
	{ name: "Fog", a: "var(--pic-mid)", b: "var(--pl-n3)", out: true },
];

/** About 144 wide and 192 tall around 0 0, plus the tail hanging below. */
export function Kite({
	color = 0,
	tail = 60,
	size = 1,
}: {
	color?: number;
	tail?: number;
	size?: number;
}) {
	const { a, b, c } = KITE_COLORS[color];
	const bows = Math.round(2 + tail / 16);
	const step = 26;
	let d = "M0 92";
	for (let i = 1; i <= bows; i++)
		d += ` Q${i % 2 ? 26 : -26} ${92 + (i - 0.5) * step} 0 ${92 + i * step}`;
	return (
		<g transform={`scale(${size})`} style={{ transition: "transform .3s" }}>
			<path d={d} fill="none" stroke={c} strokeWidth="2.5" />
			{Array.from({ length: bows }, (_, i) => (
				<path
					// biome-ignore lint/suspicious/noArrayIndexKey: static list
					key={i}
					d="M0 0L-14 -8Q-11 0 -14 8ZM0 0L14 -8Q11 0 14 8Z"
					fill={i % 2 ? a : c}
					stroke={c}
					strokeWidth="1.5"
					strokeLinejoin="round"
					transform={`translate(0 ${92 + (i + 1) * step}) rotate(${i % 2 ? 18 : -18})`}
				/>
			))}
			<path d="M0 -100L0 -22L-72 -22Z" fill={a} />
			<path d="M0 -100L72 -22L0 -22Z" fill={b} />
			<path d="M-72 -22L0 -22L0 92Q-32 26 -72 -22Z" fill={b} />
			<path d="M72 -22Q32 26 0 92L0 -22Z" fill={a} />
			<path d="M0 -100V92M-72 -22H72" stroke={c} strokeWidth="3" />
			<path
				d="M0 -100L72 -22Q32 26 0 92Q-32 26 -72 -22Z"
				fill="none"
				stroke={c}
				strokeWidth="2.5"
				strokeLinejoin="round"
			/>
		</g>
	);
}
