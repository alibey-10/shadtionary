import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<circle cx="370" cy="116" r="78" fill="#c9211e" />
			<path d="M222 257L456 74V122L290 257Z" fill="#17130f" className="beam" />
			<path
				d="M322 257L456 150V170L348 257Z"
				fill="#c9211e"
				className="beam late"
			/>
			<path d="M372 257L456 190V198L384 257Z" fill="#17130f" className="beam" />
			<path d="M250 40L292 62L266 98Z" fill="#17130f" className="beam late" />
			<g stroke="#17130f" strokeWidth="2.400">
				<path d="M412 58L430 44M418 66L448 43M428 71L460 46" />
			</g>
		</Sheet>
	),
};
