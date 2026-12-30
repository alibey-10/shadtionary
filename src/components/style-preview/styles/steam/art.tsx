import { type Art, at, round, Sheet } from "../../style-parts";

/** The outline of a gear around 0 0, with a hole in the middle. */
function gear(r: number, teeth: number) {
	const step = 360 / teeth;
	const points = Array.from({ length: teeth }, (_, i) =>
		[
			[r * 0.82, 0],
			[r, 0.14],
			[r, 0.42],
			[r * 0.82, 0.56],
		].map(([radius, part]) => at(0, 0, radius, (i + part) * step).join(" ")),
	).flat();
	const hole = round(r * 0.3);
	return `M${points.join("L")}ZM${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z`;
}

const Gear = ({
	x,
	y,
	r,
	teeth,
	className,
}: {
	x: number;
	y: number;
	r: number;
	teeth: number;
	className: string;
}) => (
	<g transform={`translate(${x} ${y})`}>
		<g className={`gear ${className}`}>
			<path d={gear(r, teeth)} fillRule="evenodd" />
			<circle r={r * 0.62} className="rim" />
			<circle r={r * 0.4} className="rim" />
		</g>
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-brass" x2=".5" y2="1">
					<stop stopColor="#f6d98b" />
					<stop offset=".5" stopColor="#b57b2c" />
					<stop offset="1" stopColor="#6e4313" />
				</linearGradient>
				<linearGradient id="sty-copper" x2="0" y2="1">
					<stop stopColor="#7a3414" />
					<stop offset=".35" stopColor="#f0a274" />
					<stop offset="1" stopColor="#5e240c" />
				</linearGradient>
			</defs>
			<path d="M0 240H456V252H0Z" fill="url(#sty-copper)" />
			<path
				d="M60 236h10v20h-10ZM246 236h10v20h-10ZM420 236h10v20h-10Z"
				fill="url(#sty-brass)"
			/>
			<g fill="url(#sty-brass)">
				<Gear x={362} y={132} r={88} teeth={24} className="slow" />
				<Gear x={278} y={212} r={34} teeth={11} className="back" />
				<Gear x={440} y={222} r={38} teeth={12} className="back" />
				<Gear x={284} y={56} r={20} teeth={8} className="" />
			</g>
			<circle cx="362" cy="132" r="62" fill="#20130a" opacity=".85" />
			<g transform="translate(432 74)">
				<circle r="19" fill="url(#sty-brass)" />
				<circle r="14.5" fill="#f3e6c6" />
				<path
					d="M-10 4L-7.5 3M-8-7L-6-5M0-11V-8M8-7L6-5M10 4L7.5 3"
					stroke="#3a2210"
					strokeWidth="1.4"
				/>
				<path
					className="needle"
					d="M0 3V-9"
					stroke="#a3271a"
					strokeWidth="1.8"
				/>
				<circle r="2" fill="#3a2210" />
			</g>
		</Sheet>
	),
	front: (
		<>
			<i className="puff" />
			<i className="puff late" />
		</>
	),
};
