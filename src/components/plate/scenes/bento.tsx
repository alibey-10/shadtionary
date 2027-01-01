import * as React from "react";
import { useOnVisit } from "./on-visit";
import "./bento.css";

/** Drawn on a 20 by 20 grid. */
export const ICONS = {
	tick: "M3 10.5l5 5 9-11",
	cross: "M4 4l12 12M16 4L4 16",
	plus: "M10 3v14M3 10h14",
	minus: "M3 10h14",
	down: "M4 7l6 6 6-6",
	right: "M7 4l6 6-6 6",
	left: "M13 4l-6 6 6 6",
	up: "M10 17V3M4 9l6-6 6 6",
	dots: "M3.500 10h1M9.500 10h1M15.500 10h1",
	search: "M13 13l4.500 4.500M14.500 8.500a6 6 0 1 1-12 0a6 6 0 0 1 12 0",
	clock: "M10 5.500V10l3 2M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0",
	eye: "M1.500 10S4.500 4.500 10 4.500 18.500 10 18.500 10 15.500 15.500 10 15.500 1.500 10 1.500 10ZM12.500 10a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0",
	eyeOff:
		"M1.500 10S4.500 4.500 10 4.500 18.500 10 18.500 10 15.500 15.500 10 15.500 1.500 10 1.500 10ZM3 17L17 3",
	link: "M8.500 11.500a3.500 3.500 0 0 0 5 0l3-3a3.500 3.500 0 0 0-5-5l-1 1M11.500 8.500a3.500 3.500 0 0 0-5 0l-3 3a3.500 3.500 0 0 0 5 5l1-1",
	quote: "M4 4v12M8 6h9M8 10h9M8 14h6",
	list: "M8 5h9M8 10h9M8 15h9M3.500 5h.5M3.500 10h.5M3.500 15h.5",
	clip: "M16 9l-6.500 6.500a3.500 3.500 0 0 1-5-5L11 4a2.300 2.300 0 0 1 3.300 3.300L8 13.500",
	pointer: "M4 2.500l12 6.500-5.500 1.500L8 16.500Z",
	pen: "M3 17l1-4L14 3l3 3L7 16Z",
	shape: "M4 4h12v12H4Z",
	text: "M4 5V3.500h12V5M10 3.500V17M7.500 17h5",
	undo: "M7 4L3 8l4 4M3.500 8H12a4.500 4.500 0 0 1 0 9H8",
	redo: "M13 4l4 4-4 4M16.500 8H8a4.500 4.500 0 0 0 0 9h4",
	copy: "M7 7h10v10H7ZM13 7V3H3v10h4",
	folder: "M2.500 16V4.500H8l2 2.500h7.500V16Z",
	file: "M5 2.500h7l3.500 3.500v11.500H5ZM12 2.500V6h3.500",
	trash: "M3 5.500h14M8 5V3h4v2M5 5.500l.8 12h8.400l.8-12",
	home: "M3 9.500L10 3l7 6.500V17H3Z",
	pin: "M10 18s6-5.500 6-10a6 6 0 1 0-12 0c0 4.500 6 10 6 10ZM12 8a2 2 0 1 1-4 0a2 2 0 0 1 4 0",
	person:
		"M13.500 6.500a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0M3.500 17.500c0-7 13-7 13 0",
	bell: "M4.500 14.500V9a5.500 5.500 0 0 1 11 0v5.500l1.500 1H3ZM8.500 17.500h3",
	flag: "M5 18V3h11l-3 4 3 4H5",
	sound:
		"M3 7.500v5h3.500L11 16V4L6.500 7.500ZM14 7.500q2 2.500 0 5M16 5q4 5 0 10",
	mute: "M3 7.500v5h3.500L11 16V4L6.500 7.500ZM14 8l4 4M18 8l-4 4",
	full: "M3 7.500V3h4.500M12.500 3H17v4.500M17 12.500V17h-4.500M7.500 17H3v-4.500",
	gear: "M13 10a3 3 0 1 1-6 0a3 3 0 0 1 6 0M10 2v2.500M10 15.500V18M2 10h2.500M15.500 10H18M4.300 4.300l1.800 1.800M13.900 13.900l1.800 1.800M4.300 15.700l1.800-1.800M13.900 6.100l1.800-1.800",
	side: "M3 3.500h14v13H3ZM8 3.500v13",
	share: "M10 13V2.500M6 6l4-4 4 4M4 10v7.500h12V10",
	reply: "M8 4L3 9l5 5M3.500 9H12q5 0 5 7",
	aim: "M15 10a5 5 0 1 1-10 0a5 5 0 0 1 10 0M10 1.500v5M10 13.500v5M1.500 10h5M13.500 10h5",
	heart:
		"M10 17S2.500 12.500 2.500 7.500a3.800 3.800 0 0 1 7.500-1.500 3.800 3.800 0 0 1 7.500 1.500c0 5-7.500 9.500-7.500 9.500Z",
	sun: "M13.5 10a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0M10 1.500v2M10 16.500v2M1.500 10h2M16.500 10h2M4 4l1.400 1.400M14.600 14.600L16 16M4 16l1.400-1.400M14.600 5.400L16 4",
	calendar: "M3 4.500h14V17H3ZM3 8.500h14M7 2.500v4M13 2.500v4",
	chat: "M3 4h14v10H9l-4 3.500V14H3Z",
	map: "M2.500 5l5-2 5 2 5-2v12l-5 2-5-2-5 2ZM7.500 3v12M12.500 5v12",
	picture:
		"M3 3.500h14v13H3ZM3 14l4.500-4.500 3.500 3.500 2.500-2.500L17 14M13.500 7h.1",
	card: "M2.500 4.500h15v11h-15ZM2.500 8.500h15",
	globe:
		"M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M2 10h16M10 2q-4.500 4-4.500 8t4.500 8q4.500-4 4.500-8T10 2",
	camera:
		"M3 5.500Q3 3 5.500 3h9Q17 3 17 5.500v9q0 2.500-2.500 2.500h-9Q3 17 3 14.500ZM13.300 10a3.300 3.300 0 1 1-6.600 0a3.300 3.300 0 0 1 6.600 0M14.300 5.700h.1",
	film: "M2 7q0-3 3-3h10q3 0 3 3v6q0 3-3 3H5q-3 0-3-3ZM8.500 7.500v5l4-2.500Z",
	note: "M7 15a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0V4.500L17 2.500v10.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0",
	mail: "M2.500 4.500h15v11h-15ZM2.500 5.500l7.500 6 7.500-6",
	phone: "M6 2h8v16H6ZM9 15.500h2",
	people:
		"M7.500 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 17c0-6 11-6 11 0M13 3.800a3 3 0 0 1 0 5.400M15 12.200c2 .6 3 2.300 3 4.800",
	wind: "M2 8h9.500a2.700 2.700 0 1 0-2.600-3.500M2 12h13a2.500 2.500 0 1 1-2.400 3.300",
	moon: "M16.500 12A7 7 0 0 1 8 3.500 7 7 0 1 0 16.500 12Z",
	warn: "M10 2.500L18.500 17h-17ZM10 8v4M10 14.500h.1",
	info: "M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M10 9.500V14M10 6.200h.1",
	lock: "M4 9h12v8.500H4ZM6.500 9V6a3.500 3.500 0 0 1 7 0v3",
	upload: "M10 13V3M5.500 7.500L10 3l4.500 4.500M3 13v4h14v-4",
	offline:
		"M2 7.500q8-6.500 16 0M4.800 11q5.200-4 10.400 0M7.500 14.300q2.500-1.800 5 0M10 17.200h.1M3 2.500L17 17.500",
	truck:
		"M1.500 4.500h10v9.500h-10ZM11.500 8h4l3 3v3h-7M7 15.500a1.700 1.700 0 1 1-3.400 0a1.700 1.700 0 0 1 3.400 0M16.500 15.500a1.700 1.700 0 1 1-3.400 0a1.700 1.700 0 0 1 3.400 0",
	bag: "M3.500 6.500h13l1 11h-15ZM6.800 9V5.200a3.200 3.200 0 0 1 6.400 0V9",
	parcel:
		"M3 6l7-3.500L17 6v8l-7 3.500L3 14ZM3 6l7 3.500L17 6M10 9.500v8M6.500 4.300l7 3.400",
	tag: "M3 3h7l7.500 7.500-7 7L3 10ZM6.500 6.500h.1",
	mic: "M10 2.500a2.800 2.800 0 0 1 2.800 2.800v4.200a2.800 2.800 0 0 1-5.600 0V5.300a2.800 2.800 0 0 1 2.800-2.800ZM4.500 9.500a5.500 5.500 0 0 0 11 0M10 15v2.800",
	again: "M16.500 10a6.500 6.500 0 1 1-2-4.700L17 7.500M17 3v4.500h-4.500",
	thumb:
		"M6.500 9L10 2.500q2.300 0 2.300 2.500L11.800 8H16q1.700.2 1.400 1.800l-1 5.700q-.3 1.500-1.900 1.500h-8ZM2.500 9h4v8h-4Z",
	send: "M17.500 2.500L2.500 8.500l6 2.500 2.500 6ZM8.500 11l4-4",
} as const;

