import * as React from "react";
import { type Pace, progress, scrub } from "@/components/plate/motion-preview";
import "./motion-flight.css";

/** Ticks until the page has read the animation. */
const FLAT = Array.from({ length: 72 }, () => 0);

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`;

/**
 * How far a transition is, how long it takes and how it moves: every tick is a
 * moment, as tall as the views are fast. The kite is at the present one. It
 * can be dragged to any other.
 */
export function Flight({
	stage,
	slug,
	pace,
	time,
	paused,
	onScrub,
	onMoving,
}: {
	stage: React.RefObject<HTMLDivElement | null>;
	slug: string;
	/** Null until the page has read the animation. */
	pace: Pace | null;
	/** How long it takes, in ms. Undefined if it follows the scroll. */
	time?: number;
	paused?: boolean;
	onScrub: () => void;
	/** Something starts or stops to move. */
	onMoving: (moving: boolean) => void;
}) {
	const root = React.useRef<HTMLDivElement>(null);
	const input = React.useRef<HTMLInputElement>(null);
	const clock = React.useRef<HTMLSpanElement>(null);

	const show = React.useCallback(
		(at: number) => {
			if (!pace || !root.current || !input.current || !clock.current) return;
			const { ticks, starts, lasts, whole } = pace;
			const here = heightAt(ticks, at);
			const slope = heightAt(ticks, at + 0.03) - heightAt(ticks, at - 0.03);
			const { style } = root.current;
			style.setProperty("--at", String(at));
			style.setProperty("--lift", String(here));
			style.setProperty("--tilt", `${Math.round(slope * 40)}deg`);
			const past = Math.max(0, Math.min(1, (at * whole - starts) / lasts));
			if (time) clock.current.textContent = seconds(past * time);
			input.current.value = String(at);
			input.current.setAttribute(
				"aria-valuetext",
				paused ? `${Math.round(at * 100)}% of the way` : "Playing",
			);
		},
		[pace, time, paused],
	);

	React.useEffect(() => {
		const el = root.current;
		if (!el) return;
		let frame = 0;
		const follow = () => {
			const at = progress(stage.current, slug);
			show(at);
			onMoving(at > 0 && at < 1);
			if (!paused) frame = requestAnimationFrame(follow);
		};
		follow();
		if (paused) return;

		const observer = new IntersectionObserver((entries) => {
			cancelAnimationFrame(frame);
			if (entries[entries.length - 1].isIntersecting) follow();
		});
		observer.observe(el);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [stage, slug, paused, show, onMoving]);

	const ticks = pace?.ticks ?? FLAT;
	// The transition itself, as a part of the track. It waits at both ends.
	const from = pace ? pace.starts / pace.whole : 0;
	const to = pace ? (pace.starts + pace.lasts) / pace.whole : 1;
	const draw = (inside: boolean) =>
		ticks
			.map((tall, i) => {
				const at = (i + 0.5) / ticks.length;
				if ((at > from && at < to) !== inside) return "";
				return `M${i + 0.5} 1V${(1 - Math.max(0.03, tall)).toFixed(3)}`;
			})
			.join("");
	const line = draw(true);
	const box = `0 0 ${ticks.length} 1`;

	return (
		<div
			ref={root}
			className="mfly"
			style={{ "--from": from, "--to": to } as React.CSSProperties}
		>
			<div className="mfly-sky" aria-hidden="true">
				<svg
					className="mfly-ticks"
					viewBox={box}
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<path className="wait" d={draw(false)} />
					<path d={line} />
				</svg>
				<svg
					className="mfly-ticks past"
					viewBox={box}
					aria-hidden="true"
					preserveAspectRatio="none"
				>
					<path d={line} />
				</svg>
				<i className="mfly-line" />
				{/* The kite of the browser window's tab. */}
				<svg className="mfly-kite" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M8 .8 13.6 6.4 8 15.2 2.4 6.4Z" />
					<path d="M8 .8V15.2M2.4 6.4H13.6" />
				</svg>
			</div>
			<input
				ref={input}
				type="range"
				min={0}
				max={1}
				step={0.01}
				defaultValue={0}
				aria-label="Moment between the view before and the view after"
				onChange={(e) => {
					const at = Number(e.currentTarget.value);
					onScrub();
					scrub(stage.current, slug, at);
					show(at);
				}}
			/>
			<div className="mfly-time" aria-hidden="true">
				{/* A key, as the script writes into the first of them. */}
				<span ref={clock} key={time ? "time" : "scroll"}>
					{time ? seconds(0) : "Follows the scroll"}
				</span>
				{time ? <span>{seconds(time)}</span> : null}
			</div>
		</div>
	);
}

/** Between the ticks, so that the kite glides. */
function heightAt(ticks: number[], at: number) {
	const x = Math.max(0, Math.min(1, at)) * ticks.length - 0.5;
	const i = Math.floor(x);
	const [a, b] = [ticks[i] ?? 0, ticks[i + 1] ?? 0];
	return a + (b - a) * (x - i);
}
