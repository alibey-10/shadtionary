import { Kite, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				{[
					["sun", "#fff3b8", "#ffc21f", "#e88a00"],
					["sea", "#c6f4ff", "#2fb9f2", "#0b6fc0"],
					["lilac", "#eadcff", "#9a6bff", "#5b2fd0"],
				].map(([name, light, color, dark]) => (
					<radialGradient
						key={name}
						id={`sty-ball-${name}`}
						cx=".36"
						cy=".28"
						r=".8"
					>
						<stop stopColor={light} />
						<stop offset=".34" stopColor={color} />
						<stop offset=".82" stopColor={dark} />
						<stop offset="1" stopColor={color} />
					</radialGradient>
				))}
				<linearGradient id="sty-softbox" x2="0" y2="1">
					<stop stopColor="#fff" />
					<stop offset="1" stopColor="#fff" stopOpacity=".1" />
				</linearGradient>
				<linearGradient id="sty-fade" x2="0" y2="1">
					<stop stopColor="#fff" stopOpacity=".42" />
					<stop offset="1" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
				<mask id="sty-floor">
					<path d="M250 226H456V257H250Z" fill="url(#sty-fade)" />
				</mask>
				<filter id="sty-soft" x="-40%" y="-200%" width="180%" height="500%">
					<feGaussianBlur stdDeviation="4" />
				</filter>
			</defs>
			<g fill="#5b3fb0" opacity=".34" filter="url(#sty-soft)">
				<ellipse cx="294" cy="227" rx="26" ry="4" />
				<ellipse cx="421" cy="227" rx="19" ry="3.5" />
				<ellipse cx="356" cy="230" rx="34" ry="3" opacity=".7" />
			</g>
			<g mask="url(#sty-floor)">
				<circle cx="294" cy="249" r="23" fill="url(#sty-ball-sun)" />
				<circle cx="421" cy="242" r="16" fill="url(#sty-ball-sea)" />
			</g>
			{[
				["sun", 294, 203, 23],
				["sea", 421, 210, 16],
				["lilac", 436, 92, 9],
			].map(([name, x, y, r]) => (
				<g
					key={name}
					transform={`translate(${x} ${y}) scale(${Number(r) / 23})`}
				>
					<circle r="23" fill={`url(#sty-ball-${name})`} />
					<path
						d="M-15 -8C-12 -16 -5 -19.5 2 -19C-1 -14 -8 -9 -15 -8Z"
						fill="url(#sty-softbox)"
					/>
					<path
						d="M-8 19C2 22 14 17 18.5 8C15 14 4 19 -8 19Z"
						fill="#fff"
						opacity=".5"
					/>
				</g>
			))}
		</Sheet>
	),
	kite: (
		<>
			<Kite>
				<defs>
					<filter
						id="sty-gloss"
						x="-20%"
						y="-20%"
						width="140%"
						height="140%"
						colorInterpolationFilters="sRGB"
					>
						<feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="soft" />
						<feOffset in="soft" dx="-3" dy="-5" result="up" />
						<feComposite in="SourceAlpha" in2="up" operator="out" />
						<feColorMatrix
							values="0 0 0 0 .2  0 0 0 0 0  0 0 0 0 .45  0 0 0 .75 0"
							result="shade"
						/>
						<feOffset in="soft" dx="3" dy="4" result="down" />
						<feComposite in="SourceAlpha" in2="down" operator="out" />
						<feColorMatrix
							values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .85 0"
							result="light"
						/>
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="shade" />
							<feMergeNode in="light" />
						</feMerge>
					</filter>
					{[
						["a", "#ff8ab8", "#f0337f"],
						["b", "#6fb2ff", "#1c62f0"],
						["c", "#7d95ff", "#2b45e0"],
						["d", "#ff9d7a", "#f4456a"],
					].map(([name, from, to]) => (
						<linearGradient key={name} id={`sty-gel-${name}`} x2=".5" y2="1">
							<stop stopColor={from} />
							<stop offset="1" stopColor={to} />
						</linearGradient>
					))}
				</defs>
			</Kite>
			{/* What the lamps leave on the kite; it moves with it. */}
			<svg className="lamps k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE}>
					<path d="M-6 -48L-33 -20L-23 -20.5L-6 -38Z" />
					<path d="M8 -47L13 -41L10 -22H7Z" />
					<path d="M-36 -7H-25L-10 26L-13 29Z" />
					<path d="M8 -7H28L26 -3L8 -2Z" />
				</g>
			</svg>
		</>
	),
};
