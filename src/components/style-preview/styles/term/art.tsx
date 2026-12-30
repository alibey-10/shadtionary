import { kiteAt } from "../../style-kite";
import type { Art } from "../../style-parts";

/** The kite in characters, a different one for each panel. */
const ASCII = Array.from({ length: 27 }, (_, row) =>
	Array.from({ length: 40 }, (_, col) => {
		const at = kiteAt((col + 0.5) * 4.3, (row + 0.5) * 7.6);
		return " @::@~"[at];
	})
		.join("")
		.trimEnd(),
).join("\n");

export const art: Art = { kite: <pre className="ascii">{ASCII}</pre> };
