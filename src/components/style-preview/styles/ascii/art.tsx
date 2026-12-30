import { kiteAt } from "../../style-kite";
import type { Art } from "../../style-parts";

/** The whole picture in characters, 5 by 8 units each: sky, sun, kite and sea. */
const TYPED = [0, 1].map((beat) =>
	Array.from({ length: 27 }, (_, row) =>
		Array.from({ length: 40 }, (_, col) => {
			const x = (col + 0.5) * 4.3;
			const y = (row + 0.5) * 7.6;
			const on = kiteAt(x, y);
			if (on === 5) return "$";
			if (on) {
				const [left, right, above, below] = [
					kiteAt(x - 4.3, y),
					kiteAt(x + 4.3, y),
					kiteAt(x, y - 7.6),
					kiteAt(x, y + 7.6),
				].map((near) => near > 0 && near < 5);
				if (!left || !right) return !left === above ? "\\" : "/";
				if (!above || !below) return "=";
				if (kiteAt(x + 4.3, y) % 2 === 0 && on % 2) return "|";
				return ["", "@", "-", ":", beat && (col + row) % 5 === 0 ? "%" : "#"][
					on
				];
			}
			if (row > 20) {
				const swell = Math.sin(col * 0.55 + row * 1.9 + beat * 1.6);
				return swell > 0.5 ? "~" : swell > -0.2 ? "-" : row > 24 ? "=" : " ";
			}
			const sun = Math.hypot(x - 26, y - 34);
			if (sun < 17) return sun < 11 ? "O" : "o";
			if (sun < 30 && (col + row) % 3 === 0) return ".";
			const cloud =
				Math.hypot((x - 138) / 2.6, y - 128) < 8 ||
				Math.hypot((x - 24) / 2.4, y - 108) < 8;
			if (cloud) return "(::)"[col % 4];
			return (col * 13 + row * 29 + beat) % 31 === 0 ? "." : " ";
		})
			.join("")
			.trimEnd(),
	).join("\n"),
);

export const art: Art = {
	kite: (
		<>
			<pre className="typed t1">{TYPED[0]}</pre>
			<pre className="typed t2">{TYPED[1]}</pre>
		</>
	),
};
