import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<path
				d="M300 58C356 10 452 28 470 104S452 250 380 246S262 262 262 196S256 96 300 58Z"
				fill="#ded6ff"
			/>
			<path d="M250 246H456V257H250Z" fill="#3a2a8c" />
			<g transform="translate(-10 0)">
				<g className="nod" style={{ transformOrigin: "50% 100%" }}>
					<path
						d="M432 248C428 214 438 186 430 160"
						stroke="#1f9e8c"
						strokeWidth="4"
						fill="none"
						strokeLinecap="round"
					/>
					<path
						d="M432 206C414 206 404 194 404 180C422 180 432 190 432 206ZM433 222C450 220 460 206 458 192C442 194 434 206 433 222ZM430 180C416 178 410 166 412 154C426 156 432 168 430 180ZM430 168C444 164 448 152 444 140C432 146 428 156 430 168Z"
						fill="#1f9e8c"
					/>
				</g>
			</g>
			{/* The runner: a small head, a big body and very long limbs. */}
			<g className="runner" fill="none" strokeLinecap="round">
				<path
					d="M322 142C296 142 278 156 272 176S284 200 298 194"
					stroke="#f08a5d"
					strokeWidth="12"
					strokeLinejoin="round"
				/>
				<g strokeWidth="19" strokeLinejoin="round">
					<path d="M318 194C318 226 306 236 276 232" stroke="#2a1f66" />
					<path
						d="M328 192C352 190 378 196 380 210S372 232 370 238"
						stroke="#3f33a8"
					/>
				</g>
				<path
					d="M278 221Q268 220 266 232T258 246Q268 250 276 242Z"
					fill="#ffb52e"
					stroke="none"
				/>
				<path
					d="M360 236H380Q396 240 396 247H360Z"
					fill="#ffb52e"
					stroke="none"
				/>
				<path
					d="M314 136C296 150 298 190 306 206Q324 212 344 202C346 180 350 156 338 138Q326 130 314 136Z"
					fill="#ff6b4a"
					stroke="none"
				/>
				<path
					className="reach"
					d="M334 148C352 158 372 158 384 146S392 118 388 108"
					stroke="#f08a5d"
					strokeWidth="12"
					strokeLinejoin="round"
				/>
				<path d="M327 138V126" stroke="#f08a5d" strokeWidth="8" />
				<circle cx="330" cy="119" r="9" fill="#f08a5d" />
				<path
					d="M338 112C334 104 320 104 319 114C310 112 304 122 311 128C318 132 324 124 324 118C330 118 336 118 338 112Z"
					fill="#2a1f66"
				/>
			</g>
		</Sheet>
	),
	kite: (
		<Kite>
			<path className="wire" d="M86 80C74 100 70 116 56 118" />
		</Kite>
	),
};
