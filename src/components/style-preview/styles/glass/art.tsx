import { Kite } from "../../style-kite";
import type { Art } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<i className="blob b1" />
			<i className="blob b2" />
			<i className="blob b3" />
			<i className="blob b4" />
		</>
	),
	kite: (
		<div className="k">
			<div className="pane" />
			<Kite>
				<defs>
					<linearGradient id="sty-rim" x2="1" y2="1">
						<stop stopColor="#fff" />
						<stop offset=".5" stopColor="#fff" stopOpacity=".45" />
						<stop offset="1" stopColor="#fff" stopOpacity=".95" />
					</linearGradient>
				</defs>
			</Kite>
		</div>
	),
};
