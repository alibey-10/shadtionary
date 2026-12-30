import { Kite } from "../../style-kite";
import { type Art, at, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<g className="rug">
				<path d="M286 40H440V222H286Z" fill="#c8643f" />
				<path d="M286 52H440V62H286ZM286 200H440V210H286Z" fill="#f3e3cf" />
				<path d="M286 66H440V84H286ZM286 178H440V196H286Z" fill="#7d8f69" />
				<path
					d={`M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 68 : 82}`).join("L")}M${Array.from({ length: 15 }, (_, i) => `${286 + i * 11} ${i % 2 ? 180 : 194}`).join("L")}`}
					fill="none"
					stroke="#f3e3cf"
					strokeWidth="2.6"
				/>
				{[0, 1, 2, 3].map((i) => (
					<path
						key={i}
						d={`M${305.5 + i * 38.5} 92l19 39l-19 39l-19-39Z`}
						fill={i % 2 ? "#e3a857" : "#8c3b25"}
					/>
				))}
				{[0, 1, 2, 3].map((i) => (
					<path
						key={i}
						d={`M${305.5 + i * 38.5} 110l10 21l-10 21l-10-21Z`}
						fill="#f3e3cf"
					/>
				))}
				<path
					d={Array.from(
						{ length: 26 },
						(_, i) =>
							`M${289 + i * 6} 222v${i % 2 ? 13 : 16}M${289 + i * 6} 40v-7`,
					).join("")}
					stroke="#a9512f"
					strokeWidth="2"
				/>
			</g>
			<g
				className="sunny"
				fill="none"
				stroke="#c8643f"
				strokeWidth="2"
				strokeLinecap="round"
			>
				<circle cx="236" cy="54" r="7" fill="#e3a857" />
				<path
					d={Array.from({ length: 12 }, (_, i) => {
						const [a, b] = at(236, 54, 11, i * 30);
						const [c, d] = at(236, 54, i % 2 ? 15 : 18, i * 30);
						return `M${a} ${b}L${c} ${d}`;
					}).join("")}
				/>
			</g>
			<path
				d="M266 257Q262 222 246 206M264 240Q252 236 246 226M264 232Q272 224 272 212M258 218Q258 206 264 200"
				fill="none"
				stroke="#7d8f69"
				strokeWidth="3"
				strokeLinecap="round"
			/>
		</Sheet>
	),
	kite: (
		<Kite>
			<defs>
				<pattern
					id="sty-weave"
					width="12"
					height="12"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H12V12H0Z" fill="#fff6e8" />
					<path
						d="M0 4L3 0L6 4L9 0L12 4M0 10H12"
						fill="none"
						stroke="#8c3b25"
						strokeWidth="1.8"
					/>
				</pattern>
			</defs>
		</Kite>
	),
};
