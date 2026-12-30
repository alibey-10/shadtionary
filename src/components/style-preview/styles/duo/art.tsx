import { type Art, Beach } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<svg className="none" aria-hidden="true">
				<filter id="sty-duo" colorInterpolationFilters="sRGB">
					<feColorMatrix
						type="matrix"
						values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"
					/>
					<feComponentTransfer>
						<feFuncR type="table" tableValues="0.11 1" />
						<feFuncG type="table" tableValues="0.09 0.42" />
						<feFuncB type="table" tableValues="0.33 0.45" />
					</feComponentTransfer>
				</filter>
			</svg>
			<div className="photo">
				<Beach grey />
			</div>
		</>
	),
};
