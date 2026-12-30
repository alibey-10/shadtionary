import { EDGE, KiteShape, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** A checkerboard; inside the circle it swells like a ball. */
const CHECKS = [false, true].map((ball) => {
	const [cx, cy, r, size] = [360, 136, 92, 13];
	const place = (col: number, row: number) => {
		const [dx, dy] = [col * size, row * size];
		if (!ball) return `${cx + dx} ${cy + dy}`;
		const far = Math.hypot(dx, dy) / r;
		const k =
			far < 0.001 ? 1.7 : Math.sin(Math.min(1, far) * (Math.PI / 2)) / far;
		return `${(cx + dx * k).toFixed(1)} ${(cy + dy * k).toFixed(1)}`;
	};
	let d = "";
	for (let col = -8; col < 8; col++)
		for (let row = -11; row < 10; row++) {
			if ((col + row) % 2 || (ball && Math.hypot(col, row) > 8.5)) continue;
			const half = ball ? 0.5 : 1;
			const corners = [
				[0, 0],
				[half, 0],
				[1, 0],
				[1, half],
				[1, 1],
				[half, 1],
				[0, 1],
				[0, half],
			].filter((_, i) => ball || i % 2 === 0);
			d += `M${corners.map(([x, y]) => place(col + x, row + y)).join("L")}Z`;
		}
	return d;
});

export const art: Art = {
	back: (
		<Sheet>
			<path d={CHECKS[0]} fill="#000" />
			<clipPath id="sty-ball">
				<circle cx="360" cy="136" r="92" />
			</clipPath>
			<circle cx="360" cy="136" r="92" fill="#fff" />
			<g clipPath="url(#sty-ball)">
				<path className="swell" d={CHECKS[1]} fill="#000" />
			</g>
			<path d="M0 0H456V40H0ZM0 0H256V257H0Z" fill="#fff" />
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<defs>
				{[
					["a", 0],
					["b", 90],
				].map(([name, turn]) => (
					<pattern
						key={name}
						id={`sty-ray-${name}`}
						width="5"
						height="5"
						patternUnits="userSpaceOnUse"
						patternTransform={`rotate(${turn})`}
					>
						<path d="M0 0H5V5H0Z" fill="#fff" />
						<path d="M0 0H2.500V5H0Z" fill="#000" />
					</pattern>
				))}
			</defs>
			<g transform={POSE}>
				<path className="gap" d={EDGE} />
				<path className="gap thin" d={TAIL} />
				<KiteShape />
			</g>
		</svg>
	),
};
