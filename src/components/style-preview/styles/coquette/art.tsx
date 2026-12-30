import { BOWS, EDGE, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** A bow of satin around its knot at 0 0. */
const Ribbon = ({
	x,
	y,
	s,
	turn = 0,
	className,
}: {
	x: number;
	y: number;
	s: number;
	turn?: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
		<g className={className} stroke="#c9577f" strokeWidth=".7">
			<path
				d="M-2 2C-8 12-10 22-17 30L-9 29L-6 35C-2 24 1 14 1 3Z"
				fill="#f59ab8"
			/>
			<path d="M2 2C8 12 10 22 17 30L9 29L6 35C2 24-1 14-1 3Z" fill="#f08cae" />
			<path d="M0 0C-8-13-26-16-28-6S-16 13 0 1Z" fill="#fbb4cb" />
			<path d="M0 0C8-13 26-16 28-6S16 13 0 1Z" fill="#fbb4cb" />
			<path
				d="M-3-1C-11-7-20-9-23-5C-18 0-10 2-3 1ZM3-1C11-7 20-9 23-5C18 0 10 2 3 1Z"
				fill="#e8759a"
				stroke="none"
			/>
			<path d="M-4-4Q0-6 4-4Q6 0 4 4Q0 6-4 4Q-6 0-4-4Z" fill="#ffd0de" />
		</g>
	</g>
);

const Rose = ({ x, y, r }: { x: number; y: number; r: number }) => (
	<g transform={`translate(${x} ${y}) scale(${r / 10})`}>
		<path
			d="M-8 6Q-17 8-16 0Q-9-2-8 6ZM8 6Q17 8 16 0Q9-2 8 6Z"
			fill="#9dba93"
		/>
		<circle r="10" fill="#f7a8c0" />
		<path d="M-10 0A10 10 0 0 0 10 0Q6 6 0 6T-10 0Z" fill="#ea86a6" />
		<circle r="6" cy="-1" fill="#fbc3d3" />
		<path
			d="M-6-1Q-3 4 2 3T5-3Q2-7-2-5T-3 0Q0 2 2-1"
			fill="none"
			stroke="#d9658c"
			strokeWidth="1.200"
			strokeLinecap="round"
		/>
	</g>
);

/** Half circles side by side: the edge of a piece of lace. */
const scallops = (x: number, y: number, count: number, r: number) =>
	`M${x} ${y}${`a${r} ${r} 0 0 0 ${r * 2} 0`.repeat(count)}Z`;

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-tulle"
					width="12"
					height="12"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<path d="M0 0H12V12H0Z" fill="#fde3eb" />
					<circle cx="6" cy="6" r="1.300" fill="#fff" />
				</pattern>
				<linearGradient id="sty-silk" x2=".7" y2="1">
					<stop stopColor="#ffe1ea" />
					<stop offset=".45" stopColor="#f9a9c2" />
					<stop offset=".6" stopColor="#ffd3df" />
					<stop offset="1" stopColor="#ee86a8" />
				</linearGradient>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-tulle)" />
			{/* Lace along the menu. */}
			<path d="M0 0H456V38H0Z" fill="#fff" />
			<path
				d={scallops(-2, 38, 33, 7)}
				fill="#fff"
				stroke="#f3b6c8"
				strokeWidth=".7"
			/>
			<path
				d={Array.from(
					{ length: 33 },
					(_, i) => `M${5 + i * 14} 41h0M${2 + i * 14} 38h0M${8 + i * 14} 38h0`,
				).join("")}
				stroke="#f3a5bc"
				strokeWidth="1.700"
				strokeLinecap="round"
			/>
			{/* An oval with a lace edge. */}
			<g>
				{Array.from({ length: 34 }, (_, i) => {
					const a = (i / 34) * Math.PI * 2;
					const [x, y] = [358 + Math.cos(a) * 76, 148 + Math.sin(a) * 90];
					return (
						<circle
							key={x + y}
							cx={x.toFixed(1)}
							cy={y.toFixed(1)}
							r="8.600"
							fill="#fff"
							stroke="#f3b6c8"
							strokeWidth=".7"
						/>
					);
				})}
				<ellipse cx="358" cy="148" rx="77" ry="91" fill="#fff" />
				<ellipse
					cx="358"
					cy="148"
					rx="79"
					ry="93"
					fill="none"
					stroke="#f3a5bc"
					strokeWidth="2"
					strokeDasharray="0 7.400"
					strokeLinecap="round"
				/>
				<ellipse
					cx="358"
					cy="148"
					rx="69"
					ry="83"
					fill="#ffeef3"
					stroke="#f3b6c8"
					strokeWidth=".8"
				/>
			</g>
			<Rose x={300} y={214} r={10} />
			<Rose x={316} y={229} r={12} />
			<Rose x={416} y={214} r={11} />
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
				<path className="k-tail" d={TAIL} />
				{PANELS.map((d, i) => (
					<path key={d} className={`k-p k${i + 1}`} d={d} />
				))}
				<path className="pearls" d={EDGE} />
				<Ribbon x={0} y={-14} s={0.62} />
				{BOWS.map((y, i) => (
					<Ribbon key={y} x={0} y={y} s={0.42} turn={i % 2 ? 18 : -18} />
				))}
			</g>
		</svg>
	),
	front: (
		<Sheet>
			<Ribbon x={358} y={56} s={0.95} className="nod" />
			<path className="string" d="M206 246Q240 260 274 240" />
		</Sheet>
	),
};