export const Icon = ({
	of,
	size = 18,
	...rest
}: {
	of: keyof typeof ICONS;
	size?: number;
} & React.SVGProps<SVGSVGElement>) => (
	<svg viewBox="0 0 20 20" width={size} aria-hidden="true" {...rest}>
		<path
			d={ICONS[of]}
			fill="none"
			stroke="currentColor"
			strokeWidth="2.200"
			strokeLinejoin="round"
			strokeLinecap="round"
		/>
	</svg>
);

/** One box of the grid. `at` is its grid-area: row / column / row end / column end. */
export const Tile = ({
	at,
	className = "",
	children,
}: {
	at: string;
	className?: string;
	children: React.ReactNode;
}) => (
	<div className={`t ${className}`} style={{ gridArea: at }}>
		{children}
	</div>
);

/** State that goes back to how it was drawn with every visit. */
export function useDrawn<T>(drawn: T) {
	const [state, set] = React.useState(drawn);
	const ref = useOnVisit(() => set(drawn));
	return [state, set, ref] as const;
}

export const Avatar = ({ of, tint = 0 }: { of: string; tint?: number }) => (
	<i className="av" data-tint={tint} aria-hidden="true">
		{of}
	</i>
);

/** A member, as small as people are drawn in an app. */
export const Portrait = () => (
	<svg viewBox="0 0 48 48" className="pic" aria-hidden="true">
		<g>
			<path d="M0 0h48v48H0Z" fill="var(--pl-at)" />
			<path
				d="M12 40V21c0-16 24-16 24 0v19Z"
				fill="var(--pl-ink)"
				strokeLinejoin="round"
			/>
			<path d="M20 28h8v10h-8Z" fill="var(--pl-n1)" />
			<path
				d="M6 48c1-10 8-12 14-13q4 4 8 0c6 1 13 3 14 13Z"
				fill="var(--pl-a)"
			/>
			<path d="M16.5 20c0-9 15-9 15 0 0 14-15 14-15 0Z" fill="var(--pl-n1)" />
			<path
				d="M16 21c1-6 6-5 9-9 1 5 6 5 7 9 2-15-18-15-16 0Z"
				fill="var(--pl-ink)"
			/>
		</g>
	</svg>
);

