import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="sun" />
			<div className="tiles-floor" />
			<Sheet>
				<defs>
					<linearGradient id="sty-marble" x2="1">
						<stop stopColor="#fff" />
						<stop offset=".6" stopColor="#e4d3f7" />
						<stop offset="1" stopColor="#a98ad6" />
					</linearGradient>
				</defs>
				<g className="column" fill="url(#sty-marble)">
					<path d="M268 230h56v9h-56ZM273 222h46v8h-46Z" />
					<path d="M278 120L283 114L290 121L297 112L306 119L313 113L315 222H277Z" />
					<path
						d="M284 124V220M291 124V220M298 122V220M305 122V220M311 120V220"
						stroke="#a98ad6"
						strokeWidth="1.6"
					/>
				</g>
			</Sheet>
		</>
	),
	kite: (
		<Kite>
			<defs>
				<linearGradient id="sty-dream" x2=".6" y2="1">
					<stop stopColor="#ff8ad8" />
					<stop offset="1" stopColor="#9b7bff" />
				</linearGradient>
				<linearGradient id="sty-dream-b" x1="1" x2=".3" y2="1">
					<stop stopColor="#8ffcf0" />
					<stop offset="1" stopColor="#5fb8ff" />
				</linearGradient>
			</defs>
		</Kite>
	),
};
