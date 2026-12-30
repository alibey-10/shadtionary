import { Kite } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** One corner of a Victorian frame, drawn for the top left. */
const CORNER =
	"M0 34V8Q0 0 8 0H34M5 30Q5 14 16 14Q24 14 23 21Q21 27 15 24M30 5Q14 5 14 16Q14 24 21 23Q27 21 24 15M8 8L15 15";

const CORNERS = [
	"translate(8 8)",
	"translate(448 8) scale(-1 1)",
	"translate(8 249) scale(1 -1)",
	"translate(448 249) scale(-1 -1)",
];

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-damask"
					width="30"
					height="38"
					patternUnits="userSpaceOnUse"
				>
					<path
						d="M15 3Q21 11 15 18Q9 11 15 3ZM15 18Q25 17 24 26Q18 27 15 18Q12 27 6 26Q5 17 15 18ZM15 26V35M0 0Q3 6 0 11M30 0Q27 6 30 11"
						fill="#7b1e2b"
						stroke="#7b1e2b"
						strokeWidth=".6"
					/>
				</pattern>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-damask)" opacity=".1" />
			<g fill="none" stroke="#6a1522">
				<path d="M44 8H412M44 249H412M8 44V213M448 44V213" strokeWidth="2.6" />
				<path d="M44 13H412M44 244H412M13 44V213M443 44V213" strokeWidth=".8" />
				{CORNERS.map((place) => (
					<path key={place} d={CORNER} transform={place} strokeWidth="1.7" />
				))}
			</g>
			<ellipse cx="358" cy="134" rx="72" ry="92" fill="#f8efdb" />
			<ellipse
				cx="358"
				cy="134"
				rx="72"
				ry="92"
				fill="none"
				stroke="#6a1522"
				strokeWidth="2.4"
			/>
			<ellipse
				className="beads"
				cx="358"
				cy="134"
				rx="78"
				ry="98"
				fill="none"
				stroke="#6a1522"
				strokeWidth="5"
				strokeLinecap="round"
				strokeDasharray="0 9.3"
			/>
			<path
				d="M300 188Q330 178 358 186T417 182M306 196Q336 187 362 195T411 192M314 205Q340 197 364 204T403 202M326 214Q346 208 366 213T391 212"
				fill="none"
				stroke="#2b1a14"
				strokeWidth=".9"
			/>
		</Sheet>
	),
	kite: (
		<Kite>
			<defs>
				{[
					["a", 45, 2.4, 1],
					["b", -45, 3.4, 0.8],
				].map(([name, turn, gap, ink]) => (
					<pattern
						key={name}
						id={`sty-etch-${name}`}
						width={gap}
						height="6"
						patternUnits="userSpaceOnUse"
						patternTransform={`rotate(${turn})`}
					>
						<path d="M0 0H9V6H0Z" fill="#f8efdb" />
						<path d="M.5 0V6" stroke="#2b1a14" strokeWidth={ink} />
					</pattern>
				))}
			</defs>
		</Kite>
	),
};
