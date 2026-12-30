import type { Art } from "../../style-parts";
import { DITHER_H, DITHER_W } from "./draw";

export const art: Art = {
	kite: (
		<div className="window">
			<b>Kite</b>
			<canvas className="cv" width={DITHER_W} height={DITHER_H} />
		</div>
	),
};
