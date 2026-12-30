import { type Art, Flower, Sheet } from "../../style-parts";

const THREADS: [name: string, turn: number, inks: string[]][] = [
	["red", 52, ["#c8383f", "#e2585c", "#a92b35"]],
	["gold", -48, ["#eeb13c", "#ffd06b", "#d7962a"]],
	["blue", 40, ["#2f6f9f", "#5495c2", "#235a85"]],
	["teal", -52, ["#2c8a7a", "#4fb09d", "#216e61"]],
];

/** A leaf in satin stitch around 0 0, pointing up. */
const Leaf = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${turn})`}>
		<path d="M0 0C-7-6-7-15 0-23C7-15 7-6 0 0Z" fill="url(#sty-thread-teal)" />
		<path d="M0 0V-21" stroke="#1d5c51" strokeWidth=".9" />
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				{THREADS.map(([name, turn, inks]) => (
					<pattern
						key={name}
						id={`sty-thread-${name}`}
						width="4.2"
						height="26"
						patternUnits="userSpaceOnUse"
						patternTransform={`rotate(${turn})`}
					>
						<path d="M0 0H4.200V26H0Z" fill={inks[0]} />
						<path d="M.5 0V26M2.600 0V26" stroke={inks[1]} strokeWidth=".8" />
						<path
							d="M1.700 0V26M3.800 0V26"
							stroke={inks[2]}
							strokeWidth=".6"
						/>
					</pattern>
				))}
				<linearGradient id="sty-hoop" x2="1" y2="1">
					<stop stopColor="#e9c48c" />
					<stop offset=".5" stopColor="#c08d4f" />
					<stop offset="1" stopColor="#8f6230" />
				</linearGradient>
			</defs>
			<path className="running" d="M22 36H434" />
			<circle cx="354" cy="142" r="93" fill="#f7f1e2" />
			<g strokeLinecap="round" fill="none">
				<path
					className="sewn"
					d="M290 194C312 178 324 214 346 206S386 214 416 188"
					stroke="#2c8a7a"
					strokeWidth="2.4"
					strokeDasharray="5 2"
				/>
			</g>
			<Leaf x={308} y={194} turn={-34} />
			<Leaf x={326} y={204} turn={28} />
			<Leaf x={388} y={208} turn={-24} />
			<Leaf x={402} y={200} turn={40} />
			<g className="blooms">
				<Flower
					x={294}
					y={190}
					r={14}
					fill="url(#sty-thread-red)"
					heart="#eeb13c"
					petals={5}
				/>
				<Flower
					x={415}
					y={184}
					r={13}
					fill="url(#sty-thread-gold)"
					heart="#c8383f"
					petals={5}
				/>
				<Flower
					x={368}
					y={216}
					r={11}
					fill="url(#sty-thread-blue)"
					heart="#ffd06b"
					petals={5}
				/>
			</g>
			<g fill="none">
				<circle
					cx="354"
					cy="144"
					r="94"
					stroke="rgb(70 45 15 / .3)"
					strokeWidth="9"
				/>
				<circle
					cx="354"
					cy="142"
					r="94"
					stroke="url(#sty-hoop)"
					strokeWidth="8"
				/>
				<circle
					cx="354"
					cy="142"
					r="94"
					stroke="#7a5226"
					strokeOpacity=".55"
					strokeWidth=".9"
				/>
			</g>
			<path d="M418 66l12-9 7 9-12 9Z" fill="#b9b4a8" stroke="#77736a" />
		</Sheet>
	),
	front: (
		<svg className="needle" viewBox="0 0 60 16" aria-hidden="true">
			<path d="M0 8Q28 4 56 6.500Q60 8 56 9.500Q28 11 0 8Z" fill="#c9ced6" />
			<path d="M44 8H53" stroke="#6b7280" strokeWidth="1.600" />
			<path
				d="M49 8C58 -4 70 14 82 4"
				fill="none"
				stroke="#c8383f"
				strokeWidth="1.500"
			/>
		</svg>
	),
};
