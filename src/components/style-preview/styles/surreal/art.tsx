import { BOW, BOWS, EDGE, POSE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<linearGradient id="sty-dusk" x2="0" y2="1">
					<stop stopColor="#7fb0b8" />
					<stop offset=".42" stopColor="#cfd9c6" />
					<stop offset=".68" stopColor="#f6dcae" />
				</linearGradient>
				<linearGradient id="sty-dune" x2="0" y2="1">
					<stop stopColor="#e0b071" />
					<stop offset="1" stopColor="#a8683a" />
				</linearGradient>
				<linearGradient id="sty-stone" x1="1" x2="0" y2="1">
					<stop stopColor="#e6dfcf" />
					<stop offset="1" stopColor="#5f5a58" />
				</linearGradient>
				<linearGradient id="sty-day" x2="0" y2="1">
					<stop stopColor="#2f78c4" />
					<stop offset="1" stopColor="#bfe0f3" />
				</linearGradient>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-dusk)" />
			<path
				d="M222 226L256 186L286 160L306 168L340 150L372 170L456 162V200Z"
				fill="#a99a9c"
			/>
			<path
				d="M-4 248C120 247 196 242 236 214S312 184 456 182V257H-4Z"
				fill="url(#sty-dune)"
			/>
			{/* The shadow of the kite, far too long. */}
			<path
				d="M456 236L380 220L318 232L388 240Z"
				fill="#5a2f22"
				opacity=".45"
			/>
			{/* A door that leads to a day somewhere else. */}
			<path d="M298 212L252 226L262 231L318 216Z" fill="#5a2f22" opacity=".5" />
			<path d="M286 142H318V214H286Z" fill="#7a4a2c" />
			<path d="M290 146H314V213H290Z" fill="url(#sty-day)" />
			<path d="M290 190q6-7 12 0t12-2V200H290Z" fill="#fff" opacity=".9" />
			<path d="M286 142L272 150V220L286 214Z" fill="#96603a" />
			<path
				d="M283 150L275 155V178L283 176ZM283 183L275 186V210L283 207Z"
				fill="#7a4a2c"
			/>
			<circle cx="275.500" cy="182" r="1.400" fill="#f3d489" />
			{/* A stone that has let go of the ground. */}
			<ellipse cx="428" cy="222" rx="22" ry="4" fill="#5a2f22" opacity=".45" />
			<g className="adrift">
				<path
					d="M404 184Q400 170 414 164Q428 156 442 164Q454 172 450 184Q444 196 426 196Q408 196 404 184Z"
					fill="url(#sty-stone)"
				/>
				<path
					d="M414 172q8-6 14-4M438 180q4 4-2 9"
					stroke="#5f5a58"
					strokeWidth=".9"
					fill="none"
				/>
				{/* One cypress still grows on it. */}
				<path d="M426 165V158" stroke="#4a3a34" strokeWidth="1.600" />
				<path
					d="M426 134Q433 150 430 160H422Q419 150 426 134Z"
					fill="#3d5648"
				/>
			</g>
			<path d="M272 62a13 13 0 1 0 12 19a11 11 0 1 1-12-19Z" fill="#fff8e2" />
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<clipPath id="sty-window">
				<path d={EDGE} transform={POSE} />
			</clipPath>
			<g clipPath="url(#sty-window)">
				<path d="M30 0H160V150H30Z" fill="url(#sty-day)" />
				<g className="passing" fill="#fff">
					<path d="M56 58a9 9 0 0 1 16-6a11 11 0 0 1 21 3a7 7 0 0 1 1 14H60a6 6 0 0 1-4-11Z" />
					<path d="M94 34a7 7 0 0 1 12-4a8 8 0 0 1 16 2a6 6 0 0 1 0 11H98a5 5 0 0 1-4-9Z" />
					<path d="M84 98a8 8 0 0 1 14-5a10 10 0 0 1 19 3a6 6 0 0 1 1 12H88a5 5 0 0 1-4-10Z" />
				</g>
			</g>
			<g transform={POSE}>
				<path className="k-line" d="M0 -14C8 50 30 110 76 160" />
				<path className="k-spar" d="M0 -64V60M-46 -14H46" />
				<path className="k-edge" d={EDGE} />
				<path className="k-tail" d={TAIL} />
				{BOWS.map((y, i) => (
					<path
						key={y}
						className="k-bow"
						d={BOW}
						transform={`translate(0 ${y}) rotate(${i % 2 ? 18 : -18})`}
					/>
				))}
			</g>
		</svg>
	),
};