export const Check = ({
	on,
	onChange,
	children,
	...rest
}: {
	on: boolean;
	onChange: () => void;
	children: React.ReactNode;
} & Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "onChange">) => (
	<label className="ck" {...rest}>
		<input type="checkbox" checked={on} onChange={onChange} />
		<i>{on ? <Icon of="tick" size={12} /> : null}</i>
		{children}
	</label>
);

export const Switch = ({
	on,
	onChange,
	label,
}: {
	on: boolean;
	onChange: () => void;
	label: string;
}) => (
	<button
		type="button"
		role="switch"
		className="sw"
		aria-checked={on}
		aria-label={label}
		onClick={onChange}
	>
		<i />
	</button>
);

/** A line of links and dots that stands for a page above or below. */
export const Bars = ({ of }: { of: number[] }) => (
	<div className="bars" aria-hidden="true">
		{of.map((w, i) => (
			// biome-ignore lint/suspicious/noArrayIndexKey: static list
			<i key={i} style={{ width: `${w}%` }} />
		))}
	</div>
);

const STAR =
	"M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8Z";

/** A score as five stars. Say the number next to it: this is only a picture. */
export const Stars = ({
	of,
	size = 17,
	...rest
}: { of: number; size?: number } & React.HTMLAttributes<HTMLSpanElement>) => (
	<span className="stars" aria-hidden="true" {...rest}>
		{[0, 1, 2, 3, 4].map((n) => (
			<svg key={n} viewBox="0 0 20 20" width={size} aria-hidden="true">
				<path d={STAR} fill="var(--pl-n3)" />
				<path
					d={STAR}
					fill="var(--pl-a)"
					style={{
						clipPath: `inset(0 ${100 - Math.max(0, Math.min(1, of - n)) * 100}% 0 0)`,
					}}
				/>
			</svg>
		))}
	</span>
);
