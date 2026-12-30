import { KiteShape, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

const Heart = ({
	x,
	y,
	s,
	className,
}: {
	x: number;
	y: number;
	s: number;
	className?: string;
}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			className={className}
			d="M0 6C-10-1-7-9-2-8Q0-7 0-5Q0-7 2-8C7-9 10-1 0 6Z"
			fill="#ff7fa8"
		/>
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<circle cx="360" cy="136" r="92" fill="#fff" opacity=".6" />
			<path
				d="M-10 240q12-18 30-10q10-18 32-8q16-14 32 2q20-10 32 8q18-8 28 8q20-10 34 6q22-12 38 4q20-14 40 0q18-14 38-2q18-14 36 0q20-12 36 2q18-12 34 2q20-10 34 4q18-8 30 8V270H-10Z"
				fill="#fff"
			/>
			<Heart x={286} y={72} s={1.5} className="pop" />
			<Heart x={440} y={104} s={1} className="pop back" />
			<g fill="#ffd45e">
				<path
					className="pop back"
					d="M430 176l3 7 7 .6-5.4 5 1.7 7.4-6.3-4-6.3 4 1.7-7.4-5.4-5 7-.600Z"
				/>
				<path
					className="pop"
					d="M264 156l2.4 5.6 5.6.5-4.3 4 1.3 5.9-5-3.2-5 3.2 1.3-5.9-4.3-4 5.6-.500Z"
				/>
			</g>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<KiteShape />
				<g className="face" transform="translate(0 -4)">
					<circle cx="-13" cy="0" r="4.6" fill="#5b3a4a" />
					<circle cx="13" cy="0" r="4.6" fill="#5b3a4a" />
					<circle cx="-11.5" cy="-1.6" r="1.6" fill="#fff" />
					<circle cx="14.5" cy="-1.6" r="1.6" fill="#fff" />
					<path
						d="M-5 4Q-2.5 9 0 4Q2.5 9 5 4"
						fill="none"
						stroke="#5b3a4a"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<ellipse cx="-21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
					<ellipse cx="21" cy="7" rx="4.6" ry="2.8" fill="#ff7fa8" />
				</g>
			</g>
		</svg>
	),
};
