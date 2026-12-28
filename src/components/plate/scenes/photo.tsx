import type * as React from "react";
import { Kite } from "./kite";
import "./photo.css";

const DARK = "var(--ph-dark)";
const LIGHT = "var(--ph-light)";
const DAY = "var(--ph-day)";
const MID = "var(--ph-mid)";
const DEEP = "var(--ph-deep)";
const LAND = "var(--ph-land)";
const WARM = "var(--ph-warm)";
const NIGHT = "var(--ph-night)";
const RED = "var(--pl-a)";

const Sky = ({ f }: { f: string }) => (
	<path d="M-100 -100H300V250H-100Z" fill={f} />
);

/** A line from a hand to a kite, or any other thin stroke. */
export const Line = ({
	d,
	c = DARK,
	w = 1.2,
}: {
	d: string;
	c?: string;
	w?: number;
}) => <path d={d} fill="none" stroke={c} strokeWidth={w} />;

/** A kite far enough away that only its shape is left. */
export const Far = ({
	x,
	y,
	r = 0,
	s = 1,
	a = DARK,
	b = LIGHT,
}: {
	x: number;
	y: number;
	r?: number;
	s?: number;
	a?: string;
	b?: string;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<path d="M0 -12L9 -3L0 14Z" fill={a} />
		<path d="M0 -12L-9 -3L0 14Z" fill={b} />
		<Line d="M0 14q5 5 0 10t0 10" c={a} w={1.4} />
	</g>
);

/** Someone standing, feet at 0 0, about 40 tall. `arm` is where a hand goes. */
export const Person = ({
	x,
	y,
	s = 1,
	c = DARK,
	top = c,
	arm = [11, -34],
}: {
	x: number;
	y: number;
	s?: number;
	c?: string;
	top?: string;
	arm?: [number, number];
}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle cy="-36" r="4.2" fill={c} />
		<path d="M-4 0L-2.4 -16H2.4L4 0H1.4L0 -10L-1.4 0Z" fill={c} />
		<path d="M-4.4 -14V-27a3 3 0 0 1 3-3h2.8a3 3 0 0 1 3 3v13Z" fill={top} />
		<path
			d={`M2 -28L${arm[0]} ${arm[1]}`}
			stroke={top}
			strokeWidth="2.8"
			strokeLinecap="round"
		/>
	</g>
);

const PHOTOS = {
	// Low sun, one big kite over the dunes, someone small on the other end.
	firstLight: () => (
		<>
			<Sky f={DAY} />
			<circle cx="44" cy="96" r="21" fill={WARM} />
			<path d="M-100 112Q30 88 104 106T300 96V250H-100Z" fill={MID} />
			<path d="M-100 128Q10 104 86 124T300 116V250H-100Z" fill={DARK} />
			<Line d="M36 80Q76 84 122 64" />
			<Person x={30} y={114} s={0.9} arm={[7, -38]} />
			<g transform="translate(128 58) rotate(17) scale(.33)">
				<Kite tail={34} />
			</g>
		</>
	),
	// From right underneath: the seams and the cross, nothing else.
	closeUp: () => (
		<>
			<Sky f={DAY} />
			<g transform="rotate(-14 100 70)">
				<path d="M96 62V-60L-60 62Z" fill={RED} />
				<path d="M96 62V-60L260 62Z" fill={MID} />
				<path d="M96 62V260L-60 62Z" fill={MID} />
				<path d="M96 62V260L260 62Z" fill={RED} />
				<Line d="M96 -80V280M-80 62H280" w={5} />
				<Line
					d="M20 -10L82 50M172 -10L110 50M20 134L82 74M172 134L110 74"
					w={1.4}
					c={DEEP}
				/>
				<path d="M82 48h28v28H82Z" fill={DARK} />
				<circle cx="96" cy="62" r="6" fill={LIGHT} />
			</g>
		</>
	),
	// Wet sand, two people, one very small kite.
	lowTide: () => (
		<>
			<Sky f={DAY} />
			<path d="M-100 84H300V250H-100Z" fill={DEEP} />
			<path d="M-100 95Q20 90 100 97T300 93V250H-100Z" fill={LIGHT} />
			<path d="M-100 101Q40 96 110 104T300 99V250H-100Z" fill={MID} />
			<Line d="M20 122H76M96 132H150M40 142H84" c={DAY} w={2.4} />
			<Person x={58} y={118} s={0.72} top={RED} arm={[8, -36]} />
			<Person x={72} y={119} s={0.6} arm={[-8, -20]} />
			<Line d="M64 92Q110 78 141 46" />
			<Far x={142} y={40} r={24} a={RED} />
		</>
	),
	// A two-line stunt kite pulling hard.
	twoLines: () => (
		<>
			<Sky f={WARM} />
			<Line d="M52 50L92 190M140 42L104 190" w={1.6} />
			<g transform="translate(96 50) rotate(-5) scale(.92)">
				<path d="M0 -40L-78 18L-20 6L0 20Z" fill={DARK} />
				<path d="M0 -40L78 18L20 6L0 20Z" fill={LIGHT} />
				<path d="M0 -40L-26 -21L0 20L26 -21Z" fill={RED} />
				<Line d="M0 -40V20M-78 18L0 -40L78 18M-46 -6H46" w={2.6} />
			</g>
		</>
	),
	// Everyone out at once.
	clubDay: () => (
		<>
			<Sky f={DAY} />
			<path d="M-100 126Q60 100 130 116T300 110V250H-100Z" fill={DARK} />
			<Line d="M44 108L38 60M84 104L88 40M120 104L146 66M150 104L170 28" />
			<Far x={38} y={46} r={-14} s={1.3} a={RED} />
			<Far x={90} y={27} r={8} s={1.5} b={DEEP} />
			<Far x={148} y={56} r={20} s={1.15} a={RED} b={DARK} />
			<Far x={172} y={18} r={14} />
			<Person x={40} y={114} s={0.5} arm={[5, -40]} />
			<Person x={82} y={110} s={0.5} arm={[3, -42]} />
			<Person x={116} y={110} s={0.5} arm={[7, -40]} />
			<Person x={147} y={111} s={0.5} arm={[5, -40]} />
		</>
	),
	// Moon, and a kite sewn from white cloth.
	nightKite: () => (
		<>
			<Sky f={NIGHT} />
			<circle cx="138" cy="34" r="14" fill={MID} />
			<path d="M-100 124Q50 92 116 116T300 104V250H-100Z" fill={LAND} />
			<g transform="translate(84 56) rotate(-18) scale(.4)">
				<g
					style={
						{
							"--pl-ink": DEEP,
							"--pl-a": LIGHT,
						} as React.CSSProperties
					}
				>
					<Kite color={1} tail={30} />
				</g>
			</g>
		</>
	),
	// The winder, close enough to count the turns of line.
	reel: () => (
		<>
			<Sky f={MID} />
			<path d="M-100 104H300V250H-100Z" fill={DEEP} />
			<g transform="rotate(-9 100 76)">
				<path
					d="M36 26h128a8 8 0 0 1 0 16h-10v68h10a8 8 0 0 1 0 16H36a8 8 0 0 1 0-16h10V42H36a8 8 0 0 1 0-16Z"
					fill={DARK}
				/>
				<path d="M58 46h84v60H58Z" fill={RED} />
				<Line
					d="M58 53L142 49M58 61L142 57M58 69L142 65M58 77L142 73M58 85L142 81M58 93L142 89M58 101L142 97"
					c={LIGHT}
					w={2.2}
				/>
				<Line d="M142 49Q190 30 300 -40" c={LIGHT} w={2.2} />
			</g>
		</>
	),
	// A box kite over the old walls.
	fort: () => (
		<>
			<Sky f={WARM} />
			<path
				d="M-100 118H18V92h7v6h8v-6h8v6h8v-6h7v26h62V80h8v7h9v-7h9v7h9v-7h8v38H300V250H-100Z"
				fill={DARK}
			/>
			<Line d="M66 118Q82 100 88 80" />
			<g transform="translate(92 60) rotate(16) scale(.8)">
				<path d="M-17 -26H9V-8H-17ZM-17 8H9V26H-17Z" fill={RED} />
				<path d="M9 -26L19 -32V-14L9 -8ZM9 8L19 2V20L9 26Z" fill={LIGHT} />
				<Line
					d="M-17 -26V26M9 -26V26M19 -32V20M-17 -26L-7 -32H19L9 -26ZM-17 -8H9L19 -14M-17 8H9L19 2M-17 26H9L19 20"
					w={2}
				/>
			</g>
		</>
	),
	// The sun half in the sea.
	lastFlight: () => (
		<>
			<Sky f={WARM} />
			<circle cx="128" cy="92" r="34" fill={RED} />
			<path d="M-100 92H300V250H-100Z" fill={LAND} />
			<Line d="M100 100H156M108 108H148M116 116H140" c={RED} w={2.6} />
			<path d="M-100 136Q0 120 80 128T300 144V250H-100Z" fill={DARK} />
			<Person x={50} y={131} s={1.05} arm={[9, -38]} />
			<Line d="M59 91Q70 62 74 44" />
			<Far x={76} y={29} r={-10} s={1.4} b={DEEP} />
		</>
	),
	// Held up high, waiting for the wind.
	launch: () => (
		<>
			<Sky f={DAY} />
			<path d="M-100 132Q80 122 300 134V250H-100Z" fill={DEEP} />
			<g transform="translate(100 57) scale(.36)">
				<Kite tail={18} color={2} />
			</g>
			<g transform="translate(100 150)">
				<path
					d="M-10 -42L-21 -86M10 -42L21 -86"
					stroke={RED}
					strokeWidth="9"
					strokeLinecap="round"
				/>
				<path d="M-14 6V-40a9 9 0 0 1 9-9H5a9 9 0 0 1 9 9V6Z" fill={RED} />
				<circle cy="-60" r="10" fill={DARK} />
			</g>
		</>
	),
	// Bows on a tail, drying on the line.
	tails: () => (
		<>
			<Sky f={NIGHT} />
			<Line d="M-60 34Q100 74 260 26" c={MID} w={2} />
			<Line d="M-60 100Q100 134 260 90" c={MID} w={2} />
			{[
				[14, 48, 8, RED],
				[58, 55, 4, LIGHT],
				[104, 55, -2, RED],
				[150, 50, -8, DEEP],
				[192, 42, -10, LIGHT],
				[34, 114, 8, LIGHT],
				[80, 118, 2, DEEP],
				[126, 116, -4, RED],
				[172, 109, -9, LIGHT],
			].map(([x, y, r, f]) => (
				<path
					key={`${x}`}
					d="M0 0L-18 -12V12ZM0 0L18 -12V12Z"
					fill={f as string}
					transform={`translate(${x} ${y}) rotate(${r})`}
				/>
			))}
		</>
	),
};

export type PhotoName = keyof typeof PHOTOS;

/** A picture from the club's album, drawn in the page's own tones. */
export function Photo({
	of,
	at = "xMidYMid",
	wide = false,
}: {
	of: PhotoName;
	at?: string;
	/** Shows more of what is left and right of it, for a wide frame. */
	wide?: boolean;
}) {
	return (
		<svg
			className="ph"
			viewBox={wide ? "-100 0 400 150" : "0 0 200 150"}
			preserveAspectRatio={`${at} slice`}
			aria-hidden="true"
		>
			<g>{PHOTOS[of]()}</g>
		</svg>
	);
}
