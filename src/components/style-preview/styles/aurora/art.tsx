import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="veil v1" />
			<i className="veil v2" />
			<i className="veil v3" />
			<i className="veil v4" />
			<i className="veil v5" />
		</>
	),
	kite: (
		<Kite>
			<defs>
				{[
					["a", "#ffffff", "#c9fff2"],
					["b", "#f3dcff", "#a88bff"],
					["c", "#8ff5e3", "#7d8bff"],
					["d", "#ffe3f6", "#ff9fdc"],
				].map(([name, from, to]) => (
					<linearGradient key={name} id={`sty-veil-${name}`} x2="1" y2="1">
						<stop stopColor={from} />
						<stop offset="1" stopColor={to} />
					</linearGradient>
				))}
			</defs>
		</Kite>
	),
};
