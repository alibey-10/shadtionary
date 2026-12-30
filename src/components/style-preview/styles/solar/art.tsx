import { type Art, Sheet } from "../../style-parts";

/** Something growing: a mound of leaves in the sun. */
const Bush = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			d="M-14 0A7 7 0 0 1-10-9A8 8 0 0 1 3-12A7 7 0 0 1 13-5A5 5 0 0 1 14 0Z"
			fill="#3f9a4d"
		/>
		<path
			d="M-9-5A5 5 0 0 1 0-9A5 5 0 0 1 8-6"
			fill="none"
			stroke="#8fd05f"
			strokeWidth="2.400"
			strokeLinecap="round"
		/>
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-morning" x2="0" y2="1">
					<stop stopColor="#bfe6e4" />
					<stop offset=".55" stopColor="#fdf3c9" />
					<stop offset="1" stopColor="#e6f0b0" />
				</linearGradient>
				<linearGradient id="sty-tower" x2="1">
					<stop stopColor="#fffdf4" />
					<stop offset="1" stopColor="#dfe3cd" />
				</linearGradient>
				<pattern
					id="sty-cells"
					width="8"
					height="8"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H8V8H0Z" fill="#1f5f8a" />
					<path d="M0 0V8M0 0H8" stroke="#a9dcf0" strokeWidth="1.100" />
				</pattern>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-morning)" />
			<circle cx="296" cy="84" r="24" fill="#ffd45c" />
			<circle cx="296" cy="84" r="34" fill="#ffd45c" opacity=".25" />
			<path
				d="M170 252C240 244 262 194 350 194T470 180V257H170Z"
				fill="#a9d487"
			/>
			<g transform="translate(276 142) scale(.8)">
				<path d="M-1.500 0L-2.600 90H2.600L1.500 0Z" fill="#fffdf4" />
				<g className="mill" fill="#fffdf4" stroke="#c9d3b8" strokeWidth=".4">
					{[0, 120, 240].map((turn) => (
						<path
							key={turn}
							d="M0 0C3-8 3-20 0-31C-2-20-2-8 0 0Z"
							transform={`rotate(${turn})`}
						/>
					))}
				</g>
				<circle r="2.400" fill="#e0a52c" />
			</g>
			{/* Round towers with a garden on every floor. */}
			<path
				d="M306 257V188Q306 172 322 172T338 188V257Z"
				fill="url(#sty-tower)"
			/>
			<path
				d="M340 257V204Q340 180 366 180T392 204V257Z"
				fill="url(#sty-tower)"
			/>
			<path
				d="M394 257V176Q394 156 412 156T430 176V257Z"
				fill="url(#sty-tower)"
			/>
			<g fill="#7fb8c9">
				<path d="M312 196h6v9h-6ZM326 196h6v9h-6ZM312 218h6v9h-6ZM326 218h6v9h-6ZM349 206h8v11h-8ZM375 206h8v11h-8ZM362 206h8v11h-8ZM400 178h6v10h-6ZM418 178h6v10h-6ZM400 204h6v10h-6ZM418 204h6v10h-6Z" />
			</g>
			<Bush x={322} y={174} s={1.05} />
			<Bush x={366} y={182} s={1.5} />
			<Bush x={412} y={158} s={1.1} />
			<Bush x={322} y={215} s={0.9} />
			<Bush x={412} y={201} s={1} />
			<Bush x={350} y={230} s={1} />
			<Bush x={382} y={231} s={1} />
			<path
				d="M262 228L298 216L304 232L268 245Z"
				fill="url(#sty-cells)"
				stroke="#fffdf4"
				strokeWidth="1.600"
			/>
			<path d="M283 238V257" stroke="#fffdf4" strokeWidth="3" />
			<path d="M-4 249Q120 232 250 247T460 240V260H-4Z" fill="#4fa352" />
			<g className="nod" fill="#2f7d43">
				<path d="M436 257C428 236 434 218 450 208C454 226 450 244 436 257ZM436 257C420 250 410 238 410 224C424 228 434 240 436 257Z" />
			</g>
		</Sheet>
	),
};
