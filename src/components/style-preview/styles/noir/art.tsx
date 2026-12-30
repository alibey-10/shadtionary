import { EDGE, TAIL } from "../../style-kite";
import { type Art, Sheet } from "../../style-parts";

export const art: Art = {
	back: (
		<>
			<div className="blind" />
			<Sheet>
				<g
					className="cast"
					fill="#000"
					opacity=".82"
					transform="translate(398 146) rotate(24) scale(1.18)"
				>
					<path d={EDGE} />
					<path d={TAIL} fill="none" stroke="#000" strokeWidth="3" />
				</g>
				{/* A man in a hat, with his back to the light. */}
				<g fill="#050505">
					<path d="M250 257C250 226 262 214 278 210L282 202H294L298 210C314 214 326 226 326 257Z" />
					<path d="M279 206C275 196 276 188 281 184H296C300 190 300 200 296 206Q288 211 279 206Z" />
					<path d="M264 187Q288 178 312 187Q314 191 308 191Q288 186 268 191Q262 191 264 187Z" />
					<path d="M275 186C275 172 279 168 288 171C297 168 301 172 301 186Q288 181 275 186Z" />
				</g>
				<path
					d="M301 173C303 180 312 184 312 187M296 206L299 211C313 215 323 226 325 246M299 191Q300 198 297 203"
					fill="none"
					stroke="#e9e9e9"
					strokeWidth="1.300"
					strokeLinecap="round"
				/>
			</Sheet>
		</>
	),
	front: <div className="drizzle" />,
};
