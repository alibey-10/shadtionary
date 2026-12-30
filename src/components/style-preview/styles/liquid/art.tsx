import type * as React from "react";
import { BOW, BOWS, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** The wallpaper: sharp ribbons, so that one can see the glass bend them. */
const Ribbons = () => (
	<g>
		<path d="M-60 -60H520V320H-60Z" fill="#1a1450" />
		<path
			d="M-60 170C60 60 150 250 280 120S420 20 520 -60V320H-60Z"
			fill="#3b2bb0"
		/>
		<path
			d="M-60 238C80 140 180 290 300 160S430 70 520 0V320H-60Z"
			fill="#7a2fd0"
		/>
		<path
			d="M150 320C210 260 260 270 320 190S440 120 520 60V320Z"
			fill="#e2368f"
		/>
		<path
			d="M220 320C270 280 300 270 350 214S450 160 520 120V320Z"
			fill="#ff7a3d"
		/>
		<path
			d="M290 320C330 290 350 270 390 238S470 200 520 180V320Z"
			fill="#ffc83d"
		/>
		<path
			d="M150 306C210 250 260 258 320 178S440 108 520 48M230 300C276 262 306 252 356 198S456 144 520 104"
			fill="none"
			stroke="#fff"
			strokeOpacity=".55"
			strokeWidth="2"
		/>
	</g>
);

/** Clear glass over the wallpaper. Its edge shows a squeezed picture. */
const Lens = ({
	id,
	x,
	y,
	bend,
	shape,
	className,
}: {
	id: string;
	x: number;
	y: number;
	/** How the picture is squeezed at the edge and enlarged in the middle. */
	bend: [edge: string, middle: string];
	shape: (inset: number) => React.ReactNode;
	className?: string;
}) => (
	<g className={className}>
		{[0, 1, 2].map((step) => (
			<g key={step}>
				<clipPath id={`${id}-${step}`}>{shape(step * 3.4)}</clipPath>
				<g clipPath={`url(#${id}-${step})`}>
					<g
						transform={`translate(${x} ${y}) scale(${bend[step ? 1 : 0]}) translate(${-x} ${-y})`}
					>
						<use href="#sty-ribbons" />
					</g>
				</g>
			</g>
		))}
		<g className="body">{shape(0)}</g>
		<g className="rim">{shape(0.6)}</g>
		<g className="rim in">{shape(4)}</g>
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<g id="sty-ribbons">
					<Ribbons />
				</g>
			</defs>
			<Ribbons />
			<Lens
				id="sty-pill"
				x={228}
				y={25}
				bend={[".94 -.9", "1.02 1.15"]}
				shape={(inset) => (
					<rect
						x={12 + inset}
						y={10 + inset}
						width={432 - inset * 2}
						height={30 - inset * 2}
						rx={15 - inset}
					/>
				)}
			/>
			<Lens
				id="sty-bead"
				x={292}
				y={214}
				bend={["-4", "-2.6"]}
				className="bead"
				shape={(inset) => <circle cx={292} cy={214} r={23 - inset} />}
			/>
			<Lens
				id="sty-drop"
				x={432}
				y={78}
				bend={["-4", "-2.6"]}
				className="bead late"
				shape={(inset) => <circle cx={432} cy={78} r={14 - inset} />}
			/>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="270 40 172 206" aria-hidden="true">
			<Lens
				id="sty-sail"
				x={362}
				y={110}
				bend={["-3.4", "-2.1"]}
				shape={(inset) => (
					<path
						transform={`translate(368 116) rotate(14) scale(${1 - inset / 34})`}
						d="M-5 -60Q0 -67 5 -60L42 -20Q47 -14 43 -8L5 55Q0 62 -5 55L-43 -8Q-47 -14 -42 -20Z"
					/>
				)}
			/>
			<g transform="translate(270 40)">
				<g transform={POSE}>
					<path className="k-spar" d="M0 -56V52M-39 -14H39" />
					<path className="gleam" d="M-34 -18L-3 -52M8 48L36 0" />
					<path className="k-tail" d={TAIL} />
					{BOWS.map((y, i) => (
						<path
							key={y}
							className="k-bow"
							d={BOW}
							transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
						/>
					))}
				</g>
			</g>
		</svg>
	),
};
