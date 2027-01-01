import { EDGE, PANELS } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

/** Two open eyes that blink together. */
const Eyes = ({
	gap,
	size,
	look = [0, 0],
}: {
	gap: number;
	size: number;
	look?: [x: number, y: number];
}) => (
	<g className="eyes">
		{[-1, 1].map((side) => (
			<g
				key={side}
				transform={`translate(${(side * gap) / 2} 0) scale(${size})`}
			>
				<ellipse className="white" rx="7.500" ry="9.500" />
				<g transform={`translate(${look[0]} ${look[1]})`}>
					<ellipse rx="4" ry="5.200" fill="#231a2e" />
					<circle cx="1.500" cy="-2" r="1.500" fill="#fff" />
				</g>
			</g>
		))}
	</g>
);

/** A white glove with three fingers and a thumb; the wrist is at 0 0. */
const Glove = ({ open }: { open?: boolean }) => (
	<g className="glove">
		{open ? (
			<path d="M-5 0C-9 -4 -14 -6 -15 -10C-15 -13 -11 -13 -8 -10C-11 -16 -12 -21 -9 -22C-6 -23 -5 -18 -4 -14C-4 -20 -3 -25 0 -25C3 -25 3 -19 3 -14C5 -19 8 -22 10 -20C12 -18 9 -13 7 -8C6 -4 6 -2 5 0Z" />
		) : (
			<path d="M-5 0C-8 3 -9 9 -6 13C-3 16 4 16 7 13C10 9 8 3 5 0Z" />
		)}
		<path className="cuff" d="M-5.500 0H5.500" />
	</g>
);

/** A sneaker that points to the right; the ankle is at 0 0. */
const SHOE = "M-5 -4H5C6 0 10 1 15 3C19 5 19 9 18 11H-6C-8 6 -7 0 -5 -4Z";

const Shoe = () => (
	<g className="shoe">
		<path d={SHOE} fill="#ffc93c" />
		<path
			d="M-7 8H18.500V11.500Q18.500 13 17 13H-6Q-7.500 13 -7 8Z"
			fill="#fff"
		/>
		<path className="lace" d="M5 -1L1.500 1M8.500 1L5.500 3.500" />
	</g>
);

export const art: Art = {
	back: (
		<Sheet>
			<path className="hill" d="M-10 232Q90 196 214 224T470 212V270H-10Z" />
			<path className="grass" d="M-10 244Q120 224 260 242T470 234V270H-10Z" />
			{/* The wind is a cloud with full cheeks. */}
			<g className="blower">
				<g transform="translate(266 193) scale(1.12)">
					<path
						className="body"
						d="M-24 17C-37 17 -39 1 -27 -2C-28 -16 -11 -21 -4 -12C4 -22 21 -16 20 -3C33 -2 32 17 20 17Z"
						fill="#fff"
					/>
					<g transform="translate(3 -3)">
						<Eyes gap={13} size={0.52} look={[2.4, -2.6]} />
						<path
							className="brow"
							d="M-11 -9.500L-4 -7.500M4 -7.500L11 -9.500"
						/>
					</g>
					<circle className="cheek" cx="-9" cy="8" r="4.200" />
					<circle className="cheek" cx="17" cy="7" r="4.200" />
					<ellipse className="mouth" cx="5" cy="9" rx="3" ry="3.600" />
				</g>
			</g>
			<g className="gust">
				<path d="M304 176Q318 164 316 150" />
				<path d="M312 184Q330 174 334 160" />
				<path d="M299 170Q306 162 305 153" />
			</g>
		</Sheet>
	),
	kite: (
		<svg className="k" viewBox="0 0 172 206" aria-hidden="true">
			<g transform="translate(82 76) rotate(7) scale(.92)">
				<path className="cord" d="M-51 32Q-42 92 -18 154" />

				{/* Legs in mid-stride, and the arm that holds its own string. */}
				<g className="leg one">
					<path className="limb" d="M-2 58Q-12 78 -8 92" />
					<g transform="translate(-8 95) rotate(14)">
						<Shoe />
					</g>
				</g>
				<g className="leg two">
					<path className="limb" d="M3 57Q16 70 30 75" />
					<g transform="translate(33 76) rotate(-30)">
						<Shoe />
					</g>
				</g>
				<path className="limb" d="M-41 -10Q-64 6 -53 22" />
				<g transform="translate(-53 22) rotate(-14)">
					<Glove />
				</g>
				<g className="wave">
					<path className="limb" d="M41 -12Q62 -14 60 -34" />
					<g transform="translate(60 -35) rotate(8)">
						<Glove open />
					</g>
				</g>

				{PANELS.map((d, i) => (
					<path key={d} className={`k-p k${i + 1}`} d={d} />
				))}
				<path className="shade" d="M46 -14L0 60L-6 50L34 -14L-4 -60L0 -64Z" />
				<path className="k-edge" d={EDGE} />
				<g transform="translate(0 -17)">
					<Eyes gap={19} size={1.12} look={[1.4, 1.6]} />
					<path
						className="brow"
						d="M-18 -15Q-11 -21 -4 -16M5 -18Q12 -23 18 -17"
					/>
				</g>
				<circle className="cheek" cx="-24" cy="-2" r="4.600" />
				<circle className="cheek" cx="24" cy="-2" r="4.600" />
				<path
					className="mouth"
					d="M-15 -1Q0 5 15 -1Q14 22 0 22Q-14 22 -15 -1Z"
				/>
				<path d="M-13 .3Q0 5 13 .3L12 5Q0 9 -12 5Z" fill="#fff" />
				<path d="M-9 17Q0 9 9 17Q5 22 0 22Q-5 22 -9 17Z" fill="#ff8fa0" />
				{/* A bow tie, where other kites have a tail. */}
				<path
					className="tie"
					d="M0 38L-15 30Q-18 38 -15 46ZM0 38L15 30Q18 38 15 46Z"
				/>
				<circle className="tie" cy="38" r="4" />
			</g>
		</svg>
	),
};
