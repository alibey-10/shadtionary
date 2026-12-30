import { Kite, PANELS, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="wash" />
			<i className="glow" />
			<Sheet>
				<defs>
					{/* Shade that falls apart into dots, denser where it is darker. */}
					<filter
						id="sty-stipple"
						x="0"
						y="0"
						width="100%"
						height="100%"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="1.1"
							numOctaves="2"
							seed="4"
						/>
						<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -.9" />
						<feComposite
							in2="SourceAlpha"
							operator="arithmetic"
							k2="1"
							k3="1"
							k4="-1"
						/>
						<feComponentTransfer result="dots">
							<feFuncA type="linear" slope="5" />
						</feComponentTransfer>
						<feFlood floodColor="#4a0f52" />
						<feComposite in2="dots" operator="in" />
						<feComposite in2="SourceAlpha" operator="in" />
					</filter>
					<linearGradient id="sty-sun" x1=".2" x2=".7" y2="1">
						<stop stopColor="#ffe9b8" />
						<stop offset=".45" stopColor="#ffb057" />
						<stop offset="1" stopColor="#f2542f" />
					</linearGradient>
					<linearGradient id="sty-sundown" x1=".25" x2=".7" y2="1">
						<stop offset=".35" stopOpacity="0" />
						<stop offset="1" stopOpacity=".85" />
					</linearGradient>
					<linearGradient id="sty-hill" x2="0" y2="1">
						<stop stopColor="#d5305f" />
						<stop offset="1" stopColor="#6b1b6d" />
					</linearGradient>
					<linearGradient id="sty-hill-dusk" x2="0" y2="1">
						<stop stopOpacity=".1" />
						<stop offset="1" stopOpacity=".9" />
					</linearGradient>
				</defs>
				<circle cx="352" cy="128" r="84" fill="url(#sty-sun)" />
				<circle
					cx="352"
					cy="128"
					r="84"
					fill="url(#sty-sundown)"
					filter="url(#sty-stipple)"
				/>
				<path
					d="M196 257C250 246 286 206 338 204S420 220 456 198V257Z"
					fill="url(#sty-hill)"
				/>
				<path
					d="M196 257C250 246 286 206 338 204S420 220 456 198V257Z"
					fill="url(#sty-hill-dusk)"
					filter="url(#sty-stipple)"
				/>
			</Sheet>
			<i className="film" />
		</>
	),
	kite: (
		<div className="k">
			<Kite>
				<defs>
					{[
						["a", "#fff6dc", "#ffc27a"],
						["b", "#ff9ac0", "#e23f86"],
						["c", "#b27bff", "#6a2bd0"],
						["d", "#ffd9a6", "#ff7a4a"],
					].map(([name, from, to]) => (
						<linearGradient key={name} id={`sty-warm-${name}`} x2=".6" y2="1">
							<stop stopColor={from} />
							<stop offset="1" stopColor={to} />
						</linearGradient>
					))}
					<linearGradient id="sty-fold" x2="1" y2=".3">
						<stop offset=".2" stopOpacity="0" />
						<stop offset="1" stopOpacity=".62" />
					</linearGradient>
				</defs>
			</Kite>
			<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
				<g transform={POSE} fill="url(#sty-fold)" filter="url(#sty-stipple)">
					{PANELS.map((d) => (
						<path key={d} d={d} />
					))}
				</g>
			</svg>
		</div>
	),
};
