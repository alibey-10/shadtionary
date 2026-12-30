import { EDGE, KiteShape, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-satin" x2="1" y2=".8">
					<stop stopColor="#3b3732" />
					<stop offset=".45" stopColor="#1a1816" />
					<stop offset="1" stopColor="#100f0e" />
				</linearGradient>
				<linearGradient id="sty-satin-b" x1="1" x2="0" y2="1">
					<stop stopColor="#2b2825" />
					<stop offset=".6" stopColor="#141210" />
					<stop offset="1" stopColor="#0c0b0a" />
				</linearGradient>
			</defs>
			<path
				d="M22 40H434"
				stroke="#d8bf94"
				strokeOpacity=".28"
				strokeWidth=".6"
			/>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<KiteShape />
				<path className="glimmer" d={EDGE} pathLength={1} />
			</g>
		</svg>
	),
};
