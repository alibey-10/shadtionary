import type * as React from "react";
import { KiteShape, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<Sheet>
				<defs>
					<linearGradient id="sty-noon" x2="0" y2="1">
						<stop stopColor="#1583d8" />
						<stop offset=".5" stopColor="#7fd0f7" />
						<stop offset=".8" stopColor="#e2f8ff" />
					</linearGradient>
					<linearGradient id="sty-lawn" x2="0" y2="1">
						<stop stopColor="#c5ee4d" />
						<stop offset=".4" stopColor="#5fc22e" />
						<stop offset="1" stopColor="#1f8a1f" />
					</linearGradient>
					<linearGradient id="sty-lagoon" x2="0" y2="1">
						<stop stopColor="#7fe6f7" stopOpacity=".95" />
						<stop offset="1" stopColor="#0a86cf" />
					</linearGradient>
					<radialGradient id="sty-flare">
						<stop stopColor="#fff" />
						<stop offset=".25" stopColor="#fff" stopOpacity=".75" />
						<stop offset="1" stopColor="#fff" stopOpacity="0" />
					</radialGradient>
					<radialGradient id="sty-bubble" cx=".5" cy=".5" r=".5">
						<stop offset=".55" stopColor="#fff" stopOpacity=".05" />
						<stop offset=".9" stopColor="#d5f6ff" stopOpacity=".5" />
						<stop offset="1" stopColor="#fff" stopOpacity=".95" />
					</radialGradient>
					{[
						["a", "#ffb43a", "#f26a00"],
						["b", "#b6ec4a", "#3f9e14"],
					].map(([name, light, dark]) => (
						<linearGradient key={name} id={`sty-candy-${name}`} x2=".4" y2="1">
							<stop stopColor={light} />
							<stop offset="1" stopColor={dark} />
						</linearGradient>
					))}
				</defs>
				<path d="M0 0H456V257H0Z" fill="url(#sty-noon)" />
				<circle cx="292" cy="74" r="74" fill="url(#sty-flare)" />
				<path
					d="M0 150C120 60 250 190 456 60M0 164C130 84 260 196 456 80M0 176C130 110 270 200 456 98"
					fill="none"
					stroke="#fff"
					strokeOpacity=".5"
					strokeWidth="1.200"
				/>
				<path
					className="drift"
					d="M396 178a14 14 0 0 1 27-6a11 11 0 0 1 17 10h-49a6 6 0 0 1 5-4Z"
					fill="#fff"
					fillOpacity=".9"
				/>
				<path d="M190 257Q300 170 456 214V257Z" fill="url(#sty-lawn)" />
				<path
					d="M190 257Q300 170 456 214L456 220Q300 180 206 257Z"
					fill="#fff"
					fillOpacity=".45"
				/>
				<path
					d="M0 244Q110 226 230 242T456 236V257H0Z"
					fill="url(#sty-lagoon)"
				/>
				<path
					d="M0 244Q110 226 230 242T456 236"
					fill="none"
					stroke="#fff"
					strokeOpacity=".9"
					strokeWidth="1.600"
				/>
			</Sheet>
			<Sheet>
				{[
					[284, 196, 13],
					[308, 172, 7],
					[438, 116, 10],
					[424, 226, 8],
					[266, 226, 6],
					[448, 160, 5],
				].map(([x, y, r], i) => (
					<g
						key={x}
						className="bubble"
						style={{ "--i": i } as React.CSSProperties}
					>
						<circle cx={x} cy={y} r={r} fill="url(#sty-bubble)" />
						<ellipse
							cx={x - r * 0.3}
							cy={y - r * 0.48}
							rx={r * 0.36}
							ry={r * 0.2}
							fill="#fff"
							transform={`rotate(-28 ${x - r * 0.3} ${y - r * 0.48})`}
						/>
					</g>
				))}
			</Sheet>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<KiteShape />
				<path className="gel" d="M0 -60L41 -15Q6 -2 -28 4L-42 -14Z" />
			</g>
		</svg>
	),
};
