import { type Art, Sheet } from "../../style-parts";

/** The kite without a slanted line: four quarters with stepped edges. */
const QUARTERS: [d: string, fill: string][] = [
	["M91 64V8H81V22H69V36H56V50H42V64Z", "#fff"],
	["M91 64V8H101V22H113V36H126V50H140V64Z", "#e3261b"],
	["M91 64V144H83V126H73V108H62V92H52V78H42V64Z", "#1747a6"],
	["M91 64V144H99V126H109V108H120V92H130V78H140V64Z", "#f6c915"],
];

export const art: Art = {
	back: (
		<Sheet>
			<path d="M262 40H456V257H262Z" fill="#fbfaf4" />
			<g className="fields">
				<path d="M0 0H12V40H0Z" fill="#e3261b" />
				<path d="M262 40H300V88H262Z" fill="#f6c915" />
				<path d="M422 172H456V257H422Z" fill="#e3261b" />
				<path d="M262 210H300V257H262Z" fill="#1747a6" />
				<path d="M0 236H168V257H0Z" fill="#f6c915" />
			</g>
			<path
				d="M0 40H456M262 40V257M300 40V257M262 88H300M262 210H300M422 40V257M422 172H456M0 236H262M168 236V257M422 102H456"
				stroke="#111"
				strokeWidth="6"
				fill="none"
			/>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g stroke="#111" strokeWidth="3.600">
				<path d="M91 140V204" />
				<path d="M79 154H103V163H79Z" fill="#e3261b" />
				<path d="M79 173H103V182H79Z" fill="#f6c915" />
				<path d="M79 192H103V201H79Z" fill="#1747a6" />
				{QUARTERS.map(([d, fill]) => (
					<path key={fill} d={d} fill={fill} />
				))}
			</g>
		</svg>
	),
};
