import { Kite } from "../../style-kite";
import { type Art, Puff } from "../../style-parts";

export const art: Art = {
	back: <i className="floor" />,
	kite: (
		<Kite>
			<defs>
				<Puff id="sty-clay" dark="rgb(70 30 130 / .34)" />
			</defs>
		</Kite>
	),
};
