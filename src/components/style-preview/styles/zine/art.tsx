import { KiteShape, POSE } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<Sheet>
				<defs>
					<pattern
						id="sty-toner"
						width="4"
						height="4"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(38)"
					>
						<path d="M0 0H4V4H0Z" fill="#fff" />
						<circle cx="2" cy="2" r="1.350" fill="#0c0c0c" />
					</pattern>
					<filter id="sty-copied" x="-5%" y="-5%" width="110%" height="110%">
						<feTurbulence
							type="fractalNoise"
							baseFrequency=".5"
							numOctaves="2"
							seed="2"
							result="n"
						/>
						<feColorMatrix
							in="n"
							values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.050"
						/>
						<feComposite in2="SourceAlpha" operator="in" result="specks" />
						<feMerge>
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="specks" />
						</feMerge>
					</filter>
				</defs>
				<path
					className="xerox"
					filter="url(#sty-copied)"
					d="M276 44L442 38L449 236L397 241L340 236L271 243Z"
					fill="#0c0c0c"
				/>
				<path d="M284 60L436 54L441 110L282 118Z" fill="url(#sty-toner)" />
				<path d="M283 190L441 180L444 230L279 236Z" fill="#fff" />
				<path
					d="M290 200H410M290 207H432M290 214H396M290 221H424M290 228H372"
					stroke="#0c0c0c"
					strokeWidth="2.400"
					strokeDasharray="17 3 9 4 22 3"
				/>
			</Sheet>
		</>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform={POSE}>
				<path className="cutout" d="M-4 -78L56 -18L10 72L-14 70L-58 -12Z" />
				<KiteShape />
			</g>
		</svg>
	),
	front: (
		<>
			<Sheet>
				<g
					className="marker"
					fill="none"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M301 66C286 118 330 184 372 180S444 118 428 74S330 22 296 84" />
					<path d="M258 176L270 188M270 175L258 189" />
				</g>
				<g stroke="#8d949c" strokeWidth="2.400" fill="none">
					<path d="M280 52L292 48M428 46L440 47" />
				</g>
				{/* A safety pin. */}
				<g
					fill="none"
					stroke="#c9ced4"
					strokeWidth="2.200"
					strokeLinecap="round"
					transform="translate(414 214) rotate(-24)"
				>
					<path
						d="M-14 -3H16A4.500 4.500 0 1 1 16 4L-16 4"
						stroke="#6f767e"
						strokeWidth="3.600"
					/>
					<path d="M-14 -3H16A4.500 4.500 0 1 1 16 4L-16 4" />
					<path d="M-13 -5Q-21 -6 -21 .5T-14 6" strokeWidth="5" />
				</g>
			</Sheet>
			<i className="noise" />
		</>
	),
};
