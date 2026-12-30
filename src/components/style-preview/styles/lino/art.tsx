import { BOW, BOWS, EDGE, PANELS, POSE, TAIL } from "../../style-kite";
import { type Art, dice, Sheet } from "../../style-parts";

/** Cuts of the knife: thin at both ends, in rings around the kite. */
const GOUGES = (() => {
	const roll = dice(53);
	let d = "";
	const cut = (
		x: number,
		y: number,
		angle: number,
		long: number,
		w: number,
	) => {
		const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
		const p = (a: number, b: number) =>
			`${(x + ux * a - uy * b).toFixed(1)} ${(y + uy * a + ux * b).toFixed(1)}`;
		d += `M${p(0, 0)}Q${p(long * 0.35, w)} ${p(long, 0)}Q${p(long * 0.4, -w)} ${p(0, 0)}Z`;
	};
	for (let ring = 0; ring < 5; ring++) {
		const count = 26 + ring * 6;
		for (let i = 0; i < count; i++) {
			const a = ((i + (ring % 2) * 0.5) / count) * Math.PI * 2 + roll() * 0.05;
			const r = 74 + ring * 21 + roll() * 6;
			const [x, y] = [366 + Math.cos(a) * r, 118 + Math.sin(a) * r];
			if (y > 196 || x < 276 || x > 440 || y < 42) continue;
			cut(x, y, a, 11 + roll() * 6, 1.3 + roll() * 1.3);
		}
	}
	for (let row = 0; row < 4; row++)
		for (let i = 0; i < 8; i++)
			cut(
				278 + i * 21 + (row % 2) * 10,
				208 + row * 9 + Math.sin(i * 1.4 + row) * 2.5,
				Math.sin(i * 1.4 + row) * 0.22,
				15 + roll() * 7,
				2.4,
			);
	return d;
})();

/** Ridges that the knife left standing where nothing should print. */
const CHATTER = (() => {
	const roll = dice(67);
	return Array.from({ length: 34 }, () => {
		const x = roll() > 0.5 ? 262 + roll() * 6 : roll() * 456;
		const y = x > 256 && x < 270 ? 40 + roll() * 200 : 248 + roll() * 7;
		return `M${x.toFixed(0)} ${y.toFixed(0)}l${(roll() * 9 - 2).toFixed(1)} ${(roll() * 3 - 1.5).toFixed(1)}`;
	}).join("");
})();

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<filter id="sty-rough" x="-5%" y="-5%" width="110%" height="110%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency=".09"
						numOctaves="2"
						seed="6"
						result="n"
					/>
					<feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
				</filter>
			</defs>
			<g className="print" filter="url(#sty-rough)">
				<path d="M272 38L446 41L443 246L275 243Z" fill="#17130f" />
				<path d={GOUGES} fill="#f1e7d0" />
			</g>
			<path
				d={CHATTER}
				stroke="#17130f"
				strokeWidth="1.1"
				strokeLinecap="round"
			/>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE} filter="url(#sty-rough)">
				<path className="k-halo" d={EDGE} />
				<path className="k-halo thin" d={TAIL} />
				{PANELS.map((d, i) => (
					<path key={d} className={`k${i + 1}`} d={d} />
				))}
				<path
					className="cuts"
					d="M-6 -48L-9 -20M-13 -40L-17 -19M-21 -32L-26 -18M-30 -24L-33 -18M6 -4L7 38M13 -5L13 26M21 -6L19 14M29 -7L26 3M37 -9L34 -6"
				/>
				<path
					className="cuts dark"
					d="M6 -46L10 -20M13 -38L18 -19M21 -30L27 -18M-6 -4L-7 36M-14 -5L-14 24M-22 -6L-20 12M-31 -8L-28 0"
				/>
				<path className="k-spar" d="M0 -64V60M-46 -14H46" />
				<path className="k-edge" d={EDGE} />
				<path className="k-tail" d={TAIL} />
				{BOWS.map((y, i) => (
					<path
						key={y}
						className="k-bow"
						d={BOW}
						transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18}) scale(1.15)`}
					/>
				))}
			</g>
		</svg>
	),
};
