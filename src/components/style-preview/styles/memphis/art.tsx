import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-stripes"
					width="7"
					height="7"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<path d="M0 0H7V7H0Z" fill="#ffd23f" />
					<path d="M0 0H2V7H0Z" fill="#111" />
				</pattern>
			</defs>
			<path d="M306 42L446 58L430 214L292 198Z" fill="#2ec4b6" />
			<circle
				className="float"
				cx="424"
				cy="60"
				r="25"
				fill="url(#sty-stripes)"
				stroke="#111"
				strokeWidth="2.5"
			/>
			<path
				className="float back"
				d="M262 50l9-10 9 10 9-10 9 10 9-10 9 10"
				stroke="#ff4d8d"
				strokeWidth="5"
				fill="none"
			/>
			<path
				className="float"
				d="M258 222q9-14 18 0t18 0t18 0t18 0"
				stroke="#111"
				strokeWidth="5"
				strokeLinecap="round"
				fill="none"
			/>
			<path
				className="float back"
				d="M396 236a20 20 0 0 1 40 0Z"
				fill="#3a86ff"
			/>
			<path className="float" d="M272 116l14 4-3 9-14-4Z" fill="#111" />
			<path className="float back" d="M226 252l18-24 11 28Z" fill="#ffd23f" />
			<path className="float" d="M218 34l12-5 3 8-12 5Z" fill="#3a86ff" />
		</Sheet>
	),
};
