import { useRouter } from "@tanstack/react-router";
import * as React from "react";
import "./transition-sky.css";

type Vars = React.CSSProperties & Record<`--${string}`, number>;

/** How many moments of the turn there are on each side of the button. */
const SHEETS = 14;
/**
 * Where they are on the way from a page at rest (0) to the button (1). Close
 * together at first and wide apart later, as in every eased move.
 */
const PLACES = Array.from({ length: SHEETS + 1 }, (_, i) =>
	Number(((i / SHEETS) ** 1.25).toFixed(4)),
);

/** The two middle points of the curve they follow, from a page at rest at 0 to
 * the button at 1. The stylesheet gets them as well. */
const CURVE = { x: [0.08, 0.42], y: [1.6, 0.94] } as const;

/** How many straight pieces the entrance is made of; more look the same. */
const PIECES = 40;
/** A spring that does not overshoot: a soft start and a long, calm end. */
const spring = (time: number) => 1 - (1 + 8.5 * time) * Math.exp(-8.5 * time);

/**
 * The entrance as keyframes: every sheet comes from the button along the curve,
 * turning, up to its own place. They are worked out here, and not by animating
 * `--t`, so that only `transform` and `opacity` change. The browser then plays
 * it apart from the page, which is busy starting all the examples below.
 */
function entrance() {
	const pieces = Array.from({ length: PIECES + 1 }, (_, i) => {
		const done = spring(i / PIECES) / spring(1);
		// How far a sheet is from the button; --q is that of its own place.
		const power = (n: number) =>
			`${(done ** n).toFixed(5)}${" * var(--q)".repeat(n)}`;
		const along = ([first, second]: readonly [number, number]) =>
			[
				"1",
				`${(3 * (second - 1)).toFixed(4)} * ${power(1)}`,
				`${(3 * (1 - 2 * second + first)).toFixed(4)} * ${power(2)}`,
				`${(3 * (second - first) - 1).toFixed(4)} * ${power(3)}`,
			].join(" + ");
		const at = `${(i / PIECES) * 100}%`;
		return {
			move: `${at}{transform:translate(calc(var(--side) * (${along(CURVE.x)}) * 100cqw),calc((${along(CURVE.y)}) * 100cqh)) scale(calc(0.13 + 0.87 * ${power(2)})) perspective(calc(var(--sheet) * 4.2)) rotateY(calc(var(--side) * (86deg - 62deg * ${power(1)})))}`,
			light: `${at}{opacity:calc(1 - 0.7 * ${power(1)})}`,
		};
	});
	return `@keyframes tsky-in{${pieces.map((p) => p.move).join("")}}@keyframes tsky-light{${pieces.map((p) => p.light).join("")}}`;
}
const ENTRANCE = entrance();

/** Whether the visitor arrives here, and does not come back from a transition. */
function useArrives() {
	const router = useRouter();
	const [arrives, setArrives] = React.useState(
		() =>
			!/^\/transitions\/[^/]/.test(
				router.state.resolvedLocation?.pathname ?? "",
			),
	);
	return [arrives, () => setArrives(false)] as const;
}

/**
 * Behind the header of the Transitions page: one page that turns over on its way
 * through the button, caught many times, like a photo with a strobe light. It has
 * an A on its front and a B on its back, the two views of the list below.
 */
export function TransitionSky() {
	const ref = React.useRef<HTMLDivElement>(null);
	const [arrives, settle] = useArrives();
	const settled = React.useEffectEvent(settle);

	// Once they are in place, they can answer to the button.
	React.useEffect(() => {
		let here = true;
		const moves = ref.current?.getAnimations?.({ subtree: true }) ?? [];
		Promise.allSettled(moves.map((move) => move.finished)).then(() => {
			if (here) settled();
		});
		return () => {
			here = false;
		};
	}, []);

	return (
		<div
			ref={ref}
			className="tsky"
			aria-hidden="true"
			data-arrives={arrives || undefined}
			style={
				{
					"--x1": CURVE.x[0],
					"--x2": CURVE.x[1],
					"--y1": CURVE.y[0],
					"--y2": CURVE.y[1],
				} as Vars
			}
		>
			{/* biome-ignore lint/security/noDangerouslySetInnerHtml: made above, from numbers only */}
			<style dangerouslySetInnerHTML={{ __html: ENTRANCE }} />
			<Side of="A" />
			<Side of="B" />
		</div>
	);
}

/** Half of the turn: A goes to the button, B comes from it. */
function Side({ of }: { of: "A" | "B" }) {
	// Each has a next place to go to, when the button is pointed at.
	const steps = PLACES.slice(1).map((place, i) =>
		of === "A" ? [PLACES[i], place] : [place, PLACES[i]],
	);
	return (
		<div className="tsky-way" data-of={of}>
			{/* The nearest to the page at rest is on top. */}
			{steps.reverse().map(([at, to]) => (
				<Sheet key={at} of={of} at={at} to={to} after={PLACES.indexOf(at)} />
			))}
			<Sheet of={of} at={0} to={0} after={0} />
		</div>
	);
}

function Sheet({
	of,
	at,
	to,
	after,
}: {
	of: "A" | "B";
	at: number;
	to: number;
	/** How many come out of the button before this one. */
	after: number;
}) {
	return (
		<div
			className="tsky-sheet"
			style={{ "--at": at, "--to": to, "--after": after } as Vars}
		>
			<div className="tsky-page">
				<i />
				<b>{of}</b>
			</div>
		</div>
	);
}
