import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-bokashi" x2="0" y2="1">
					<stop stopColor="#2d4a7c" />
					<stop offset=".2" stopColor="#8fa9b8" />
					<stop offset=".42" stopColor="#efe2c4" />
				</linearGradient>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-bokashi)" />
			<circle cx="312" cy="112" r="34" fill="#c93a2b" />
			<g stroke="#1d2b4f" strokeWidth="2" strokeLinejoin="round">
				<path d="M190 214L256 162Q264 156 272 162L346 214Z" fill="#7f97ad" />
				<path
					d="M242 173L256 162Q264 156 272 162L287 173L278 171L271 178L264 171L256 178L250 171Z"
					fill="#fbf5e4"
				/>
				<g className="wave">
					<path
						d="M-20 214Q30 196 66 216T150 212T232 216T312 206Q366 204 386 166Q400 138 440 138Q470 140 480 150V270H-20Z"
						fill="#3f6b9c"
					/>
					<path
						d="M386 166Q400 138 440 138Q462 139 476 148Q462 146 456 152Q448 147 441 154Q432 150 427 159Q418 156 414 166Q405 165 402 176Q394 176 392 186Q384 188 376 192Q383 180 386 166Z"
						fill="#fbf5e4"
					/>
				</g>
				<g className="wave back">
					<path
						d="M-20 236Q10 214 40 232Q60 244 84 230Q112 216 140 234Q162 246 190 232Q222 216 252 234Q276 246 306 230Q338 214 366 232Q390 244 416 228Q444 216 480 232V270H-20Z"
						fill="#1f3f73"
					/>
					<path
						d="M-20 243Q10 221 40 239Q60 251 84 237Q112 223 140 241Q162 253 190 239Q222 223 252 241Q276 253 306 237Q338 221 366 239Q390 251 416 235Q444 223 480 239"
						fill="none"
						stroke="#fbf5e4"
						strokeWidth="2.4"
					/>
				</g>
			</g>
		</Sheet>
	),
	front: (
		<>
			<svg className="seal" viewBox="0 0 24 36" aria-hidden="true">
				<path d="M1 2Q12 0 23 1.500V34.500Q12 36 1 34.500Z" fill="#c93a2b" />
				<path
					d="M12 5L18 11L12 20L6 11ZM12 5V20M6 11H18M12 20Q16 23 12 26T12 32"
					fill="none"
					stroke="#fbf5e4"
					strokeWidth="1.6"
				/>
			</svg>
			<i className="noise" />
		</>
	),
};
