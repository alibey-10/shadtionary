import { Kite } from "../../style-kite";
import { type Art, at, Flower, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<Sheet>
			<defs>
				<pattern
					id="sty-petals"
					width="46"
					height="46"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H46V46H0Z" fill="#8a1258" />
					<Flower x={11} y={11} r={11} fill="#ff7ab0" />
					<Flower x={34} y={34} r={11} fill="#ff9d3c" heart="#8a1258" />
					<path
						d="M34 4q8 5 0 14q-8-9 0-14ZM11 27q8 5 0 14q-8-9 0-14Z"
						fill="#2fae8e"
					/>
				</pattern>
				<pattern
					id="sty-checks"
					width="12"
					height="12"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H12V12H0Z" fill="#fff3d6" />
					<path d="M0 0H6V6H0ZM6 6H12V12H6Z" fill="#16213f" />
				</pattern>
			</defs>
			<path d="M0 0H456V257H0Z" fill="url(#sty-petals)" />
			<path d="M0 0H456V36H0Z" fill="url(#sty-checks)" />
			<path d="M8 46H262V249H8Z" fill="url(#sty-checks)" />
			<circle cx="360" cy="146" r="88" fill="#ffc531" />
			<circle cx="360" cy="146" r="78" fill="#1c49b8" />
			{Array.from({ length: 24 }, (_, i) => {
				const [x, y] = at(360, 146, 83, i * 15);
				return <circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#d81e5b" />;
			})}
		</Sheet>
	),
	kite: (
		<Kite>
			<defs>
				<pattern
					id="sty-lines"
					width="8"
					height="8"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(30)"
				>
					<path d="M0 0H8V8H0Z" fill="#ff5da2" />
					<path d="M0 0H4V8H0Z" fill="#fff3d6" />
				</pattern>
				<pattern
					id="sty-spots"
					width="10"
					height="10"
					patternUnits="userSpaceOnUse"
				>
					<path d="M0 0H10V10H0Z" fill="#0f8f74" />
					<circle cx="3" cy="3" r="2" fill="#ffc531" />
					<circle cx="8" cy="8" r="2" fill="#ffc531" />
				</pattern>
			</defs>
		</Kite>
	),
	front: (
		<Sheet>
			<Flower x={438} y={226} r={30} fill="#ff5da2" className="nod" />
			<Flower x={404} y={246} r={22} fill="#ff9d3c" className="nod back" />
			<Flower
				x={282}
				y={242}
				r={24}
				fill="#ffe08a"
				heart="#d81e5b"
				className="nod"
			/>
			<Flower x={446} y={60} r={20} fill="#ff9d3c" className="nod back" />
		</Sheet>
	),
};
